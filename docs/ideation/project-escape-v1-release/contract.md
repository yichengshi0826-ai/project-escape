# Project Escape V1 Release Contract

**Created**: 2026-06-19
**Confidence Score**: 96/100
**Status**: Draft
**Supersedes**: None

## Problem Statement

Project Escape has crossed the point where more visual exploration is the highest-value work. The personal site now has a distinctive object-index homepage direction, a strong `/music` Three.js route, a local AI signal page, and substantial QA evidence. The remaining risk is that v1 becomes overbuilt in one area and under-packaged everywhere else.

The immediate audience is an interviewer, technical lead, or startup team member reviewing the repo and live prototype. They need to see taste, engineering judgment, and scope control quickly. If the remaining work keeps expanding `/music` or starts more full channel worlds, the public v1 will feel uneven and unfinished despite the impressive technical work.

The correct v1 problem is release closure: define the cut, polish the surfaces that prove the direction, make incomplete channels honest, and ship a deployable prototype with evidence.

## Goals

1. **Freeze the v1 product cut** so the site ships as a homepage plus AI page plus flagship Music world, with other channels treated as v1 archive previews.
2. **Make the prototype demoable in 3-5 minutes** by ensuring homepage, AI, Music, direct `/music`, return navigation, and mobile behavior are reliable.
3. **Preserve Music as the technical showpiece** without adding audio, real album art, real poster art, or new object scope before v1.
4. **Update public documentation** so README, demo script, changelog, design direction, and QA notes describe the actual v1 rather than an earlier project stage.
5. **Create a release checklist and verification path** that can be run before publishing or showing the site.

## Success Criteria

- [ ] Homepage renders as the object-index entry and exposes all six channel targets without visible broken states.
- [ ] AI opens as a local WebGL signal page and returns to the index.
- [ ] Music opens from the homepage and through direct `/music`, reaches ready state, and keeps the current blank-slot/no-audio contract.
- [ ] Fashion, Philosophy, Game, and Profile either open to polished preview/archive states or are clearly marked as intentionally future-facing without feeling like broken links.
- [ ] `npm run verify:music` passes from `prototype/`.
- [ ] `npm run build` passes from `prototype/`.
- [ ] Static-host fallbacks for direct routes are present after build.
- [ ] README and demo script describe the real v1 cut, not a larger imagined site.
- [ ] Final QA evidence exists for homepage, AI, Music desktop, and Music mobile.

## Scope Boundaries

### In Scope

- V1 scope definition and release readiness notes.
- Minimal homepage/channel polish needed to make the current experience coherent.
- AI page release polish only if it supports the demo.
- Music release hardening, preserving current 12-target sparse gallery contract.
- Documentation updates for README, demo script, changelog, design direction, architecture, and QA notes.
- Release checklist and validation commands.

### Out of Scope

- Full redesign of the homepage - the current darkroom/object-index direction is the v1 base.
- New full 3D spaces for non-Music channels - too much scope for v1.
- Real album covers, poster artwork, or audio playback - explicitly deferred and already documented as out of current Music scope.
- Game prototype implementation - not part of personal-site v1 release.
- R3F migration or Aimee-style channel pipeline - future architecture exploration, not release work.
- Broad refactor of `prototype/src/App.jsx` - risky before v1 unless needed to fix a blocker.

### Future Considerations

- Aimee-style React Three Fiber asset pipeline for later channel worlds.
- Deeper Fashion or Profile world after v1.
- Real user-provided Music artwork import after the blank-slot contract proves stable.
- Game prototype discovery and playable slice.
- Component decomposition after v1 if `App.jsx` becomes too costly to change safely.

## Assumptions

- Project name for artifacts is `project-escape-v1-release`.
- The user wants a planning/spec handoff, not immediate implementation.
- The missing `AskUserQuestion` tool in this environment prevents formal interactive contract approval; this draft is written for user review.
- The release target remains the existing `prototype/` Vite app.

## Execution Plan

### Dependency Graph

```text
Phase 1: Scope Freeze And Release Surface Audit
  -> Phase 2: V1 UX And Content Closure
      -> Phase 3: Release QA, Docs, And Checklist
```

### Execution Steps

**Strategy**: Sequential

1. **Phase 1 - Scope Freeze And Release Surface Audit**

   ```bash
   /execute-spec docs/ideation/project-escape-v1-release/spec-phase-1.md
   ```

2. **Phase 2 - V1 UX And Content Closure**

   ```bash
   /execute-spec docs/ideation/project-escape-v1-release/spec-phase-2.md
   ```

3. **Phase 3 - Release QA, Docs, And Checklist**

   ```bash
   /execute-spec docs/ideation/project-escape-v1-release/spec-phase-3.md
   ```

No agent team is recommended for v1 closure. The main files are shared and the phases are dependency-ordered; parallel work would create merge friction without saving much time.

---

_This contract was generated from the user's midterm-review request and existing repository state. Review before execution._

