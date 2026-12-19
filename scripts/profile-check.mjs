import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const out = "artifacts/profile/";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const issues = [];
try {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const l = (s) => page.locator(s);
  const wait = (ms) => page.waitForTimeout(ms);
  page.on("pageerror", (e) => issues.push(e.message));
  page.on("response", (r) => {
    if (r.status() > 399) issues.push(r.url());
  });
  const snap = (n) => page.screenshot({ path: out + n + ".png" });
  const jump = async (s) => {
    await l(s)
      .first()
      .evaluate((e) => e.scrollIntoView({ behavior: "instant" }));
    await wait(160);
  };
  await page.goto("http://127.0.0.1:3121/", { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      Array.from(document.images, (i) => {
        i.loading = "eager";
        return i.decode();
      }),
    );
  });
  for (const width of [1440, 639, 390, 360, 768, 1280, 1920]) {
    await page.setViewportSize({
      width,
      height: width === 639 ? 489 : width === 768 ? 1024 : 900,
    });
    for (const id of [
      "about",
      "trajectory",
      "senior",
      "clubs",
      "achievements",
      "iaac",
      "architecture",
      "contact",
    ]) {
      await jump("#" + id);
      if (id === "senior")
        assert(
          Number(
            await l("#trajectory li[aria-hidden] circle").getAttribute("cy"),
          ) > 500,
        );
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        issues.push([width, id, "overflow"]);
      if ([1440, 639, 390].includes(width)) await snap(id + width);
    }
    await jump("#architecture");
    for (const b of await l("#architecture button").all()) {
      await b.click();
      assert.equal(await b.getAttribute("aria-pressed"), "true");
      assert((await l("#architecture li").count()) > 0);
    }
    await l("#architecture button").first().click();
    console.log(width);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await jump("#iaac");
  await l("#iaac a[aria-haspopup]").click();
  await page.keyboard.press("Escape");
  await jump("#work");
  assert(await l("[data-on]").count());
  await wait(440);
  assert.equal(await l("[data-on]").count(), 0);
  await jump("#top");
  await l(".theme").click();
  await wait(300);
  await snap("theme");
  await wait(920);
  assert(await l("html.dark").count());
  await jump("#about");
  await snap("night");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const scan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    for (const v of scan.violations)
      issues.push([v.id, v.nodes.map((n) => n.target)]);
  }
  await l(".theme").click();
  await jump("#about");
  await page.screenshot({ path: out + "phone.png", fullPage: true });
  assert.equal(await l("#about a").count(), 0);
  assert.equal(await l("#architecture li").count(), 32);
  assert.equal(await l("#trajectory article").count(), 8);
  assert.deepEqual(
    await l("#trajectory article").evaluateAll((items) =>
      items.map((item) => item.id),
    ),
    [
      "suhora",
      "gfg",
      "green",
      "robotics",
      "scholar",
      "kota",
      "senior",
      "school",
    ],
  );
  assert.equal(await l("#clubs li").count(), 3);
  assert.equal(await l("#achievements li").count(), 11);
  assert.match(await l("#challenge").innerText(), /AIR 563 among 32,000\+ teams · Top 1\.76%/);
  assert.match(await l("#finalist").innerText(), /12,600,000\+ participants \(top 0\.04%\)/);
  assert.equal(await l("#work .links a").count(), 7);
  assert.equal(await l("#contact .profiles a").count(), 4);
  assert.equal(
    await l("#contact .credit").innerText(),
    "Build with Intentions • @M.R",
  );
} finally {
  console.log(issues);
  fs.writeFileSync(out + "issues.json", JSON.stringify(issues));
  await browser.close();
}
assert.equal(issues.length, 0);
