# Design QA - Suspended Index Mobile No.1 Build

Date: 2026-06-15
final result: passed

## Source Visual Truth

- Selected visual target: `/Users/yichengshi/Documents/个人站/prototype/public/parallel/suspended-index-mobile-v1.png`
- Implementation: `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx`
- Styling: `/Users/yichengshi/Documents/个人站/prototype/src/styles.css`

## Evidence

- Full-view comparison evidence: `/Users/yichengshi/Documents/个人站/prototype/qa-suspended-comparison-home.png`
- Clean rendered stage screenshot: `/Users/yichengshi/Documents/个人站/prototype/qa-suspended-stage-home-clean.png`
- Philosophy open state screenshot: `/Users/yichengshi/Documents/个人站/prototype/qa-suspended-stage-philosophy-open-final.png`
- Fashion open state screenshot: `/Users/yichengshi/Documents/个人站/prototype/qa-suspended-chrome-fashion-open.png`
- Music open state screenshot: `/Users/yichengshi/Documents/个人站/prototype/qa-suspended-chrome-music-open.png`
- Final interaction result JSON: `/Users/yichengshi/Documents/个人站/prototype/qa-suspended-final-interaction-results.json`

## State And Viewport

- Route: `http://127.0.0.1:5174/`
- Source viewport: 1468 x 1071.
- QA viewport: Chrome default browser viewport with rendered stage crop at 925 x 675.
- Default state: no channel open; six suspended objects are the click targets.
- Interaction states checked: default, Fashion open, Music open, Philosophy open, keyboard shortcut `2` for AI.
- Browser note: in-app Browser rendered the page but its screenshot API timed out twice, so Chrome was used next per Product Design browser order.

## Findings

- No P0/P1/P2 findings remain.
- Six direct object hotspots open the correct channels: `FASHION`, `AI`, `MUSIC`, `PROFILE`, `GAME`, and `PHILOSOPHY`.
- The default homepage now uses the selected No.1 suspended-object visual target.
- The homepage no longer exposes lower option boxes; the physical objects are the interaction model.
- The fluid canvas layer is present and restrained, sitting as a low-opacity light membrane over the stage.
- Channel open state now uses a full-screen page layer, focus aperture, camera push, dimmed background, and return control.

## Follow-up AI Archive Sample - 2026-06-16

- Added a dedicated AI archive layer with four interactive views: `Experiments`, `Prompt Notes`, `Interface Tests`, and `Model Behavior`.
- The AI layer keeps the source waveform object as the visual anchor and uses the same in-place archive opening model as the rest of the homepage.
- `npm run build` passed after the change.
- In-app Browser verification passed at `http://127.0.0.1:5175/`: AI opens, all four tabs switch content, and `RETURN INDEX` closes back to `data-open="none"`.
- Layout metrics at a 1280 x 720 viewport confirmed the AI layer stays inside the stage and has no content overflow.
- Browser screenshot capture timed out during this pass, so visual verification used DOM state and layout metrics instead of screenshot evidence.

## Follow-up Music Listening Room - 2026-06-16

- Added a dedicated Music listening-room layer inspired by exploratory object-space interaction: poster wall, album shelf, active album console, queued tracks, and audio-ready preview states.
- Audio files were intentionally not bundled. Album clicks now arm a preview state and update the queued tracks so imported files can be wired later without redesigning the room.
- Chrome Computer Use verification opened the local prototype at `http://127.0.0.1:5174/?music-room-qa`, opened `MUSIC`, selected a different album, and confirmed the active album changed from `Yeezus` to `Die Lit` with `PREVIEW ARMED`.
- Visual QA caught and fixed a Music grid issue where the shelf and console auto-flowed into the wrong columns, then tightened the `MUSIC` title wrapping and album sizing.
- `npm run build` passed after the final CSS changes, and the local Vite server returned `200 OK` at the QA route.

## Follow-up Music 3D Gallery - 2026-06-16

- Upgraded the Music layer from the 2D listening-room composition into a compact Three.js gallery: one wall, low cabinet, clickable album sleeves, clickable poster objects, and a glassy right-side console.
- Kept the scope intentionally small and premium. The reference is used as an exploratory object-space principle only; no external assets, layouts, or album art were copied.
- Audio files remain outside the current scope. Selecting an album updates only the room/slot state; the current deliverable stays focused on blank media slots and physical 3D inspection.
- Desktop QA at `1280 x 720` confirmed the WebGL canvas renders with `67.5%` non-black sampled pixels and that the active album changes from `YEEZUS` to `PINK TAPE` with `PREVIEW ARMED`.
- Mobile QA at `390 x 844` confirmed the WebGL canvas renders with `48.2%` non-black sampled pixels and the Music layer expands vertically instead of clipping the console.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/qa-music-gallery-3d-desktop-1280x720.png`, `/Users/yichengshi/Documents/个人站/prototype/qa-music-gallery-3d-mobile-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/qa-music-gallery-3d-results.json`.
- `npm run build` passed. Vite reports the expected large-chunk warning after adding Three.js; future polish can code-split the Music layer with a dynamic import.

## Follow-up Music World Route - 2026-06-16

- Reworked Music from an embedded channel layer into a visually independent `/music` route. The homepage `MUSIC` hotspot now navigates to the standalone scene and `Return Index` navigates back to `/`.
- The `/music` scene is a full-screen Three.js wall/cabinet room with blank material slots for album sleeves and posters. No fake album art or poster graphics were added; the slots are ready for user-provided source assets.
- Interaction QA confirmed homepage click-through to `/music`, return to `/`, and slot selection from `YEEZUS` to `PINK TAPE`.
- Desktop QA at `1280 x 720` confirmed the WebGL canvas fills the viewport with `49.38%` non-black sampled pixels.
- Mobile QA at `390 x 844` confirmed the WebGL canvas fills the viewport with `72.2%` non-black sampled pixels.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/qa-music-world-desktop-1280x720.png`, `/Users/yichengshi/Documents/个人站/prototype/qa-music-world-mobile-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/qa-music-world-results.json`.
- `npm run build` passed. Vite still reports a large-chunk warning; a later pass should dynamically import the heavy Music/AI 3D surfaces if load size becomes a priority.

## Follow-up Music World Interaction Pass - 2026-06-16

- Added richer scene interaction to close the gap with the referenced workspace case: drag-to-orbit, wheel depth control, projected object hotspots, hover/selected glow, room particles, wall seams, rail lights, light beams, hanging poster cables, and album stands.
- Fixed a drag/click conflict where releasing a drag could reset the inspect state. Dragging now changes camera view without clearing the selected object.
- Desktop QA at `1280 x 720` confirmed `9` projected hotspots, hotspot selection, `PINK TAPE` inspect state after drag/wheel, and a non-black WebGL sample ratio of `74.36%`.
- Mobile QA at `390 x 844` confirmed `4` visible projected hotspots, `PINK TAPE` inspect state after drag/wheel, and a non-black WebGL sample ratio of `78.37%`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/qa-music-world-enhanced-desktop-1280x720.png`, `/Users/yichengshi/Documents/个人站/prototype/qa-music-world-enhanced-mobile-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/qa-music-world-enhanced-results.json`.
- `npm run build` and `git diff --check` passed after the interaction pass.

## Follow-up AI Signal Field - 2026-06-16

- Added a fifth AI archive view: `Signal Field`.
- Added an official Unicorn Studio embed path through `VITE_UNICORN_SIGNAL_PROJECT_ID`; the prototype uses the official runtime/embed boundary instead of copying Unicorn source code.
- Follow-up correction: AI now opens directly to the approved official Unicorn Studio project `b9LxVRhAT3hX9dnFj4s8` instead of the earlier local signal-field fallback.
- Recorded the embed-vs-source boundary in `prototype/AGENTS.md` for future AI channel work.
- `npm run build` passed after the change.
- Chrome Computer Use verification opened `http://127.0.0.1:5174/?ai-signal-field-qa`, opened AI with keyboard `2`, confirmed `SIG / Signal Field`, and returned to the index.

## Follow-up Unicorn AI Page - 2026-06-16

- The AI channel now renders the official Unicorn Studio React embed as the main page surface, using project `b9LxVRhAT3hX9dnFj4s8` and SDK `2.2.5`.
- AI opens as a full-screen, visually independent channel page with the WebGL scene on the main stage and a narrow page index panel.
- The container has explicit width and height for the Unicorn renderer, and mobile layout stacks the scene above the index panel instead of compressing the canvas.
- Fashion, Philosophy, Game, and Profile now also open as full-screen visual page layers, but their detailed custom interiors are still future iteration work.
- Chrome visual QA confirmed the AI page renders the real Unicorn WebGL scene with the expected free-embed watermark, and Fashion opens as a full-screen page layer rather than a popup.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/qa-unicorn-ai-page.png` and `/Users/yichengshi/Documents/个人站/prototype/qa-channel-fashion-page.png`.
- This pass is superseded by the local Three.js/WebGL AI signal field below.

## Follow-up Local AI Signal Field - 2026-06-16

- Replaced the active AI page surface with a local Three.js/WebGL shader field inspired by the approved Unicorn reference.
- The local version has no Unicorn runtime, no external project id, and no third-party watermark.
- The scene keeps the desired heat-map / organic boundary language, adds cursor disturbance, and links the right-side AI index to color and motion state.
- Removed `unicornstudio-react` from the prototype dependency list.
- Chrome visual QA opened AI with keyboard `2`, confirmed one local canvas fills the AI scene, confirmed no `Unicorn` text is present in the page, and confirmed switching to `Prompt Notes` updates the active mode.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/qa-local-ai-signal-field.png` and `/Users/yichengshi/Documents/个人站/prototype/qa-local-ai-prompt-mode.png`.
- `npm run build` passed after the change. Vite still reports a large-chunk warning because Three.js remains in the main bundle, but the JS output dropped from the Unicorn embed build to about `752.66 kB`.

## Follow-up Refined AI Signal Topography - 2026-06-16

- The first local heat-map version read too much like a generic thermal test graphic, so the shader was revised toward a darker, more premium signal-topography direction.
- The active AI scene now uses a black field, fine contour lines, cold white signal ridges, restrained cyan/violet edge color, and less saturated fill.
- The visible label changed from technical `LOCAL WEBGL` language to `FIELD STUDY / Signal Topography`.
- Chrome visual QA confirmed AI opens to the refined local canvas, no `Unicorn` text is present, and the page remains full-screen.
- Evidence file: `/Users/yichengshi/Documents/个人站/prototype/qa-refined-ai-signal-topography.png`.

## Follow-up Music Blender Sky Cabinet - 2026-06-17

- Added the first Blender-generated `/music` GLB asset: `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`.
- Added the editable Blender source script at `/Users/yichengshi/Documents/个人站/prototype/tools/build_music_sky_cabinet_asset.py`.
- Switched the active `/music` route to `MusicWorldSceneV3`, loading the GLB with `GLTFLoader` while preserving projected hotspots, drag orbit, wheel depth, hover state, and selected-object inspection.
- Added runtime Three.js canvas textures for the left sunset sky plane, right plaster wall, and wood floor/ceiling so the first runnable asset pass has richer material feel before user-supplied real albums/posters arrive.
- In-app Browser QA at `1280 x 720` confirmed `1` canvas, `9` hotspots, hidden loader, ready page state, and rail selection from `Y-13` to `C-18` updating the object card to `Die Lit`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v3-blender-pass2.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v3-texture-pass.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v3-sky-plane-pass.png`.
- `npm run build` passed. Vite still reports the expected large-chunk warning because Three.js and the 3D route remain in the main bundle.

## Follow-up Music Bear Reference Art - 2026-06-17

- Rejected the prior procedural/low-relief bear direction as too low-similarity and switched the runnable prototype to a reference-art standee workflow.
- Added `/Users/yichengshi/Documents/个人站/prototype/tools/prepare_music_bear_cutout.py` to clean transparent/checkerboard source art, sharpen it, and emit `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v51.png`.
- Updated the Blender asset export to embed the v51 PNG as layered GLB relief planes with a small dark backing shadow rather than a fully hand-sculpted mascot.
- Updated the runtime material handling so reference-cutout planes use unlit Three.js texture materials; this preserves the bear colors instead of letting the room lights wash them out.
- Follow-up pose pass replaced the awkward v51 lower-body source with `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v53.png`, prioritizing clearer separated legs and feet, then rolled back the earlier overactive flight motion to a very subtle idle.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mascot-v51-blender-render.png` and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-positioned-runtime.png`.
- Pose evidence file: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v53-pose-runtime.png`.
- `npm run build`, `git diff --check`, and local GLB `200 OK` verification passed. Vite still reports the expected large-chunk warning.

## Follow-up Music v51 Room Interaction Pass - 2026-06-18

- Switched the active Blender GLB export back to `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v51.png` because the user preferred v51 as the temporary mascot base despite the lower-body pose tradeoff.
- Expanded the `/music` object map from album/poster-only interaction to `16` target records: `6` albums, `3` posters, and `7` main room props.
- New main prop targets: floating bear, vinyl orbit, glass dome, wall lamp, low cabinet, sky window, and bear rug.
- Added bottom rail entries for the main props (`O01` through `O07`) so edge-of-camera objects remain selectable even when projected hotspot labels are partially offscreen.
- Added visible 3D focus wireframes, camera focus states, stronger mascot idle response, brighter lamp response, and faster vinyl orbit response for selected/hovered objects.
- Chrome headless QA at `1440 x 1024` confirmed `/music` reaches ready state, rail buttons render `13` entries, `14` projected hotspots are visible from the default camera, and selecting `O01` updates the object card to `Floating Bear`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-room-interactions-default.png` and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-room-interactions-mascot-selected.png`.
- `npm run build` passed. Blender GLB export passed. Vite still reports the expected large-chunk warning because the 3D route remains in the main bundle.

## Follow-up Music Room Object Pass - 2026-06-18

- Added a bedroom/listening-zone object cluster to the Blender GLB: low daybed, pillows, throw, side table, portable player, headphones, and cord.
- Added new rail/object targets `O08` (`Listening Daybed`) and `O09` (`Headphone Cue`) while preserving the existing `6` album slots, `3` poster slots, and `O01` through `O07` prop targets.
- Added hover/selection animations for the daybed soft parts, headphone band/cups, portable player, and side-table drawer/handle.
- QA rejected two quick v51 leg/foot pose-fix attempts: a 3D overlay layer looked visibly pasted on the mascot, and local PNG leg rearrangement created tearing around the vinyl/body edges. The active build intentionally keeps the clean v51 cutout until a higher-quality regenerated or hand-painted source asset is available.
- Chrome headless QA at `1440 x 1024` confirmed `/music` reaches ready state, canvas is `1440 x 1024`, rail buttons render `15` entries, and selecting `O01`, `O08`, and `O09` all updates the object card with `3D response active`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-bedroom-clean-default.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-bedroom-clean-mascot-selected.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-bedroom-clean-daybed-selected.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-bedroom-clean-headphones-selected.png`.
- `npm run build`, `git diff --check`, and Blender GLB export passed. Vite still reports the expected large-chunk warning because the 3D route remains in the main bundle.

## Follow-up Music v51 Pose Assist - 2026-06-18

- Kept v51 as the preferred mascot face/body base, but changed the main bear from a single full lower-body cutout to an upper-body cutout plus modeled 3D lower-body helper.
- Added `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v51-upper.png` as a non-destructive variant that fades out the awkward original lower-leg/old-vinyl region.
- Added modeled `pose_assist` denim shorts, bent legs, socks, sneakers, soles, blue shoe panels, and laces in `/Users/yichengshi/Documents/个人站/prototype/tools/build_music_sky_cabinet_asset.py`.
- Updated the runtime outline list so the new modeled lower-body parts receive the same toon-outline treatment as the rest of the mascot.
- Chrome headless QA at `1440 x 1024` confirmed selecting `O01` still updates the object card to `Floating Bear` with `3D response active`.
- Evidence file: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-pose-assist-v3-mascot-selected.png`.
- Blender GLB export passed for this pose-assist pass.

## Follow-up Music v51 Leg/Foot Action Pass - 2026-06-18

- The user clarified that the bear did not need a new overall position; the issue was the mascot's own action, especially the legs and feet.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/build_music_sky_cabinet_asset.py` so the pose-assist lower body reads as a compact flying key pose: the front leg extends forward/down, the rear leg stays closer to the body, and the sneakers no longer sit on the same flat baseline.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb` and updated the runtime GLB cache key to `mascot-v51-pose-assist-v5`.
- Chrome headless QA at `1440 x 1024` confirmed selecting `O01` still updates the object card to `Floating Bear` with `3D response active`.
- Evidence file: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-pose-assist-v5-mascot-selected.png`.

## Follow-up Music v51 Leg/Foot Naturalness Pass - 2026-06-18

- Tightened the modeled v51 pose-assist lower body again after review: the front foot now sits closer under the body, the front shin is shorter, and the rear leg tucks back at a higher angle instead of reading as a wide seated split.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb` and updated the runtime GLB cache key to `mascot-v51-pose-assist-v6`.
- Chrome headless QA at `1440 x 1024` and `390 x 844` confirmed selecting `O01` still updates the object card to `Floating Bear`, keeps all `18` rail items, and has no page-level horizontal overflow.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-pose-assist-v6-mascot-selected-1440x1024.png` and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-pose-assist-v6-mascot-selected-390x844.png`.

## Follow-up Music Slot And Rail Pass - 2026-06-18

- Added stable replacement metadata for all user-fillable media surfaces: `album-slot-01` through `album-slot-06` and `poster-slot-01` through `poster-slot-03`.
- Added poster entries `P01`, `P02`, and `P03` to the bottom rail, increasing selectable rail targets from `15` to `18` while preserving the existing album and object entries.
- Bound album/poster hit targets to their matching GLB frame or sleeve objects so selected slots lightly lift/tilt in 3D instead of only showing a transparent hitbox.
- Updated the object card to show each album/poster slot as ready for future square cover or poster image replacement.
- Desktop Chrome QA at `1440 x 1024` confirmed `18` rail targets, `P01` selects `Pink Star Map` with `poster-slot-01`, `Y-13` selects `Yeezus` with `album-slot-01`, and `O01` still selects the mascot with `3D response active`.
- Mobile Chrome QA at `390 x 844` confirmed no page-level horizontal overflow; the rail scrolls internally with all `18` entries available.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-slot-rail-default.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-slot-rail-p01-selected.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-slot-rail-y13-selected.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-slot-rail-o01-selected.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-slot-rail-mobile-default.png`.
- `npm run build` and `git diff --check` passed. Vite still reports the expected large-chunk warning because the 3D route remains in the main bundle.

## Follow-up Music Slot Art Manifest Pass - 2026-06-18

- Added dedicated `_slot_art` planes to the Blender-generated GLB so album/poster images land on predictable UV surfaces instead of thin frame cubes.
- Added `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-slots/manifest.json` as the public replacement manifest. Empty `image` values keep the current blank room state.
- Updated the runtime slot map to target `album-slot-01` through `album-slot-06` and `poster-slot-01` through `poster-slot-03` against stable `_slot_art` node names.
- GLB JSON inspection confirmed `14` `_slot_art` nodes exist, including all `9` public album/poster replacement targets.
- Empty-manifest Chrome QA at `1440 x 1024` confirmed `18` rail items, successful manifest loading, and no slot-image requests beyond `manifest.json`.
- Route-injected manifest QA confirmed a test PNG appears visibly on `P01` / `poster-slot-01` and `Y-13` / `album-slot-01`, proving future real artwork can be inserted without changing the scene.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-slot-art-empty-manifest.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-slot-art-test-p01.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-slot-art-test-y13.png`.
- `npm run build`, `git diff --check`, and Blender GLB export passed. Vite still reports the expected large-chunk warning because the 3D route remains in the main bundle.

## Follow-up Music Interaction Beacon Pass - 2026-06-18

- Added a runtime `runtime_object_focus_beacon` group in `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx` with subtle 3D rings and a small colored point light that follows the currently hovered or selected album, poster, or room object.
- Tuned beacon opacity and radius clamps so poster focus remains visible but does not cover future artwork, and large furniture targets do not create oversized UI rings.
- Preserved existing object-specific responses: poster/album lift, cabinet drawer pull, lamp glow, glass-dome lift, sky-bit drift, rug pulse, daybed soft-part movement, and headphone/player nudge.
- Chrome headless QA at `1440 x 1024` confirmed `18` rail entries and successful state changes for `P01` (`Pink Star Map`), `O04` (`Wall Lamp`), and `O05` (`Low Cabinet`).
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-interaction-beacon-v2-p01.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-interaction-beacon-v2-o04-lamp.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-interaction-beacon-v4-o05-cabinet.png`.
- `npm run build` and `git diff --check` passed. Vite still reports the expected large-chunk warning because the 3D route remains in the main bundle.

## Follow-up Music Mobile Control Layer Pass - 2026-06-18

- Reworked the mobile `/music` control layer so the horizontal slot rail docks at the bottom edge instead of floating through the middle of the 3D view.
- Moved the object card above the rail, limited its mobile height, enabled internal scrolling, and added edge fading / scroll snap to the rail so all `18` album, poster, and object targets remain reachable.
- Chrome headless QA at `390 x 844` confirmed default, `O01` mascot, and `P01` poster states all keep `18` rail items, no page-level horizontal overflow, and the rail below the card. Canvas samples stayed nonblank in all checked states.
- Desktop Chrome QA at `1440 x 1024` confirmed the existing desktop rail/card layout was preserved for `O01`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mobile-polish-default-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mobile-polish-mascot-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mobile-polish-poster-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mobile-polish-mascot-1440x1024.png`.
- `npm run build`, `git diff --check`, and `music-slots/manifest.json` validation passed. Vite still reports the expected large-chunk warning because the 3D route remains in the main bundle.

## Follow-up Production Packaging Pass - 2026-06-18

- Added Vite `manualChunks` for `react-vendor` and `three-vendor` so the app entry chunk dropped from about `866.10 kB` minified to `66.20 kB` minified.
- Moved non-runtime generated concepts, QA comparison files, public QA screenshots, and public references from `prototype/public/` into `/Users/yichengshi/Documents/个人站/prototype/research/public-archive/`.
- Production `dist` dropped from about `771 MB` to `28 MB`; `prototype/public/` now contains only runtime assets for the current app: the homepage source image, Music GLB/cutouts, and the slot manifest.
- Production preview at `http://127.0.0.1:4175/` confirmed `/` renders, clicking the Music object navigates to `/music`, `/music` reaches ready state, `18` rail targets render, and `O01` selects `Floating Bear`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/prod-preview-home-mobile-true-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/prod-preview-music-clickthrough-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/prod-preview-music-o01-1440x1024.png`.
- Superseded packaging note: the later dynamic-loading pass removed homepage `three-vendor` modulepreload while preserving the same AI and Music visual states.

## Follow-up Music v51 Pose Assist v7 - 2026-06-18

- User clarified that the room/object placement should stay put; the issue was the mascot's own action, especially the legs and feet.
- Tightened the modeled lower-body helper in `/Users/yichengshi/Documents/个人站/prototype/tools/build_music_sky_cabinet_asset.py`: the front leg is shorter, the front sneaker now angles outward instead of sitting flat, and the rear leg/foot tuck farther behind the body.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb` and updated the runtime GLB cache key to `mascot-v51-pose-assist-v7`.
- Production preview at `http://127.0.0.1:4175/music` confirmed the route reaches ready state, `18` rail targets render, and `O01` selects `Floating Bear`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-pose-assist-v7-default-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-pose-assist-v7-bear-crop-accurate-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-pose-assist-v7-mascot-selected-1440x1024.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-pose-assist-v7-mascot-selected-390x844.png`.
- `npm run build`, `git diff --check`, and Blender GLB export passed. Vite still reports the expected large-chunk warning because the 3D route remains in the main bundle.

## Follow-up Music v51 Pose Assist v10 - 2026-06-18

- User clarified that no room/scene change was needed; the mascot action itself still felt strange, especially the legs and feet.
- Added `/Users/yichengshi/Documents/个人站/prototype/tools/prepare_music_bear_upper_cutout.py` so the upper-body cutout can be reproduced from the v51 source while removing old vinyl, lower-leg, shoe, and yellow-fragment ghosts.
- Reworked the pose-assist lower body in `/Users/yichengshi/Documents/个人站/prototype/tools/build_music_sky_cabinet_asset.py`: the legs now use flatter rounded pants shapes instead of round segmented tubes, the front foot is pulled closer, and the rear foot stays tucked higher.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb` and updated the runtime GLB cache key to `mascot-v51-pose-assist-v10-flat`.
- Production preview at `http://127.0.0.1:4175/music` confirmed the route reaches ready state, all `18` rail targets remain, and the GLB request uses `mascot-v51-pose-assist-v10-flat`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-pose-assist-v10-flat-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-pose-assist-v10-flat-mascot-selected-1440x1024.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-pose-assist-v10-flat-bear-crop-focused-1440x1024.png`.
- `npm run build` passed. Vite still reports the expected on-demand `three-vendor` chunk-size warning.

## Follow-up Music v51 Leg/Foot Depth Pass - 2026-06-18

- User clarified again that the room should stay fixed; the problem was the bear's own action, especially the legs and feet.
- Iterated through the modeled pose-assist lower body in `/Users/yichengshi/Documents/个人站/prototype/tools/build_music_sky_cabinet_asset.py`: rejected a wider airborne leg shape that still read like a seated split, then compacted the legs under the body.
- The final v14 pass moved the modeled shorts, legs, socks, and sneakers closer to the v51 upper cutout plane so the feet no longer sit visually on top of the foreground vinyl in the `/music` camera view.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb` and updated the runtime GLB cache key to `mascot-v51-pose-assist-v14-depth`.
- Production preview at `http://127.0.0.1:4175/music` confirmed the route reaches selected mascot state, the GLB request uses `mascot-v51-pose-assist-v14-depth`, and no browser console/page errors were reported.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-pose-assist-v14-depth-blender-render.png` and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-pose-assist-v14-depth-mascot-selected-1440x1024.png`.

## Follow-up Music v51 Source-Pose Clean Pass - 2026-06-18

- User clarified that the bear's own action still felt strange, especially the legs and feet, and that the room/placement did not need to move.
- Rejected the heavier modeled `pose_assist` leg direction after comparison because it made the legs read as add-ons rather than the original flying pose.
- Added `/Users/yichengshi/Documents/个人站/prototype/tools/prepare_music_bear_source_pose_cutout.py` to generate `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v51-source-pose-clean.png`: it preserves the v51 source-art legs and sneakers while stripping the non-mascot black-vinyl/yellow fragments that made the feet feel cluttered.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/build_music_sky_cabinet_asset.py` so the main `/music` mascot uses the source-pose clean cutout without the heavy modeled lower-body helper, then re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`.
- Updated the runtime GLB cache key to `mascot-v51-source-pose-clean`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-source-pose-clean-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-source-pose-clean-default-1440x1024.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v51-source-pose-clean-mascot-selected-1440x1024.png`.
- Verification: production preview at `http://127.0.0.1:4175/music` loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v51-source-pose-clean` with no page errors; `npm run validate:music-scene`, `npm run validate:music-slots`, `npm run build`, and `git diff --check` passed. Vite still reports the expected on-demand `three-vendor` chunk-size warning.

## Follow-up Dynamic Three Loading Pass - 2026-06-18

- Removed static `three` and `GLTFLoader` imports from `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx`.
- Added shared dynamic loaders for the AI WebGL signal field and active `MusicWorldSceneV3` GLB scene, so the heavy Three.js chunk loads only when a 3D surface is opened.
- Production build output confirmed `dist/index.html` only modulepreloads `react-vendor`; `three-vendor` is no longer preloaded on the homepage.
- Production preview QA at `http://127.0.0.1:4175/` confirmed homepage first load had `hasThreeRequest: false`, opening AI with keyboard `2` had `hasThreeRequest: true`, and `/music` had `hasThreeRequest: true` plus the GLB loaded.
- Music click-through QA confirmed the homepage Music target navigates to `/music`, the room reaches ready state, and all `18` rail entries remain available.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/prod-dynamic-home-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/prod-dynamic-ai-1280x720.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/prod-dynamic-music-o01-1440x1024.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/prod-dynamic-music-clickthrough-1280x720.png`.
- `npm run build` passed. Vite still reports a large `three-vendor` chunk, but it is now on-demand instead of homepage-preloaded.

## Follow-up Music Deploy Hardening Pass - 2026-06-18

- Added `/Users/yichengshi/Documents/个人站/prototype/vercel.json` for SPA rewrites when deploying `prototype/` as the Vercel source root.
- Added `/Users/yichengshi/Documents/个人站/prototype/public/_redirects` so static hosts that support redirect files can serve `/music` and other direct routes from `index.html`.
- Added `/Users/yichengshi/Documents/个人站/prototype/tools/validate_music_slots.py` plus `npm run validate:music-slots` to verify the stable album/poster slot manifest before future real artwork imports.
- Extended `validate_music_slots.py` to inspect `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb` and verify all `9` public album/poster slot ids still have their expected `_slot_art` GLB node targets.
- Added `/Users/yichengshi/Documents/个人站/prototype/tools/validate_music_scene.py` plus `npm run validate:music-scene` to verify all `18` `/music` focus targets still bind to exported GLB nodes: `6` albums, `3` posters, and `9` room objects.
- Updated README and architecture notes with the current build, deploy, and Music artwork-slot workflow.
- Verification: `npm run validate:music-scene` reports `18` focus targets and `30` GLB target bindings; `npm run validate:music-slots` reports `9` music slots and `9` GLB slot surfaces; `npm run build` passed. `dist/_redirects` is present after build.

## Follow-up Music Artwork Import Readiness Pass - 2026-06-18

- Added `--require-filled` to `/Users/yichengshi/Documents/个人站/prototype/tools/validate_music_slots.py` so the current blank room can still pass default validation, while future real-artwork imports can fail if any of the `9` album/poster slots are still empty.
- Added `/Users/yichengshi/Documents/个人站/docs/music-artwork-import.md` as the handoff guide for where to place album/poster images and how to edit `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-slots/manifest.json`.
- Refreshed route-injected manifest QA against the current `mascot-v51-source-pose-clean` GLB: a temporary manifest injected `9` high-contrast test images without changing the production manifest, and the images appeared on the 3D album/poster surfaces.
- Pixel comparison against the blank-room screenshot reported `307278` changed pixels (`20.84%`) and `168585` strong-change pixels (`11.43%`), confirming visible slot replacement rather than a no-op manifest read.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-slot-artwork-injected-1440x1024.png` and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-slot-artwork-injected-diff.png`.
- Verification: `npm run validate:music-slots` still reports `0` artwork files configured for the intentional blank production manifest; `python3 tools/validate_music_slots.py --require-filled` correctly fails on the same blank manifest until real artwork is added.

## Follow-up Music Runtime QA Automation Pass - 2026-06-18

- Added `/Users/yichengshi/Documents/个人站/prototype/tools/qa_music_runtime.mjs` plus `npm run qa:music-runtime`.
- The script starts a local production preview from `dist`, launches system Chrome through the Chrome DevTools Protocol, and verifies `/music` as a deploy-like page rather than a dev-only route.
- The latest script also verifies homepage `MUSIC` click-through to `/music`, `Return Index` navigation back to `/`, and a mobile `390 x 844` layout/interaction smoke check.
- Runtime QA passed with the active GLB request `/assets/music-sky-cabinet-v1.glb?rev=mascot-v51-source-pose-clean`.
- All `18` rail targets selected successfully: `6` album slots, `3` poster slots, and `9` room-object targets.
- Default view exposed `14` projected hotspots; a projected hotspot click selected `Pink Star Map`.
- Camera interaction checks passed: drag moved projected hotspots by `126.38px` on average, and wheel input moved them by `31.91px` on average.
- Mobile QA exposed `5` visible hotspots, selected `Yeezus` from the rail, and confirmed the object card docks above the rail without horizontal overflow.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`.

## Follow-up Music Frame Detail Pass - 2026-06-18

- Upgraded `/Users/yichengshi/Documents/个人站/prototype/tools/build_music_sky_cabinet_asset.py` so every album/poster frame uses richer gallery framing: backing boards, recessed mat boards, inner lips, glass sheen planes, diagonal glass highlights, corner pins, and deeper shadow layers.
- Preserved all public artwork replacement surfaces such as `wall_frame_tall_gold_slot_art`, `cabinet_frame_left_slot_art`, `small_round_table_frame_slot_art`, and `record_crate_3_album_slot_art`.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`; the GLB is now about `4.8 MB`, up from roughly `3.8 MB`.
- Updated the runtime GLB cache key to `mascot-v51-frame-detail-v1`.
- Verification: `npm run validate:music-slots`, `npm run validate:music-scene`, `npm run build`, and `npm run qa:music-runtime` passed. Runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v51-frame-detail-v1`, selected all `18` targets, exposed `14` desktop hotspots and `5` mobile hotspots, and reported drag/wheel movement of `138.33px` and `31.54px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-frame-detail-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`.

## Follow-up Music Object Response Depth Pass - 2026-06-18

- Added object-scoped runtime material responses in `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx`: interactive GLB target meshes now clone their materials before receiving hover/selected responses, so shared source materials are not globally tinted.
- Album/poster/object selection now adds local emissive lift, glass opacity/shine changes, slight metal color response, and an inspection fill light near the active object.
- `_slot_art` materials are deliberately excluded from color/emissive changes so future real album covers and posters stay visually faithful.
- Verification: `npm run validate:music-slots`, `npm run validate:music-scene`, `npm run build`, and `npm run qa:music-runtime` passed. Runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v51-frame-detail-v1`, selected all `18` targets, exposed `14` desktop hotspots and `5` mobile hotspots, and reported drag/wheel movement of `149.6px` and `31.46px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-frame-detail-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`.

## Follow-up Music v51 Pose Balance Pass - 2026-06-18

- Kept the preferred v51 mascot face/body direction instead of switching back to the lower-similarity v53 or the heavier modeled `pose_assist` legs.
- Added `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v51-source-pose-v2.png`, generated from `/Users/yichengshi/Documents/个人站/prototype/tools/prepare_music_bear_source_pose_cutout.py`, to remove the left-shoe residue line while preserving the source-art flying legs and sneakers.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/build_music_sky_cabinet_asset.py` so the main and tiny mascot use the v2 cutout and a slightly stronger airborne tilt, then re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`.
- Updated the runtime GLB cache key to `mascot-v51-pose-balance-v2`.
- Extended `/Users/yichengshi/Documents/个人站/prototype/tools/qa_music_runtime.mjs` so production QA captures a dedicated `Floating Bear` selected-state screenshot after verifying all `18` rail targets.
- Verification: `npm run validate:music-slots`, `npm run validate:music-scene`, `npm run build`, `node --check tools/qa_music_runtime.mjs`, and `npm run qa:music-runtime` passed. Runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v51-pose-balance-v2`, selected all `18` targets, exposed `14` desktop hotspots and `5` mobile hotspots, and reported drag/wheel movement of `136.67px` and `32.17px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-graduation-bear-cutout-v51-source-pose-v2-magenta-diagnostic.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-frame-detail-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`.

## Follow-up Music Mobile Hotspot Tap Pass - 2026-06-18

- Increased the mobile `/music` projected hotspot hit area to `44px` while keeping the visible circular dot small and the text label hidden on mobile.
- Extended `/Users/yichengshi/Documents/个人站/prototype/tools/qa_music_runtime.mjs` so the `390 x 844` production-preview pass finds a visible projected hotspot, verifies that `document.elementFromPoint()` resolves to that hotspot, taps it via Chrome input coordinates, and confirms the selected object card updates before testing the rail.
- Latest runtime QA tapped `Inspect Die Lit` directly in the mobile 3D view and selected `Die Lit`, proving mobile users can interact with scene hotspots without relying only on the bottom rail.
- Verification: `node --check tools/qa_music_runtime.mjs`, `npm run build`, and `npm run qa:music-runtime` passed. Runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v51-pose-balance-v2`, exposed `14` desktop hotspots and `5` mobile hotspots, and reported drag/wheel movement of `170.94px` and `31.8px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`.

## Follow-up Music Interaction Completeness Audit - 2026-06-18

- Audited all `18` `/music` rail targets in production preview: `6` album slots, `3` poster slots, and `9` room-object targets.
- Every desktop rail target selected successfully, set `aria-current="true"`, updated the object card title, and entered a selected state with either `Album slot armed`, `Poster slot armed`, or `3D response active`.
- Added descriptive rail button labels such as `Select album slot Y-13: Yeezus`, `Select poster slot P03: Black Field Note`, and `Select room object O09: Headphone Cue`.
- Added `/Users/yichengshi/Documents/个人站/prototype/public/favicon.svg` and linked it from `/Users/yichengshi/Documents/个人站/prototype/index.html`; final production preview QA reported no console errors and no `4xx` responses.
- Mobile QA at `390 x 844` confirmed the beginning, middle, and final rail targets (`Y-13`, `P03`, `O09`) are reachable, selected correctly, and do not create page-level horizontal overflow.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-interaction-complete-audit-clean.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-interaction-complete-audit-clean-1440x1024.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-mobile-rail-endpoint-clean-390x844.png`.
- `npm run build` and `git diff --check` passed after the interaction-label and favicon pass. Vite still reports the on-demand `three-vendor` chunk size warning.

## Follow-up Music Spatial Interaction Audit - 2026-06-18

- Audited scene-level interaction beyond the bottom rail in production preview.
- Default desktop view exposed `14` projected 3D hotspots. Every visible hotspot was clicked by its `Inspect ...` label and successfully selected the matching target with no failures.
- Dragging directly on the WebGL canvas changed projected hotspot positions by an average of `71.07px`, confirming orbit inspection is active.
- Wheel input changed projected hotspot positions by an average of `108.9px`, confirming depth/zoom inspection is active.
- Selected state survived camera gestures: after drag and after wheel, the object card still showed `Floating Bear` and `data-selected="true"`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-visible-hotspots-complete-audit.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-spatial-interaction-audit.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-spatial-interaction-after-wheel-1440x1024.png`.

## Follow-up Music Mascot v52 Leg Pose - 2026-06-18

- User clarified that the issue was not the room, camera, or interaction pass; the mascot action itself looked strange, especially the legs and feet.
- Kept the preferred v51 face and upper-body read, but changed the active mascot back to the cleaned upper-body cutout plus modeled lower body. The lower body is now tucked behind the clothing instead of sitting visibly on top of the torso.
- Rebuilt the leg pose so both legs share one diagonal flying direction, the hip connection sits under the jacket, and the sneakers no longer come from the original source-art lower-body residue.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb` and updated the runtime GLB cache key to `mascot-v52-leg-pose`.
- Verification: `npm run validate:music-slots`, `npm run validate:music-scene`, `npm run build`, `node --check tools/qa_music_runtime.mjs`, and `npm run qa:music-runtime` passed. Runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v52-leg-pose`, exposed `14` desktop hotspots and `5` mobile hotspots, and selected `Floating Bear` successfully.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v52-leg-pose-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-inspection-pulse-1440x1024.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`.

## Follow-up Music Selection Stage Polish - 2026-06-18

- Added a runtime selection-stage layer to `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx`: selected or hovered targets now receive a soft floor or wall light anchor in the Three.js scene instead of only a UI card, wireframe, or material glow.
- The stage response is target-aware: poster/wall/lamp targets use a wall wash; album/table/cabinet-like targets use a floor ellipse; aerial objects such as `Floating Bear` and `Vinyl Orbit` also receive a restrained back-wall glow so the selection reads in space.
- Reduced the selection camera pulse so the inspection state feels less cropped while keeping the short pulse feedback.
- Extended `/Users/yichengshi/Documents/个人站/prototype/tools/qa_music_runtime.mjs` to assert that the `Floating Bear` selected-state capture activates the runtime selection-stage layer.
- Verification: `npm run validate:music-slots`, `npm run validate:music-scene`, `npm run build`, `node --check tools/qa_music_runtime.mjs`, and `npm run qa:music-runtime` passed. Runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v52-leg-pose`, confirmed `selectionStage: true`, exposed `14` desktop hotspots and `5` mobile hotspots, and reported drag/wheel movement of `155.59px` and `32.23px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-inspection-pulse-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`.

## Follow-up Music Mascot v54 Source Pose - 2026-06-18

- User clarified that the current mascot action still looked strange, especially the legs and feet. The issue was the mascot pose itself, not the room, interaction, or camera.
- Tested a shorter modeled-leg pass, but the result still read as assembled geometry: the rear foot was swallowed by the pants and the front foot still felt like a sliding add-on.
- Switched the active mascot to the cleaned v51 source-pose cutout instead. `/Users/yichengshi/Documents/个人站/prototype/tools/prepare_music_bear_source_pose_cutout.py` now strips the non-mascot vinyl/yellow residue while preserving the original flying leg/foot action.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`, updated the runtime GLB cache key to `mascot-v54-source-pose`, and updated the Floating Bear object state to `v54 mascot / source pose`.
- Verification: `npm run validate:music-slots`, `npm run validate:music-scene`, `npm run build`, `node --check tools/qa_music_runtime.mjs`, and `npm run qa:music-runtime` passed. Runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v54-source-pose`, confirmed `orbitInertiaAfterDrag: true` and `selectionStage: true`, exposed `14` desktop hotspots and `5` mobile hotspots, and reported drag/wheel movement of `156.08px` and `31.92px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v54-source-pose-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-inspection-pulse-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`.

## Follow-up Music Direct Canvas Hitbox QA - 2026-06-18

- Added runtime projection data for each `/music` focus target's 3D hitbox center in addition to the visible hotspot label position. The visible hotspot UI remains unchanged, but QA can now target the actual canvas hitbox.
- Exposed `data-hover-target` and `data-direct-select-target` on the WebGL canvas so runtime QA can distinguish direct canvas selection from rail or HTML hotspot selection.
- Hardened pointer capture/release calls so synthetic QA pointer events cannot raise `NotFoundError` while normal pointer drag behavior still uses capture when the browser provides it.
- Extended `/Users/yichengshi/Documents/个人站/prototype/tools/qa_music_runtime.mjs` to dispatch pointer/click events directly to the canvas at the `Floating Bear` hitbox center and assert that `object:mascot` selects `Floating Bear`.
- Verification: `npm run validate:music-slots`, `npm run validate:music-scene`, `node --check tools/qa_music_runtime.mjs`, `npm run build`, and `npm run qa:music-runtime` passed. Runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v54-source-pose`, confirmed `directCanvasSelection.directSelectTarget: object:mascot`, `orbitInertiaAfterDrag: true`, `selectionStage: true`, exposed `14` desktop hotspots and `5` mobile hotspots, and reported drag/wheel movement of `97.94px` and `31.49px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-inspection-pulse-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`.

## Follow-up Music Mascot v55 Natural Pose - 2026-06-18

- User clarified that the room and global motion did not need to move; the mascot's own legs and feet still felt odd.
- Tested a heavier modeled-leg adjustment, but it made the lower body read as separated 3D parts rather than the original illustration style.
- Added `/Users/yichengshi/Documents/个人站/prototype/tools/prepare_music_bear_natural_pose_cutout.py` to preserve the original source-art look while subtly shortening, rotating, and re-centering the lower-body pixels into a more natural airborne pose.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`, updated the runtime GLB cache key to `mascot-v55-natural-legs`, and updated the Floating Bear object state to `v55 mascot / natural legs`.
- Verification: `npm run validate:music-slots`, `npm run validate:music-scene`, `npm run build`, `node --check tools/qa_music_runtime.mjs`, and `npm run qa:music-runtime` passed. Runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v55-natural-legs`, exposed `18` rail targets, `14` desktop hotspots, and `5` mobile hotspots, and reported drag/wheel movement of `97px` and `32.1px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v55-natural-legs-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-inspection-pulse-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`.

## Follow-up Music All Main Object Direct Canvas QA - 2026-06-18

- Extended `/Users/yichengshi/Documents/个人站/prototype/tools/qa_music_runtime.mjs` so production-preview QA directly clicks the WebGL canvas hitbox for all 9 main room objects, not only the rail, projected HTML hotspots, or Floating Bear.
- Tightened overlapping hitboxes in `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx`: the glass dome now targets the upper dome instead of the album-covered base, the low cabinet targets the front drawer face instead of the album-covered cabinet center, the sky window targets a visible left sky panel, and the bear rug targets its exposed front edge rather than the daybed-covered center.
- Direct canvas selections verified: `Floating Bear`, `Vinyl Orbit`, `Memory Dome`, `Wall Lamp`, `Low Cabinet`, `Sky Window`, `Bear Rug`, `Listening Daybed`, and `Headphone Cue`.
- Verification: `npm run build`, `node --check tools/qa_music_runtime.mjs`, `npm run validate:music-scene`, `npm run validate:music-slots`, and `npm run qa:music-runtime` passed. Runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v55-natural-legs`, confirmed `18` rail targets, `15` visible desktop hotspots, `5` mobile hotspots, and reported drag/wheel movement of `284.26px` and `31.71px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-frame-detail-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-inspection-pulse-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`.

## Follow-up Music All Target Direct Canvas QA - 2026-06-18

- Extended `/Users/yichengshi/Documents/个人站/prototype/tools/qa_music_runtime.mjs` again so production-preview QA directly clicks the WebGL canvas hitbox for all 18 `/music` targets: `6` album slots, `3` poster slots, and `9` main room objects.
- Added explicit inspect-camera focus positions for the wall posters in `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx` so `Pink Star Map`, `Red Night Flyer`, and `Black Field Note` enter the direct canvas hitbox test reliably instead of depending on rail-only selection.
- Direct canvas selections verified: `Yeezus`, `Die Lit`, `Whole Lotta Red`, `Pink Tape`, `Luv Is Rage 2`, `Donda`, `Pink Star Map`, `Red Night Flyer`, `Black Field Note`, `Floating Bear`, `Vinyl Orbit`, `Memory Dome`, `Wall Lamp`, `Low Cabinet`, `Sky Window`, `Bear Rug`, `Listening Daybed`, and `Headphone Cue`.
- Verification: `npm run build` and `npm run qa:music-runtime` passed after the all-target QA extension. Runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v55-natural-legs`, confirmed `18` rail targets, `15` visible desktop hotspots, `18` direct canvas selections, `5` mobile hotspots, and reported drag/wheel movement of `366.87px` and `31.96px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-frame-detail-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-inspection-pulse-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`.

## Follow-up Music Mascot v56 Float Angle - 2026-06-18

- User clarified that the room and global interaction did not need to move; the mascot action itself still felt strange, especially the legs and feet.
- Tested a modeled-leg replacement and a lower-body raster transplant, but rejected both because the modeled legs broke the original illustration style and the lower-body transplant created jacket/body discontinuities.
- Kept `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v55-natural-pose.png` as the active illustrated mascot source, then adjusted the Blender billboard rotation in `/Users/yichengshi/Documents/个人站/prototype/tools/build_music_sky_cabinet_asset.py` so the bear reads less horizontally thrown while preserving the original legs and sneakers.
- Updated `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx` to use the new GLB cache key `mascot-v56-relaxed-feet`, updated the object card state to `v56 mascot / cleaner float angle`, lowered the `Whole Lotta Red` direct-hitbox away from the vinyl orbit overlap, and made canvas click selection prefer the already focused target when a ray intersects both it and a foreground object.
- Verification: `npm run validate:music-scene`, `npm run build`, and `npm run qa:music-runtime` passed. Runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v56-relaxed-feet`, confirmed `18` rail targets, `15` visible desktop hotspots, all `18` direct canvas selections, `5` mobile hotspots, and reported drag/wheel movement of `404.17px` and `30.98px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v56-upright-feet-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`.

## Follow-up Music Mascot v57 Flight Legs - 2026-06-18

- User clarified again that the issue was the bear's own action rather than the room placement, with the legs and feet still feeling strange.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/prepare_music_bear_natural_pose_cutout.py` to emit `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v57-flight-pose.png`: the lower body is slightly reduced, rotated back into the direction of travel, and placed as a cleaner flight trail while preserving the original illustrated source style.
- Rejected a more aggressive back-foot-only transplant because it created visible discontinuities, white edge fragments, and a cutout feel; the adopted v57 approach keeps the lower body as one coherent illustrated layer.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`, updated the runtime GLB cache key to `mascot-v57-flight-legs`, and updated the Floating Bear object-card state to `v57 mascot / flight-leg pass`.
- Verification: `npm run validate:music-scene`, `npm run validate:music-slots`, `node --check tools/qa_music_runtime.mjs`, `npm run build`, and `npm run qa:music-runtime` passed. Runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v57-flight-legs`, confirmed `18` rail targets, `15` desktop hotspots, all `18` direct canvas selections, `5` mobile hotspots, and reported drag/wheel movement of `433.09px` and `30.41px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v57-flight-legs-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`.

## Follow-up Music Reaction Mode QA - 2026-06-18

- Restored current-focus priority for direct WebGL canvas clicks in `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx` so dense overlapping objects keep selecting the item already brought into inspection focus.
- Added stable runtime reaction signals on the `/music` canvas: `data-reaction-target` and `data-reaction-mode`. Albums report `album-slot`, posters report `poster-frame`, and major room objects report distinct modes such as `floating-mascot`, `vinyl-orbit`, `memory-dome`, `wall-lamp`, `cabinet-drawers`, `sky-window`, `bear-rug`, `listening-daybed`, and `headphone-cue`.
- Extended `/Users/yichengshi/Documents/个人站/prototype/tools/qa_music_runtime.mjs` so every one of the `18` direct canvas targets must select successfully and expose the expected reaction mode. This protects the richer object-specific interaction layer while the visual scene continues to evolve.
- Verification: `npm run validate:music-scene`, `npm run validate:music-slots`, `node --check tools/qa_music_runtime.mjs`, `git diff --check`, `npm run build`, and `npm run qa:music-runtime` passed. Runtime QA confirmed all `18` direct canvas targets with expected reaction modes, `15` desktop hotspots, `5` mobile hotspots, and drag/wheel movement of `295.48px` and `30.92px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-frame-detail-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-inspection-pulse-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`.

## Follow-up Music Mobile HUD Polish - 2026-06-18

- Tightened the mobile `/music` HUD in `/Users/yichengshi/Documents/个人站/prototype/src/styles.css`: the page no longer vertically scrolls over the fixed 3D scene, the title is smaller, the object card is shorter and denser, and the bottom rail uses smaller gallery-control sizing while preserving the `44px` projected-hotspot tap area.
- Moved the invisible `Headphone Cue` direct-click hitbox in `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx` upward and forward so the daybed no longer steals that target during direct canvas QA.
- Added a short wait after each rail focus in `/Users/yichengshi/Documents/个人站/prototype/tools/qa_music_runtime.mjs` before direct canvas clicks, so the projection data is tested after the camera/hotspot layer has refreshed.
- Verification: `npm run validate:music-scene`, `npm run build`, `node --check tools/qa_music_runtime.mjs`, and `npm run qa:music-runtime` passed. Runtime QA confirmed `18` rail targets, `15` desktop hotspots, all `18` direct canvas selections, `5` mobile hotspots, and reported drag/wheel movement of `342.11px` and `30.3px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`.

## Follow-up Music Mascot v58 Natural Flight Feet - 2026-06-18

- User clarified that the bear did not need more global motion; the issue was the mascot pose itself, especially the legs and feet.
- Rejected another whole-lower-body raster rescale because it reduced shoe size but kept both feet locked together in the same awkward direction.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/build_music_sky_cabinet_asset.py` so the active mascot keeps the preferred illustrated face/upper-body cutout while using a shorter asymmetric pose-assist lower body: one leg tucks back, one extends slightly, both sneakers are smaller and angled away from the camera, and thin outline layers make the legs read closer to the illustration.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`, updated the runtime GLB cache key to `mascot-v58-natural-flight-feet`, and updated the Floating Bear object-card state to `v58 mascot / natural flight feet`.
- Verification: `npm run validate:music-scene`, `npm run validate:music-slots`, `npm run build`, and `npm run qa:music-runtime` passed. Runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v58-natural-flight-feet`, confirmed `18` rail targets, `15` desktop hotspots, all `18` direct canvas selections, `5` mobile hotspots, and reported drag/wheel movement of `319.69px` and `29.74px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v58-natural-flight-feet-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`.

## Follow-up Music Deploy Runtime Cleanup - 2026-06-18

- Moved non-runtime preview/research files out of `/Users/yichengshi/Documents/个人站/prototype/public/parallel` and into `/Users/yichengshi/Documents/个人站/prototype/research/public-archive/parallel-runtime-cleanup-v58-2026-06-18/` so Vite no longer copies those files into `dist`.
- Confirmed there are no remaining `/parallel` runtime references in `/Users/yichengshi/Documents/个人站/prototype/src`, `/Users/yichengshi/Documents/个人站/prototype/public`, `/Users/yichengshi/Documents/个人站/prototype/dist`, `README.md`, or `docs/`.
- Verification: `npm run verify:music` passed. It covered Music scene validation, Music slot validation, public-only runtime asset validation, QA script syntax, production build, dist deploy fallback validation, and browser runtime QA.
- Verification details: runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v58-natural-flight-feet`, confirmed `18` rail targets, `15` desktop hotspots, `5` mobile hotspots, and reported drag/wheel movement of `321.76px` and `30.5px`.
- Deploy artifact evidence: `/Users/yichengshi/Documents/个人站/prototype/dist` is about `29 MB` and contains only `dist`, `dist/assets`, and `dist/assets/music-slots` directories at depth 2; `/Users/yichengshi/Documents/个人站/prototype/public` contains only runtime public directories at depth 2.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-frame-detail-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-inspection-pulse-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`.

## Follow-up Music Artwork Slot Contract - 2026-06-18

- Expanded `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-slots/manifest.json` from a simple filename map into a real artwork import contract. Every album/poster slot now records `fit`, `displayAspect`, `sourceAspect`, `recommendedPixels`, and its exact GLB `_slot_art` surface.
- Updated `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx` so loaded slot textures use `cover` fitting based on the manifest display aspect. Future real album covers and posters keep their source proportions and crop into the physical 3D frame instead of stretching.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/validate_music_slots.py` so `npm run validate:music-slots` protects the slot contract metadata, not only the presence of image filenames and GLB surfaces.
- Updated `/Users/yichengshi/Documents/个人站/docs/music-artwork-import.md` with the slot table, recommended image sizes, filename examples, manifest-edit example, and release-check command.
- Verification: `npm run validate:music-slots` passed with `9` music slots and `9` GLB slot surfaces; `npm run verify:music` passed after the runtime texture-fitting change. Runtime QA loaded `/assets/music-sky-cabinet-v1.glb?rev=mascot-v58-natural-flight-feet`, confirmed `18` rail targets, `15` desktop hotspots, `5` mobile hotspots, and reported drag/wheel movement of `385.24px` and `30.76px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-frame-detail-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-inspection-pulse-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`.

## Follow-up Music Mascot v59 Source-Pose Feet - 2026-06-18

- User clarified that the page did not need broader movement changes; the current mascot pose itself felt strange, especially the legs and feet.
- Rejected the v58 lower-body read because the separate thigh/knee/shin pieces still looked segmented, and the sneakers could read as a dangling or standing pose.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/build_music_sky_cabinet_asset.py` so the active mascot keeps the preferred illustrated face/upper-body cutout while the lower body becomes two continuous 3D source-pose legs. Both sneakers now trail along the same lower-left flight line instead of spreading apart like planted feet.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`, updated the runtime GLB cache key to `mascot-v59-source-pose-feet`, and updated the Floating Bear object-card state to `v59 mascot / source-pose feet`.
- Verification: `npm run verify:music` passed. Runtime QA loaded the active `mascot-v59-source-pose-feet` GLB, confirmed `18` rail targets, `15` desktop hotspots, all `18` direct canvas selections, `5` mobile hotspots, and reported drag/wheel movement of `343.17px` and `30.56px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v59-source-pose-feet-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`.

## Follow-up Music Artwork Runtime Fixture QA - 2026-06-18

- Added a QA-only manifest injection mode to `/Users/yichengshi/Documents/个人站/prototype/tools/qa_music_runtime.mjs`. The production `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-slots/manifest.json` remains blank, while QA temporarily feeds the browser one square album PNG and one tall poster PNG.
- Updated `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx` so loaded slot artwork reports its runtime slot id, GLB target surface, image/display aspect, crop axis, repeat, and offset on the `music-world-canvas` dataset. This lets browser QA prove real images reached the 3D surfaces instead of only checking that a manifest was requested.
- Added `npm run qa:music-slot-art-runtime` and extended `npm run verify:music` so release checks now cover both the normal blank-slot room and the QA-only artwork-filled room.
- Verification: `npm run verify:music` passed. Default runtime QA confirmed `18` rail targets, `15` desktop hotspots, `5` mobile hotspots, and drag/wheel movement of `265.63px` and `30.37px`. Slot-art fixture QA confirmed `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, with album cover fitting `repeatY: 0.753` and `offsetY: 0.1235`, and reported drag/wheel movement of `384.97px` and `30.77px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-frame-detail-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`.

## Follow-up Music Mascot v60 Source Flight Pose - 2026-06-18

- User clarified that the page and wider interaction layer did not need movement changes; the remaining problem was the mascot's own pose, especially the legs and feet.
- Rejected the first v60 procedural bent-leg attempt after visual inspection because the extra hip/knee/ankle pieces made the lower body read like segmented blue parts rather than a natural cartoon flight pose.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/build_music_sky_cabinet_asset.py` so the active GLB uses the cleaner full illustrated flight silhouette for the mascot rather than the procedural lower-body helper. This keeps the legs and sneakers aligned with the original airborne action while the object still lives inside the 3D room with depth, shadow, hover/selection response, and GLB placement.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`, updated the runtime GLB cache key to `mascot-v60-source-flight-pose`, and updated the Floating Bear object-card state to `v60 mascot / source flight pose`.
- Verification: `npm run verify:music` passed. Default runtime QA loaded `mascot-v60-source-flight-pose`, confirmed `18` rail targets, `15` desktop hotspots, all `18` direct canvas selections, `5` mobile hotspots, and reported drag/wheel movement of `295.5px` and `30.15px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, and reported drag/wheel movement of `342.88px` and `30.52px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v60-source-flight-pose-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Mascot v61 Compact Flight Feet - 2026-06-18

- User clarified that the wider room did not need movement changes; the strange read was specifically the mascot's own action, especially the legs and feet.
- Rejected a split-shoe/layered transplant test because moving individual shoes separately made the knees, pants, and sneakers look pasted together. The accepted pass keeps the lower body as one continuous illustrated source layer.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/prepare_music_bear_natural_pose_cutout.py` to emit `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v61-compact-flight-feet.png`: the lower-body layer is scaled down, tightened vertically, rotated slightly into the travel direction, and tucked closer behind the torso so the shoes no longer dominate the foreground.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`, updated the runtime GLB cache key to `mascot-v61-compact-flight-feet`, and updated the Floating Bear object-card state to `v61 mascot / compact flight feet`.
- Verification: `npm run verify:music` passed. Default runtime QA loaded `mascot-v61-compact-flight-feet`, confirmed `18` rail targets, `15` desktop hotspots, `5` mobile hotspots, and reported drag/wheel movement of `265.75px` and `30.35px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, and reported drag/wheel movement of `239.36px` and `30.56px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v61-compact-flight-feet-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Album And Poster Surface Motion - 2026-06-18

- Added object-scoped runtime motion for `/music` album and poster targets in `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx`. Selected album target meshes now move slightly forward and lift like a physical sleeve being pulled out of the cabinet; selected poster target meshes now peel subtly off the wall with a small inspection tilt.
- Added `data-surface-motion`, `data-surface-motion-target`, and `data-surface-motion-mode` to the 3D canvas so the browser runtime can prove that this physical motion state is active instead of relying on screenshots alone.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/qa_music_runtime.mjs` so every direct album canvas selection must report `album-pullout`, and every direct poster canvas selection must report `poster-peel`.
- Verification: `npm run verify:music` passed. Default runtime QA confirmed `18` rail targets, `15` desktop hotspots, all `18` direct canvas selections, `5` mobile hotspots, and reported drag/wheel movement of `384.64px` and `30.7px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, and reported drag/wheel movement of `342.99px` and `30.55px`.
- Evidence: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json` reports `album:yeezus` with `surfaceMotionMode: "album-pullout"` and `poster:star-map` with `surfaceMotionMode: "poster-peel"`. Screenshot evidence remains `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-frame-detail-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-frame-detail-1440x1024.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Hover Response Contracts - 2026-06-18

- Added explicit hover-response state to the `/music` WebGL canvas in `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx`: `data-hover-response`, `data-hover-response-target`, and `data-hover-response-mode`.
- Runtime QA now hovers the actual projected 3D hitbox center for all 18 targets before clicking them. Albums report `album-hover-lift`, posters report `poster-hover-peel`, and the 9 room objects report `mascot-hover-float`, `vinyl-hover-spin`, `dome-hover-glint`, `lamp-hover-warmup`, `cabinet-hover-drawer`, `sky-hover-parallax`, `rug-hover-tuft`, `daybed-hover-soften`, and `headphones-hover-cue`.
- This protects the pre-click tactile layer: users should feel the room respond while exploring, not only after committing to a selection.
- Verification: `npm run verify:music` passed. Default runtime QA loaded `mascot-v62-natural-flight-feet`, confirmed all `18` `directCanvasHovers`, and reported drag/wheel movement of `319.6px` and `30.41px`. Slot-art fixture QA also confirmed all `18` hovers with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, and reported drag/wheel movement of `381.76px` and `30.58px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-frame-detail-1440x1024.png`.

## Follow-up Music Primary Object Motion Contracts - 2026-06-18

- Added `data-object-motion`, `data-object-motion-target`, and `data-object-motion-mode` to the `/music` WebGL canvas in `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx`.
- The 9 primary room objects now expose explicit motion modes when selected: `object:mascot` -> `mascot-flight`, `object:vortex` -> `vinyl-orbit-spin`, `object:glass-dome` -> `dome-lift`, `object:lamp` -> `lamp-glow`, `object:cabinet` -> `drawer-pull`, `object:sky-window` -> `sky-parallax`, `object:rug` -> `rug-breath`, `object:daybed` -> `cushion-settle`, and `object:headphones` -> `headphone-lift`.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/qa_music_runtime.mjs` so direct canvas QA verifies these object motion modes for every primary room object, not only the rail selection and reaction label.
- Verification: `npm run verify:music` passed. Default runtime QA confirmed `18` rail targets, `15` desktop hotspots, all `18` direct canvas selections, `5` mobile hotspots, and reported drag/wheel movement of `265.86px` and `30.39px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, and reported drag/wheel movement of `321.64px` and `30.67px`.
- Evidence: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json` and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json` both report the 9 room-object `objectMotionMode` values above. Screenshot evidence remains `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-inspection-pulse-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, and the slot-art screenshot set with the same names under `music-runtime-qa-slot-art-*`.

## Follow-up Music Object Micro Detail Rigs - 2026-06-18

- Added a selected-room-object micro-detail rig in `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx`: a small glass/brass/thread hardware layer sits near the selected object and uses distinct modes for each major object rather than only a generic glow.
- The WebGL canvas now exposes `data-object-detail`, `data-object-detail-target`, and `data-object-detail-mode`. Runtime QA verifies all 9 primary room objects: `object:mascot` -> `flight-trace-rig`, `object:vortex` -> `vinyl-orbit-rig`, `object:glass-dome` -> `dome-specimen-rig`, `object:lamp` -> `filament-glow-rig`, `object:cabinet` -> `drawer-index-rig`, `object:sky-window` -> `sky-fragment-rig`, `object:rug` -> `tuft-outline-rig`, `object:daybed` -> `fabric-settle-rig`, and `object:headphones` -> `cable-signal-rig`.
- Tuned the rig down after screenshot review so it reads as tiny diegetic inspection hardware instead of a bright scanning HUD: lower glass opacity, softer emissive response, shorter brass/thread visibility, and smaller per-mode placement scales.
- Verification: `npm run qa:music-runtime` passed after the visual tuning. Runtime QA loaded `mascot-v62-natural-flight-feet`, confirmed all 9 `objectDetailMode` values, and reported drag/wheel movement of `321.64px` and `27.68px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-inspection-pulse-1440x1024.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`.

## Follow-up Music Diegetic Detail Markers - 2026-06-18

- Added a selected-object detail marker layer to `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx`: a tiny physical paper/brass/thread cue appears beside the selected target while staying separate from future real album/poster artwork surfaces.
- The WebGL canvas now exposes `data-detail-marker`, `data-detail-marker-target`, and `data-detail-marker-mode`. Direct canvas QA verifies all 18 targets: albums report `album-material-tag`, posters report `poster-hanging-pin`, and room objects report `object-inspection-pin`.
- Tuned the marker down after screenshot review so object selections use mostly brass/thread with a nearly invisible paper plane, while album/poster selections keep a small material tag near the frame edge instead of a large HUD-like card.
- Verification: `npm run verify:music` passed. Default runtime QA loaded `mascot-v61-compact-flight-feet`, confirmed all three detail marker modes, and reported drag/wheel movement of `262.47px` and `27.19px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, and reported drag/wheel movement of `292.62px` and `30.24px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-inspection-pulse-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-frame-detail-1440x1024.png`, and the matching `music-runtime-qa-slot-art-*` screenshot set.

## Follow-up Music Mascot v62 Natural Flight Feet - 2026-06-18

- User clarified that the room, interaction layer, and wider motion did not need to change; the issue was specifically the mascot's own pose, especially the legs and feet.
- Generated six lower-body transform candidates and selected the looser v62 direction because v61 had over-compressed the feet into a short cluster. The accepted pass keeps the v51 face/read and continuous illustrated lower-body layer instead of reintroducing segmented procedural legs or separately pasted shoes.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/prepare_music_bear_natural_pose_cutout.py` to emit `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v62-natural-flight-feet.png`: the lower body is less vertically compressed, less aggressively tucked upward, and rotated into a smoother flight line.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`, updated the runtime GLB cache key to `mascot-v62-natural-flight-feet`, updated the Floating Bear object-card state to `v62 mascot / natural flight feet`, and archived the stray non-runtime `/Users/yichengshi/Documents/个人站/prototype/public/parallel` preview folder back under `/Users/yichengshi/Documents/个人站/prototype/research/public-archive/parallel-runtime-cleanup-v62-2026-06-18/` so release verification stays clean.
- Verification: `npm run verify:music` passed. Default runtime QA loaded `mascot-v62-natural-flight-feet`, confirmed `18` rail targets, `15` desktop hotspots, `5` mobile hotspots, and reported drag/wheel movement of `342.53px` and `30.71px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, and reported drag/wheel movement of `340.6px` and `29.79px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v62-natural-flight-feet-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Mascot v63 Natural Flight Feet - 2026-06-18

- User clarified again that the page and wider interaction did not need movement changes; the strange read was in the mascot action itself, especially the legs and feet.
- Generated a small lower-body transform candidate sheet and selected the `less-crush` direction: it keeps the v51 face/read and continuous illustrated leg layer, but restores more lower-body scale and reduces the aggressive upward tuck from v62 so the sneakers no longer feel squeezed into the torso.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/prepare_music_bear_natural_pose_cutout.py` to emit `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v63-natural-flight-feet.png`, updated the Blender source asset to use it, re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`, and refreshed the runtime GLB cache key to `mascot-v63-natural-flight-feet`.
- Verification: `npm run verify:music` passed. Default runtime QA loaded `mascot-v63-natural-flight-feet`, confirmed `18` rail targets, `15` desktop hotspots, all `18` direct canvas hovers, `5` mobile hotspots, and reported drag/wheel movement of `319.88px` and `31.35px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, and reported drag/wheel movement of `263.21px` and `30.83px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v63-leg-pose-candidates.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v63-natural-flight-feet-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Close Inspection Interactions - 2026-06-18

- Added a second-stage `/music` interaction: after selecting a 3D canvas target, clicking that same canvas target again enters a close-inspection state rather than merely repeating the normal selection pulse.
- The visible treatment is in-scene, not a flat tutorial overlay: a small glass/brass observation loupe, thread line, local point light, stronger object response, and closer camera settle appear near the selected target. The page state also reports `Close inspection active`.
- Runtime QA now verifies all `18` direct canvas deep inspections. Albums report `album-sleeve-close`, posters report `poster-paper-close`, and room objects report distinct modes such as `mascot-close-read`, `vinyl-groove-close`, `cabinet-drawer-close`, and `headphones-cable-close`.
- Verification: `npm run verify:music` passed. Default runtime QA loaded `mascot-v63-natural-flight-feet`, confirmed all `18` direct canvas hovers and all `18` deep inspections, and reported drag/wheel movement of `114.38px` and `20.22px`. Slot-art fixture QA also confirmed all `18` deep inspections with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, and reported drag/wheel movement of `313.79px` and `18.66px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-deep-inspection-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-deep-inspection-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Mascot v64 Flight Balance - 2026-06-18

- User clarified the page and broader interaction did not need to change; the issue was the mascot action itself, especially the legs and feet.
- Generated a small v64 lower-body transform candidate sheet and selected a more balanced direction: the v51 face/read stays intact, the continuous illustrated lower-body layer sits lower under the hips, and the sneakers open slightly instead of bunching into the same corner.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/prepare_music_bear_natural_pose_cutout.py` to emit `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v64-flight-balance.png`, re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`, refreshed the runtime cache key to `mascot-v64-flight-balance`, and updated the Floating Bear object-card state to `v64 mascot / flight balance`.
- Verification: `npm run verify:music` passed. Default runtime QA loaded `mascot-v64-flight-balance`, confirmed `18` rail targets, `15` desktop hotspots, all `18` direct canvas selections, all `18` hovers, all `18` deep inspections, `5` mobile hotspots, and reported drag/wheel movement of `399.12px` and `19.03px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, and reported drag/wheel movement of `272.55px` and `18.62px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-bear-v64-pose-candidates.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v64-flight-balance-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Keyboard Traversal - 2026-06-18

- Added keyboard traversal to `/music` without adding visible tutorial UI. Arrow keys move through the room targets, Home/End jump to the first and last target, and Enter/Space enter or exit close inspection for the selected target.
- The keyboard path uses the same 3D scene state as canvas interaction: `MusicWorldSceneV3` now accepts an external deep-inspection target, so keyboard-triggered inspection drives the in-scene glass/brass loupe and canvas `data-deep-inspection-*` attributes rather than only changing the object card.
- Runtime QA now verifies seven keyboard states: first album, next album, previous album, final room object, Home back to first album, Enter into `album-sleeve-close`, and Space out of close inspection.
- Verification: `npm run verify:music` passed. Default runtime QA loaded `mascot-v64-flight-balance`, confirmed `18` rail targets, `15` desktop hotspots, `7` keyboard steps, all `18` direct canvas selections, all `18` hovers, all `18` deep inspections, `5` mobile hotspots, and reported drag/wheel movement of `174.38px` and `19.49px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, `7` keyboard steps, and drag/wheel movement of `230.32px` and `19.1px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json` and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Mascot v66 Compact Flight - 2026-06-18

- User clarified that the room and page interactions did not need a broad change; the remaining issue was the mascot's own action, especially the legs and feet.
- Generated two leg/foot candidate sheets. The first split-layer v65 candidates were rejected because the changed leg direction read too much like pasted-on pieces. The accepted v66 direction keeps the continuous illustrated source layer, scales the lower body down slightly, and tucks the shoes closer under the flying body.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/prepare_music_bear_natural_pose_cutout.py` to emit `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v66-compact-flight.png`, re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`, refreshed the runtime cache key to `mascot-v66-compact-flight`, and updated the Floating Bear object-card state to `v66 mascot / compact flight`.
- Verification: `npm run verify:music` passed. Default runtime QA loaded `mascot-v66-compact-flight`, confirmed `18` rail targets, `15` desktop hotspots, `7` keyboard steps, all `18` direct canvas selections, all `18` hovers, all `18` deep inspections, `5` mobile hotspots, and reported drag/wheel movement of `155.61px` and `18.45px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, `7` keyboard steps, and drag/wheel movement of `155.58px` and `18.47px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-bear-v65-leg-foot-candidates.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-bear-v66-compact-leg-candidates.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v66-compact-flight-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Repeat Activation Unification - 2026-06-18

- Unified `/music` repeat activation semantics so projected hotspots and the bottom rail no longer deselect the current object on a second click. Repeating the selected target now enters or exits the same physical close-inspection state as direct canvas repeat clicks and keyboard Enter/Space.
- Updated `MusicWorldSceneV3` so externally requested deep inspection first focuses the same Three.js target, preventing React/page state from racing the scene's selected-object guard.
- Extended runtime QA to prove projected hotspot repeat activation enters `poster-paper-close`, projected hotspot repeat exit clears page/canvas deep inspection, rail repeat activation enters `album-sleeve-close`, rail repeat exit restores the armed state, and rail repeat can also exit a canvas-originated close inspection.
- Verification: `npm run verify:music` passed. Default runtime QA loaded `mascot-v66-compact-flight`, confirmed `18` rail targets, `15` desktop hotspots, `7` keyboard steps, all `18` direct canvas selections, all `18` hovers, all `18` deep inspections, and the new repeat hotspot/rail close-inspection states, with drag/wheel movement of `104.03px` and `26.52px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, the same repeat activation states, and drag/wheel movement of `66.53px` and `27.55px`.

## Follow-up Music Mascot v67 Natural Flight Legs - 2026-06-18

- User clarified the remaining issue was the mascot's own static action, especially the legs and feet, rather than the room or interaction model.
- Generated three small leg/foot candidate sheets. The split-foot sheet was rejected because it produced visible pasted cutouts, and the heavier whole-lower-body sheet made the hips look messy. The accepted v67 direction keeps the v66 continuous illustrated lower-body layer, but scales it slightly lighter, rotates it into the travel line, and nudges it down so the shoes read less like two parallel dangling feet.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/prepare_music_bear_natural_pose_cutout.py` to emit `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v67-natural-flight-legs.png`, re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`, refreshed the runtime cache key to `mascot-v67-natural-flight-legs`, and updated the Floating Bear object-card state to `v67 mascot / natural flight legs`.
- Verification: `npm run verify:music` passed. Default runtime QA loaded `mascot-v67-natural-flight-legs`, confirmed `18` rail targets, `15` desktop hotspots, `7` keyboard steps, all `18` direct canvas selections, all `18` hovers, all `18` deep inspections, `5` mobile hotspots, and reported drag/wheel movement of `69.3px` and `27.55px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, `7` keyboard steps, and drag/wheel movement of `92.06px` and `27.03px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-bear-v67-leg-pose-candidates.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-bear-v67-whole-lower-candidates.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-bear-v67-soft-lower-candidates.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v67-natural-flight-legs-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Gallery Hardware Pass - 2026-06-18

- Added a restrained high-detail hardware layer to `/Users/yichengshi/Documents/个人站/prototype/tools/build_music_sky_cabinet_asset.py`: gallery rail shadow/lip, wall standoffs, brass screw heads, hanging wires, frame label cards, cabinet underlights, slot micro-labels, smoked-acrylic album stands, crate corner pins, and paper crate tags.
- The pass intentionally adds non-interactive physical detail rather than new selectable objects, so the existing `6` album slots, `3` poster slots, and `9` room-object targets remain the main interaction contract.
- Re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb` and refreshed the runtime cache key to `mascot-v67-gallery-hardware`.
- Verification: `npm run verify:music` passed. Default runtime QA loaded `mascot-v67-gallery-hardware`, confirmed `18` rail targets, `15` desktop hotspots, `7` keyboard steps, all `18` direct canvas selections, all `18` hovers, all `18` deep inspections, `5` mobile hotspots, and reported drag/wheel movement of `63.37px` and `27.64px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, `7` keyboard steps, and drag/wheel movement of `66.53px` and `27.55px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-frame-detail-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Mascot v68 Rebalanced Flight Legs - 2026-06-18

- User clarified not to change the room; the issue was the bear's own action, especially the legs and feet.
- Tested the existing Blender pose-assist lower-body route and rejected it because the exposed programmatic thigh/knee/shin pieces looked disconnected from the flat v51 illustration language. The accepted v68 direction keeps the continuous illustrated lower-body layer and restores a longer original-style flight line, reducing the tucked/stacked-leg read from v67.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/prepare_music_bear_natural_pose_cutout.py` to emit `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v68-rebalanced-flight-legs.png`, re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`, refreshed the runtime cache key to `mascot-v68-rebalanced-flight-legs`, and updated the Floating Bear object-card state to `v68 mascot / rebalanced flight legs`.
- Verification: `npm run verify:music` passed. Default runtime QA loaded `mascot-v68-rebalanced-flight-legs`, confirmed `18` rail targets, `15` desktop hotspots, `7` keyboard steps, all `18` direct canvas selections, all `18` hovers, all `18` deep inspections, `5` mobile hotspots, and reported drag/wheel movement of `69.49px` and `27.55px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, `7` keyboard steps, and drag/wheel movement of `60.35px` and `27.86px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v68-rebalanced-flight-legs-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v68-pose-assist-legs-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-graduation-bear-cutout-v68-rebalanced-flight-legs-magenta-diagnostic.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Mascot v69 Natural Flight Step - 2026-06-18

- User clarified that no room change was needed; the static bear action still felt odd, especially the legs and feet.
- Rejected a split-foot candidate pass because duplicated foot layers caused visible shoe ghosting. The accepted v69 approach keeps the same continuous illustrated v51/v68 lower-body source, then uses localized inverse-sampled warping on the lower leg and shoes so the near foot drifts outward while the rear leg stays closer to the body.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/prepare_music_bear_natural_pose_cutout.py` to emit `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-graduation-bear-cutout-v69-natural-flight-step.png`, re-exported `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-sky-cabinet-v1.glb`, refreshed the runtime cache key to `mascot-v69-natural-flight-step`, and updated the Floating Bear object-card state to `v69 mascot / natural flight step`.
- Verification: `npm run verify:music` passed. Default runtime QA loaded `mascot-v69-natural-flight-step`, confirmed `18` rail targets, `15` desktop hotspots, `7` keyboard steps, all `18` direct canvas selections, all `18` hovers, all `18` deep inspections, `5` mobile hotspots, and reported drag/wheel movement of `63.36px` and `27.75px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, `7` keyboard steps, and drag/wheel movement of `66.52px` and `27.55px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v68-v69-mascot-leg-comparison.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v69-natural-flight-step-blender-render.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-graduation-bear-cutout-v69-natural-flight-step-magenta-diagnostic.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Close-Inspection Measurement Rig - 2026-06-18

- Added a restrained brass/glass measurement rig to `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx` so close inspection reads more like a physical 3D gallery object check rather than a flat selected-state overlay.
- The rig is type-specific and QA-backed: album targets expose `sleeve-caliper`, poster targets expose `paper-pin-caliper`, and room objects expose object-specific modes including `flight-arc-caliper`, `groove-radius-caliper`, `drawer-depth-caliper`, and `cable-loop-caliper`.
- Updated `/Users/yichengshi/Documents/个人站/prototype/tools/qa_music_runtime.mjs` so every direct canvas close inspection must also prove `data-deep-measurement`, `data-deep-measurement-target`, and `data-deep-measurement-mode`. The mascot close screenshot was checked and the rig offset was tightened so it sits beside the bear without covering the face or future artwork areas.
- Verification: `npm run verify:music` passed. Default runtime QA confirmed `18` rail targets, `15` desktop hotspots, `7` keyboard steps, all `18` direct canvas selections, all `18` hovers, all `18` deep inspections with measurement rig states, `5` mobile hotspots, and drag/wheel movement of `61.3px` and `27.86px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, `7` keyboard steps, all `18` deep inspections with measurement rig states, and drag/wheel movement of `60.53px` and `27.96px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-deep-inspection-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-inspection-pulse-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-deep-inspection-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Scope Alignment - 2026-06-18

- User updated the active objective to clarify that the current deliverable should not include audio files, real album covers, or real poster artwork. The `/music` page should keep blank album/poster replacement areas and focus on the 3D room, interaction quality, and deployable runtime.
- Removed the in-progress audio-manifest direction from the current work: no audio runtime manifest, playback state, audio validator, audio docs, or public audio runtime requirement remains in the active code path.
- Updated the live album selected-state copy from audio-oriented wording to `Album slot armed`, while preserving the existing `6` album slots, `3` poster slots, `9` room-object targets, blank artwork manifest, and slot-art injection QA.
- Verification: `npm run verify:music` passed after the scope correction. Default runtime QA confirmed `18` rail targets, `15` desktop hotspots, `7` keyboard steps, all `18` direct canvas selections, all `18` hovers, all `18` deep inspections, `5` mobile hotspots, and drag/wheel movement of `75.67px` and `27.75px`. Slot-art fixture QA also passed with `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, while the production manifest stayed blank with `0` artwork files configured.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-1440x1024.png`.

## Follow-up Music Release Audit - 2026-06-18

- Audited the active goal against current source and runtime evidence: `/music` is now a visually independent Three.js route, uses the v51-derived/v69 mascot pass, keeps a one-wall sky-cabinet gallery room, and preserves stable blank replacement surfaces for `6` album slots and `3` poster slots.
- Interaction coverage is proved by runtime QA rather than only by source inspection: all `18` targets select from the rail, all `18` direct canvas hitboxes select, all `18` hover responses fire, all `18` deep inspections expose canvas state, keyboard traversal reaches the same 3D state, projected hotspot repeat activation works, and mobile projected hotspot tapping is covered.
- Release-scope cleanup removed the obsolete embedded 2D Music room and its `PREVIEW ARMED` copy from `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx` and `/Users/yichengshi/Documents/个人站/prototype/src/styles.css`; Music now opens through `/music` only.
- The active runtime has no audio manifest, audio playback state, audio validator, real album art, or real poster art. The production slot manifest remains blank while QA-only route injection proves future user-provided album/poster images can reach the GLB `_slot_art` surfaces with `cover` fitting.
- Deployment checks are in place: `prototype/vercel.json` supports Vercel source deployments with `prototype/` as project root, `prototype/public/_redirects` is copied into `dist`, and `validate_public_runtime_assets.py` checks required public runtime files plus direct-load fallback files.
- Evidence files for the latest audit include `/Users/yichengshi/Documents/个人站/prototype/tmp/music-v68-v69-mascot-leg-comparison.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Sparse Gallery Cabinet - 2026-06-18

- User requested a higher-quality room pass that keeps the current v69 mascot unchanged but replaces the rough object-heavy bedroom with a sparse Graduation-inspired gallery cabinet.
- Rebuilt the active Blender export around three visual anchors: a left purple sunset sky window, a right matte plum gallery wall, and a low dark-walnut/brass cabinet with staggered square album frames. Removed the old bed, headphones, player, lamp, plant, rug, glass dome, vinyl vortex, and clutter as active runtime targets.
- Reduced the `/music` interaction contract from `18` targets to `12`: `6` square album slots, `3` standard poster slots, and `3` gallery objects (`object:mascot`, `object:cabinet`, `object:sky-window`). Updated `/Users/yichengshi/Documents/个人站/prototype/src/App.jsx`, `/Users/yichengshi/Documents/个人站/prototype/public/assets/music-slots/manifest.json`, `/Users/yichengshi/Documents/个人站/prototype/tools/validate_music_scene.py`, `/Users/yichengshi/Documents/个人站/prototype/tools/validate_music_slots.py`, and `/Users/yichengshi/Documents/个人站/prototype/tools/qa_music_runtime.mjs` to match the new contract.
- Tightened the cabinet hitbox after runtime QA showed `album:pink-tape` hover was being stolen by the larger cabinet region. The cabinet target now sits on the lower drawer/cabinet band so square album surfaces remain independently selectable.
- Removed the visible bottom jump rail after the user requested no lower navigation labels or links. Target selection now relies on projected 3D hotspots, direct canvas hitboxes, and keyboard traversal.
- Verification: `npm run verify:music` passed. Scene validation confirmed `12` focus targets (`6` albums, `3` posters, `3` objects) and `16` GLB bindings. Slot validation confirmed `9` music slots and `9` GLB slot surfaces with `0` production artwork files configured. Runtime QA confirmed `0` bottom links, `11` desktop hotspots, `7` keyboard steps, `4` mobile hotspots, drag movement of `52.32px`, and wheel movement of `64.09px`. Slot-art fixture QA also passed with `0` bottom links, `2` injected images on `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art`, drag movement of `43.95px`, and wheel movement of `62.16px`.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-frame-detail-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-deep-inspection-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Follow-up Music Gallery Material Pass 8 - 2026-07-14

- Kept the accepted v69 mascot asset unchanged and rebuilt the surrounding Blender scene as a focused art gallery: full-height purple sky aperture on the left, deep-mulberry plaster wall on the right, and a low hand-rubbed walnut credenza with aged-brass reveals and individually staggered album plinths.
- Replaced the dark runtime substitute boxes with the authored GLB frame hierarchy. Poster and album displays now use stepped gilt, ebonized, or walnut profiles with linen mounts, cotton-rag paper, shallow recesses, restrained museum glass, and clear `_slot_art` surfaces sized for six `1:1` album covers, two `2:3` portrait posters, and one `3:2` landscape poster.
- Reduced the warm showroom cast after screenshot review by neutralizing the key light, lowering cabinet amber fill, strengthening the plum wall wash, and preserving material-specific roughness/metalness instead of flattening the Blender materials at runtime.
- Recalibrated all `12` focus records and hitboxes for the new composition. The cabinet region no longer steals album selection, the sky target avoids the mascot, and the page keeps `0` visible bottom jump links while retaining direct canvas selection, projected hotspots, keyboard traversal, drag, wheel, and close-inspection states.
- Verification: `npm run verify:music` passed the scene validator (`6` albums, `3` posters, `3` objects; `16` GLB bindings), slot validator (`9` slots and `9` GLB surfaces; `0` production artwork files), public runtime checks, production build, desktop/mobile browser QA, and the QA-only real-art injection path. Final runtime QA confirmed `0` bottom links, `12` desktop hotspots, `7` keyboard steps, `9` mobile hotspots, `32.59px` drag movement, and `103.7px` wheel movement. The final slot-art pass injected `2` fixtures into `cabinet_frame_left_slot_art` and `wall_frame_tall_gold_slot_art` and confirmed `16.83px` drag plus `104.57px` wheel movement.
- Evidence files: `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-default-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-frame-detail-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mascot-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-mobile-hotspot-390x844.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-default-1440x1024.png`, `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-results.json`, and `/Users/yichengshi/Documents/个人站/prototype/tmp/music-runtime-qa-slot-art-results.json`.

## Required Fidelity Surfaces

- Fonts and typography: Raster typography remains in the source image. Live UI uses the existing condensed display face and monospace archive labels. Long channel headings were reduced to avoid overflow.
- Spacing and layout rhythm: Stage aspect ratio matches the source image. Default HUD no longer overlaps the source title. Open panels sit inside the stage without lower navigation boxes.
- Colors and visual tokens: Palette stays black, silver, bone, and controlled pink for Music. AI uses a cool signal tint and Music uses localized pink in the interaction accent.
- Image quality and asset fidelity: The source bitmap is used directly for the stage and object crop overlays. No replacement div art was used for the core image assets.
- Copy and content: Channels remain Fashion, AI, Philosophy, Music, Game, and Profile. Music entries remain English song titles without artist-name rows. Game references Naraka only as a note.

## Focused Region Comparison

- Full source/implementation comparison is available at `/Users/yichengshi/Documents/个人站/prototype/qa-suspended-comparison-home.png`.
- Focused open-state evidence is available at `/Users/yichengshi/Documents/个人站/prototype/qa-suspended-stage-philosophy-open-final.png`.
- Additional open-state checks are available for Fashion and Music.

## Patches Made During QA

- Added React state for the No.1 suspended object coordinates and channel opening behavior.
- Added `FluidLayer`, a canvas-based nonlinear fluid light effect.
- Replaced the tabletop visual system with the suspended darkroom stage.
- Fixed an invisible `readout` layer that intercepted the Philosophy hotspot.
- Hid the camera HUD in the default state so it no longer overlaps the raster source title.
- Reduced channel title size and hid duplicate readout information in open state.
- Tuned the fluid canvas and suspended-object overlay upward after review so the motion is visible in the live browser without becoming neon-heavy.

## Verification

- `npm run build` passed.
- Local Vite server is running at `http://127.0.0.1:5174/`.
- Chrome click-through passed for all six object hotspots.
- Keyboard shortcut `2` opened AI during interaction QA.
- Follow-up browser inspection confirmed `fluid-canvas` exists, reduced motion is off, default canvas opacity is `0.48`, and open-state canvas/object opacity is `0.72`.

## Residual P3 Polish

- The canvas fluid layer is still designed to read primarily in motion, but it is now visible enough during normal interaction.
- The next iteration can tune each channel interior as its own dedicated room language.
