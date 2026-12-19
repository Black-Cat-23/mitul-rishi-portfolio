// Offline print plates. Generate at 3x so the fine hatching survives downsampling.
import sharp from "sharp";
import fs from "node:fs";
let seed = 115;
function rand() {
  seed = (16807 * seed) % 2147483647;
  return seed / 2147483647;
}
const { sin, cos, abs, pow, max, min, hypot, exp, floor } = Math;
const clamp = (t) => max(0, min(1, t));
const mix = (a, b, t) => a + (b - a) * t;
const grid = Float32Array.from({ length: 512 * 512 }, () => rand() * 2 - 1);
const at = (x, y) => grid[(x & 511) + ((y & 511) << 9)];
function noise(x, y) {
  const i = floor(x),
    j = floor(y);
  let u = x - i,
    v = y - j;
  u *= u * (3 - 2 * u);
  v *= v * (3 - 2 * v);
  return mix(
    mix(at(i, j), at(i + 1, j), u),
    mix(at(i, j + 1), at(i + 1, j + 1), u),
    v,
  );
}
function canvas(w, h) {
  const pixels = Buffer.alloc(w * h * 4);
  return {
    dot(x, y, r, g, b, a = 255) {
      if (y < 0 || y >= h || x < 0 || x >= w) return;
      let i = 4 * (floor(y) * w + floor(x));
      pixels[i] = min(255, max(0, r));
      pixels[i + 1] = min(255, max(0, g));
      pixels[i + 2] = min(255, max(0, b));
      pixels[i + 3] = min(255, max(0, a));
    },
    save: (name, quality = 90) =>
      sharp(pixels, { raw: { width: w, height: h, channels: 4 } })
        .resize(name === "relief" ? 1540 : w)
        .webp({ quality, alphaQuality: 85 })
        .toFile("public/" + name + ".webp"),
  };
}
function altitude(x, z) {
  const u =
    x + z * 0.23 - 20 + 19 * noise(x / 62, z / 68) + 6 * noise(x / 20, z / 30);
  const v = z + 17 * noise(x / 82 + 4, z / 63) + 3 * noise(x / 21 + 8, z / 14);
  let h = max(
    0,
    236 - hypot((u - 326) * 1.16, (v - 100) * 1.52),
    163 - hypot((u - 212) * 1.21, (v - 151) * 1.35),
    158 - hypot((u - 462) * 1.25, (v - 163) * 1.45),
    99 - hypot((u - 118) * 1.04, (v - 211) * 1.75),
    87 - hypot((u - 538) * 1.13, (v - 203) * 1.27),
  );
  let t = 0,
    f = 1 / 65,
    amp = 64;
  for (let i = 0; i < 8; i++) {
    t += (0.34 - abs(noise((u + v * 0.47) * f, v * f * 0.69))) * amp;
    f *= 2.09;
    amp *= 0.54;
  }
  return max(0, h + t * clamp(h / 75));
}
const land = canvas(2100, 1500);
const prev = new Float32Array(2100);
for (let j = 0; j <= 1470; j++) {
  const z = j / 4;
  let left = 0;
  for (let i = 0; i < 2100; i++) {
    const x = i / 3,
      d = (x - 342) / 352;
    const edge = clamp((1 - d * d) * 3);
    const front = clamp((z - 213) / 106);
    const wave =
      (19 * sin(x * 0.023 + z * 0.018) +
        12 * cos(x * 0.012 - z * 0.02) +
        12 * sin(z * 0.065 + x * 0.008)) *
      edge;
    const h = altitude(x, z) * (1 - front) + wave * front;
    const y = 3 * (313 + (z - 120) * 0.59 - h * 0.83 - 52 * front * d * d);
    const a = prev[i],
      rise = a - y,
      slope = y - left;
    prev[i] = left = y;
    if (!j || !edge) continue;
    const fade = clamp((z - 158 + 15 * sin(x * 0.025)) / 114);
    if (h < 1 && z < 199) continue;
    const shade = clamp(
      0.36 + 0.41 * slope + 0.17 * rise + 0.2 * noise(x / 10, z / 14),
    );
    const line = j % 20 < 3;

    for (let k = floor(min(a, y)); k <= max(a, y); k++) {
      const grain = rand();
      const ink = clamp(
        (shade - 0.26) * 1.37 +
          0.23 * noise(x / 2, z / 4) +
          0.58 * grain -
          0.18,
      );
      const tone = mix(ink, ink > grain ? 1 : 0, 0.53);
      const c = line && fade > 0.4 ? 0.83 : (1 - fade * 0.93) * tone;
      const alpha = clamp(edge * min(1, (368 - z) / 40));
      if (fade === 1 && line && k > y + 2) continue;
      land.dot(i, k, 248 - 231 * c, 247 - 215 * c, 242 - 209 * c, 255 * alpha);
    }
  }
}
await land.save("relief", 84);
const eclipse = canvas(1800, 1200);
for (let j = 0; j < 1200; j++)
  for (let i = 0; i < 1800; i++) {
    let x = (i - 930) / 398,
      y = (j - 585) / 398,
      r = hypot(x, y),
      a = Math.atan2(y, x);
    const n =
      noise(x * 2, y * 2) +
      noise(x * 6, y * 6) * 0.4 +
      noise(x * 21, y * 21) * 0.2 +
      noise(x * 70, y * 70) * 0.1;
    const grain = rand();
    let ray = 0;
    for (let k = 1; k < 300; k *= 2.23)
      ray += noise(cos(a) * k * 3, sin(a) * k * 3 + r * 2) / pow(k, 0.42);
    let b = exp(-(r - 1) * 4) * (1 + 0.56 * ray + 0.3 * n);
    let rim = exp(-abs(r - 1) * 200);
    let flare = exp(-hypot(x + 0.65, y + 0.76) * 6);
    let star = grain > 0.9993 ? rand() * 0.8 : 0;
    let v =
      r < 1
        ? 0.014 + 0.018 * n + 0.02 * grain
        : 0.04 +
          0.044 * n +
          0.037 * grain +
          0.25 * b +
          0.57 * exp(-(r - 1) * 33) +
          star;
    v += rim + flare * 1.52;
    eclipse.dot(
      i,
      j,
      v * 248 + flare * 86,
      v * 252,
      v * 255 + (r < 1 ? 4 : 8) + 18 * b * (r >= 1),
    );
  }
await eclipse.save("transit", 87);
const grain = canvas(112, 112);
for (let j = 0; j < 112; j++)
  for (let i = 0; i < 112; i++) grain.dot(i, j, 20, 23, 20, rand() * 50);
await grain.save("grain");
if (
  fs.existsSync("../AURORA_India_Innovates/backend/uploads/Delhi_Wards.geojson")
) {
  const { features } = JSON.parse(
    fs.readFileSync(
      "../AURORA_India_Innovates/backend/uploads/Delhi_Wards.geojson",
    ),
  );
  const polygons = features.flatMap(({ geometry: g }) =>
    g.type === "Polygon" ? [g.coordinates] : g.coordinates,
  );
  const coords = polygons.flat(2);
  const bounds = [0, 1].map((i) =>
    coords.reduce(([lo, hi], p) => [min(lo, p[i]), max(hi, p[i])], [90, 0]),
  );
  console.log(features.length, bounds);
  const points = polygons.map((p) =>
    p
      .map(
        (ring) =>
          "M" +
          ring
            .map(([x, y]) =>
              [(x - bounds[0][0]) * 1610, (bounds[1][1] - y) * 1836]
                .map(Math.round)
                .join(","),
            )
            .join(" ") +
          "Z",
      )
      .join(""),
  );
  const map =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1440" viewBox="-45 -15 1010 915">' +
    points
      .map(
        (d, i) =>
          '<path d="' +
          d +
          '" stroke="#eef1d5" stroke-width="1.2" fill="#154139" fill-opacity="' +
          (0.55 + (0.43 * (i % 7)) / 7) +
          '"/>',
      )
      .join("") +
    "</svg>";
  await sharp(Buffer.from(map))
    .resize(1100)
    .webp({ quality: 85 })
    .toFile("public/delhi.webp");
}
