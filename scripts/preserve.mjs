import { chromium } from "playwright";
import fs from "node:fs";
import crypto from "node:crypto";
import sharp from "sharp";
import assert from "node:assert/strict";
const root = process.env.TEST_URL || "http://127.0.0.1:3121";
const before = process.argv.includes("--baseline");
const base = "artifacts/story-before/",
  out = before ? base : "artifacts/story-after/";
fs.mkdirSync(out, { recursive: true });
const hashes = {};
function hash(k, b) {
  hashes[k] = crypto.createHash("sha256").update(b).digest("hex");
}
function walk(dir) {
  for (const file of fs.readdirSync(dir)) {
    const path = dir + "/" + file;
    if (["app/page.tsx", "components/story", "public/story"].includes(path))
      continue;
    if (fs.statSync(path).isDirectory()) walk(path);
    else hash(path, fs.readFileSync(path));
  }
}
for (const dir of ["app", "components", "public", "content"]) walk(dir);
for (const file of ["package.json", "package-lock.json"])
  hash(file, fs.readFileSync(file));
const code = fs.readFileSync("app/page.tsx", "utf8").replaceAll("\r", "");
for (const [name, pattern] of [
  ["intro", /function Intro[\s\S]+?(?=export default)/],
  ["work", /<section id="work"[\s\S]+?<\/section>/],
  ["internship", /<section id="experience"[\s\S]+?<\/section>/],
])
  hash(name, code.match(pattern)[0]);
fs.writeFileSync(out + "manifest.json", JSON.stringify(hashes, null, 2));
if (!before)
  assert.deepEqual(hashes, JSON.parse(fs.readFileSync(base + "manifest.json")));
const sizes = [
  [1440, 900],
  [390, 844],
  [1920, 1080],
  [1280, 800],
  [768, 1024],
  [360, 800],
];
const browser = await chromium.launch({ channel: "chrome" });
const results = [];
// Native element screenshots enclose fractional page bounds in whole pixels.
// Also compare an isolated capture at the original subpixel offset so new
// chapter heights do not turn rounding into a full row of false positives.
function compare(a, b) {
  let changed = 0,
    large = 0,
    difference = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const delta = Math.abs(a[i] - b[i]);
    if (delta) changed++;
    if (delta > 15) large++;
    difference += delta;
  }
  return {
    changed,
    large,
    meanChannelDifference: difference / Math.min(a.length, b.length),
    sameSize: a.length === b.length,
  };
}
try {
  for (const [width, height] of sizes) {
    const p = await browser.newPage({
      viewport: { width, height },
      reducedMotion: "reduce",
    });
    await p.goto(root, { waitUntil: "networkidle" });
    await p.evaluate(() => document.fonts.ready);
    for (const [key, sel] of [
      ["hero", ".arrival"],
      ["work", "#work"],
      ["internship", "#experience"],
    ]) {
      const file = key + "-" + width + ".png";
      const el = p.locator(sel);
      await el.evaluate((e) =>
        e.scrollIntoView({ behavior: "instant", block: "start" }),
      );
      await el.evaluate(async (e) =>
        Promise.all(
          [...e.querySelectorAll("img")].map((i) => {
            i.loading = "eager";
            return i.decode();
          }),
        ),
      );
      await p.waitForTimeout(160);
      await el.screenshot({ path: out + file, animations: "disabled" });
      if (!before) {
        const a = await sharp(base + file)
            .raw()
            .toBuffer(),
          b = await sharp(out + file)
            .raw()
            .toBuffer();
        const record = {
          file,
          raw: compare(a, b),
          heightDifference: (b.length - a.length) / 3 / width,
        };
        if (key !== "hero") {
          const offset = await el.evaluate((node) => {
            const desired =
              document.querySelector(".arrival").getBoundingClientRect()
                .height +
              (node.id === "experience"
                ? document.querySelector("#work").getBoundingClientRect().height
                : 0);
            const y = node.getBoundingClientRect().top + scrollY;
            const fraction = desired - y - Math.round(desired - y);
            node.previousElementSibling.style.marginBottom = fraction + "px";
            node.scrollIntoView({ behavior: "instant", block: "start" });
            return fraction;
          });
          const registered = await el.screenshot({ animations: "disabled" });
          record.aligned = {
            offset,
            ...compare(a, await sharp(registered).raw().toBuffer()),
          };
          await el.evaluate((node) =>
            node.previousElementSibling.style.removeProperty("margin-bottom"),
          );
        }
        results.push(record);
        console.log(
          file,
          record.heightDifference,
          record.raw.meanChannelDifference.toFixed(4),
          record.aligned?.meanChannelDifference.toFixed(4),
        );
      }
    }
    await p.close();
  }
} finally {
  await browser.close();
}
if (!before)
  fs.writeFileSync(out + "comparison.json", JSON.stringify(results, null, 2));
