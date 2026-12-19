// Four cutaway projections. Paths are grouped into reusable motifs to keep payloads small.
import fs from "node:fs";
for (let n = 0; n < 4; n++) {
  const project = (x, y, z = 0) =>
    Math.round(380 + 335 * (x - y)) + " " + Math.round(43 + 174 * (x + y) - z);
  const poly = (pts, extra = "") =>
    '<path d="M' +
    pts.map((a) => project(...a)).join("L") +
    '" ' +
    extra +
    "/>";
  const dot = (x, y, r) => {
    const [a, b] = project(x, y).split(" ");
    return (
      '<circle cx="' +
      a +
      '" cy="' +
      b +
      '" r="' +
      r +
      '" fill="currentColor"/>'
    );
  };
  let art = "";
  if (n === 0) {
    for (let i = 1; i < 24; i++) {
      const t = i / 24;
      art +=
        poly([
          [0, t],
          [1, t],
        ]) +
        poly([
          [t, 0],
          [t, 1],
        ]);
    }
    for (let i = 1; i < 8; i++)
      for (let j = 1; j < 8; j++) art += dot(i / 8, j / 8, 2.6);
  } else if (n === 1) {
    for (let j = 0; j <= 37; j++) {
      const y = j / 37;
      const wave = Array.from({ length: 66 }, (_, i) => {
        const x = i / 65,
          w = Math.sin(x * 3.14159) * Math.sin(y * 3.14159);
        return [
          x,
          y,
          w *
            (75 * Math.sin(7 * x + 3 * y) + 52 * Math.sin(11 * y - 2 * x) + 60),
        ];
      });
      art += poly(wave, 'fill="#181919" stroke-width="1.7"');
    }
  } else if (n === 2) {
    for (let j = 0; j < 4; j++) {
      const t = 0.115 + j * 0.215;
      for (let k = 0; k < 6; k++) {
        const a = 0.12 + 0.052 * k,
          z = t + k * 0.016;
        art += poly([
          [a, 0],
          [a, z],
          [a + 0.14, z],
          [a + 0.14, z + 0.05],
          [0.7 + k * 0.04, z + 0.05],
          [0.7 + k * 0.04, 1],
        ]);
      }
      art += dot(0.12, t, 7) + dot(0.9, t + 0.13, 6);
    }
  } else {
    const rect = (x, y, w, h) =>
      poly([
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
        [x, y],
      ]);
    art += rect(0.1, 0.1, 0.8, 0.8) + rect(0.15, 0.2, 0.35, 0.43);
    for (let i = 0; i < 10; i++)
      art += poly([
        [0.56, 0.2 + i * 0.045],
        [0.82 - (i % 3) * 0.05, 0.2 + i * 0.045],
      ]);
    for (let i = 0; i < 6; i++)
      art += poly([
        [0.15, 0.71 + i * 0.023],
        [0.83, 0.71 + i * 0.023],
      ]);
    for (let i = 1; i < 7; i++)
      art += dot(0.15 + i * 0.045, 0.4 + Math.sin(i) * 0.1, 6);
  }
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 440" fill="none" color="#ffc18b" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round">' +
    poly(
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
        [0, 0],
      ],
      'fill="#211d19" fill-opacity=".92" stroke-width="2"',
    ) +
    art +
    poly([
      [0, 1, -9],
      [1, 1, -9],
      [1, 0, -9],
    ]) +
    dot(1, 1, 5) +
    dot(0, 1, 5) +
    dot(1, 0, 5) +
    "</svg>";
  fs.writeFileSync("public/story/layer-" + n + ".svg", svg);
}

// Keep the fine lines outside the HTML and React hydration tree.
const rings = Array.from({ length: 54 }, (_, i) => {
  const t = i / 53;
  return (
    '<ellipse cx="270" cy="270" rx="' +
    (245 - t * 42).toFixed(2) +
    '" ry="' +
    (125 + t * 54).toFixed(2) +
    '" opacity="' +
    (0.22 + 0.48 * t).toFixed(3) +
    '" transform="rotate(' +
    (-54 + t * 137).toFixed(2) +
    ' 270 270)"/>'
  );
});
fs.writeFileSync(
  "public/story/orbits.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 540" stroke="white" stroke-width=".85" fill="none">' +
    rings.join("") +
    "</svg>",
);
