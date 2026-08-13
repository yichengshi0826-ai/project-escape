# Project Escape

Project Escape is the working repository for a personal site and a small playable indie game prototype.

The goal is not to build an AI escape-room game. The current game direction is **待定的小型独立游戏原型** and will be narrowed after a few lightweight design and technical tests.

This repository is meant to show a practical product-building process: defining a small scope, shipping visible increments, recording decisions, and using AI tools to move faster without hiding the engineering work.

## Why This Exists

I am building this project toward AI application roles at early-stage teams in Hangzhou or Shanghai.

The repository is organized to make the development record easy to review by interviewers and technical leads:

- clear product intent instead of a loose collection of experiments
- small iterations with notes on what changed and why
- a playable prototype path, not only static portfolio pages
- visible use of AI tools for planning, implementation support, QA, and documentation
- honest status tracking that separates shipped work from planned work

## Current Status

This is an early-stage repository setup.

- Personal site prototype work exists under `prototype/`.
- Game prototype direction is not finalized yet.
- Root documentation now defines the repo structure, roadmap, development log format, and demo script.
- The active milestone is the V1 freeze: a clean personal-site slice that can be opened, explained, and iterated on without expanding into new high-risk experiments.

## Repository Structure

```text
.
├── README.md
├── ROADMAP.md
├── V1_FREEZE.md
├── CHANGELOG.md
├── AGENTS.md
├── docs/
│   ├── architecture.md
│   ├── design-direction.md
│   ├── devlogs/
│   ├── devlog-template.md
│   └── demo-script.md
├── prototype/
│   └── existing personal-site prototype
├── .env.example
└── .gitignore
```

## Development Principles

- Build the smallest useful version first.
- Keep public-facing documentation accurate to the current state.
- Record meaningful product and technical decisions as they happen.
- Use AI tools as engineering support, not as a replacement for understanding the code.
- Prefer working demos, screenshots, notes, and changelog entries over vague claims.

## Development Log

Milestone notes live in `docs/devlogs/`.

- [2026-06-15: Initial Repository Setup](docs/devlogs/2026-06-15-initial-repository-setup.md)

## Design Direction

The personal site direction is a 2.5D Object Index desktop: a high-fashion archive worktable with physical channel objects, subtle spatial motion, and in-place archive layers.

- [Design Direction](docs/design-direction.md)

## Planned Outcomes

The intended end state is a small but credible portfolio system:

- a personal site that frames my work, taste, and technical process
- a playable game prototype that demonstrates product sense and implementation ability
- a GitHub history that shows steady iteration from zero to one
- documentation that helps a reviewer understand how I think and build

## Current Milestone

The current execution boundary is documented in [V1 Freeze](V1_FREEZE.md). It defines what must ship, what is cut from V1, the intended demo path, and the one-week stabilization plan.

## Quick Start

The existing frontend prototype is under `prototype/`.

```bash
cd prototype
npm install
npm run dev
```

Useful prototype checks:

```bash
npm run verify:music
npm run validate:music-scene
npm run validate:music-slots
npm run validate:public-runtime
npm run build
npm run qa:music-runtime
```

`verify:music` is the preferred release check for the `/music` world. It validates the GLB focus bindings, album/poster replacement slots, public runtime assets, QA script syntax, production build output, static route fallback files, and the full browser runtime flow.
`validate:music-scene` checks the `/music` focus targets for the 6 album slots, 3 poster slots, and 9 main 3D room objects.
`validate:music-slots` checks both the public album/poster manifest and the GLB `_slot_art` surfaces that receive those images.
`validate:public-runtime` checks that deploy-only runtime assets and direct-route fallback files are present while non-runtime research folders stay out of `public` and `dist`.
When real artwork has been imported, run `python3 tools/validate_music_slots.py --require-filled` from `prototype/` to verify that every public album/poster slot has an image configured.
After `npm run build`, `qa:music-runtime` starts a local production preview and uses system Chrome to verify homepage Music click-through, `/music` loading, Return Index navigation, all 18 targets, projected hotspots, direct canvas 3D hitbox selection for all 18 album/poster/object targets, drag/wheel camera inspection, selection-stage activation, a dedicated Floating Bear capture, direct mobile projected-hotspot tapping, and a mobile `390 x 844` smoke check.

Music artwork import notes live in [docs/music-artwork-import.md](docs/music-artwork-import.md).

Deploy the built prototype from `prototype/dist` after `npm run verify:music` passes. The app includes static-host fallbacks for direct routes such as `/music`; if using Vercel from source, set `prototype/` as the project root so `vercel.json` is picked up.
