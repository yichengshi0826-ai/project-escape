# Design QA - AI Sealed Dossier Motion Polish

Date: 2026-07-16
final result: passed

## Source Visual Truth

- Selected direction: Sealed Dossier, option 1 from the latest Product Design ideation set.
- Source image: `/Users/yichengshi/Documents/个人站/prototype/public/assets/ai-sealed-dossier-reference-v1.png`
- Primary object asset: `/Users/yichengshi/Documents/个人站/prototype/public/assets/ai-sealed-dossier-object-v1.png`
- Implementation URL: `http://127.0.0.1:5192/ai`

## State And Viewport

- Desktop: Chrome, 1440 x 1024, default `02 / Constraint` state.
- Mobile: Chrome device emulation, 390 x 844, default `02 / Constraint` state.
- Interaction states checked on both viewports: Prompt, Constraint, Output, and Review.
- Desktop document width: 1440 at a 1440 viewport; no horizontal overflow.
- Mobile document width: 390 at a 390 viewport; no horizontal overflow.

## Evidence

- Pre-polish desktop baseline: `/Users/yichengshi/Documents/个人站/prototype/tmp/ai-sealed-dossier-desktop-before-polish.png`
- Pre-polish mobile baseline: `/Users/yichengshi/Documents/个人站/prototype/tmp/ai-sealed-dossier-mobile-before-polish.png`
- Desktop implementation: `/Users/yichengshi/Documents/个人站/prototype/tmp/ai-sealed-dossier-desktop-final.png`
- Mobile implementation: `/Users/yichengshi/Documents/个人站/prototype/tmp/ai-sealed-dossier-mobile-final.png`
- Full-view source/implementation comparison: `/Users/yichengshi/Documents/个人站/prototype/tmp/ai-sealed-dossier-comparison-full.png`
- Focused dossier comparison: `/Users/yichengshi/Documents/个人站/prototype/tmp/ai-sealed-dossier-comparison-focus.png`

## Findings

- No actionable P0, P1, or P2 differences remain. The implementation keeps the source hierarchy: sparse navigation and AI label, one dominant translucent dossier, four vertical method tabs, and a quiet inspection rail.
- The active micro-annotation is an intentional product addition so each tab has a meaningful outcome. It stays outside the dossier image and uses only one short sentence plus status.
- Desktop proportions, object scale, tab position, and negative space remain close to the selected visual. Mobile preserves the same hierarchy instead of introducing a separate card layout.
- Motion remains intentionally subordinate to the object: the dossier follows the pointer by only a few pixels and less than one degree, while entry, annotation, tab, inspection-state, and exit transitions use short eased handoffs without changing the page composition.
- The flat outer paper field is slightly cleaner than the source's photographic background. The dossier itself carries the required paper, tape, clip, seal, fold, and approval-stamp texture, so this remains P3 polish rather than a blocking mismatch.

## Required Fidelity Surfaces

- Fonts and typography: the monospace family, light weights, compact labels, and large AI mark match the source's archival voice. No text clips or wraps awkwardly at either checked viewport.
- Spacing and layout rhythm: the dossier remains the dominant object, the title and active note stay in the left margin, and the inspection rail remains isolated on desktop. Mobile controls stay inside the 390px viewport.
- Colors and visual tokens: warm grey paper, charcoal active state, restrained red approval/status accents, and low-contrast metadata match the source direction.
- Image quality and asset fidelity: the implementation uses the selected generated dossier asset directly. Edge masking blends the raster into the live page without replacing it with CSS illustration.
- Copy and content: visible copy is limited to navigation, one case label, four method names, one active annotation, and archival footer metadata.
- Icons: no substitute icon set or custom SVG illustration was introduced; the supplied clip, seal, stamp, and physical marks stay inside the real dossier asset.
- Accessibility and behavior: tabs use tab semantics, selected state, panel linkage, roving tab focus, Arrow/Home/End navigation, live annotation updates, focus treatment, reduced-motion handling, descriptive image alt text, and mobile targets measuring about 47 x 56px.

## Comparison History

- Iteration 1 finding: the cropped dossier asset showed a rectangular background boundary on desktop, and the first mobile command used a wider layout viewport that clipped the right-side tabs.
- Fixes made: added a soft image-edge mask, aligned the outer paper color, constrained the mobile stage to the viewport, and repeated capture with Chrome device metrics set to exactly 390 x 844.
- Post-fix evidence: the final desktop and mobile screenshots above show blended image edges, all four visible tabs, and no horizontal overflow.
- Iteration 2 finding: the accepted static layout still switched annotations abruptly, offered only click navigation, and left page entry/exit and object depth feeling inert.
- Fixes made: added image-ready staged reveal, short exit choreography, pointer-responsive 3D transform, animated annotation replacement, active-tab depth, moving inspection index, roving keyboard focus, and reduced-motion guards.
- Post-fix evidence: browser QA confirmed all four selected states, ArrowDown moving focus and selection from Constraint to Output, a changed desktop transform matrix after pointer input, no pointer change under reduced motion, and the exit state completing on `/`.

## Verification

- `npm run build` passed. The existing Three.js chunk-size warning remains unchanged.
- Prompt, Constraint, Output, and Review each reached the correct selected state and updated the active panel on desktop and mobile.
- Arrow-key navigation moved focus and selected state together; mobile tab targets measured about 47 x 56px.
- Desktop pointer input changed the dossier transform, while `prefers-reduced-motion: reduce` kept the pointer transform unchanged and reduced transition duration to 1ms.
- Exit transition entered the `is-leaving` state before routing back to `/`.
- Browser runtime exceptions and console error entries checked: none.
- Focused comparison was required because the dossier material, tab alignment, and raster-edge treatment were too small to judge reliably in the full-view comparison alone.

## Follow-up Polish

- P3: a dedicated subtle paper-background texture could make the outer field closer to the source, but ImageGen was unavailable in this run. Keep the solid field rather than substituting an unrelated or CSS-faked texture.

# Design QA - Fashion Single-Object Interaction Layer

Date: 2026-06-18
final result: passed

## Source Visual Truth

- Source image: `/Users/yichengshi/Documents/个人站/prototype/public/assets/darkroom-stage-v15-hanging.png`
- Interaction asset: `/Users/yichengshi/Documents/个人站/prototype/public/assets/darkroom-stage-fashion-object-layer.png`
- Implementation URL: `http://127.0.0.1:5174/parallel/darkroom-stage-spotlight-preview.html?focus=fashion&v=fashion-layer-v4`

## State And Viewport

- Viewport: Chrome headless, 2048 x 1152.
- States checked: default stage view and locked Fashion focus state.

## Evidence

- Default rendered route: `/Users/yichengshi/Documents/个人站/prototype/tmp/qa-fashion-layer-default.png`
- Fashion active rendered route: `/Users/yichengshi/Documents/个人站/prototype/tmp/qa-fashion-layer-focus-v4.png`
- Full-view comparison evidence: `/Users/yichengshi/Documents/个人站/prototype/tmp/qa-fashion-layer-comparison.png`
- Focused Fashion-region comparison evidence: `/Users/yichengshi/Documents/个人站/prototype/tmp/qa-fashion-layer-focus-detail.png`

## Findings

- The homepage no longer treats Fashion as only a transparent click zone: it now has a separate image layer that can sharpen, brighten, and move slightly above the approved master image.
- The earlier heavy outline/shadow approach was rejected during QA because it made Fashion read like a panel or target lock; the final state removes the large cursor/frame language and keeps the feedback more material-driven.
- The approved visual master remains unchanged. The interaction experiment only adds a runtime Fashion layer and pointer-driven focus behavior.
- This is intentionally a one-object sample. AI, Philosophy, Music, Game, and Profile still use the earlier trace/hotspot behavior and should not be described as fully layered yet.

## Required Fidelity Surfaces

- Fonts and typography: unchanged from the approved source image; no new visible explanatory UI text was added.
- Spacing and layout rhythm: fullscreen stage composition remains aligned to the approved v15 route.
- Colors and visual tokens: interaction stays monochrome with the existing restrained pink accent preserved in the image.
- Image quality and asset fidelity: Fashion uses a crop from the same 8K source image, avoiding a mismatched generated asset. A true transparent object cutout remains a future polish step.
- Copy and content: no new homepage copy was introduced.

## Verification

- `npm run build` passed.
- Chrome rendered the default and focused Fashion states without the old side panels, large target cursor, or heavy rectangular frame.

## Follow-up Polish

- If this interaction direction is approved, create real transparent object layers for all six homepage objects instead of relying on cropped source rectangles.
- Add per-object click outcomes only after the layer behavior feels right.

# Design QA - Darkroom Stage Route Recovery

Date: 2026-06-18
final result: passed

## Source Visual Truth

- Source image: `/Users/yichengshi/Documents/个人站/prototype/public/assets/darkroom-stage-v15-hanging.png`
- Implementation URL: `http://127.0.0.1:5174/parallel/darkroom-stage-spotlight-preview.html?v=react-stage-route`

## State And Viewport

- Viewport: Chrome headless, 2048 x 1152.
- States checked: default stage view and `?focus=fashion`.

## Evidence

- Default rendered route: `/Users/yichengshi/Documents/个人站/prototype/tmp/qa-darkroom-react-route.png`
- Fashion focus rendered route: `/Users/yichengshi/Documents/个人站/prototype/tmp/qa-darkroom-react-route-fashion.png`

## Findings

- The previous failing browser state was the old React homepage rendered at the `/parallel/...` URL after the static `public/parallel` folder had been cleaned up.
- The route now renders a dedicated fullscreen darkroom-stage preview component, so the approved hanging-stage image fills the viewport instead of showing the older tabletop homepage with side panels.
- The source image and trace assets now live under `prototype/public/assets/`, which is a runtime asset location and does not depend on the archived `public/parallel` folder.

## Verification

- `npm run build` passed.
- Chrome rendered the route without the old left/right React side panels.

# Design QA - v15 Homepage Object Contour Interaction

Date: 2026-06-18
final result: passed

## Source Visual Truth

- Source image: `/Users/yichengshi/Documents/个人站/prototype/public/parallel/darkroom-stage-creative-15-original-music-readable-rick.png`
- Implementation URL: `http://127.0.0.1:5174/parallel/darkroom-stage-spotlight-preview.html?v=rendered-contour-v2`

## State And Viewport

- Viewport: Chrome headless, 1440 x 900.
- States checked: `fashion`, `ai`, `philosophy`, `music`, `game`, and `profile` via `?focus=<channel>`.

## Evidence

- Source edge inspection: `/Users/yichengshi/Documents/个人站/prototype/tmp/qa-contours/edge-contact-sheet.png`
- Rejected auto-contour attempt: `/Users/yichengshi/Documents/个人站/prototype/tmp/qa-contours/outer/outer-contact-sheet.png`
- Final rendered state comparison: `/Users/yichengshi/Documents/个人站/prototype/tmp/qa-contours/rendered-v2/rendered-contact-sheet.png`

## Findings

- The previous hand-drawn contour approach was not sufficient: it described approximate shapes rather than the visible object edges.
- The first image-edge extraction was also not acceptable because AI and Fashion pulled in internal texture/noise as if it were outline.
- The final pass uses calibrated outer silhouette PNG traces per object, no lower-left readout text, and no rectangular hover frame.
- Fashion, AI, Philosophy, Music, and Profile now read as object-shaped hover outlines in the rendered comparison.
- Game is acceptable but lower-contrast because the object is black-on-dark; this is a follow-up polish issue rather than a blocker.

## Patches Made

- Restored the live `prototype/public/parallel/` preview files from archive.
- Added `prototype/public/parallel/object-traces/*-trace.png` silhouette trace assets.
- Updated the preview HTML/CSS/JS to place calibrated object hotspots and use trace PNGs instead of rectangular/SVG hover frames.
- Added `?focus=<channel>` QA/deep-link support for verifying locked states without adding visible UI text.

## Verification

- `node --check prototype/public/parallel/darkroom-stage-spotlight-preview.js` passed.
- `npm run build` passed.
- Chrome rendered all six focused states into `/Users/yichengshi/Documents/个人站/prototype/tmp/qa-contours/rendered-v2/rendered-contact-sheet.png`.

## Follow-up Polish

- If the Game hover still feels too weak in manual testing, increase only its trace opacity/glow, not the whole interaction system.

# Design QA - Music Sky Cabinet Blender Pass

Date: 2026-06-17
current result: v49 low-relief rebuild candidate after v47 was rejected as too low-similarity / half-finished

## Source Visual Truth

- Source visual direction: the user's Graduation-inspired 3D sky-cabinet reference and `/Users/yichengshi/Documents/个人站/prototype/research/music-scenes/revisions/final-option-1-art-gallery-frames.png`
- Implementation route: `http://127.0.0.1:5174/music`
- Generated GLB asset: `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`
- Blender source script: `/Users/yichengshi/Documents/个人站/prototype/tools/build_music_sky_cabinet_asset.py`
- Current screenshot: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v49-positioned-runtime.png`

## State And Viewport

- Viewport: in-app Browser desktop screenshot, 1280 x 720.
- State: `/music` default room view, loader hidden, 1 WebGL canvas rendered.
- Interaction state checked: 9 projected object hotspots are present, and selecting the `C-18` rail slot updates the object card to `Die Lit` with selected state enabled.

## Evidence

- Earlier GLB pass: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v3-blender-pass2.png`
- Texture pass before sky-plane correction: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v3-texture-pass.png`
- Final checked pass: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v3-sky-plane-pass.png`
- Focused mascot render: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v28-blender-render.png`
- Latest usable reference comparison: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v28-reference-comparison.png`
- Runtime `/music` screenshot with v29 toon material: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v29-toon-headless.png`
- Runtime reference comparison: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v29-runtime-reference-comparison.png`
- v31 Blender side-face compromise render: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v31-blender-render.png`
- v31 reference comparison: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v31-reference-comparison.png`
- v31 runtime `/music` screenshot: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v31-toon-headless.png`
- v31 runtime reference comparison: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v31-runtime-reference-comparison.png`
- v34 Blender mascot render: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v34-blender-render.png`
- v34 runtime `/music` screenshot: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v34-toon-headless.png`
- v34 runtime reference comparison: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v34-runtime-reference-comparison.png`
- v35 runtime reference comparison: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v35-runtime-reference-comparison.png`
- v36 Blender mascot render: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v36-blender-render.png`
- v36 runtime `/music` screenshot: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v36-toon-headless.png`
- v36 runtime reference comparison: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v36-runtime-reference-comparison.png`
- v37 rejected Blender mascot render with over-strong face mask: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v37-blender-render.png`
- v38 Blender mascot render with corrected muzzle/eye plates: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v38-blender-render.png`
- v39 Blender mascot render with rounder 3D muzzle: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v39-blender-render.png`
- v40 Blender pose test, rejected because the browser camera made the face read too frontal: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v40-blender-render.png`
- v41 Blender mascot render with smaller far eye: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v41-blender-render.png`
- v42 Blender pose/color test, rejected because the face became too hidden: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v42-blender-render.png`
- v43 Blender mascot render: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v43-blender-render.png`
- v43 runtime `/music` screenshot: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v43-toon-headless.png`
- v43 reference comparison: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v43-reference-comparison.png`
- v44 upright pose test: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v44-blender-render.png`
- v45 front X-bandage pass: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v45-blender-render.png`
- v46 simplified jacket/color-block pass: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v46-blender-render.png`
- v47 Blender mascot render with pink far-eye marker: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v47-blender-render.png`
- v47 reference comparison: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v47-reference-comparison.png`
- v47 runtime `/music` screenshot after repositioning: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v47-positioned-toon-headless.png`
- v49 low-relief Blender mascot render after rebuilding away from the round toy form: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v49-blender-render.png`
- v49 runtime `/music` screenshot with the main mascot moved fully into frame and the background mascot switched to the same low-relief style: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v49-positioned-runtime.png`
- Earlier in-browser comparison: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v12-reference-comparison.png`

## Findings

- No blocking implementation issue remains for the first runnable asset pass: the route loads, the GLB renders, the loader hides, and the click targets remain available.
- The scene now uses a real Blender-generated GLB instead of only hand-coded Three.js primitives.
- The composition keeps the requested ingredients: left purple/pink sunset sky, floating original bear-like mascot, black vinyl vortex, right gallery wall, warm cabinet, brass/wood/paper frames, crates, blank album slots, and poster placeholders.
- Runtime canvas textures add a richer sunset sky plane, wall plaster texture, and wood grain.
- The focused character pass now gives the mascot a clearer Graduation-bear-like direction: left-leading falling/diagonal flying pose, darker brown head, smaller ears, oversized cartoon eye discs, tan muzzle, forehead bandage, gray varsity jacket, simplified white shirt, flatter blue pocket shield, darker denim shorts, sneakers, gold chain details, and a first toon-line treatment.
- Browser GLB screenshots became unreliable during the mascot-only pass, so the accepted latest character evidence is the direct Blender render instead of a WebGL crop.
- The `/music` runtime now applies a Three.js BackSide outline hull to the mascot's major GLB parts and converts the main mascot meshes to `MeshToonMaterial` with a stepped gradient map. The Blender QA render uses Freestyle lines to judge the same animation-outline direction in a stable offline image.
- The v29 headless Chrome screenshot successfully captured the actual `/music` WebGL scene with the runtime outline and toon material active. It shows a stronger animation/cel direction than v27, but also confirms the remaining high-impact gap: the runtime mascot still reads more front-facing and toy-proportioned than the original cover crop.
- The v31 shape pass reduces that toy-proportioned read by shrinking the head and ears, offsetting the nose/mouth toward a side-face read, and making the far eye smaller than the near eye. A v30 stronger-yaw test was rejected because it squeezed the face too much; v31 keeps the side-face direction while preserving readable eyes.
- The v34 pass keeps the side-face direction but reduces the large toy-head read further: the head, ears, eyes, muzzle, nose, and forehead bandage were all scaled down; fur was retuned to brown; and the gray varsity jacket/blue pocket were simplified toward the album-cover silhouette. It is a better first character blockout, though it is still not a final 80% likeness.
- The v35/v36 passes were guided by additional Graduation/Good Morning bear reference checks: v35 suppresses the far eye into a side-face marker, enlarges the near eye, lowers the mascot away from the top beam, warms the fur, and adds a clearer blue pocket edge; v36 narrows the body, shortens the sleeves/legs/shoes, and simplifies the gray jacket so the live runtime crop reads less like a generic toy figure.
- The v37-v43 pass focused only on the mascot instead of the room: v37's full-face toon plate was rejected as a heavy mask; v38/v39 moved the muzzle back to a rounder 3D form; v40/v42 pose rotations were rejected because they broke the browser-camera read; and v43 keeps the v41 pose while using the darker v42 fur palette, thinner muzzle outline, smaller far-eye marker, and weaker mouth lines.
- The v44-v47 pass applies the updated requirement that clothing details can be simplified into correct colors: v44 restores the cover-like upright floating pose; v45 adds a proper front X bandage and removes the old horizontal forehead strip; v46 simplifies the jacket away from mechanical panel clutter; and v47 adds the small pink far-eye cue seen on the cover crop while preserving the dominant blue eye, tan muzzle, dark brown head, gray/white jacket, blue pocket, blue pants, and white shoes.
- User review rejected v47 as extremely low-similarity and half-finished. That judgment is accepted: the old round-toy construction was the wrong modeling language for the supplied cover crop.
- The v49 pass replaces the main mascot with a low-relief/cel-animated construction: flatter head and body forms, dark outline plates, larger side muzzle, blue/white eyes, front X bandage, gray/white jacket blocks, narrower blue lower body, and matching low-relief background mascot.
- Current visual judgment: v49 is a materially better direction than v47, but it is still a procedural blockout/candidate rather than a final near-copy. The next quality jump would require hand-painted texture maps or sculpted mesh/curve work for the exact original character contour.

## Verification

- `npm run build` passed after the GLB integration and texture pass.
- The local route responded at `http://127.0.0.1:5174/music`.
- Browser QA confirmed `canvasCount: 1`, `hotspotCount: 9`, hidden loader, and the page class `music-world-page is-ready` for the v12 visual pass. Blender exported the current v27 GLB update successfully; v28 adds runtime outline treatment, v29 adds runtime toon/cel material treatment, and `npm run build` passed after this source/export update.
- Chrome headless captured `/music?qa=v29-toon` at 1280 x 720 with visible WebGL content and the mascot rendered in the live scene.
- Chrome headless captured `/music?qa=v31-toon` at 1280 x 720 with visible WebGL content and the updated side-face compromise mascot rendered in the live scene.
- Chrome headless captured `/music?qa=v34-toon` at 1280 x 720 with visible WebGL content and the smaller-head v34 mascot rendered in the live scene.
- Chrome headless captured `/music?qa=v35-toon` and `/music?qa=v36-toon` at 1280 x 720 with visible WebGL content; the v36 crop is the current best reference comparison for the mascot pass.
- Chrome headless captured `/music?qa=v43-toon` at 1280 x 720 with visible WebGL content and the darker v43 mascot in the live scene.
- `npm run build` passed after the v43 Blender export and runtime asset revision update. The Vite large-chunk warning remains expected for the current Three.js-heavy prototype.
- Chrome headless captured `/music?qa=v47-toon-positioned` at 1280 x 720 with visible WebGL content and the repositioned v47 mascot in the live scene.
- `npm run build` passed after the v47 Blender export and runtime asset revision update. The GLB returned HTTP 200 as `model/gltf-binary`.
- `npm run build` passed after the v49 low-relief rebuild and GLB export. The GLB returned HTTP 200 as `model/gltf-binary`.
- Playwright captured `/music?qa=v49-positioned` at 1440 x 1100 with visible WebGL content and the repositioned low-relief mascot fully in frame.

## Next Polish

- Replace procedural placeholder sleeves/posters with user-supplied real album and poster images.
- Add a sculpt/paint pass for the mascot: cleaner head topology, less mechanical jacket seams, softer sleeve folds, stronger face asymmetry, and hand-painted eye/cloth texture maps.
- Consider baking ambient occlusion/lightmaps from Blender once the asset layout stabilizes.

# Design QA - AI Method Archive Route

Date: 2026-07-04
final result: passed

## Source Visual Truth

- Selected direction: Evaluation Atelier / AI Method Archive.
- Source image: `/Users/yichengshi/.codex/generated_images/019f11fc-3cad-78a1-ae9b-08ae8c45b4ee/ig_0349e442faa4bc1c016a45c44c3d34819683f17a913c37ffbe.png`
- Implementation URL: `http://127.0.0.1:5192/ai`
- Fidelity note: the implementation recreates the selected direction as live HTML/CSS, not as a raster background, so it is direction-faithful rather than pixel-identical.

## State And Viewport

- Desktop viewport: Chrome headless, 1440 x 1024.
- Mobile viewport: Chrome headless, 390 x 844.
- State checked: `/ai` default view with Case 01 / Homepage Rescue active, Prompt selected, plus visible Prompt/Constraint/Output/Review columns.

## Evidence

- Desktop rendered route: `/tmp/project-escape-ai-method-archive-desktop.png`
- Mobile rendered route: `/tmp/project-escape-ai-method-archive-mobile.png`
- Full-view comparison evidence: selected source image plus both rendered route screenshots above.
- Focused region evidence: Prompt note, Constraint ledger, Output contact sheet, Review list, workbench sheet, inspector, and mobile single-column sheet were checked visually in the final screenshots.

## Findings

- The opened AI route no longer uses the rejected Joy Division / Unknown Pleasures signal-field direction.
- The page now presents AI as a working method archive with four inspectable surfaces: Prompt, Constraint, Output, and Review.
- The first real method case, Homepage Rescue, now reads as a restrained method archive instead of generic placeholder copy, a resume page, or a literal evidence board.
- Desktop layout reads as a light archive workbench with a separate inspector, not a heavy case-study page.
- Mobile layout no longer clips the right side of the workbench; the archive columns remain readable in a single-column sheet.
- Remaining polish is non-blocking: a future asset pass could add more real paper, vellum, and photographic texture if the route needs stronger material depth.

## Patches Made

- Replaced the `/ai` opened route with a live AI Method Archive / Evaluation Atelier structure.
- Updated AI channel copy and archive metadata around prompt, constraint, output, and review evidence.
- Filled the archive with Case 01: the homepage-layering failure and recovery process.
- Removed the rejected Before/After proof-card pass and returned Case 01 to Prompt/Constraint/Output/Review.
- Added responsive mobile rules so the workbench becomes a stable single-column archive sheet.
- Updated project guidance, demo script, design direction notes, and changelog wording to match the new AI direction.

## Verification

- `npm run build` passed.
- Final desktop screenshot passed visual QA at 1440 x 1024.
- Final mobile screenshot passed visual QA at 390 x 844.
