# The Signal Atlas · Living Trajectory

19 December 2026 · [Local production preview](http://127.0.0.1:3121/) · [Desktop](artifacts/story-after/document-1440.png) · [Phone](artifacts/story-after/document-390.png)

## Walkthrough

| Visit | What to try |
| --- | --- |
| [Observer](http://127.0.0.1:3121/#about) | Start with the question about starlight. Use the direct links to the award or engineering chapter. |
| [Trajectory](http://127.0.0.1:3121/#trajectory) | Scroll either way or select 2024, 2025 and 2026. Expand school, campus and competition details, then view the real IAAC certificate. |
| [Internship](http://127.0.0.1:3121/#experience) | Jump to the unchanged Suhora exhibit and open its full case study. |
| [Engineering](http://127.0.0.1:3121/#architecture) | Select a drawing layer or use arrow keys on its named controls. The selected example, case link and broader toolkit change together. |
| [Selected Work](http://127.0.0.1:3121/#work) | Scrub ECLIPSE, simulate a payment timeout and switch AURORA between its ward map and prototype capture. |
| [Closing question](http://127.0.0.1:3121/#beyond) | The question returns to interpreting a dimming star. Continue to the [contact links](http://127.0.0.1:3121/#contact) or copy the email. |

## Preservation

There is no Git repository at the workspace root. The original homepage is backed up in .inspect/home-before-story.txt. All 52 entries in the [original](artifacts/story-before/manifest.json) and [final](artifacts/story-after/manifest.json) SHA-256 manifests match. The manifest covers existing app files outside the composition, component and asset trees, dependencies and content. It checks the shared introduction function and the Selected Work and internship markup independently inside app/page.tsx.

The integration moves the intact Suhora exhibit next to the trajectory and leaves its #experience anchor intact. The protected hero, navigation, project interactions, shader, case pages, global CSS and shared footer files are unchanged. The new homepage-only styles join the closing artwork to the shared footer. A React portal adds email copying during the lifetime of the homepage. Case study footers retain their earlier appearance.

The [18 baseline images](artifacts/story-before/) were taken before the homepage change, with reduced motion to hold the scene stable. [Raw comparisons](artifacts/story-after/comparison.json) retain rendering differences. Moving the sections changed fractional page positions, so seven element crops gained or lost one pixel at the edge. A separate diagnostic capture in the test browser applied a shift below 0.5 px to the preceding new section to match the original pixel grid. All 18 dimensions then matched, with mean absolute differences below 1 per channel on a 0–255 scale. Small rasterization and text edge differences remain. Visual inspection and interaction checks found no change in the protected artwork or controls.

## QA and fixes

- Windows Chrome 159 via Playwright. Production build, TypeScript, ESLint and [route checks](artifacts/story-after/checks.json) passed. Five pages at 1920 × 1080, 1440 × 900, 1280 × 800, 768 × 1024, 390 × 844 and 360 × 800. No detected overflow, clipping of tested controls, missing assets or application errors.
- [Chapter tests](artifacts/story-after/story.json) include 320 × 568, touch emulation, arrow keys, reverse Tab, certificate focus and dismissal, year navigation in both directions, opening the honours archive, changing all four layers, slow wheel increments and fast jumps, JavaScript disabled, reduced motion and dark mode. Clipboard writes were simulated for success and denial so the host clipboard was preserved. The denial path selects the full email. No external message was sent.
- Eleven route and theme axe scans and two expanded-state scans reported no automated violations. Manual review included image contrast, focus outlines and the radio group with its alternate drawing controls. Automated checks alone cannot certify compliance.
- The review identified lost keyboard focus under the year strip, moving topic headings and a sun flare behind text. The final implementation reserves focus space, uses stable radio choices with a shared answer area and places the light 65–134 pixels below the closing copy in the tested stills. Additional tests caught a tablet year highlight, an accessible name mismatch on copy failure and an invisible edge of the rotating artwork intercepting clicks. The dial now ignores pointer events and is clipped to its own bounds. The full route and lab results come from immediately before this CSS-only hit-target fix. The story and preservation suites were repeated afterwards.
- [Review and research](artifacts/assessment/story-direction.md) · [Two-reviewer findings](.impeccable/critique/2026-12-19T11-56-00Z__app-page-tsx.md) · [Fact checks](PROJECT_FACT_CHECK.md).

## Performance

The new chapters add no continuous JavaScript drawing loop. Responsive WebPs and reusable SVGs keep the drawings outside the hydration tree. The observatory artwork is 60 KB on phones, 106 KB for the intermediate crop and 291 KB at full resolution. Extracting the engraved orbit reduced the HTML from 94,794 to 85,452 bytes. The approved WebGL renderer was tested separately in motion.

Lighthouse 13.9.1, local production homepage, one desktop and one simulated mobile sample for the optimized artwork. These numbers describe a lab run. Mobile main-thread work remains the largest performance opportunity.

| Profile | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Desktop](artifacts/story-after/lighthouse-desktop.json) | 99 | 100 | 100 | 100 | 302 ms | 89 ms | 0.0025 |
| [Mobile](artifacts/story-after/lighthouse-mobile.json) | 93 | 100 | 100 | 100 | 1,062 ms | 319 ms | 0.0197 |

Earlier local samples for this iteration measured 89 and 94 on simulated mobile. The preceding observatory release measured 100 and 95 for desktop and mobile. Variability, environment and content differences limit direct comparison. No physical phone, Safari, Firefox, screen reader or field INP measurements were collected. The portfolio remains local. Configure SITE_URL for the intended public origin before publishing.

## Reproduce

Use the production preview described in PRODUCT.md. Run npm run verify, node scripts/story-check.mjs, node scripts/preserve.mjs and npm run measure against it. Default origin is http://127.0.0.1:3121. Set TEST_URL to override. The --baseline switch is reserved for capturing the original release. Earlier observatory evidence remains under artifacts/elevation-after.
