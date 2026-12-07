# Design

## Context

See `proposal.md` for motivation. The control plane already persists `RegressionSchedule`, automatically claims due schedules, computes timezone-aware next runs, and exposes create, list, detail, event, and trigger routes. The existing table `regression_schedules` already contains every editable field, so this change requires no schema migration.

The Web workspace already loads Benchmark Plans, Runs, Tasks, Solutions, and Datasets through shared TanStack Query state. Run responses already expose `plan_id` and `plan_execution_id`, but the Web `Run` type does not declare them. The Run catalog currently filters only by ID, Task ID, and Solution display name and relies on API order.

## Goals / Non-Goals

**Goals:**

- Reuse the existing regression scheduler and deterministic trigger behavior.
- Add a complete, testable schedule management loop without changing Plan execution semantics.
- Keep Run filtering and sorting local, pure, deterministic, and compatible with existing Run details.
- Add focused API, unit, E2E, browser, accessibility, and documentation evidence.

**Non-Goals:**

- Arbitrary Cron parsing, scheduler read models, notification delivery, or a synthetic run-history endpoint.
- Schedule deletion or changing the Benchmark Plan attached to an existing schedule.
- Moving filtering or sorting to the Platform API when the current Web already loads the complete Run list.
- Replacing the existing component library, table, drawer, or visual system.

## Decisions

### Reuse RegressionSchedule and add one update API

Use the existing `RegressionSchedule` model and scheduler. Add `PUT /api/v1/regression-schedules/{scheduleId}` and validate a full schedule while treating `plan_id` as immutable.

The PostgreSQL update will explicitly select `name`, `enabled`, `cadence`, `timezone`, `next_run_at`, `notification_policy`, `idempotency_window_seconds`, and `updated_at`. Memory and PostgreSQL repositories will return the persisted record.

Alternative considered: create a second scheduler model for the Web. Rejected because it would split idempotency and timezone behavior across two sources of truth.

### Represent stop as disable and run-now as the existing forced trigger

There is no delete route. Disabled schedules remain persistent and auditable. Immediate execution calls the existing trigger with `force=true`; its `executed`, `reason`, `execution`, and `next_run_at` response is rendered directly.

Alternative considered: add a new run-now endpoint. Rejected because the existing trigger already implements claim, idempotency, and failure semantics.

### Keep plan identity immutable

The editor shows the selected Benchmark Plan as read-only while editing. The API rejects a request whose non-empty `plan_id` differs from the persisted value.

Alternative considered: allow plan changes and reset next run. Rejected because it would silently alter the meaning and idempotency lineage of an existing schedule.

### Use a dedicated schedule query and shared catalog patterns

The schedules page will use a dedicated TanStack Query rather than adding schedules to global workspace blocking. It will consume Plans from `WorkspaceContext`, use `ResourceTable`, `WorkbenchSection`, `LibrarySearchField`, `LibrarySelect`, HeroUI `Switch`, HeroUI date/time controls, and the shared right-side `Sheet`.

The route will be `/schedules` with `/schedules/{scheduleId}` for direct detail links. Creation uses a non-routed Sheet; edit and direct detail use the routed Sheet.

Alternative considered: a flat dashboard of cards. Rejected because schedules are comparable persistent resources and the repository鈥檚 protected catalog pattern is table-first.

### Convert wall time in the browser with explicit timezone semantics

The editor uses `@internationalized/date` wall-clock values. Saving converts the selected wall time through the selected IANA timezone to a UTC ISO string. Display converts the returned instant back into the selected timezone.

The server remains authoritative for timezone validation, cadence, next-run storage, and DST progression.

Alternative considered: send local datetime strings without offsets. Rejected because the API contract uses `date-time` and existing dispatch compares instants.

### Sort Runs with a pure helper

Add a pure sorting helper that accepts a sort key and returns a new array. Supported keys are newest creation, oldest creation, longest run duration, highest execution success rate, and lowest average call latency.

Missing or invalid metric values are last. Ties use newest creation time and then ID. Filtering by plan happens before search, and sorting happens after all filters. Existing execution-statistics helpers remain the formatting source.

Alternative considered: sort in React render without a standalone helper. Rejected because deterministic missing-value and tie behavior needs focused unit tests.

### Preserve catalog truth states

The schedule catalog distinguishes loading, empty, and no-match states. The Run catalog distinguishes no Runs from filtered no-match. Plan options include all relevant loaded Plans, the currently selected fallback plan, unassociated Runs, and an all-plans option.

## Risks / Trade-offs

- [Concurrent update or scheduler claim can race with manual editing] -> The API re-reads the persisted record before applying the plan immutability check; the schedule鈥檚 existing claim fields remain untouched, and the next automatic dispatch will still use the persisted state.
- [Timezone conversion can display a different local date than the stored instant] -> The selected IANA timezone is shown beside the next-run controls, and the saved value is immediately redisplayed from the server response.
- [Client-side Run sorting is bounded by the loaded list] -> The Web already loads the complete visible Run list through cursor pagination; this change does not claim server-side sorting for an unbounded archive.
- [Adding a plan column can make the catalog dense] -> Keep the table inside its existing scroll container, bound the plan label, and verify 1280/1440/1920 desktop widths without page-level overflow.
- [Immediate trigger can reuse an existing execution] -> Render `executed` and the response reason rather than assuming every click creates a new execution.

## Migration Plan

No database migration is required. Deploy the additive update route and regenerate OpenAPI clients before the Web build. Rollback can remove the Web route and update route while leaving existing schedules and their data unchanged.

## Open Questions

None.
