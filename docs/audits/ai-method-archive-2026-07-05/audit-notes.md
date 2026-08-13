# AI Method Archive Design Audit

Date: 2026-07-05
Surface: `/ai`
Mode: Combined UX, visual design, and accessibility audit

## Screenshots

- Step 01 desktop default: `01-desktop-default.png`
- Step 02 mobile default: `02-mobile-default.png`

## Overall Rating

Overall quality: 7.4 / 10

- Direction: 8.5 / 10
- Visual maturity: 7.4 / 10
- Content clarity: 7.2 / 10
- Interaction quality: 6.4 / 10
- Mobile quality: 7.1 / 10
- Accessibility confidence from screenshot/code evidence: 6.6 / 10

## Step 01 - Desktop Default

General health: good direction, solid V1, not yet a top-tier final.

Strengths:

- The page finally has a clear reason to exist: it explains AI as a visible working method, not a generic portfolio claim.
- The Prompt / Constraint / Output / Review model is strong because it proves judgment, not just tool usage.
- The off-white paper/archive direction feels calmer and more premium than the earlier heavy signal-field direction.
- The right inspector gives the selected column a useful second read without turning the page into a dashboard.
- The composition has a memorable editorial quality and fits the personal archive world.

Risks:

- The workbench content still feels slightly too uniformly rectangular. The paper idea is present, but the material depth is not yet convincing enough to feel truly crafted.
- The bottom footer overlaps visually with the sheet shadow area and feels like a leftover system label rather than a designed endpoint.
- The active tab affordance is subtle; users may not immediately understand that the four columns are clickable.
- The output card image is useful as proof, but it is small and visually muddy. It does not yet carry the emotional weight of a "before / after" decision.
- The copy is conceptually good, but several lines still read like internal project notes. A visitor may need one more plain-language layer to understand why this matters.

Accessibility risks:

- Very small uppercase labels may become hard to read at normal laptop zoom.
- Contrast appears mostly acceptable for primary text, but secondary graphite labels are likely borderline in some areas.
- Screenshot review cannot confirm keyboard focus order or screen-reader clarity. Code suggests buttons and tabs exist, but keyboard behavior still needs manual testing.

## Step 02 - Mobile Default

General health: functional and coherent, but still text-heavy for a first mobile viewport.

Strengths:

- The mobile version no longer clips horizontally, which was the biggest blocker.
- The single-column sheet is understandable and keeps the desktop concept intact.
- The title has strong first-screen identity; it does not look like a generic case-study template.

Risks:

- The first mobile viewport carries a lot of uppercase text before the user reaches the real interaction. It feels intelligent, but not yet effortless.
- The large title is attractive, but it pushes the first actionable content lower. The page asks for patience before it rewards the user.
- The Prompt card is readable, but the line lengths and monospace-like rhythm make it feel more like a note dump than a polished mobile artifact.
- The plus icon suggests expansion, but the visible behavior is tab selection. That mismatch may create mild confusion.

Accessibility risks:

- Touch targets look large enough in the column area, but the top channel nav labels are small and dense.
- Mobile text wrapping is stable, but several secondary labels may be too small for comfortable reading.
- Screenshot-only review cannot verify focus states, reduced motion, or screen-reader tab announcements.

## Recommendations

Priority 1:

- Make the four columns feel more interactive: active state, hover/focus, and selected inspector relationship should be unmistakable but still quiet.
- Replace the plus icon with a clearer selected-state marker or make it behave like expansion.
- Add a small "Case 01" proof strip or before/after artifact so the Output column feels like evidence, not just a thumbnail.

Priority 2:

- Improve material depth: add one or two real paper/vellum texture assets, stamped marks, crop labels, or faint hand-review marks.
- Tighten mobile first-screen density: reduce the summary length or collapse it into a compact case caption.
- Make the footer feel intentional or remove it from the first desktop viewport.

Priority 3:

- Run a keyboard pass: tab order, visible focus, tablist behavior, Escape/back behavior.
- Check contrast for secondary labels and very small uppercase metadata.
- Add one more real case after this one, but only after Case 01 gets a stronger evidence artifact.

## Final Judgment

This design is not a failed direction. It is a credible V1 and a strong recovery from the earlier overdesigned versions. Its current value is conceptual clarity and taste restraint. Its remaining gap is craft: interaction signals, tactile evidence, and sharper mobile pacing.
