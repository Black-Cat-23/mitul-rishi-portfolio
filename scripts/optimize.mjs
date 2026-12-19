import sharp from "sharp";
import { writeFileSync } from "node:fs";
for (const [name, width, quality] of [
  ["relief", 740, 77],
  ["transit", 820, 80],
  ["delhi", 640, 80],
]) {
  await sharp("public/" + name + ".webp")
    .resize(width)
    .webp({ quality, alphaQuality: 72 })
    .toFile("public/" + name + "-small.webp");
}
for (const fold of [true, false]) {
  const samples = Array.from({ length: 340 }, (_, i) => {
    const x = i * 2,
      d = fold ? Math.abs(x - 340) : Math.abs(((x + 24) % 225) - 112);
    const y = 45 + (fold ? 86 : 62) / (1 + Math.pow(d / (fold ? 73 : 22), 6));
    return [x, y];
  });
  const dots = samples
    .map(
      ([x, y], i) =>
        "M" +
        x +
        " " +
        (y + Math.sin(i * i) * Math.cos(i * 137) * 22).toFixed(1) +
        "h.1",
    )
    .join("");
  const curve = samples.map(([x, y]) => x + "," + y.toFixed(1)).join(" ");
  writeFileSync(
    "public/" + (fold ? "phase" : "flux") + ".svg",
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 180" fill="none">
 <path d="M0 45H680M0 90H680M0 135H680M115 0V180M340 0V180M565 0V180" stroke="white" opacity=".33" stroke-dasharray="3 5"/>
 <path d="${dots}" stroke="white" stroke-width="3.3" stroke-linecap="round" opacity=".73"/>
 <polyline points="${curve}" stroke="#ff7447" stroke-width="2.6"/></svg>`,
  );
}
