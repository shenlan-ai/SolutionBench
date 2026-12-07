# Tasks

## 1. Freeze the notification behavior

- [x] 1.1 Record the queue policy, liquid-glass recipe, contextual-error boundary and affected routes in `design.md`; verify with strict OpenSpec validation.
- [x] 1.2 Create the verification plan with the affected `web-workbench` surface, states, evidence and Change-Commit binding; verify by reviewing every requirement mapping.

## 2. Implement the shared Alert provider

- [x] 2.1 Add an application Alert provider using target `SlAlertStack`, five-second defaults, newest-first ordering and a five-message cap; verify with focused Vitest queue tests.
- [x] 2.2 Apply liquid-glass, semantic tones, fixed top-right safe-area placement and readable state colors; verify through unit assertions and Chromium computed styles.
- [x] 2.3 Mount the provider once above routed content so messages survive navigation; verify by navigating with an active message.

## 3. Migrate global feedback

- [x] 3.1 Move workspace connectivity feedback from shell and Overview page banners to the shared Alert queue; verify it is emitted once per failure and removed after recovery.
- [x] 3.2 Move Plan execution accepted and failure feedback from the Drawer body to the shared Alert queue; verify success, failure and repeated requests.
- [x] 3.3 Move schedule disable, manual-trigger and action-failure feedback to the shared Alert queue; verify success, warning, failure and repeated actions.

## 4. Verify browser behavior and regressions

- [x] 4.1 Add or update Playwright coverage for top-right placement, liquid-glass material, five-second default, stack expansion, queue cap and reduced motion; verify with focused Chromium tests.
- [x] 4.2 Capture real Chromium screenshots at 1280x720, 1440x900 and 1920x1080; verify no viewport overflow, clipped text or obscured close controls.
- [x] 4.3 Run Web unit tests, lint, typecheck, build, focused Chromium regression and the repository verify gate; record any unavailable check explicitly.

## 5. Acceptance and delivery

- [ ] 5.1 Run independent frontend acceptance with a fresh Subagent and require `verification.md` to be passed.
- [ ] 5.2 Sync accepted requirements into canonical specs, archive the change and update acceptance traceability.
- [ ] 5.3 Create the single delivery commit with the required OpenSpec trailers.
