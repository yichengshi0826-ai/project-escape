# Devlog: Initial Repository Setup

## Date

2026-06-15

## Goal

Turn Project Escape from a local prototype folder into a public GitHub project that can show a real zero-to-one development process.

This iteration was not about adding product features. The goal was to make the project understandable, reviewable, and ready for small future milestones.

## Shipped

- Created the public GitHub repository: <https://github.com/yichengshi0826-ai/project-escape>
- Added the first root documentation set: `README.md`, `ROADMAP.md`, `CHANGELOG.md`, `AGENTS.md`, and `docs/`.
- Added a first architecture note, demo script, and reusable devlog template.
- Pushed the first commit to `main`.
- Created the first five GitHub issues to track immediate next steps.
- Kept the current game direction as `待定的小型独立游戏原型` instead of inventing a theme too early.

## Decisions

- Keep the repository public so the development process can become part of the portfolio.
- Treat GitHub as a project record, not only a code backup.
- Use small issues and changelog entries to make progress visible.
- Avoid positioning the project as an AI escape-room game.
- Keep the first repository setup focused on documentation and structure rather than new feature code.

## AI Collaboration

How AI tools were used:

- planning: helped break the GitHub setup into beginner-friendly steps.
- implementation: helped create the initial documentation structure and repository hygiene files.
- review or QA: checked the Git status, ignored generated files, and verified the prototype build still works.
- documentation: helped draft README, roadmap, changelog, architecture notes, and this devlog.

What still required human judgment:

- deciding that the project should support AI application job applications.
- keeping the game direction open instead of forcing a theme.
- choosing to show honest early progress rather than over-polished claims.
- approving the GitHub account authorization and public repository direction.

## Evidence

- Repository: <https://github.com/yichengshi0826-ai/project-escape>
- Initial commit: <https://github.com/yichengshi0826-ai/project-escape/commit/8fffde6>
- Related issue: <https://github.com/yichengshi0826-ai/project-escape/issues/3>
- Local validation: `npm run build` passed in `prototype/`.

## Problems Found

- The local machine did not have GitHub CLI installed, so it had to be added before creating the remote repository.
- The project folder contained generated build output, local npm cache files, and QA screenshots that should not be committed.
- A local `.npmrc` originally used an absolute machine-specific cache path, so it was changed to a relative cache path before publishing.
- A few GitHub API calls had transient TLS errors while creating issues, but retrying completed the setup.

## Next Step

The smallest useful next action:

- Work on issue #2: stabilize the personal site homepage prototype enough for a short demo.

