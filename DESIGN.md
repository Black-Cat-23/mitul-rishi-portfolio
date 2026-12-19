# The Signal Atlas

An engineering field journal. Let a single printed landscape introduce the person, then move from a dark astronomical observation to a payment trace and a geographic plate. Keep figure labels attached to what they describe. Use the real dashboard as evidence and distinguish drawings from measurements.

- Paper #f8f7f2, ink #171b1a, graphite #515753, vermilion #ed5025 for large marks, evergreen #183f38. Text remains ink on paper. Reverse for night reading. Hairline borders at ~22% ink.
- Instrument Serif regular and italic for display, DM Sans for prose and actions, IBM Plex Mono for legends. Display scales from about 48 to 96 px, chapter heads 40–72, prose 16–19, captions 12–14. Avoid long all-caps headings.
- Fluid 12-column equivalent with a 5/7 opening and alternating spreads. Cap at 1320px. Use 4, 8, 12, 16, 24, 32, 48, 64, 96 spacing. Switch to stacked or inset figures below tablet width. Keep interactive targets at least 44px.
- Unboxed navigation, solid ink pill for primary action, plain text for references. Paper and solid inks rather than simulated frosted surfaces. One composited transition per state change. Immediate reduced-motion feedback. All controls operable by keyboard with focus outlines.
- Local design references live in artifacts/after-redesign.

## Implementation reference

Use app/globals.css for final values. The container is 87.8% up to 1320 px, then 90% at 1100 px and 89% at 720 px. The opening is 46.5 / 53.5, with the print slightly wider than its track. Tablet illustration is inset at 920 px. Mobile reflows under 721 px. Keep the 7:5 relief and 3:2 corona sources, 1100 × 990 map and 1800 × 625 expandable dashboard. The 920 px image switch matches the small WebP sources.

- Paper and ink reverse to #151a1b and #f7f5ee in night mode. Main body #474d4a, tint #e9ece4, dark observation #090b13, map #dce4d6, internship #153d35, accent #ee5025. Restrict the bright accent to nonessential marks. Dividers use 22% ink.
- Opening type reaches 98 px with a .988 line height. Section titles use 44–68 px and figure headers use DM Sans medium. Keep project names, stack and evidence links together. Technical labels use Plex Mono and the normal sentence case of the narrative stays in DM Sans.
- Primary link and selected switch use reversed colors. Contact inverts on hover. Arrow feedback moves 2–3 px. Focus uses a 3 px outline. The selected choice exposes aria-pressed. The compact menu exposes aria-expanded and Escape returns to the opener.
- 260 ms ease-out on replacement drawings. Static Earth on arrival. No persistent animation, no delayed controls. Reduced motion turns off transitions, animations and smooth scroll.
- Shared components live under components. Edit biographical items in content/atlas.ts and the four stories in content/studies.ts. Keep figure legends explicit about measurements, examples and provenance.

## Observatory iteration

The latest opening supersedes the print opening. The ink field fills 100svh with the role, byline and profile links aligned to the left 6% margin. The orbit crosses the frame toward the work link. Use the 88% mast and opening width, capped at 1680 px. The hero gives the first name to DM Sans medium and the surname to Instrument Serif italic. The subtitle is fluid 19–30 px and 16 px on narrow phones. Amber #eec49d is a caption color on black. Reading sections retain paper and ink themes. The landing scene keeps its dark sky in both reading modes.

Portrait compositions put identity above the object, with alternate phone and tablet renders selected at aspect ratios 3/5 and 107/100. Keep navigation and scene controls reachable. The desktop project sequence runs from an occultation instrument to an edge-to-edge transaction trace, a geographic comparison and an exploded stack. The old relief now appears beside the bio.

Motion is organized around a 150 ms camera response, 180–230 ms direct feedback, 350–600 ms layer changes and a 560 ms case-opening mask. No smooth-scroll library or scroll interception. Keep the slider native, no automatic rotation between scenes and no introduction gate. Use reduced-motion mode for instant views. See app/exhibition.css.

## Living Trajectory

Keep the observatory, work exhibits and case studies intact. New homepage art uses the same amber light, Instrument Serif, DM Sans, Plex Mono and site margins. The arc travels from the planet’s rings to trails over the dome, then to the rotating year dial. The satellite layers lead into the engineering diagram. The diagram’s black background meets the original work collection. The light at the closing horizon is positioned relative to the last line of text.

The year changes on crossing the reading position. The artwork rotates over 540 ms without delaying the date. Year links work independently. On phones the sticky dial becomes a compact strip with extra focus clearance. Engineering choices stay put while a layer lifts over 250 ms and the example changes in 180 ms. The diagram and labels select the same radio group. Use the default text cursor for reading, a precision crosshair on the illustration and the existing pointer elsewhere. The chapter styles are isolated in components/story/story.module.css.
