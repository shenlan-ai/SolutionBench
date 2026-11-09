# Tasks

## 1. Stage Kit Core

- [x] 1.1 Add Stage Kit domain models, embedded assets, validation, parameter rules, and instantiation contracts; verify with registry and fixture tests.
- [x] 1.2 Add six built-in Stage Kit JSON assets covering extraction, summarization, question answering, classification, routing, and structured generation; verify all assets validate and expose complete contracts.
- [x] 1.3 Add deterministic Task, Rubric, and Plan draft generation with parameter hashing and source metadata; verify with deterministic instantiation tests.
- [x] 1.4 Add the backward-compatible PostgreSQL migration and model field for optional Stage Kit provenance; verify migration and plan tests.

## 2. API and Contracts

- [x] 2.1 Add Stage Kit list, show, and instantiate API handlers; verify API and validation tests.
- [x] 2.2 Extend OpenAPI and regenerate Go/Python SDKs; verify contract and generated-client tests.

## 3. Agent Interfaces

- [x] 3.1 Add CLI Stage Kit list, show, and instantiate commands with file export; verify CLI tests.
- [x] 3.2 Add MCP Stage Kit discovery and instantiation tools; verify MCP tests.

## 4. Web and Authoring

- [x] 4.1 Add Stage Kit selection and parameter inputs to the Web plan wizard; verify TypeScript and component tests.
- [x] 4.2 Include Stage Kit provenance in project export and sync; verify project authoring tests.

## 5. Acceptance and Verification

- [x] 5.1 Add acceptance criteria, traceability, evidence, and Chinese Stage Kit documentation.
- [x] 5.2 Run `go run ./packages/dev/cmd/solutionbench-dev verify`, resolve failures, archive the completed change, and record release evidence.
