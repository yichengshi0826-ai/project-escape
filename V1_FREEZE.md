# Project Escape V1 Freeze

Created: 2026-06-29

This document freezes the next shippable version of Project Escape. Its purpose is to stop the prototype from expanding into a high-risk interactive art project before it becomes a stable personal-site demo.

## Position

V1 is not a perfect immersive portfolio site.

V1 is a stable, reviewable personal-site slice that shows taste, interaction thinking, AI-assisted iteration, and honest scope control.

The project is still alive, but the previous direction was overloaded. The homepage, Music world, and future game prototype cannot all be treated as full production-quality worlds in the same milestone.

## Must Ship

- Keep the approved Object Index homepage as the primary first impression.
- Keep six object/channel entry points: Fashion, AI, Philosophy, Music, Game, and Profile.
- Keep homepage interaction subtle: hover/focus/click should guide attention without pasting mismatched cutouts over the art.
- Keep `/music` as an experimental archive room, but treat it as a bounded prototype rather than the core success criterion.
- Add enough lightweight content for each non-Music channel to explain intent, not to become full independent worlds.
- Keep desktop demo reliable. Mobile should be usable enough for review, but not the design source of truth for V1.
- Update README, roadmap, changelog, and demo script so they describe what actually exists.

## Cut From V1

- No live homepage real-layer replacement.
- No more homepage object cutout overlays unless the assets are clean, aligned, and approved in an isolated test first.
- No attempt to make every channel a full visual world.
- No Music 3D remodel as a blocker for V1.
- No new game theme selection unless the user explicitly chooses one.
- No AI escape-room direction.
- No large new interaction system, asset pipeline, or design-tool page unless it directly supports the V1 demo.

## Allowed Experiments

Experiments may exist only if they do not affect the live demo path.

- Layer experiments must stay outside the primary homepage route.
- Music experiments must keep existing route behavior working.
- Generated or research assets should stay out of runtime public paths unless they are used by the demo.
- Any experiment that makes the default experience worse should be reverted or archived.

## V1 Demo Path

1. Open the homepage.
2. Explain the Object Index concept: six physical archive objects as personal-site channels.
3. Click one or two homepage objects to show lightweight channel intent.
4. Enter `/music` as the largest visual experiment.
5. Explain what was learned: asset quality, scope control, interaction tradeoffs, and why V1 deliberately freezes the high-risk parts.
6. Show the repo docs: README, roadmap, changelog, demo script, and this freeze document.

## One-Week Execution Plan

### Day 1: Stabilize

- Freeze the homepage visual baseline.
- Remove or hide broken experimental entry points from the default demo.
- Confirm homepage object clicks and `/music` navigation still work.

### Day 2: Content

- Add concise content for Fashion, AI, Philosophy, Game, and Profile.
- Keep it text-light and archive-like.
- Do not build new page systems.

### Day 3: Music Scope

- Verify `/music` loads and returns to the index.
- Keep blank album/poster slots as intentional replacement slots.
- Do not remodel the scene.

### Day 4: Documentation

- Update README current status.
- Update ROADMAP around the V1 freeze.
- Update `docs/demo-script.md` to match the actual demo.

### Day 5: QA

- Run the available build and validation commands.
- Fix only demo-blocking issues.
- Record known limitations instead of hiding them.

### Day 6-7: Polish And Package

- Take final screenshots or short clips if useful.
- Write a concise case-study section or devlog.
- Prepare the repo for review.

## Definition Of Done

V1 is done when:

- The homepage opens without visual breakage.
- The main demo path can be completed in three to five minutes.
- `/music` works as an optional experimental route.
- The project documentation is honest and current.
- The repo demonstrates steady iteration and decision-making, not just ambition.

## Deferred Work

- Real homepage layer replacement.
- Higher-quality object masks, depth plates, and shadows.
- Full channel worlds.
- A stronger Music 3D asset workflow.
- Game prototype theme and playable loop.
- Public deployment polish beyond the immediate demo needs.

## Current Project Rule

When in doubt, protect the demo path. A smaller working personal site is more valuable than another impressive but unstable experiment.
