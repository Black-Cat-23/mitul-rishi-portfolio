import sharp from "sharp";
let seed = 450;
const grain = Float32Array.from(
  { length: 512 * 512 },
  () => (seed = (16807 * seed) % 2147483647) / 2147483647,
);
const at = (x, y) => grain[(x & 511) + (y & 511) * 512];
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = x - i,
    v = y - j;
  return (
    (1 - u) * ((1 - v) * at(i, j) + v * at(i, j + 1)) +
    u * ((1 - v) * at(i + 1, j) + v * at(i + 1, j + 1))
  );
}
function fbm(x, y) {
  let total = 0,
    a = 0.4;
  for (let k = 0; k < 9; k++) {
    total += noise(x, y) * a;
    [x, y] = [x * 1.85 - y * 0.95, y * 1.85 + x * 0.95];
    a *= 0.6;
  }
  return total;
}
const size = 980,
  pixels = Buffer.alloc(size * size);
for (let j = 0; j < size; j++)
  for (let i = 0; i < size; i++) {
    const x = i / 100,
      y = j / 100,
      f = fbm(x, y);
    const v = fbm(4 * x + 5 * f, y * 10 - 9 * f);
    pixels[j * size + i] = Math.min(
      255,
      Math.max(0, 188 + (v - 0.5) * 410 + (f - 0.5) * 133 + at(i, j) * 43),
    );
  }
await sharp(pixels, { raw: { width: size, height: size, channels: 1 } })
  .resize(640)
  .webp({ quality: 72 })
  .toFile("public/surface.webp");
