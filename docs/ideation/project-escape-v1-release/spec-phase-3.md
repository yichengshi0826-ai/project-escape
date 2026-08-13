# Implementation Spec: Project Escape V1 Release - Phase 3

**Contract**: ./contract.md
**Estimated Effort**: M

## Technical Approach

Phase 3 packages the v1 for publication and review. It should update documentation, run validation, capture final evidence, and leave the repository in a state where a reviewer can understand what is live.

The existing project already has strong Music-specific validation. Do not replace it. Add release-level checks around it: homepage, AI, direct route fallback, mobile smoke, README/demo alignment, and final checklist completion.

## Feedback Strategy

**Inner-loop command**: `cd prototype && npm run build`

**Playground**: Production preview after build plus existing Music QA scripts.

**Why this approach**: Release packaging combines docs and runtime checks. Build is the fast baseline; `verify:music` is the heavy gate for the flagship route.

## File Changes

### New Files

| File Path | Purpose |
| --- | --- |
| `docs/devlogs/{date}-v1-release-candidate.md` | Optional release-candidate process note using the existing devlog template. |

### Modified Files

| File Path | Changes |
| --- | --- |
| `README.md` | Update current status, quick start, v1 cut, and validation commands. |
| `docs/demo-script.md` | Replace generic prototype language with a v1 demo path: homepage, AI, Music, docs, deferred game. |
| `CHANGELOG.md` | Add v1 release-candidate notes after implementation and QA. |
| `prototype/design-qa.md` | Add final v1 QA summary with evidence paths. |
| `docs/ideation/project-escape-v1-release/checklist.md` | Mark checklist items as complete or blocked during release prep. |

### Deleted Files

None expected. If release cleanup finds public non-runtime folders, move them to `prototype/research/public-archive/` rather than deleting user work.

## Implementation Details

### Documentation Packaging

**Pattern to follow**: `README.md`, `docs/demo-script.md`, `docs/devlogs/2026-06-15-initial-repository-setup.md`

**Overview**: Make the repo tell the same story as the live build.

**Key decisions**:

- README should speak to interviewers and technical leads.
- Demo script should name what actually works.
- The game remains `待定的小型独立游戏原型`.

**Implementation steps**:

1. Update README `Current Status` from early-stage setup to v1 release-candidate once runtime QA passes.
2. Add a short v1 demo path: homepage object index, AI signal field, Music 3D gallery, release notes.
3. Update `docs/demo-script.md` so the 3-minute version opens the actual routes.
4. Add a devlog entry only after validation has run.
5. Update changelog with factual changes and remaining deferred work.

**Feedback loop**:

- **Playground**: Read docs from top to bottom as a reviewer.
- **Experiment**: Verify a reviewer can answer "what is this?", "what works?", "what is intentionally deferred?", and "how do I run it?"
- **Check command**: `git diff -- README.md docs/demo-script.md CHANGELOG.md docs/devlogs prototype/design-qa.md`

### Release Validation

**Pattern to follow**: `prototype/package.json` scripts and `prototype/tools/qa_music_runtime.mjs`

**Overview**: Run the existing gates and record final evidence.

**Key decisions**:

- `npm run verify:music` remains the hard gate for `/music`.
- `npm run build` is the baseline gate for the whole prototype.
- Manual visual QA is still required for homepage and AI because automated checks are Music-heavy.

**Implementation steps**:

1. From `prototype/`, run `npm run build`.
2. Run `npm run verify:music`.
3. Run `npm run validate:public-runtime` after build.
4. Open production preview and verify `/`, `/music`, AI, and mobile smoke.
5. Record evidence paths in `prototype/design-qa.md`.

**Feedback loop**:

- **Playground**: Production preview from `prototype/dist`.
- **Experiment**: Test `/`, homepage -> Music click-through, direct `/music`, Return Index, AI open/return, mobile `390 x 844`.
- **Check command**: `cd prototype && npm run verify:music`

### Release Checklist Completion

**Pattern to follow**: `docs/ideation/project-escape-v1-release/checklist.md`

**Overview**: Use the checklist as a visible release gate.

**Implementation steps**:

1. Work through checklist sections in order.
2. Mark only verified items as checked.
3. Mark blockers explicitly with owner/next action.
4. Do not check an item based on intent alone.

## Testing Requirements

### Validation Commands

```bash
cd prototype
npm run build
npm run validate:public-runtime
npm run verify:music
```

### Manual Testing

- [ ] Homepage default, desktop.
- [ ] Homepage default, mobile.
- [ ] AI open/return.
- [ ] Music homepage click-through.
- [ ] Direct `/music` route load.
- [ ] Music return to index.
- [ ] At least one non-AI/non-Music preview channel open/return.

## Error Handling

| Error Scenario | Handling Strategy |
| --- | --- |
| `verify:music` fails | Treat as release blocker. Fix before publishing. |
| Public runtime validator fails | Move non-runtime assets out of `public/` or restore missing fallback files. |
| README claims more than build shows | Rewrite README before release. |
| Production preview works but direct route fails | Fix `_redirects`/`vercel.json` fallback before release. |

## Failure Modes

| Component | Failure Mode | Trigger | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| Release docs | Overclaiming | Docs say all channels/game are complete | Interview trust drops | Keep "v1 cut" language and list deferred items. |
| QA evidence | Stale screenshots | Evidence paths reflect older visual direction | Reviewer sees mismatch | Capture fresh evidence after final build. |
| Deploy package | Research assets copied into dist | Non-runtime folders return to `public/` | Huge build or messy deploy | Run `validate:public-runtime`. |
| Static route fallback | Direct `/music` 404 | Host ignores SPA routing | Shared link breaks | Verify `_redirects`, `vercel.json`, and production preview direct route. |

## Rollout Considerations

- Publish only after the checklist is mostly complete and all blockers are explicit.
- Use a release tag or GitHub PR if the repo history should show the v1 cut clearly.
- If deploying through Vercel from source, set `prototype/` as the project root.

## Open Items

- [ ] Final deploy target and URL.
- [ ] Whether to tag the release as `v1.0.0` or `v1-release-candidate`.

---

_This spec is ready for implementation. Follow the patterns and validate at each step._

