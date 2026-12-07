# Tasks

## 1. Freeze the control-surface repair

- [x] 1.1 Record the sort-button and collapsed-search state, geometry and focus rules in `design.md`; verify through OpenSpec strict validation.
- [x] 1.2 Record the requirement coverage matrix and Change-Commit Binding in `verification-plan.md`; verify all required scenarios have an executable check.
- [x] 1.3 Pin the local component-library source commit and successful consumer refresh in `design.md` and `verification-plan.md`; verify the unchanged package version cannot be mistaken for the installed build.

## 2. Repair shared SlTable surfaces

- [x] 2.1 Remove the unintended resting border from sortable `SlTable` header buttons while preserving hover, selected and keyboard-focus states; verify by computed CSS and browser screenshots.
- [x] 2.2 Make the collapsed native search shell transparent and geometrically identical to its trigger, and restore one shared boundary when expanded; verify by DOM rectangles and computed CSS.
- [x] 2.3 Preserve pointer-focus suppression and one visible keyboard-focus indicator for both controls; verify with real mouse and keyboard input.
- [x] 2.4 Build the local `@shenlan/ui` package from clean source commit `ccc3dba`, force-refresh the Web consumer and force Vite dependency optimization; verify source, built and installed `styles.css`, `components/Data/Table.js` and `components/Workflow/FilterBar.js` hashes match and the rendered filter no longer uses the retired actions.
- [x] 2.5 Remove `width` and `padding` from the native search disclosure transition so the toolbar avoids per-frame layout work; verify with computed CSS and 20 fresh-page real-mouse production-preview samples.

## 3. Add focused regression coverage

- [x] 3.1 Add an always-running Playwright regression for default, hover, selected and keyboard-focus geometry at `1280x720`, `1440x900` and `1920x1080`; verify all assertions pass in Chromium.
- [x] 3.2 Keep native search, sort, filter and result-row behavior covered by the focused test; verify the controls remain operable after the style change.
- [x] 3.3 Update `docs/development/web-workbench.md` with the no-extra-frame baseline; verify the documented selectors and behavior match the implementation.
- [x] 3.4 Adapt unit and E2E filter helpers to the latest native `filter-add`, `filter-reset` and `filter-apply` structure; verify no old table-owned filter action selectors remain.

## 4. Verify the change

- [x] 4.1 Run focused Web unit tests, lint, typecheck and production build; verify no new failures.
- [x] 4.2 Run the focused Chromium regression and capture before/after evidence at all required desktop viewports; verify no page-level horizontal overflow.
- [x] 4.3 Run OpenSpec strict validation and the repository development verification gate, recording unavailable checks explicitly.

## 5. Acceptance and delivery

- [x] 5.1 Run independent frontend acceptance with a fresh Subagent and require verification.md to be passed.
