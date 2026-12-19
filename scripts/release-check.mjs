import assert from "node:assert/strict";
import { chromium } from "playwright";

const root = new URL(process.env.TEST_URL || "http://127.0.0.1:3121");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ javaScriptEnabled: false });
  const sitemap = await page.request.get(new URL("/sitemap.xml", root).href);
  assert.equal(sitemap.status(), 200);
  const urls = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1]),
  );
  assert.equal(
    urls.length,
    5,
    "Set SITE_URL or VERCEL_PROJECT_PRODUCTION_URL at build time",
  );
  const robots = await page.request.get(new URL("/robots.txt", root).href);
  assert((await robots.text()).includes(urls[0].origin + "/sitemap.xml"));
  const titles = new Set();
  const projects = new Map();
  const images = new Set();
  const links = (selector) =>
    page.locator(selector).evaluateAll((els) => els.map((el) => el.href));
  for (const url of urls) {
    const response = await page.goto(new URL(url.pathname, root).href);
    assert.equal(response.status(), 200);
    assert.equal(response.headers()["x-content-type-options"], "nosniff");
    assert.equal(
      new URL(await page.locator("link[rel=canonical]").getAttribute("href"))
        .href,
      url.href,
    );
    const title = await page.title();
    assert(title.includes("Mitul Rishi"));
    assert(!titles.has(title));
    titles.add(title);
    assert(
      (await page.locator("meta[name=description]").getAttribute("content"))
        .length > 40,
    );
    const image = new URL(
      await page.locator('meta[property="og:image"]').getAttribute("content"),
    );
    assert.equal(image.origin, url.origin);
    images.add(image.pathname + image.search);
    if (url.pathname === "/") {
      for (const section of [".mapping", ".observing", ".routing"]) {
        const path = await page
          .locator(section + " .read")
          .getAttribute("href");
        const refs = await links(section + " .links a");
        assert.equal(refs.length, section === ".routing" ? 1 : 3);
        assert(refs.every((ref) => ref.startsWith("https://")));
        projects.set(path, refs);
      }
    } else if (url.pathname.startsWith("/work/")) {
      assert.deepEqual(
        await links(".study .links a"),
        projects.get(url.pathname),
      );
    }
    console.log(url.pathname, title);
  }
  for (const image of images) {
    const response = await page.request.get(new URL(image, root).href);
    assert.equal(response.status(), 200);
    assert(response.headers()["content-type"].startsWith("image/"));
  }
  console.log(
    "Sitemap, robots, canonical URLs, share images and project links passed.",
  );
} finally {
  await browser.close();
}
