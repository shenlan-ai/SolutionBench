# Tasks

## 1. Freeze the migration contract

- [x] 1.1 Update `frontend-design.contract.yaml` to version 2 with `@shenlan/ui@0.1.0-alpha.0` as the primary library.
- [x] 1.2 Record the page inventory, component mapping, state matrix, responsive behavior and approved adapter exceptions in `design.md`.
- [x] 1.3 Validate the OpenSpec change with strict validation.

## 2. Integrate the target component library

- [x] 2.1 Add the local `@shenlan/ui` package dependency and update the pnpm lockfile.
- [x] 2.2 Import `@shenlan/ui/styles.css` and wrap the application with `SlProvider`, `surface="workbench"` and the active locale.
- [x] 2.3 Replace the legacy global component-color neutralizer with scoped Graphite Ledger target-theme overrides.

## 3. Migrate shared controls

- [x] 3.1 Implement the shared target Button and IconButton adapters with the unified pending lifecycle.
- [x] 3.2 Implement target-based Input, Textarea, Select, Search, Checkbox and Switch adapters.
- [x] 3.3 Implement target-based Badge, Alert, EmptyState, Progress, ScrollArea and Separator adapters.
- [x] 3.4 Implement target-based Tooltip, Tabs, Accordion, Sheet and Dialog adapters.
- [x] 3.5 Migrate resource tables and editable field lists to target table controls or approved semantic-table composition.

## 4. Migrate business surfaces

- [x] 4.1 Migrate Overview and the shared application shell.
- [x] 4.2 Migrate Tasks, Solution Templates and Evaluation Templates catalogs, editors and detail Drawers.
- [x] 4.3 Migrate Datasets, Solutions, Plans and Schedules catalogs and editors.
- [x] 4.4 Migrate Runs, Results, Review and Decision Evidence surfaces.
- [x] 4.5 Preserve validation, dirty draft, risk confirmation, pending recovery, bilingual copy and user-content handling.

## 5. Remove legacy component sources

- [x] 5.1 Remove HeroUI, Radix, Base UI and local Animate UI imports from business source.
- [x] 5.2 Remove dependencies and local source that are no longer reachable.
- [x] 5.3 Run a source search and document every retained semantic or native-control exception.

## 6. Verify and hand off

- [x] 6.1 Update frontend engineering guidance, the workbench development checklist and acceptance traceability.
- [x] 6.2 Run focused unit tests, typecheck, lint, build and applicable Playwright tests.
- [x] 6.3 Run `go run ./packages/dev/cmd/solutionbench-dev verify` or record the exact blocker if the full gate cannot run. The E2E-skipped gate passed through strict OpenSpec validation, design-system checks, Go/Python/Web tests, typecheck, lint, contracts and builds, then failed only at `govulncheck` for `GO-2026-6859` (`net/http@go1.26.10`, fixed in `go1.26.11`). The unfiltered gate cannot complete within the development CLI's 20-minute outer timeout because the full Web E2E suite took about 38 minutes.
- [x] 6.4 Capture matched legacy and migrated Chromium screenshots at 1280x720, 1440x900 and 1920x1080.
- [x] 6.5 Record pointer focus, keyboard focus, pending, empty/error, long text and no-page-overflow observations.
- [x] 6.6 Leave the change active and hand implementation evidence to independent acceptance.
- [x] 6.7 Complete the independent `frontend-acceptance` review and record `verification.md`.
