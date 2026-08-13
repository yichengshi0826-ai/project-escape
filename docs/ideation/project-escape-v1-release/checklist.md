# Project Escape V1 Pre-Release Checklist

Use this as the gate before publishing or presenting v1.

## Scope

- [ ] V1 scope note exists and says Music is the flagship 3D channel.
- [ ] Scope note explicitly defers full 3D worlds for Fashion, Philosophy, Game, and Profile.
- [ ] Scope note explicitly defers real album/poster artwork.
- [ ] Scope note explicitly defers audio playback.
- [ ] Scope note does not claim the game prototype is complete.

## Homepage

- [ ] Homepage renders the object-index/darkroom stage as the first screen.
- [ ] All six channel targets are clickable or focusable.
- [ ] Music target routes to `/music`.
- [ ] AI target opens the AI signal page.
- [ ] Fashion, Philosophy, Game, and Profile open intentional preview/archive states.
- [ ] Return/close behavior works from every open channel state.
- [ ] Keyboard shortcut behavior does not conflict with route navigation.
- [ ] No visible text overlaps at `1280 x 720`.
- [ ] No page-level horizontal overflow at `390 x 844`.

## AI

- [ ] AI page uses the local WebGL signal field.
- [ ] AI page has no Unicorn/runtime watermark dependency.
- [ ] AI index/tabs remain readable on desktop.
- [ ] AI stacks or scales acceptably on mobile.
- [ ] AI return path goes back to homepage.

## Music

- [ ] Direct `/music` load reaches ready state.
- [ ] Homepage Music click-through reaches `/music`.
- [ ] Return Index navigates back to `/`.
- [ ] Sparse gallery cabinet remains the active visual direction.
- [ ] Runtime contract remains `6` album slots, `3` poster slots, and `3` room objects.
- [ ] Production `music-slots/manifest.json` keeps blank image values unless the user provides final artwork.
- [ ] No public audio manifest or playback state is reintroduced.
- [ ] Direct canvas hitboxes work for all targets.
- [ ] Projected hotspots work on desktop and mobile.
- [ ] Keyboard traversal works.
- [ ] Close inspection still exposes in-scene physical rig behavior.
- [ ] `npm run verify:music` passes.

## Build And Runtime

- [ ] `cd prototype && npm run build` passes.
- [ ] `cd prototype && npm run validate:public-runtime` passes after build.
- [ ] Static fallback files are present in `prototype/public/` and `prototype/dist/`.
- [ ] Direct `/music` works in production preview or deployed build.
- [ ] No non-runtime `public/concepts`, `public/parallel`, `public/references`, `public/research`, or `public/tmp` folders are present.
- [ ] Final build size is understood and acceptable for v1.

## Documentation

- [ ] README current status matches v1 release candidate.
- [ ] README quick start and validation commands are current.
- [ ] Demo script has a real 3-minute path through homepage, AI, Music, and docs.
- [ ] Changelog records the v1 release-candidate work factually.
- [ ] Design direction still names future channel worlds as future work.
- [ ] Architecture notes do not imply R3F migration has already happened.
- [ ] Music artwork import doc matches the current manifest contract.
- [ ] Devlog entry exists for v1 release candidate or is intentionally deferred.

## Evidence

- [ ] Final homepage desktop screenshot captured.
- [ ] Final homepage mobile screenshot captured.
- [ ] Final AI screenshot captured.
- [ ] Final Music desktop screenshot captured.
- [ ] Final Music mobile screenshot captured.
- [ ] Music QA JSON artifacts are fresh.
- [ ] Evidence paths are recorded in `prototype/design-qa.md`.

## Release

- [ ] Deploy target selected.
- [ ] Environment/root config checked for chosen host.
- [ ] Live URL opens `/`.
- [ ] Live URL opens `/music` directly.
- [ ] Public repo docs do not expose secrets or local-only paths as instructions.
- [ ] Git status reviewed before commit.
- [ ] Release commit or PR created with focused scope.

## Stop Conditions

Do not publish v1 if any of these are true:

- [ ] `npm run build` fails.
- [ ] `npm run verify:music` fails.
- [ ] `/music` direct route fails on the chosen host.
- [ ] Homepage cannot open AI or Music.
- [ ] README claims unfinished channel worlds or game work as complete.

