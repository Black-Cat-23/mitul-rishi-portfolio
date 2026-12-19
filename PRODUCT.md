# Mitul Rishi · The Signal Atlas

An interactive portfolio for engineering leads, scientific ML teams and recruiters. Visitors should be able to identify Mitul as an IIIT Kota student, inspect a concrete engineering decision and follow the evidence or make contact.

The homepage's Earth, Orbit and Systems plates introduce three dimensions of work. The reading path moves through /work/eclipse, /work/paymatrix, /work/aurora and /experience/suhora, alongside the method, selected recognition, bio, tools and campus work. Consult PROJECT_FACT_CHECK.md before changing claims. Keep demonstrations distinct from evaluations and do not ship internal files.

## Local development

Use Node 24 and npm ci, then npm run dev. For a production preview use npm run build and npm run start -- --hostname 127.0.0.1 --port 3121. Set SITE_URL before building to generate absolute canonical, share and sitemap URLs. The QA build used http://127.0.0.1:3121. Replace that with the actual origin for deployment. When unset, canonical and sitemap entries are omitted and Next may use its localhost fallback for the share image.

With Chrome installed and the production preview running, npm run verify writes screenshots, accessibility trees and axe summaries. npm run measure benchmarks the homepage. Set TEST_URL to override the test origin. scripts/baseline.mjs was used only with the original site on port 3120. Do not rerun it against the replacement when preserving historical captures.

## Current elevation pass

The opening now features the interactive observatory, with Orbit, Earth and Systems scenes. Its source is public/observatory.frag, components/hero/renderer.ts and SignalField.tsx. Recreate the static fallbacks with node scripts/posters.mjs and installed Chrome. Use scripts/surface.mjs and scripts/basin.mjs for the corresponding offline textures. No shader build tool or external asset server required.

The project-showcase components live in components/Showcase.tsx. The story pages provide attributed résumé measurements through components/Findings.tsx. The observatory release is archived in artifacts/elevation-after.

## Living Trajectory

The homepage connects the observatory to #about, #trajectory, the original #experience exhibit, #architecture and the original #work collection. A closing view leads into the shared #contact footer. #achievements jumps to the 2025 evidence, and #challenge reaches the 2026 results. The new components, scoped CSS and assets live under components/story and public/story. Use node scripts/layers.mjs and node scripts/story-art.mjs to reproduce the diagrams and landscape illustrations. The certificate is a genuine document raster, separate from the generated illustrations.

With the production server running, npm run verify, node scripts/story-check.mjs, node scripts/preserve.mjs and npm run measure write to artifacts/story-after. The original protected sections are recorded in artifacts/story-before. Do not overwrite that baseline during comparison. See FINAL_DESIGN_REVIEW.md.
