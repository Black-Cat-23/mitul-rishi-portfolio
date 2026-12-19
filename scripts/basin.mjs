// Conceptual drainage texture, generated entirely from a synthetic height field.
import sharp from "sharp";
const size = 820;
let seed = 101;
const grid = Float32Array.from(
  { length: 256 ** 2 },
  () => (seed = (16807 * seed) % 2147483647) / 2147483647 - 0.5,
);
const read = (x, y) => grid[(x & 255) + (y & 255) * 256];
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y);
  let a = x - i,
    b = y - j;
  a = a * a * (3 - 2 * a);
  b = b * b * (3 - 2 * b);
  return (
    (1 - a) * ((1 - b) * read(i, j) + b * read(i, j + 1)) +
    a * ((1 - b) * read(i + 1, j) + b * read(i + 1, j + 1))
  );
}
function fbm(x, y) {
  let h = 0,
    v = 1;
  for (let i = 0; i < 9; i++) {
    h += v * noise(x, y);
    [x, y] = [x * 1.83 - y * 0.92, x * 0.92 + y * 1.83];
    v *= 0.56;
  }
  return h;
}
const layer = Buffer.alloc(size * size * 3);
const height = new Float32Array(size * size);
const channel = new Float32Array(size * size);
for (let j = 0; j < size; j++)
  for (let i = 0; i < size; i++) {
    const x = i / size,
      y = j / size,
      k = i + j * size;
    const d = fbm(x * 4, y * 3),
      q = fbm(x * 7 + d, y * 6 + d);
    const river =
      x -
      0.5 +
      0.16 * Math.sin(y * 9) +
      0.1 * Math.sin(15 * y) +
      d * 0.075 +
      q * 0.023;
    const w = 0.018 + 0.02 * y + 0.006 * Math.sin(y * 24);
    const a = Math.abs(river) / w;
    channel[k] = a;
    height[k] =
      Math.min(1, Math.pow(a * 0.153, 1.5)) *
        (0.72 - Math.abs(fbm(x * 4 + d, y * 4 + q)) * 0.76) +
      q * 0.13;
  }
for (let j = 0; j < size; j++)
  for (let i = 0; i < size; i++) {
    const k = i + j * size,
      h = height[k],
      a = channel[k];
    const light = Math.max(
      -0.7,
      Math.min(0.8, (h - height[Math.max(0, k - size)]) * 22),
    );
    const grain = read(i, j);
    let tone = Math.min(
      1,
      Math.max(0.05, 0.33 + 0.46 * h + light + grain * 0.2),
    );
    if (Math.cos(h * 99) > 0.96) tone += 0.14;
    const values =
      a < 1
        ? [18, 74 + 24 * a, 88 + 22 * a]
        : a < 1.09
          ? [203, 190, 147]
          : [40 + tone * 190, 69 + tone * 165, 62 + tone * 140];
    values.forEach((v, index) => (layer[3 * k + index] = Math.min(255, v)));
  }
await sharp(layer, { raw: { width: size, height: size, channels: 3 } })
  .resize(600)
  .webp({ quality: 70 })
  .toFile("public/basin.webp");
