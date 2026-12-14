# B / Phase Rotation Entrance

Date: 2026-12-14. Local review only, branch `codex/showcase-web`.

## Approved Direction

The owner selected option B after comparing four textual storyboards. Keep the selected 01 / FOLIO logo and the dark compact library. Replace assembly/docking with one centered, four-fragment clockwise rotation, small phase delays, a held final silhouette and a dissolve into the actual library. No new logo, 3D flip, expanding mask, decorative glow or fake loading progress.

## Implementation

- `library/entry.mjs`: 1800ms total. Four intact paths rotate from -330deg to 0deg over 1100ms, with starts at 80/124/168/212ms. Cubic easing accelerates into the turn and decelerates to a stop without overshoot.
- Last fragment reaches its approved orientation at 1312ms. All remain still before logo fade starts at 1422ms; the veil fades from 1458ms to 1800ms. No flight into the header, scale animation or staggered card reveals.
- The mark stays at viewport center, up to 140px on desktop and about 113px at a 390px viewport. Its size and the underlying layout remain fixed throughout playback.
- `assets/library.css`: the SVG viewBox is `180 160 610 640`, so the shared user-space pivot is explicitly `485px 480px`. A percentage center alone produced an off-center orbit in the first screenshot pass. Corrected and verified by transforming the actual pivot through each leaf's `getScreenCTM()`, not merely measuring its outer container.
- Session key advances to `collector-entered-v07-phase`, so an existing review tab can see the replacement once. Replay remains the topbar rotate icon. Input ends the entrance without preventing the pointer/keyboard action.
- Resize, document hidden, initial/live reduced motion, animation API absence/failure and cancellation cleanup remain bounded and expose the library. Repeated replay cannot let an older cancelled animation tear down a new one.
- No new runtime dependency. This is an entrance-only patch; the visible app version remains v0.6.

## Verification

Fresh checks for this patch:

- `npm test`: 48/48 passed, including seven new entry tests for phase choreography, completion/listener cleanup, replay cancellation race, pointer/keyboard skip, reduced motion/hidden cleanup, partial animation failure and denied session storage.
- `npm run build`: passed; `dist/` regenerated.
- `scripts/verify_entry_rotation.mjs`: passed against installed Chrome, headless. Desktop 1440x1000 and mobile-shaped 390x844/DPR1 screenshots inspected. All four actual SVG pivot coordinates remain at viewport center; paused spin frames differ, final held transforms are identity, fade is bounded, no horizontal overflow on the mobile viewport.
- Desktop 350ms/650ms logo captures have 33.55% changed pixels. The mark is nonblank; final 1370ms silhouette is unchanged. These are deterministic visual-state checks, not a frame-rate/performance benchmark.
- Browser branches passed: natural completion, once-per-session reload, six rapid replays, resize cleanup, click-through Add dialog, keyboard interruption, initial/live reduced motion, missing animation API and actual `/dist/` rotation with 80 catalog entries.
- No page/console errors in that browser run. The dialog was cancelled without saving; collection bytes stayed unchanged.
- `git diff --check`: passed. Mechanical design scan reported existing Inter and code-panel width-transition warnings; these are outside this entrance patch, not new motion defects or a zero-warning claim.

QA packages are optional and outside application dependencies. Re-run the focused browser check:

```sh
env COLLECTOR_QA_MODULES=/Users/lipeilin/.codex/tmp/design-collector-qa/package.json node scripts/verify_entry_rotation.mjs
```

Evidence: `.showcase-qa/v07/results.json`, `desktop-spin-350.png`, `desktop-spin-650.png`, `desktop-held-1370.png`, `desktop-dissolve-1550.png`, `mobile-spin-500.png`, `mobile-held-1370.png`, `catalog-desktop.png`, `catalog-mobile.png`, `dist-spin-500.png`.

## Unchanged Files And Boundaries

- Project collection SHA256 remains `e1e1a2e66170356a9ad0e4bac5074ede2c8a276938cc407f77b18d3fbeadacb0`; source and dist match. All 80 entries remain, including six project-defined materials.
- Logo SVG SHA256 remains `c27186449197c002f990b716a869d6218e8e99c49d83eba064b371275fce9d67`.
- Library HTML SHA256 remains `09989023ff9c39517c88cf6bf2792a1bb85dc9d03d2b72b3311e2dc818cd2cae`; no shell, icon geometry, typography, catalog content or form changes.
- This pass does not repeat the prior 80-detail/material interaction sweep. See the v0.6 report for that earlier evidence. Real phones, Safari, a real hidden-tab browser transition, frame-rate guarantees and public hosting are not newly verified; hidden-document cleanup is unit-tested.
- Existing localhost editor is still `http://127.0.0.1:8098/`. No commit, push, PR update, merge or public deployment. Personal-homepage runtime files are untouched; coordination goes only into its `PROJECT_STATUS.md`.
