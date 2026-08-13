# Implementation Spec: Project Escape V1 Release - Phase 1

**Contract**: ./contract.md
**Estimated Effort**: S

## Technical Approach

Phase 1 is a scope freeze and release-surface audit. It should not redesign the site or add new interactions. The goal is to make the remaining v1 target explicit in the repository, identify what is already release-grade, and list only blocking gaps.

The existing repo already has strong direction documents and QA logs. Follow those patterns instead of introducing a new planning framework. Treat `docs/design-direction.md`, `docs/architecture.md`, `README.md`, `prototype/design-qa.md`, and `CHANGELOG.md` as the canonical public trail.

## Feedback Strategy

**Inner-loop command**: `git diff -- docs README.md CHANGELOG.md prototype/design-qa.md`

**Playground**: Documentation review in the working tree.

**Why this approach**: This phase edits only release scope and audit documentation, so the fastest loop is inspecting the generated markdown diff.

## File Changes

### New Files

| File Path | Purpose |
| --- | --- |
| `docs/v1-release-scope.md` | Single source of truth for what v1 contains, defers, and proves. |

### Modified Files

| File Path | Changes |
| --- | --- |
| `docs/design-direction.md` | Add a short v1 cut note that Music is the flagship 3D channel while other channel worlds are future work. |
| `docs/architecture.md` | Record that v1 keeps the current Vite/React app and defers R3F migration. |
| `CHANGELOG.md` | Add an unreleased note for the v1 release-scope freeze. |

### Deleted Files

None.

## Implementation Details

### V1 Release Scope Note

**Pattern to follow**: `docs/design-direction.md`

**Overview**: Create a concise release-scope document that prevents further scope drift.

**Key decisions**:

- V1 is a release slice, not the final portfolio.
- Music is allowed to be deeper than the other channels in v1.
- Blank Music slots are intentional and must not be treated as missing content.
- No audio or real album/poster art is part of v1.

**Implementation steps**:

1. Create `docs/v1-release-scope.md`.
2. Add sections: `V1 Ships`, `V1 Defers`, `Release Proof`, `Do Not Expand Before V1`.
3. Mention the exact current proof surfaces: homepage, AI local signal page, `/music` sparse gallery cabinet, docs/QA trail.
4. Keep wording honest: avoid "complete site", "finished game", or "all channels built".

**Feedback loop**:

- **Playground**: Markdown diff.
- **Experiment**: Read the document as an interviewer. Verify it answers "what can I open?", "what is intentionally blank?", and "what is next?"
- **Check command**: `git diff -- docs/v1-release-scope.md docs/design-direction.md docs/architecture.md CHANGELOG.md`

### Existing Documentation Alignment

**Pattern to follow**: `README.md`

**Overview**: Add pointers to the v1 scope note without rewriting the repo story.

**Key decisions**:

- Keep README focused on interviewers and technical leads.
- Do not replace the roadmap with the v1 scope note; link them.

**Implementation steps**:

1. Add a short "V1 Release Cut" reference in `docs/design-direction.md`.
2. Add one architecture note that the release app remains `prototype/`.
3. Add a changelog bullet.

## Testing Requirements

### Manual Testing

- [ ] Read `docs/v1-release-scope.md` and confirm it does not promise unfinished channel worlds.
- [ ] Confirm it does not imply the game prototype is implemented.
- [ ] Confirm Music's blank-slot/no-audio scope is explicit.

## Error Handling

| Error Scenario | Handling Strategy |
| --- | --- |
| Scope note accidentally promises future work as done | Rewrite to say "deferred", "future", or "v1 preview". |
| README and scope note disagree | Treat `docs/v1-release-scope.md` as the release cut and update README in Phase 3. |

## Failure Modes

| Component | Failure Mode | Trigger | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| V1 scope note | Scope creep survives the freeze | Document lists too many "must ship" items | Execution keeps expanding instead of closing | Keep only homepage, AI, Music, preview channels, docs, and QA in must-ship scope. |
| Architecture note | Migration temptation | R3F/Aimee pipeline language reads like v1 work | Agent starts a new architecture project | Mark R3F/Aimee pipeline as post-v1 exploration. |

## Validation Commands

```bash
git diff -- docs README.md CHANGELOG.md prototype/design-qa.md
```

## Rollout Considerations

- No runtime rollout in this phase.
- The scope note must be reviewed before Phase 2 implementation begins.

## Open Items

- [ ] Decide whether personal contact details are safe to include before v1 release.

---

_This spec is ready for implementation. Follow the patterns and validate at each step._

