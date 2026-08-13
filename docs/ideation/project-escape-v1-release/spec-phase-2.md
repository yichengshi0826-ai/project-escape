# Implementation Spec: Project Escape V1 Release - Phase 2

**Contract**: ./contract.md
**Estimated Effort**: M

## Technical Approach

Phase 2 closes the user-facing experience without rebuilding the site. The app currently centralizes homepage, AI, Music, and route handling in `prototype/src/App.jsx`, with styling in `prototype/src/styles.css`. Work with that structure for v1.

The key product decision is asymmetry: AI and Music can be deeper; Fashion, Philosophy, Game, and Profile only need honest, polished v1 preview states. This is stronger than trying to make every channel equally deep before release.

## Feedback Strategy

**Inner-loop command**: `cd prototype && npm run build`

**Playground**: Vite dev server or production preview for manual browser checks.

**Why this approach**: Most changes are UI and route polish. Build catches syntax/import regressions quickly; browser checks catch layout and interaction quality.

## File Changes

### New Files

None expected.

### Modified Files

| File Path | Changes |
| --- | --- |
| `prototype/src/App.jsx` | Tighten v1 channel behavior, copy, route state, and placeholder/archive preview logic. |
| `prototype/src/styles.css` | Polish responsive layout, non-Music channel preview states, and mobile overflow behavior. |
| `prototype/design-qa.md` | Add focused QA notes for v1 UX closure after verification. |

### Deleted Files

None. Avoid deleting older scene functions unless they are proven unused and removal is low-risk.

## Implementation Details

### Homepage V1 Entry

**Pattern to follow**: `prototype/src/App.jsx` `HomeIndexPage`

**Overview**: Keep the homepage as the object-index entry. It should route to `/music`, open AI, and open preview layers for remaining channels.

**Key decisions**:

- Music remains a route, not an embedded layer.
- AI remains the local signal page.
- Other channels should not look like broken or empty states.

**Implementation steps**:

1. Review `openChannelById`, keyboard shortcuts, and `channel-layer` rendering.
2. Confirm `music` always navigates to `/music`.
3. Ensure AI opens `AiArchiveLayer`.
4. For Fashion, Philosophy, Game, and Profile, provide concise archive-preview content using existing `channel.note`, `entries`, and `signal` data.
5. Ensure `RETURN INDEX` or equivalent close behavior works for all open states.

**Feedback loop**:

- **Playground**: Start `npm run dev` from `prototype/` and open `/`.
- **Experiment**: Click all six objects. Verify Music routes to `/music`, AI opens the signal page, and the remaining four channels show intentional v1 preview layers.
- **Check command**: `cd prototype && npm run build`

### Non-Music Preview Layers

**Pattern to follow**: `AiArchiveLayer` for page-level framing, but keep non-AI layers simpler.

**Overview**: Create a consistent preview treatment for Fashion, Philosophy, Game, and Profile without pretending they are complete channel worlds.

**Key decisions**:

- These preview layers should use archive language, not "coming soon" marketing copy.
- They should not introduce large new visual systems before v1.
- They should be good enough for a reviewer to understand the future channel intent.

**Implementation steps**:

1. Add or refine a generic channel preview layer inside `HomeIndexPage`.
2. Use channel-specific `kind`, `object`, `signal`, `state`, `note`, and `entries`.
3. Add one small v1 status line such as `V1 archive preview / full world deferred`.
4. Keep visual treatment restrained and consistent with the darkroom stage.
5. Check mobile stacking and text wrapping.

**Feedback loop**:

- **Playground**: Browser at `/`, desktop `1280 x 720`, mobile `390 x 844`.
- **Experiment**: Open each preview channel and inspect text overflow, close behavior, and whether the state reads intentional.
- **Check command**: `cd prototype && npm run build`

### Music And AI Release Surface

**Pattern to follow**: `MusicWorldPage`, `MusicWorldSceneV3`, `AiArchiveLayer`

**Overview**: Do not add scope. Only verify current Music/AI surfaces still fit the v1 story.

**Key decisions**:

- Music stays blank-slot/no-audio.
- Music stays at 12 targets after the sparse gallery cabinet pass.
- AI stays local WebGL, not Unicorn.

**Implementation steps**:

1. Confirm visible Music copy says slot/archive language, not playback/audio language.
2. Confirm Music object-card state does not mention real artwork as already present.
3. Confirm AI page copy does not mention third-party embeds.
4. Add only minimal copy polish if needed.

## Testing Requirements

### Manual Testing

- [ ] Homepage default state renders without broken assets.
- [ ] Fashion preview opens and closes.
- [ ] AI opens, switches tabs/modes if applicable, and closes.
- [ ] Philosophy preview opens and closes.
- [ ] Music routes to `/music`, reaches ready state, and returns.
- [ ] Game preview opens and closes without claiming a selected game direction.
- [ ] Profile preview opens and closes.
- [ ] Mobile viewport has no page-level horizontal overflow.

### Automated / Scripted Checks

- `npm run build`
- `npm run verify:music` if Music-related copy/state changes touch `/music`

## Error Handling

| Error Scenario | Handling Strategy |
| --- | --- |
| Preview layer content overflows on mobile | Reduce copy and allow internal scrolling rather than shrinking the whole stage. |
| Music click no longer routes to `/music` | Restore `openChannelById("music")` route behavior before any visual polish. |
| AI shader fails to initialize | Keep page copy and panel visible; do not let the whole channel become blank. |
| Preview channels look like unfinished errors | Add clear v1 archive-preview status copy and consistent return control. |

## Failure Modes

| Component | Failure Mode | Trigger | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| Homepage route handling | Route regression | `navigate` or `popstate` changes break `/music` or `/` | Reviewer cannot reach flagship work | Test click-through and direct `/music` after changes. |
| Preview layers | Placeholder shame | Copy says "coming soon" without intent | Site feels unfinished | Use archive-preview language tied to object/channel future. |
| Music surface | Scope reversal | Copy mentions audio or real artwork | Contradicts current release contract | Keep slot/no-audio language and run QA. |
| Mobile layout | Horizontal overflow | Fixed panels or long labels exceed viewport | Mobile demo looks broken | Check `390 x 844` and use internal scroll where needed. |

## Validation Commands

```bash
cd prototype
npm run build
npm run verify:music
```

## Rollout Considerations

- No feature flag needed.
- Keep all changes compatible with static hosting and direct `/music` route loading.

## Open Items

- [ ] Decide whether Profile should contain real contact info in v1 or stay as an identity archive preview.

---

_This spec is ready for implementation. Follow the patterns and validate at each step._

