# Agent Guide

This file describes how AI coding assistants should work inside Project Escape.

## Project Context

Project Escape is a personal-site and game-prototype repository.

Primary goals:

- build a personal site
- build a playable game prototype
- maintain a GitHub record that shows steady iteration
- support applications for AI application roles at Hangzhou or Shanghai startups

Current game direction: **待定的小型独立游戏原型**.

Important constraints:

- Do not turn this into an AI escape-room game.
- Do not choose a game theme without explicit user direction.
- Do not write large business-code implementations when the request is for structure, planning, or documentation.
- Do not claim unfinished work is complete.

## Working Style

- Inspect the current repository before editing.
- Keep changes small, reviewable, and aligned with the existing project.
- Prefer documentation that is honest about current status.
- Record decisions and tradeoffs when they affect future work.
- Treat AI as a productivity tool for planning, coding support, QA, and writing, while keeping human intent visible.

## Documentation Rules

- `README.md` should speak to interviewers and technical leads.
- `ROADMAP.md` should show near-term execution, not a fantasy backlog.
- `CHANGELOG.md` should be updated after meaningful changes.
- `docs/devlog-template.md` should be used for process notes and weekly summaries.
- `docs/demo-script.md` should match the demo that actually exists.

## Engineering Rules

- Keep prototype code under `prototype/` unless a new app structure is explicitly chosen.
- Avoid broad refactors while the product direction is still forming.
- Add tests or QA notes when behavior becomes important enough to protect.
- Keep generated files, local secrets, and dependency folders out of Git.

