# Tasks

## 1. Routed Interaction

- [x] 1.1 Make every catalog row open its existing detail route and keep close-to-catalog behavior.
- [x] 1.2 Link Overview recent Plans and Runs to the exact selected detail route.
- [x] 1.3 Keep create and import success flows aligned with the routed detail location.

## 2. Search And Accessibility

- [x] 2.1 Distinguish filtered-empty and resource-empty states on every searchable catalog.
- [x] 2.2 Add a separate accessible label for opening details instead of reusing row-selection labels.
- [x] 2.3 Verify keyboard and direct-route detail dismissal remain intact.

## 3. Metadata And Detail Hierarchy

- [x] 3.1 Localize known DatasetVersion, review session, review mode, visibility, verdict, and event status values.
- [x] 3.2 Normalize Task contract group headings, counts, field rows, and empty states.
- [x] 3.3 Verify long names and statuses remain readable at desktop and mobile widths.
- [x] 3.4 Keep Task field-form and advanced JSON drafts synchronized when switching modes.
- [x] 3.5 Initialize Solution template parameters when late template options establish the default.

## 4. Regression

- [x] 4.1 Add Playwright coverage for catalog URL updates, browser back/forward, Overview deep links, and Runs filtered empty state.
- [x] 4.2 Add assertions for distinct selection/open labels and localized enum values.
- [x] 4.3 Add coverage for Task authoring mode draft synchronization and invalid JSON handling.
- [x] 4.4 Run Web unit tests, typecheck, lint, E2E, build, OpenSpec strict validation, and repository verify.
- [x] 4.5 Refresh desktop and mobile screenshot evidence after implementation.
