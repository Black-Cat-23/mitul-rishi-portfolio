# Asset register

All images delivered from the application origin. No portraits, stock imagery or company materials. Light curves and engineering illustrations are authored explanations.

|Asset and destination|Provenance and meaning|
|---|---|
|Signal Field on /|components/hero/SignalField.tsx and public/relief*.webp. Original procedural mountain with warped height samples, ink shading, contours and a printed sun. Orbit illustrates occultation and dimming. Systems illustrates convergence on one key. No measured geography or scientific data.|
|Brand and app icons|components/Marks.tsx, app/icon.svg and app/apple-icon.png. Original meridian mark. GitHub glyph denotes the profile link.|
|ECLIPSE on / and /work/eclipse|public/transit*.webp, flux.svg and phase.svg. Procedural stellar limb, synthetic dips and scatter. Illustrative labels in the UI. No observation or prediction. Explorer shows time and phase features joining through cross-attention based on eclipse_prime.py.|
|PayMatrix on / and /work/paymatrix|components/Plates.tsx and Explorer.tsx. Authored state branches and switchable retry, conflict and callback schematics based on docs/scenarios.md and provider/webhook sources. No commercial transaction records.|
|AURORA on / and /work/aurora|public/delhi*.webp. Rendered from [the project's Delhi ward polygons](https://github.com/Black-Cat-23/AURORA-Urban-Flood-AI/blob/main/backend/uploads/Delhi_Wards.geojson), 290 features. Longitude adjusted for latitude. Alternating tones by index, no risk values. Explanatory grid and score paths are based on grid.py.|
|Dashboard on /work/aurora|public/dashboard.webp. Actual frame at about 132 seconds in the local Team Xcalibur AURORA Demo.mp4. Removed bottom subtitle strip and scaled for delivery. No reconstruction or inference validation. Open full-size via the linked capture.|
|Suhora on / and /experience/suhora|BasinPlate and Explorer. Original stacked satellite layers, synthetic river and input/output workflows. No internal imagery, boundaries or customer identifiers.|
|Supporting assets|public/grain.webp is locally synthesized. app/opengraph-image.jpg is a 1200 × 630 crop of the new homepage capture. Self-hosted Instrument Serif, IBM Plex Mono and DM Sans via Fontsource with licenses in the packages.|

The checked-in public assets are sufficient to build. scripts/plates.mjs contains the offline generators and reads the sibling AURORA checkout only when available. scripts/optimize.mjs creates the smaller sources and signal SVGs. Minor compression differences are possible on regeneration. The dashboard still requires the source recording to re-extract.

## Elevation update

The opening print is now in the biography. The opening artwork uses the original WebGL 2 shader public/observatory.frag with a deterministic noise field. It renders a ringed body, imagined mineral terrain and a bundle of signals. None are observed sky or terrain data. The sky0, sky1 and sky2 WebP families are frames from that shader, including separately composed tablet and phone images. The share image is a fresh crop of the 1440 desktop opening. The stream plate recurs behind contact details.

surface.webp comes from scripts/surface.mjs, a warped fractal texture for the interactive ECLIPSE star. Its simplified geometric flux guide is illustrative. The two PayMatrix paths and failure states are an authored demonstration. AURORA now switches between the existing Delhi source and actual project dashboard capture. basin.webp comes from scripts/basin.mjs, a synthetic drainage field for the top layer of the Suhora schematic. It contains no company imagery.
