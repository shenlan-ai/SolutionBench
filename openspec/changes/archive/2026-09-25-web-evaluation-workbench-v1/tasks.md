# Tasks

## 1. Web Information Architecture

- [x] 1.1 Reorganize navigation and overview around the complete evaluation workflow, with actionable progress and empty states.
- [x] 1.2 Add shared loading, error, pending, and confirmation patterns for asynchronous operations.
- [x] 1.3 Verify responsive behavior and primary-action visibility with component and Playwright tests.

## 2. Dataset Workflow

- [x] 2.1 Add Dataset creation, supported-file selection, format metadata, and import submission.
- [x] 2.2 Add ImportSession preview, inferred-field review, ID/reference selection, confirmation, and version refresh.
- [x] 2.3 Add DatasetVersion and Case inspection in the Web dataset workspace; verify with component tests.

## 3. Task, Solution, and Provider Workflow

- [x] 3.1 Add a guided Task builder with common task kinds, labels, schemas, and advanced JSON.
- [x] 3.2 Add Provider Catalog and built-in HTTP template discovery.
- [x] 3.3 Add a guided HTTP Solution builder with endpoint, encoding, authentication, interaction, response pipeline, mapping, and advanced JSON.
- [x] 3.4 Add solution validation feedback and creation of new immutable revisions; verify with component tests.

## 4. Template Workflow

- [x] 4.1 Add unified Stage Kit, built-in template, and user template discovery with searchable metadata.
- [x] 4.2 Add typed parameter forms, instantiation preview, parameter hash, and file inspection.
- [x] 4.3 Add browser-side recognition and ordered application of Task, Solution, Rubric, and Plan drafts.
- [x] 4.4 Add user template JSON upload and generated-file download; verify with component tests.

## 5. Plan, Execution, and Review Workflow

- [x] 5.1 Improve Benchmark Plan construction with clear prerequisites, candidates, repetitions, seeds, slices, execution policy, and advanced JSON.
- [x] 5.2 Connect Plan executions and matrix items to run details and result filtering.
- [x] 5.3 Improve case detail, failed-case visibility, review queue, conflict adjudication, and decision export.
- [x] 5.4 Verify the full mocked workflow with Playwright.

## 6. Acceptance and Verification

- [x] 6.1 Update acceptance Registry, traceability, evidence, and Chinese Web usage documentation.
- [x] 6.2 Run Web tests, typecheck, lint, Playwright, and `go run ./packages/dev/cmd/solutionbench-dev verify`; resolve failures.
- [x] 6.3 Archive the OpenSpec change and record final verification evidence.
