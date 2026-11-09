# Tasks

## 1. Domain And Storage

- [x] 1.1 Add `ReferencePolicy`, typed human-review configuration, structured review output, and derived DatasetVersion lineage models; verify with focused Go tests.
- [x] 1.2 Add SQL migrations for reference policy, human-review configuration, structured decisions, final review output, and derived DatasetVersion provenance; verify migration tests.
- [x] 1.3 Extend repository interfaces and memory/PostgreSQL implementations for structured review decisions and derived DatasetVersion creation; verify repository tests.

## 2. Evaluation Template And Plan

- [x] 2.1 Extend built-in and user EvaluationTemplates with reference policy and typed human-review parameters; verify template validation tests.
- [x] 2.2 Resolve human-review parameters into Plan snapshots and reject incompatible reference policies before Plan persistence; verify Plan validation tests.
- [x] 2.3 Ensure deterministic, performance/cost, Judge, human-review, and plugin bindings retain reference coverage and method provenance; verify worker dispatch tests.

## 3. Runtime Review

- [x] 3.1 Create ReviewSessions from resolved human-review configuration and preserve EvaluationBinding provenance; verify duplicate and parameterized session tests.
- [x] 3.2 Accept and validate structured `review_output` for decisions and final items; verify single-reviewer, multi-reviewer, and conflict tests.
- [x] 3.3 Enforce review-mode visibility, reviewer count, and adjudication policy before completion; verify API and model tests.
- [x] 3.4 Compute review metrics only from completed and resolved decisions; verify report and result tests.

## 4. Dataset Publication

- [x] 4.1 Implement reference-output mapping and Task reference-contract validation for completed review sessions; verify invalid and missing mapping failures.
- [x] 4.2 Create a new immutable DatasetVersion from accepted review outputs with source version, Run, ReviewSession, template, and mapping lineage; verify no source mutation.
- [x] 4.3 Add API operations for structured review updates and explicit publication from a Run or EvaluationBinding result context; verify API tests.

## 5. Entry Points

- [x] 5.1 Update CLI and MCP operations so human review is reachable from evaluation/result workflows, with no standalone review command; verify command and MCP tests.
- [x] 5.2 Update Go and Python SDKs through the shared OpenAPI contract; verify generated-client and contract tests.
- [x] 5.3 Update project export/import if needed for reference policy and derived version provenance; verify round-trip tests.

## 6. Web

- [x] 6.1 Filter Plan evaluation templates by DatasetVersion reference coverage and clearly show `none`, `optional`, and `required` policy.
- [x] 6.2 Render human-review inputs from the resolved output Schema inside Run/EvaluationBinding results.
- [x] 6.3 Add review completion, conflict resolution, and publish-to-DatasetVersion actions without adding a standalone Review navigation entry.
- [x] 6.4 Update component, Playwright, responsive, and visible-copy tests; verify no standalone review menu or route is exposed.

## 7. Verification And Acceptance

- [x] 7.1 Add an end-to-end input-only Dataset workflow: BenchmarkPlan -> human-review EvaluationBinding -> structured review -> derived DatasetVersion; verify with integration and Compose tests.
- [x] 7.2 Update acceptance registry, traceability, and evidence for reference-free evaluation and human-review publication.
- [x] 7.3 Run `go run ./packages/dev/cmd/solutionbench-dev verify` and record the final evidence.
