import { chromium } from "playwright";
import fs from "node:fs";
const dir = "artifacts/before-redesign/";
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
for (const slug of [
  "",
  "work/eclipse",
  "work/paymatrix",
  "work/aurora",
  "experience/suhora",
]) {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("http://127.0.0.1:3120/" + slug, { timeout: 100000 });
  await page.waitForTimeout(1400);
  await page.addStyleTag({ content: "nextjs-portal{display:none}" });
  console.log(await page.title());
  await page.screenshot({
    path: dir + (slug.split("/")[1] || "home") + "-full.png",
    fullPage: true,
  });
  if (!slug) {
    for (const [width, height] of [
      [1440, 1000],
      [1280, 800],
      [390, 844],
      [360, 800],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(250);
      await page.screenshot({ path: dir + "home-" + width + ".png" });
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
    if (await page.locator("#work").count())
      await page.locator("#work").screenshot({ path: dir + "work.png" });
  }
}
await browser.close();
