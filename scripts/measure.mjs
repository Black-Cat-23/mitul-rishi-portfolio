import lighthouse from "lighthouse";
import desktop from "lighthouse/core/config/desktop-config.js";
import { launch } from "chrome-launcher";
import { mkdirSync, writeFileSync } from "node:fs";
const root = process.env.TEST_URL || "http://127.0.0.1:3121";
const out = "artifacts/story-after/";
mkdirSync(out, { recursive: true });
for (const profile of ["desktop", "mobile"]) {
  const chrome = await launch({
    chromeFlags: ["--headless=new", "--disable-extensions", "--no-first-run"],
  });
  try {
    const { lhr } = await lighthouse(
      root,
      {
        port: chrome.port,
        onlyCategories: [
          "performance",
          "accessibility",
          "best-practices",
          "seo",
        ],
        logLevel: "error",
      },
      profile === "desktop" ? desktop : undefined,
    );
    const summary = {
      version: lhr.lighthouseVersion,
      time: lhr.fetchTime,
      url: lhr.finalDisplayedUrl,
      agent: lhr.userAgent,
      throttling: lhr.configSettings.throttling,
      profile: lhr.configSettings.formFactor,
      warnings: lhr.runWarnings,
      scores: Object.fromEntries(
        Object.entries(lhr.categories).map(([k, v]) => [
          k,
          Math.round(v.score * 100),
        ]),
      ),
      metrics: lhr.audits.metrics.details.items[0],
      contrast: lhr.audits["color-contrast"].details?.items?.map(
        ({ node }) => [node?.selector, node?.explanation],
      ),
      issues: Object.values(lhr.audits)
        .filter((a) => a.score !== null && a.score < 0.9)
        .map((a) => [a.id, a.displayValue]),
    };
    writeFileSync(
      out + "lighthouse-" + profile + ".json",
      JSON.stringify(summary, null, 2),
    );
    console.log(profile, summary.scores, summary.issues.slice(0, 12));
  } finally {
    await chrome.kill();
  }
}
