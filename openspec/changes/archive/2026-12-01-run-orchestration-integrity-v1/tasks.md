# Tasks

## 1. Specification and Acceptance Baseline

- [x] 1.1 Create the `run-orchestration-integrity-v1` delta specs and strict-validate the change.
- [x] 1.2 Register FUN-01 through FUN-07 in `acceptance/registry.yaml` and map code, tests and evidence in `acceptance/traceability.yaml`.

## 2. Store Integrity

- [x] 2.1 Change `CompleteRun` to return whether the transition was newly completed and make terminal calls a side-effect-free no-op.
- [x] 2.2 Guard `UpdateRunProgress` to running Runs in PostgreSQL and Memory Store.
- [x] 2.3 Include sorted, deduplicated CaseIDs in pagination fingerprints and keep Memory/PostgreSQL cursor behavior aligned.
- [x] 2.4 Implement concurrency-safe idempotent Run creation using the existing unique key and configuration hash comparison.
- [x] 2.5 Prevent PlanExecution terminal status regression and preserve the first CompletedAt.

## 3. API Integrity

- [x] 3.1 Remove the Run idempotency pre-check and map idempotency configuration conflicts to HTTP 409.
- [x] 3.2 Make database cancellation authoritative, publish Redis wake-up best-effort, and return 409 for already terminal Runs.
- [x] 3.3 Implement ConfigurationHash v2 over all frozen execution inputs.
- [x] 3.4 Restrict manual Judge requests to succeeded Runs.

## 4. Worker Integrity

- [x] 4.1 Poll authoritative Run status with a configurable interval and distinguish user cancellation from process shutdown.
- [x] 4.2 Validate unmapped RawOutput against Task OutputSchema before assigning NormalizedOutput.
- [x] 4.3 Propagate progress errors and treat only cancellation-race invalid state as a normal stop.
- [x] 4.4 Make completion idempotent, run automatic Judge only for newly completed succeeded Runs, and restrict Judge to succeeded.
- [x] 4.5 Refresh PlanExecution from the JOINed matrix in one query, validate item counts, and propagate refresh errors for retry.

## 5. Verification and Delivery

- [x] 5.1 Add focused tests for every FUN-01 through FUN-07 scenario.
- [x] 5.2 Run focused Go tests, then the complete repository verification gate (including contracts, build and govulncheck) and strict OpenSpec validation; the `verify` command must have a sufficient command-level timeout to finish the full E2E suite.
- [x] 5.3 Write `verification.md` with commands, real PostgreSQL/Redis/Worker evidence, connection-pool evidence and unverified limitations.
- [x] 5.4 Run independent backend acceptance with a fresh Subagent and require verification.md to be passed.
- [x] 5.5 Archive the change only after independent acceptance passes and create the single delivery commit.
