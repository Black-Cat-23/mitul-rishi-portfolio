import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const root = process.env.TEST_URL || "http://127.0.0.1:3121";
const out = "artifacts/story-after/";
mkdirSync(out, { recursive: true });
const paths = [
  "/",
  "/work/eclipse",
  "/work/paymatrix",
  "/work/aurora",
  "/experience/suhora",
];
const sizes = [
  [1920, 1080],
  [1440, 900],
  [1280, 800],
  [768, 1024],
  [390, 844],
  [360, 800],
];
const browser = await chromium.launch({ channel: "chrome" });
const problems = [],
  report = [],
  links = new Set();
const check = (ok, detail) => {
  if (!ok) {
    problems.push(detail);
    console.error(detail);
  }
};
const context = await browser.newContext();
const p = await context.newPage();
p.setDefaultTimeout(6500);
p.on("console", (m) => {
  if (m.type() === "error") check(false, m.text().slice(0, 190));
});
p.on("pageerror", (e) => check(false, e.message));
p.on("response", (r) => {
  if (r.status() >= 400) check(false, r.status() + " " + r.url());
});
p.on("requestfailed", (r) => {
  if (!r.failure().errorText.includes("ABORTED"))
    check(false, r.url() + " " + r.failure().errorText);
});
async function axe(label) {
  const scan = await new AxeBuilder({ page: p })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  report.push({
    label,
    passes: scan.passes.length,
    review: scan.incomplete.map((i) => i.id),
    violations: scan.violations.map((v) => v.id),
  });
  for (const issue of scan.violations)
    check(false, [
      label,
      issue.id,
      issue.nodes.map((n) => n.target),
      issue.nodes[0].failureSummary,
    ]);
}
const shot = (name, fullPage = false) =>
  p.screenshot({ path: out + name + ".png", fullPage, animations: "disabled" });
const btn = (name) => p.getByRole("button", { name, exact: true });
try {
  for (const path of paths) {
    const id = path.split("/")[2] || "home";
    await p.setViewportSize({ width: 1440, height: 900 });
    assert.equal(
      (await p.goto(root + path, { waitUntil: "networkidle" })).status(),
      200,
    );
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((x) => {
          x.loading = "eager";
          return x.decode();
        }),
      );
    });
    assert.equal(await p.locator("h1").count(), 1);
    const snapshot = await p.locator("body").ariaSnapshot();
    writeFileSync(out + id + ".yml", snapshot);
    for (const url of await p
      .locator("a")
      .evaluateAll((list) => list.map((a) => a.getAttribute("href")))) {
      links.add(url);
      check(url && url !== "#", url);
      if (url.startsWith("#") || (id === "home" && url.startsWith("/#")))
        check(await p.locator(url.replace("/", "")).count(), url);
    }
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(460);
      const geometry = await p.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        clipped: [
          ...document.querySelectorAll("h1,h2,h3,.switch,.brand,.intro,button"),
        ]
          .filter((e) => e.scrollWidth > e.clientWidth + 2)
          .map((e) => e.innerText),
        empty: [...document.querySelectorAll("section,figure")].filter(
          (e) => !e.offsetHeight,
        ).length,
      }));
      check(!geometry.overflow && !geometry.clipped.length && !geometry.empty, [
        id,
        width,
        geometry,
      ]);
      if (id === "home") {
        await shot(id + "-" + width);
        if (width === 1440) {
          for (const [name, selector] of Object.entries({
            eclipse: ".observing",
            paymatrix: ".routing",
            aurora: ".mapping",
            suhora: "#experience",
          })) {
            await p.locator(selector).screenshot({
              path: out + name + "-exhibit.png",
              animations: "disabled",
            });
          }
          await p.evaluate(() =>
            window.scrollTo({ top: 0, behavior: "instant" }),
          );
        }
      }
      if (width === 1440 || width === 390 || width === 768) {
        // Resizing can swap picture sources after the initial decode.
        await p.evaluate(() =>
          Promise.all([...document.images].map((i) => i.decode())),
        );
        await shot(id + "-" + width + "-full", true);
      }
      if (width === 1440 || width === 360) await axe(id + "-" + width);
      for (const b of await p.locator(".explorer button").all()) {
        await b.focus();
        await p.keyboard.press("Enter");
        await p.waitForTimeout(65);
        check(
          (await b.getAttribute("aria-pressed")) === "true",
          id + " toggle " + (await b.innerText()),
        );
        check(
          await p.evaluate(
            () => document.documentElement.scrollWidth === innerWidth,
          ),
          id + " overflow after toggle",
        );
        if (id !== "home" && width === 390)
          await p.locator(".explorer").screenshot({
            path:
              out +
              id +
              "-" +
              (await b.innerText()).replaceAll(" ", "-") +
              ".png",
            animations: "disabled",
          });
        if (id === "home" && width === 1440)
          await shot("field-" + (await b.innerText()).toLowerCase());
      }
      if (id !== "home") await p.locator(".explorer button").first().click();
      await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await p.waitForTimeout(300);
    }
    console.log(id, "checked");
  }

  await p.setViewportSize({ width: 1440, height: 900 });
  await p.goto(root, { waitUntil: "networkidle" });
  await p.mouse.move(220, 340);
  await p.waitForTimeout(500);
  const render = await p.evaluate(async () => {
    const c = document.querySelector("canvas"),
      gl = c.getContext("webgl2");
    const device = gl?.getExtension("WEBGL_debug_renderer_info");
    const start = performance.now();
    let frames = 0;
    await new Promise((resolve) => {
      function tick() {
        frames++;
        if (performance.now() - start < 1800) requestAnimationFrame(tick);
        else resolve();
      }
      requestAnimationFrame(tick);
    });
    return {
      renderer: device
        ? gl.getParameter(device.UNMASKED_RENDERER_WEBGL)
        : "unavailable",
      live: c.style.opacity === "1",
      width: c.width,
      height: c.height,
      rafPerSecond: Math.round((frames * 1000) / (performance.now() - start)),
      glError: gl?.getError(),
    };
  });
  console.log(render);
  writeFileSync(out + "renderer.json", JSON.stringify(render, null, 2));
  await shot("motion-left");
  await p.mouse.move(1310, 260, { steps: 10 });
  await p.waitForTimeout(490);
  await shot("motion-right");
  for (const name of ["earth", "systems", "orbit"]) {
    await btn("Next scene").click();
    await p.waitForTimeout(830);
    assert(
      (await p.locator(".counter").innerText()).toLowerCase().includes(name),
    );
    await shot("scene-" + name);
  }
  await btn("Previous scene").press("Enter");
  await btn("Next scene").press("Enter");
  await btn("Pause motion").click();
  await btn("Resume motion").click();
  const slider = p.getByRole("slider");
  await slider.focus();
  await slider.press("Home");
  assert.equal(
    await slider.getAttribute("aria-valuetext"),
    "Clear of the star",
  );
  await slider.press("ArrowRight");
  assert.equal(await slider.inputValue(), "1");
  await btn("Inject timeout").click();
  await p.waitForTimeout(400);
  await p.locator(".circuit").screenshot({ path: out + "timeout.png" });
  assert.equal(
    await btn("Reset simulation").getAttribute("aria-pressed"),
    "true",
  );
  await btn("Reset simulation").click();
  await btn("Dashboard").click();
  await p.waitForTimeout(660);
  assert(await p.locator(".capture").isVisible());
  await p.locator(".mapping").screenshot({ path: out + "city-demo.png" });
  await btn("Ward map").click();
  await p.locator('#experience a[href="/experience/suhora"]').click();
  await p.waitForURL("**/experience/suhora");
  await p.goBack();
  await p.waitForURL(root + "/");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.setViewportSize({ width: 360, height: 800 });

  await p.goto(root, { waitUntil: "networkidle" });
  await p.evaluate(() => {
    document.activeElement?.blur();
  });
  await p.keyboard.press("Tab");
  assert.equal(await p.locator(":focus").innerText(), "Skip to content");
  await btn("Menu").click();
  await p.keyboard.press("Escape");
  assert.equal(await btn("Menu").getAttribute("aria-expanded"), "false");
  await btn("Menu").click();
  await p.getByRole("link", { name: "About", exact: true }).click();
  await p.waitForURL("**/#about");
  await p.locator(".contact").click();
  await p.waitForURL("**/#contact");
  const email = p.locator('a[href^="mailto:"]');
  assert.equal(
    await email.getAttribute("href"),
    "mailto:mitulrishi.work@gmail.com",
  );
  await p.locator(".descend").click();
  await p.waitForURL("**/#work");
  await p.locator("#work .read").first().click();
  await p.waitForURL("**/work/eclipse");
  for (const path of paths.slice(2)) {
    await p.locator(".next").click();
    await p.waitForURL("**" + path);
  }
  await p.locator(".back").click();
  await p.waitForURL("**/#experience");
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.getByRole("link", { name: "Work", exact: true }).click();
  await p.waitForURL("**/#work");
  await btn("Next scene").click();
  assert.equal(
    await p
      .locator(".universe picture")
      .evaluate((e) => getComputedStyle(e).animationName),
    "none",
  );
  assert.equal(
    await p
      .locator(".counter")
      .innerText()
      .then((t) => t.toLowerCase().includes("earth")),
    true,
  );
  await btn("Previous scene").click();
  await btn("Toggle color theme").click();
  await p.goto(root, { waitUntil: "networkidle" });
  assert.equal(await p.locator("html.dark").count(), 1);
  await shot("dark");
  await axe("home-dark");
  await btn("Toggle color theme").click();
  await shot("reduced-motion");
  for (const width of [390, 768]) {
    const phone = await browser.newPage({
      isMobile: true,
      hasTouch: true,
      viewport: { width, height: width === 390 ? 844 : 1024 },
    });
    await phone.goto(root, { waitUntil: "networkidle" });
    await phone.screenshot({
      path: out + "touch-" + width + ".png",
      animations: "disabled",
    });
    await phone.getByRole("button", { name: "Next scene" }).tap();
    assert(
      (await phone.locator(".counter").innerText())
        .toLowerCase()
        .includes("earth"),
    );
    await phone.getByRole("button", { name: "Inject timeout" }).tap();
    assert(
      await phone.getByRole("button", { name: "Reset simulation" }).isVisible(),
    );
    await phone.close();
  }
  const staticPage = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 1000 },
  });
  await staticPage.goto(root, { waitUntil: "networkidle" });
  assert(
    await staticPage
      .locator(".universe img")
      .evaluate((img) => img.complete && img.naturalWidth > 0),
  );
  await staticPage.screenshot({ path: out + "static.png" });
  const missing = await staticPage.goto(root + "/missing-page-test");
  assert.equal(missing.status(), 404);
  await staticPage.close();
  console.log("Navigation, keyboard, theme, CTA, reduced motion checked");
} finally {
  writeFileSync(
    out + "checks.json",
    JSON.stringify(
      { sizes, paths, links: [...links], axe: report, problems },
      null,
      2,
    ),
  );
  await browser.close();
}
assert.equal(problems.length, 0);
