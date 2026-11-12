# Verification Plan

## Contract

- Contract: `openspec/context/frontend-design.contract.yaml`
- Contract version: `2`
- Design freeze: `design.md`
- Change: `shenlan-ui-migration-v1`
- Surface: `web-workbench`
- Target viewports: `1280x720`, `1440x900`, `1920x1080`
- Input: mouse and keyboard
- Browser: Chromium

## Source and Dependency Checks

- Confirm `apps/web/package.json` resolves `@shenlan/ui@0.1.0-alpha.0` from the local package.
- Confirm `apps/web/src` has no imports from `@heroui/react`, `radix-ui`, `@radix-ui/*`, `@base-ui-components/react` or local `components/animate-ui`.
- Confirm visible business buttons, fields, selects, checkboxes, switches, tables, tabs, tooltips, dialogs, sheets and progress controls trace to `@shenlan/ui` exports or one approved shared adapter.
- Confirm native visible search/select controls are absent.
- Confirm removed dependencies are absent from the web lockfile and package manifest.

## Automated Verification

- Run the focused Web unit tests.
- Run Web typecheck.
- Run Web lint.
- Run Web production build.
- Run relevant Playwright workflows.
- Run `go run ./packages/dev/cmd/solutionbench-dev verify`.
- Run `openspec validate shenlan-ui-migration-v1 --strict --no-interactive`.

## State Coverage

- Catalog: loading, ready, empty, no-match, request error, long name and row action.
- Form: untouched, dirty, validation error, submitting, success, failure with retained draft, cancel and close guard.
- Table: default, hover, keyboard focus, selected, disabled, empty, no-match, error and loading.
- Sheet/Dialog: opening, open, Escape close, blocked dismissal, focus return, long-body scroll and action pending.
- Select/Search: closed, open, keyboard option navigation, clear, no options, invalid and disabled.
- Checkbox/Switch: default, checked, unchecked, focus, disabled, invalid and pending where applicable.
- Button: primary, quiet, ghost, danger, icon-only, hover, focus, pressed, pending and disabled.
- Tooltip: hover open, keyboard focus open, close and placement inside Drawer.
- Progress: real pending value, real final value and reduced motion.

## Visual Comparison

Capture the same locale, fixture and route on the legacy branch and migrated branch.

Required pairs:

1. Resource catalog at 1280x720, 1440x900 and 1920x1080.
2. Create or edit Drawer at 1280x720, 1440x900 and 1920x1080.
3. Select opened state.
4. Search active state with a long query.
5. Tooltip or help state inside a Drawer.
6. Pending primary action.
7. Empty or no-match state.
8. Error state.
9. Pointer focus and keyboard focus.
10. Runtime reduced-motion final state.

Record intentional differences, visual defects and feature-parity limitations separately.

## Interaction and Accessibility Checks

- Verify every desktop viewport has no unintended page-level horizontal overflow.
- Verify table and code overflow remain inside their local containers.
- Verify long Chinese and English labels do not overlap controls, icons or adjacent fields.
- Verify same-row labels and controls share top edges and control height.
- Verify pointer activation adds no outline, ring, halo or duplicate focus border.
- Verify keyboard Tab and Shift+Tab expose one visible focus indicator.
- Verify Enter and Space activate target buttons and selections.
- Verify Escape closes dismissible overlays and focus returns to the originating control or a stable fallback.
- Verify pending actions block duplicate activation and recover on success, failure, cancellation and unmount.
- Verify all visible regular text meets at least 4.5:1 against its actual background.
- Verify necessary icons, focus rings and pending spinners meet at least 3:1.

## Evidence

Store implementation self-check evidence under:

```text
acceptance/evidence/assets/shenlan-ui-migration-v1/
```

Evidence must include matched old/new screenshots, a concise comparison note, verification command outputs or summaries, browser/version, locale, fixture description and any unavailable environment. This plan is not an independent acceptance report.
