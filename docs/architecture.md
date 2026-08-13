# Architecture Notes

This document captures the current structure and intended direction. It is not a final technical specification.

## Current Shape

```text
.
├── docs/              Project documentation and demo support
├── prototype/         Existing personal-site prototype
├── design-references/ Visual references and source material
└── root docs/config   README, roadmap, changelog, agent guide, env example
```

The repository is currently a lightweight project workspace with one active frontend prototype.

## Product Areas

### Personal Site

Purpose:

- introduce the builder behind the project
- show taste, process, and technical judgment
- connect visitors to the game prototype and development record

Current implementation:

- React and Vite prototype under `prototype/`

Near-term architecture preference:

- keep the prototype focused before introducing routing, data layers, or a larger app framework
- move repeated UI patterns into components only when repetition becomes real
- keep content easy to update while the site direction is changing
- implement the homepage first as a 2.5D archive desktop using the current visual system before considering full 3D

Emerging technical direction:

- use the Music channel as the first deeper 3D-space experiment, closer to Snokke's object-driven room model
- keep other channel-world experiments open to a React Three Fiber asset pipeline inspired by Aimee's Papercraft World
- prefer selective 3D depth over rebuilding the whole homepage as a full 3D room
- record 3D asset, texture, animation, and state-management decisions as they become real implementation choices
- deploy the active prototype as a static Vite build from `prototype/dist`, with SPA route fallback support for direct channel URLs such as `/music`

Music asset-slot pipeline:

- keep user-provided album and poster artwork under `prototype/public/assets/music-slots/`
- wire those files through `prototype/public/assets/music-slots/manifest.json`
- keep the manifest slot contract current: each slot records `fit`, `displayAspect`, `sourceAspect`, `recommendedPixels`, and the GLB `_slot_art` surface it maps to; runtime uses `cover` fitting so real artwork is cropped without stretching
- use `npm run verify:music` as the release check before treating the Music world as deploy-ready; it runs scene validation, slot validation, public runtime asset validation, production build, dist fallback validation, and browser runtime QA
- run `npm run validate:music-scene` before building when the Music GLB or focus target config changes; it checks the 6 album, 3 poster, and 9 room-object interaction bindings
- run `npm run validate:music-slots` before building when artwork filenames or the Music GLB change; it checks both manifest entries and required `_slot_art` GLB nodes
- run `npm run validate:public-runtime` after a build when deploy packaging changes; it fails if research/preview folders such as `parallel` would be copied into the production `dist`
- after real artwork is imported, run `python3 tools/validate_music_slots.py --require-filled` from `prototype/` to make sure every public album/poster slot has an image configured
- after `npm run build`, run `npm run qa:music-runtime` for production-preview QA of homepage Music click-through, direct `/music` loads, Return Index navigation, 18 target selections, projected hotspot clicks, direct canvas 3D hitbox selection for all 18 album/poster/object targets, drag/wheel camera inspection, selection-stage activation, the dedicated Floating Bear capture, direct mobile projected-hotspot tapping, and mobile viewport layout
- keep slot ids stable so `album-slot-01` through `album-slot-06` and `poster-slot-01` through `poster-slot-03` remain replaceable without changing the Blender scene
- use `docs/music-artwork-import.md` as the handoff guide for future album/poster file placement and manifest edits

### Game Prototype

Purpose:

- demonstrate that the project can move beyond a static site into an interactive product
- show scope control, player feedback, iteration, and technical implementation

Current status:

- direction is `待定的小型独立游戏原型`
- no theme should be assumed yet
- this is not an AI escape-room game by default

Near-term architecture preference:

- define the core loop before choosing engine or visual style
- keep the first playable slice small enough to finish
- document the selected technical stack after the game idea is chosen

## AI-Assisted Workflow

AI tools may be used for:

- breaking ambiguous goals into small implementation steps
- drafting documentation and changelog entries
- generating QA checklists and test ideas
- reviewing code for regressions or unclear structure
- accelerating repetitive implementation tasks

AI tools should not be used to:

- invent the project direction without user approval
- inflate claims about project completion
- replace explicit review of generated code

## Future Decisions To Record

- final personal-site app structure
- whether Stage 1 homepage motion needs GSAP, React Three Fiber, or simpler CSS timelines
- exact Music 3D-space implementation stack and asset scope
- reusable channel-world asset pipeline for Blender, texture compression, gltfjsx, and React Three Fiber
- selected game idea and core loop
- game runtime or rendering stack
- final deployment target beyond the current static Vite build
- demo and release format
