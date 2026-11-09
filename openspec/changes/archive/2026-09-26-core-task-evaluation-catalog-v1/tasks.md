# Tasks

## 1. 内置模板目录

- [x] 1.1 Update the built-in Task template registry and add the text-classification template assets; verify with focused template tests and file existence checks.
- [x] 1.2 Replace the built-in EvaluationTemplate registry with four task-specific deterministic templates and one shared human-review template; verify exact IDs, policies, and metrics with Go unit tests.
- [x] 1.3 Update CLI and process tests that assumed the removed built-in template names; verify `go test ./packages/core/process/... ./packages/core/templates/... ./packages/cli/...`.

## 2. Web Catalog

- [x] 2.1 Restrict the new Task kind selector to OCR, ASR, TTS, and text classification; verify with a component or Playwright assertion.
- [x] 2.2 Update Web fixtures and visible-catalog tests for the five EvaluationTemplates; verify `pnpm --dir apps/web test`, `pnpm --dir apps/web typecheck`, and `pnpm --dir apps/web lint`.

## 3. Local Data Cleanup

- [x] 3.1 Record before/after counts for Task, EvaluationTemplate, Solution, Dataset, Plan, Run, and Review resources in evidence.
- [x] 3.2 Delete non-core Task graphs and legacy user EvaluationTemplates in one PostgreSQL transaction; verify foreign-key integrity and zero orphan records.
- [x] 3.3 Query the live API to verify exactly four Tasks, five built-in EvaluationTemplates, and no user EvaluationTemplates remain.

## 4. Acceptance And Verification

- [x] 4.1 Update `acceptance/registry.yaml` and `acceptance/traceability.yaml` with the core catalog criterion and current evidence paths.
- [x] 4.2 Add `acceptance/evidence/core-task-evaluation-catalog-v1-2026-09-26.json` with template, cleanup, and API observations.
- [x] 4.3 Run `go run ./packages/dev/cmd/solutionbench-dev verify` and fix all failures.
- [x] 4.4 Record D090 to supersede the D063 and D088 task-catalog scope while retaining the Provider scope; verify the decision register and traceability paths.
