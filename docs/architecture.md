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
- selected game idea and core loop
- game runtime or rendering stack
- deployment target
- demo and release format
