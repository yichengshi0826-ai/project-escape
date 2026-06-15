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
- The next useful milestone is a clean personal-site slice that can be opened, explained, and iterated on.

## Repository Structure

```text
.
├── README.md
├── ROADMAP.md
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

## Quick Start

The existing frontend prototype is under `prototype/`.

```bash
cd prototype
npm install
npm run dev
```

More setup details will be added as the architecture stabilizes.
