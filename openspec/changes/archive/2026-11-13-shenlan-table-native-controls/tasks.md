# Tasks

## 1. Freeze the table migration

- [x] 1.1 Record the shared client-side SlTable query protocol, Design Freeze and affected routes in `design.md`.
- [x] 1.2 Validate the OpenSpec change with strict validation.

## 2. Implement shared native table controls

- [x] 2.1 Implement query normalization, search, typed filters, sorting and pagination in `ResourceTable`.
- [x] 2.2 Add native search/filter placeholders, accessible labels, no-results and clear-condition behavior.
- [x] 2.3 Replace the ResourceTable skeleton's raw markup with the loaded SlTable surface.
- [x] 2.4 Preserve row selection, primary-cell opening, column classes and dynamic metadata.

## 3. Migrate resource catalogs

- [x] 3.1 Move Task search and kind filtering into SlTable.
- [x] 3.2 Move SolutionTemplate search and provider/task filtering into SlTable.
- [x] 3.3 Move EvaluationTemplate search and method filtering into SlTable.
- [x] 3.4 Move Dataset, Solution, Plan, Schedule and Run catalog operations into SlTable.

## 4. Migrate detail and editing tables

- [x] 4.1 Migrate Dataset Case and import preview tables to SlTable.
- [x] 4.2 Migrate Review item rows and run Result case rows to SlTable.
- [x] 4.3 Migrate Decision Evidence candidate rows to SlTable.
- [x] 4.4 Migrate EditableFieldList to SlTable while keeping drafts, row details, add, remove and reorder behavior.

## 5. Test and verify

- [x] 5.1 Add focused unit tests for native search, filter, sort, page clamping, selection and editable draft retention.
- [x] 5.2 Update and add Playwright coverage for native table controls across representative catalogs and detail tables.
- [x] 5.3 Run Web typecheck, unit tests, focused Playwright, production build and design-system validation.
- [x] 5.4 Capture real Chromium screenshots at 1280x720, 1440x900 and 1920x1080.
- [x] 5.5 Record pointer focus, keyboard focus, empty/no-results, long text and no-overflow observations.

## 6. Acceptance and delivery

- [x] 6.1 Complete independent `frontend-acceptance` review and record `verification.md`.
- [x] 6.2 Sync accepted delta requirements into canonical specs.
- [x] 6.3 Archive the change and update acceptance traceability.
- [x] 6.4 Create the single delivery commit with the required OpenSpec trailers.
