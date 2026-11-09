# Tasks

## 1. Domain Model And Persistence

- [x] 1.1 Define SolutionTemplate, EvaluationTemplate, EvaluationBinding, resolved metric, TaskRevision reference, and Plan snapshot types in `packages/core/model`; verify with focused Go tests for required fields, revision identity, and canonical content hashes.
- [x] 1.2 Add Task reference-contract and remove public metric-config behavior from Task validation while retaining a legacy read field; verify valid data-only Tasks pass and evaluator fields return migration errors.
- [x] 1.3 Extend Solution with SolutionTemplate provenance, resolved parameter hash, TaskRevision binding, and immutable configuration snapshot; verify incompatible Task revisions and template origins are rejected.
- [x] 1.4 Add explicit SQL migrations for `solution_templates`, `evaluation_templates`, Task reference schema, Solution provenance, Plan snapshot/evaluation bindings, indexes, and constraints; verify `go test ./packages/core/migrations/...`.
- [x] 1.5 Implement repository CRUD and lookup methods for typed templates and Plan snapshots without GORM AutoMigrate; verify repository integration tests cover create, duplicate revision, list, get, and historical immutability.
- [x] 1.6 Add validation and canonicalization helpers for EvaluationBindings, emitted metrics, plugin references, thresholds, weights, slices, and execution parameters; verify malformed and incompatible bindings return field-level errors.

## 2. Template Services

- [x] 2.1 Implement SolutionTemplate discovery, validation, instantiation, and built-in registry; verify built-in HTTP, OpenAI-compatible, and Python-code templates instantiate deterministically without exposing Provider resources.
- [x] 2.2 Implement user SolutionTemplate package validation, reserved-ID handling, Secret-reference checks, and immutable revision persistence; verify safe and unsafe package tests.
- [x] 2.3 Implement EvaluationTemplate discovery, typed method payloads, metric definition validation, and multi-metric emission; verify deterministic, performance/cost, Judge, human, and plugin template tests.
- [x] 2.4 Implement isolated Python Metric Plugin references with artifact identity, dependency lock, runtime environment, resource limits, and compatibility checks; verify unsafe inline code and undeclared dependencies are rejected.
- [x] 2.5 Implement EvaluationBinding resolution against Task, DatasetVersion, Solution, and EvaluationTemplate revisions; verify compatible bindings produce normalized metric definitions and incompatible bindings fail before Plan creation.
- [x] 2.6 Replace Stage Kit/User ProjectTemplate service behavior with typed template services and retain legacy conversion helpers where safe; verify legacy inputs either convert with provenance or return deterministic migration diagnostics.

## 3. Plan And Execution Services

- [x] 3.1 Refactor BenchmarkPlan creation to bind TaskRevision, DatasetVersion, Solution revisions, EvaluationBindings, and execution parameters; verify the persisted Plan snapshot is deterministic and unchanged after source revisions change.
- [x] 3.2 Implement Plan compatibility validation across schema fields, mapping output, reference data, metric requirements, slices, plugin/Judge dependencies, and budget parameters; verify each failure category has an observable test.
- [x] 3.3 Refactor plan expansion and Run creation to consume only the Plan snapshot; verify repeated expansion and execution retries remain idempotent and historical plans do not resolve latest templates.
- [x] 3.4 Refactor worker metric execution to dispatch deterministic, performance/cost, Judge, human review, and Python plugin methods from resolved bindings; verify raw outputs, errors, provenance, and aggregation remain separate.
- [x] 3.5 Preserve old Run, MetricResult, JudgeResult, Review, and Report read compatibility with legacy provenance; verify legacy records can be read without fabricating new template identities.

## 4. Contracts And Generated Clients

- [x] 4.1 Rewrite `packages/contracts/openapi.yaml` around SolutionTemplates, EvaluationTemplates, Datasets, Tasks, Solutions, BenchmarkPlans, PlanExecutions, Results, Reports, and Reviews; verify OpenAPI validation and endpoint coverage tests.
- [x] 4.2 Remove Provider, Stage Kit, Rubric, generic ProjectTemplate, and old policy public schemas and operations; verify generated contracts contain none of the removed public concepts.
- [x] 4.3 Add structured migration error schemas for removed endpoints and legacy fields; verify clients can distinguish migration-required, validation, conflict, and not-found errors.
- [x] 4.4 Add JSON Schema fixtures for the new Task contract, SolutionTemplate, EvaluationTemplate, EvaluationBinding, and Plan snapshot; verify contract fixture tests accept valid examples and reject unsafe ones.
- [x] 4.5 Run `packages/contracts/generate.ps1` and update generated Go/Python clients; verify `git diff --exit-code` after a second generation and SDK contract tests.

## 5. Platform API

- [x] 5.1 Implement list/create/get/instantiate operations for SolutionTemplates and EvaluationTemplates; verify API tests cover persistence, validation, reserved IDs, and deterministic parameter resolution.
- [x] 5.2 Implement Task CRUD with data-contract-only request and response models; verify metric-config writes are rejected with migration guidance while legacy Tasks remain readable.
- [x] 5.3 Implement Solution creation from a template and TaskRevision binding, including preview/validation responses; verify direct arbitrary manifest creation is rejected.
- [x] 5.4 Refactor BenchmarkPlan create/get/execute responses to expose evaluation bindings and snapshot provenance; verify API tests cover valid, incompatible, and historical plans.
- [x] 5.5 Replace old Provider, Stage Kit, Rubric, and generic template handlers with structured migration responses; verify legacy route tests return actionable errors without invoking removed business logic.
- [x] 5.6 Ensure all new operations participate in the existing trust boundary, audit metadata, OpenAPI publication, and SSE/runtime behavior; verify API middleware and event tests.

## 6. CLI And MCP

- [x] 6.1 Add CLI commands for SolutionTemplate and EvaluationTemplate discovery, upload, export, and instantiation; verify command tests and end-to-end use of `/api/v1`.
- [x] 6.2 Refactor Task, Solution, and Plan apply commands to the new resource contracts and Plan EvaluationBindings; verify a text-classification workflow completes through the CLI.
- [x] 6.3 Remove or alias old Provider, Stage Kit, Rubric, and generic template commands with migration guidance; verify removed commands fail predictably and do not make API mutations.
- [x] 6.4 Update MCP tools to expose the same public workflow with Plan/Apply semantics; verify MCP tests for template discovery, Solution creation, Plan execution, and migration errors.
- [x] 6.5 Update project import/export/diff/sync to emit and consume only the new public files; verify deterministic round-trip, conflict detection, Secret-reference rejection, and legacy-project diagnostics.

## 7. Web Workflow

- [x] 7.1 Replace Task-first navigation with resource-oriented routes for Tasks, SolutionTemplates, EvaluationTemplates, Datasets, BenchmarkPlans, and execution result views; verify router and navigation tests.
- [x] 7.2 Build SolutionTemplate discovery, parameter entry, compatibility preview, and Solution creation flows; verify component tests and API mocks for valid and invalid instantiations.
- [x] 7.3 Build EvaluationTemplate discovery, method-specific parameter forms, emitted metric preview, and binding configuration; verify deterministic, Judge, human, and plugin template fixtures render correctly.
- [x] 7.4 Refactor the Task definition page to show only input, output, reference, asset, and validation contracts; verify metric configuration is absent and migration guidance appears for legacy Tasks.
- [x] 7.5 Refactor the Plan builder to select TaskRevision, DatasetVersion, Solution revisions, EvaluationBindings, and execution parameters with compatibility errors before submission; verify Plan creation and matrix preview tests.
- [x] 7.6 Refactor Results, Reports, and Reviews around PlanExecution and Run provenance while preserving case-level evidence; verify review, metric provenance, report export, and historical-record views.
- [x] 7.7 Remove Provider, Stage Kit, Rubric, and generic Template pages, copy, and API calls; verify repository search and Web tests contain no exposed legacy concepts.
- [x] 7.8 Run responsive visual and Playwright verification for the new primary flows at desktop and mobile widths; verify no overlap, clipping, horizontal overflow, hidden primary action, or internal-ID exposure.

## 8. Built-In Assets And Documentation

- [x] 8.1 Convert built-in OCR, ASR, TTS, classification, routing, and structured-generation assets into SolutionTemplates, EvaluationTemplates, and example projects; verify discovery and deterministic instantiation tests.
- [x] 8.2 Convert safe Stage Kit defaults into template or seed-project assets and document manual migration for composite defaults that cannot be converted losslessly; verify migration fixtures.
- [x] 8.3 Update product, architecture, development, provider-internal, template, Plan, Web, and decision documentation to describe only the public workflow while retaining internal adapter documentation; verify documentation links and terminology checks.
- [x] 8.4 Update examples, Compose seed data, CLI README, MCP README, SDK READMEs, and fixture files; verify examples pass their documented commands or contract tests.

## 9. Acceptance And Compatibility

- [x] 9.1 Update `acceptance/registry.yaml` with criteria for the public workflow, typed templates, Plan evaluation bindings, migration diagnostics, and legacy read compatibility; verify `go run ./packages/dev/cmd/solutionbench-dev validate`.
- [x] 9.2 Update `acceptance/traceability.yaml` with specs, code, tests, fixtures, and evidence for every new or changed criterion; verify trace paths point to existing files.
- [x] 9.3 Add migration and regression evidence covering old Task metrics, Provider-based Solutions, Stage Kits, generic templates, old Plans, and old Runs; verify the evidence records observed outcomes.
- [x] 9.4 Remove or supersede obsolete acceptance criteria only through the registry model; verify active, proposed, and superseded statuses remain coherent.

## 10. End-To-End Verification

- [x] 10.1 Run `go run ./packages/dev/cmd/solutionbench-dev test` and fix all failures.
- [x] 10.2 Run `go run ./packages/dev/cmd/solutionbench-dev lint` and `go run ./packages/dev/cmd/solutionbench-dev typecheck`; fix all failures.
- [x] 10.3 Run `go run ./packages/dev/cmd/solutionbench-dev verify`; record command output and acceptance evidence.
- [x] 10.4 Run the Compose text-classification workflow from Dataset creation through Task, SolutionTemplate, Solution, EvaluationTemplate, Plan, execution, Results, Report, and Review; verify the public workflow works without legacy resources.
- [x] 10.5 Run migration and rollback rehearsal against a database containing legacy resources; verify new resources work, legacy resources remain readable, and rollback restores the previous public routes without deleting new data.

## 11. Resource-Oriented Web Redesign

- [x] 11.1 Replace the legacy Task-first workbench files with resource-oriented routes and pages for Overview, Tasks, SolutionTemplates, EvaluationTemplates, Datasets, Solutions, BenchmarkPlans, and Runs.
- [x] 11.2 Build typed parameter, schema, metric, and EvaluationBinding editors so users can inspect resolved configuration before creating immutable resources.
- [x] 11.3 Rebuild the visual system around a benchmark workbench hierarchy with responsive desktop/mobile layouts and no legacy Provider, Stage Kit, Rubric, or generic template navigation.
- [x] 11.4 Update Web unit and Playwright tests plus acceptance traceability paths for the redesigned pages; verify the full repository gate passes.
- [x] 11.5 Refresh the resource workbench visual language and responsive navigation with animate-ui components; audit every resource, detail, authoring, and result route at desktop and mobile widths, then run the Web and repository gates.
