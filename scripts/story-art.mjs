// Offline illustrations. No pixel loops or canvas updates in the browser.
import sharp from "sharp";
import fs from "node:fs";
const dir = "public/story/";
fs.mkdirSync(dir, { recursive: true });
let seed = 1347;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const field = Float32Array.from({ length: 512 * 512 }, () => rand() - 0.5);
const at = (x, y) => field[(x & 511) + 512 * (y & 511)];
const mix = (a, b, t) => a + (b - a) * t;
const sat = (x) => Math.min(1, Math.max(0, x));
const smooth = (t) => t * t * (3 - 2 * t);
const exp = Math.exp;
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = smooth(x - i),
    v = smooth(y - j);
  return mix(
    mix(at(i, j), at(i + 1, j), u),
    mix(at(i, j + 1), at(i + 1, j + 1), u),
    v,
  );
}
function fb(x, y, n = 7) {
  let h = 0,
    w = 1;
  for (let a = 0; a < n; a++) {
    h += noise(x, y) * w;
    w *= 0.56;
    [x, y] = [x * 1.75 + y * 1.1, y * 1.75 - x * 1.1];
  }
  return h;
}
const W = 2400,
  H = 1280;
const buf = Buffer.alloc(W * H * 3);
function put(i, r, g, b) {
  const grit = (rand() + rand() - 1) * (4 + Math.min(9, r * 0.095));
  for (const c of [r, g, b]) buf[i++] = Math.round(sat((c + grit) / 255) * 255);
}
function paintSky() {
  const lines = [];
  for (let i = 0; i < 1600; i++) {
    const r = rand() * 1820,
      a = rand() * Math.PI * 2,
      len = 0.09 + rand() * 0.67,
      x = 1760 + r * Math.cos(a),
      y = 552 + r * Math.sin(a),
      k = rand() ** 4;
    lines.push(
      '<path d="M' +
        x +
        " " +
        y +
        "A" +
        r +
        " " +
        r +
        " 0 0 1 " +
        (1760 + r * Math.cos(a + len)) +
        " " +
        (552 + r * Math.sin(a + len)) +
        '" stroke="' +
        (i % 5 ? "#d3e7ff" : "#ffcb89") +
        '" opacity="' +
        (0.04 + k * 0.52) +
        '" stroke-width="' +
        (0.7 + k * 1.2) +
        '"/>',
    );
  }
  for (let i = 0; i < 6200; i++) {
    const r = rand() ** 8 * 1.7 + 0.27;
    lines.push(
      '<circle fill="#f6f5ea" opacity="' +
        (0.08 + rand() * 0.8) +
        '" r="' +
        r +
        '" cx="' +
        rand() * W +
        '" cy="' +
        rand() * H +
        '"/>',
    );
  }
  return Buffer.from(
    '<svg width="2400" height="1280" xmlns="http://www.w3.org/2000/svg" fill="none">' +
      lines.join("") +
      "</svg>",
  );
}
const sky = await sharp(paintSky()).ensureAlpha().raw().toBuffer();
const layers = Array.from({ length: 9 }, (_, n) =>
  Array.from({ length: W }, (_, i) => {
    const x = i / W;
    let hill = fb(9 * x, 32 * n + 1, 10) * 0.1 + fb(x * 3, n + 5) * 0.09;
    if (n === 7) hill = hill * 0.29 - 0.214 * exp(-((x - 0.746) ** 2) * 88);
    if (n === 8)
      hill = 0.04 * fb(x * 9, 88) + 0.14 * exp(-((x - 0.71) ** 2) * 42);
    return 0.635 + 0.038 * n + hill;
  }),
);
const height = layers[7][Math.round(0.746 * W)] * H;
for (let i = 0; i < W; i++) {
  const x = i / W;
  for (let j = 0; j < H; j++) {
    const y = j / H,
      offset = j * W + i,
      d = offset * 4;
    const cloud = fb(x * 6, y * 11, 5),
      m = fb(x * 8 + cloud * 1.4, y * 22, 7);
    const glow =
      exp(-(((x - 0.716) * 4.5) ** 2 + ((y - 0.698) * 7) ** 2)) *
      (1 + m * 0.21);
    const haze = sat(y * 1.52) ** 2 * sat(x * 1.65) * (1 + 0.2 * cloud);
    const stars = (sky[d + 3] / 255) * sat((0.68 - y) * 4) * sat(y * 8);
    let r = 6 + 48 * haze + 195 * glow + sky[d] * stars,
      g = 9 + 79 * haze + 92 * glow + sky[d + 1] * stars,
      b = 14 + 91 * haze + 32 * glow + sky[d + 2] * stars;
    for (let n = 8; n >= 0; n--) {
      const f = y - layers[n][i];
      if (f < 0) continue;
      const ridge =
        (layers[n][Math.min(W - 1, i + 2)] - layers[n][Math.max(0, i - 2)]) *
        160;
      const crags = fb(x * 105 + cloud, y * 26 + f * 4, 5);
      const shade =
        (1 - n / 9) ** 2 *
          (0.52 + 0.45 * exp(-f * 23) * sat(0.55 - ridge + crags) + 0.23 * m) +
        (0.13 + m * 0.11) * exp(-((f - 0.07) ** 2) * 290) * (1 - n / 8);
      r = 6 + (70 + 145 * glow) * shade;
      g = 10 + (102 + 66 * glow) * shade;
      b = 13 + (111 + 12 * glow) * shade;
      if (n >= 7) {
        r = 5;
        g = 9;
        b = 12;
      }
      break;
    }
    put(offset * 3, r, g, b);
  }
}
// An observing dome with an open slit against the last light.
const dome =
  Buffer.from(`<svg width="2400" height="1280" xmlns="http://www.w3.org/2000/svg"><g transform="translate(1790 ${height - 30})" fill="#05090c">
<path d="M-75 69V6h5a70 70 0 1 1 140 0h6v63z"/><path d="M-69 0A69 69 0 0 1 0-63Q-49-55-69 0" fill="#a46543"/><path d="M-51 -41Q-34-60-12-62L18-62Q-6-54-28-31Z" fill="#be8662"/>
<path d="M-44 -36l-36 -35 8 -10 42 34zM-76 21h-54v34h54zM78 24h60v44H74zM-81 3h161v9H-81z"/>
<path d="M-78 3H53M-73 11V44M-129 22h40" stroke="#8d634b"/><path d="M-117 29h6v6h-6zm57-7h7v10h-7zm11 0h6v10h-6z" fill="#ffb55a"/>
<path d="M-149 45v-96m-4 18h8m70 14h-15v59m-60-13h68" stroke="#080c11" stroke-width="2"/><circle cx="-149" cy="-51" r="2.5" fill="#ff9762"/></g></svg>`);
async function output(name, raw, crop) {
  const base = sharp(raw, { raw: { width: W, height: H, channels: 3 } });
  await base
    .clone()
    .webp({ quality: 87 })
    .toFile(dir + name + ".webp");
  if (name === "watch")
    await base
      .clone()
      .resize(1710)
      .webp({ quality: 86 })
      .toFile(dir + "watch-wide.webp");
  await base
    .clone()
    .extract({ left: crop, top: 0, width: 1240, height: H })
    .resize(940)
    .webp({ quality: 84 })
    .toFile(dir + name + "-small.webp");
}
await output(
  "watch",
  await sharp(buf, { raw: { width: W, height: H, channels: 3 } })
    .composite([{ input: dome }])
    .removeAlpha()
    .png()
    .toBuffer()
    .then((data) => sharp(data).removeAlpha().raw().toBuffer()),
  1120,
);
for (let j = 0; j < H; j++)
  for (let i = 0; i < W; i++) {
    const x = i / W,
      y = j / H,
      d = y - 0.412 - 0.62 * (x - 0.5) ** 2,
      k = x - 0.5;
    const sun = Math.hypot(k * 1.875, d);
    const a = exp(-Math.abs(d) * 72) * (0.22 + 0.8 * exp(-k * k * 28)),
      warm = exp(-sun * 10),
      gold = exp(-sun * 36),
      shine = exp(-Math.abs(d) * 430);
    const s = rand() < 0.0015 ? 130 * rand() * sat(-d * 6) * sat(y * 6) : 0;
    let r = 8 + s,
      g = 10 + s,
      b = 13 + s;
    if (d > 0) {
      const t = Math.sqrt(d);
      const h = fb(x * 16, t * 7, 5);
      const n = fb(x * 32 + h * 2, t * 19 + h * 2, 7);
      const clouds = sat((n + h * 0.5 + 0.02) * 2);
      const light =
        exp(-d * 11) * (0.42 + clouds * 0.57) * (0.2 + exp(-k * k * 12));
      r += light * 127;
      g += light * 111;
      b += light * 100;
    }
    put(
      3 * (j * W + i),
      r + 132 * a + 148 * warm + 310 * gold + 112 * shine,
      g + 154 * a + 70 * warm + 196 * gold + 124 * shine,
      b + 176 * a + 19 * warm + 122 * gold + 130 * shine,
    );
  }
await output("limb", buf, 580);
