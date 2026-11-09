# Tasks

## 1. Domain and Schema

- [x] 1.1 Add `single-stage`, candidate snapshot, benchmark plan, matrix item, rubric, judge result, decision report, regression schedule, and production execution evidence models with validation; verify with model unit tests.
- [x] 1.2 Add the explicit `000006_selection_platform` up/down PostgreSQL migration with new tables, nullable Run/CaseResult columns, constraints, and indexes; verify with migration tests.
- [x] 1.3 Extend the Repository contract and memory/PostgreSQL implementations for snapshots, plans, matrix items, rubrics, judge results, decision reports, and schedules; verify with store tests.

## 2. Candidate Snapshot

- [x] 2.1 Implement deterministic Candidate Snapshot creation from Solution manifests, provider/deployment metadata, prompt/post-processing hashes, cost model, region, and dependencies; verify with canonical hash tests.
- [x] 2.2 Bind snapshots to Runs and expose snapshot list/show APIs while preserving legacy Runs without snapshots; verify with API compatibility tests.

## 3. Benchmark Plans and Matrix

- [x] 3.1 Implement immutable plan revisions, policy validation, configuration hashing, slice/challenge selection, and stratified deterministic case selection; verify with plan unit tests.
- [x] 3.2 Implement deterministic matrix expansion and idempotent transactional execution that creates PlanExecution, RunGroup, matrix items, Runs, and Outbox records; verify with store and API tests.
- [x] 3.3 Expose plan create/list/get/execute/execution APIs and project file export/import; verify with OpenAPI, CLI, and round-trip tests.

## 4. Generic Task and Evaluators

- [x] 4.1 Implement schema-driven `single-stage` Task validation and built-in exact, contains, regex, numeric tolerance, JSON-path equality, and weighted-field evaluators; verify with table-driven evaluator tests.
- [x] 4.2 Integrate generic evaluator metrics into worker aggregation, reports, slices, and contract schemas; verify with worker and metrics tests.

## 5. Production Realism

- [x] 5.1 Extend execution results with attempts, retry counts, error phase/class, queue and total latency, timeout/rate-limit state, cold-start state, and provider request identity; verify with provider and worker tests.
- [x] 5.2 Apply per-Run concurrency, timeout, retry, rate-limit, warmup, case-limit, and graceful-failure policy in the worker; verify with bounded-concurrency and retry-recovery tests.
- [x] 5.3 Compute reliability, p50/p95/p99, throughput, cost per success, quality per dollar, cold-start, and cost/duration forecast evidence; verify with metrics and decision tests.

## 6. Decision Policy and Reports

- [x] 6.1 Implement versioned DecisionPolicy validation and multi-objective candidate summaries; verify with constraint and missing-evidence tests.
- [x] 6.2 Implement Pareto filtering, optional transparent weighting, recommendation reasons, gate integration, and deterministic redacted decision packages; verify with dominance and export tests.
- [x] 6.3 Expose decision report create/get/export APIs and plan-level report paths; verify with API and report tests.

## 7. LLM Judge and Rubrics

- [x] 7.1 Implement immutable Rubric revisions, judge output contracts, pointwise scoring, pairwise comparison, multi-sample voting, and deterministic position randomization; verify with judge unit tests.
- [x] 7.2 Execute Judge through existing Worker providers with budget/timeout/cancellation constraints and persist raw/parsed/vote evidence; verify with mock-provider worker tests.
- [x] 7.3 Compute human agreement, confusion counts, disagreement examples, and calibration status; verify with calibration tests.

## 8. Continuous Regression

- [x] 8.1 Implement regression schedules, due calculation, time-bucket idempotency, manual trigger, and execution-to-baseline trend evidence; verify with schedule tests.
- [x] 8.2 Emit persisted regression events and honor notification policy without notifying on unchanged successful executions; verify with trigger tests.

## 9. API, SDK, CLI, MCP, and Web

- [x] 9.1 Extend `packages/contracts/openapi.yaml` and JSON Schemas for every new resource and regenerate Go/Python SDKs; verify with contract tests and generation diff.
- [x] 9.2 Add CLI and MCP plan, snapshot, rubric, judge, decision, regression, diagnostics, and demo workflows; verify with CLI/MCP tests.
- [x] 9.3 Build the Web decision workspace with plan editor, run matrix, slice heatmap, Pareto table, Judge calibration, review queue, and decision export; verify with Vitest and Playwright.

## 10. Local Operations and Security

- [x] 10.1 Add one-command demo, offline image preparation/install, backup, restore, upgrade, rollback, and diagnostic scripts; verify with script-level tests and dry-run commands.
- [x] 10.2 Add CPU, ARM, GPU-compatible, and optional single-user API Token Compose profiles; verify Compose configuration with and without Token.
- [x] 10.3 Add optional constant-time bearer-token enforcement and secret-safe diagnostics while preserving no-token trusted-network behavior; verify with API security tests and update the decision register.

## 11. Acceptance and Release Gate

- [x] 11.1 Add acceptance criteria and traceability for plans, decisions, Judge, snapshots, production realism, generic tasks, regression schedules, and local operations.
- [x] 11.2 Add focused unit, integration, API, Web, contract, migration, and end-to-end tests for every new behavior.
- [x] 11.3 Update user and engineering documentation in Chinese, including migration, rollback, demo, decision interpretation, and comparison limitations.
- [x] 11.4 Run `go run ./packages/dev/cmd/solutionbench-dev verify`, resolve all failures, and record release evidence.
