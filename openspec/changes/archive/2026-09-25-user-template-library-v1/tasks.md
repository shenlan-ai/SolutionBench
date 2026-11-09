# Tasks

## 1. Core Template Library

- [x] 1.1 Add user template models, validation, parameter rendering, content hashing, and source separation; verify with unit tests.
- [x] 1.2 Add the explicit `project_templates` migration and repository methods; verify memory and PostgreSQL tests.

## 2. API and Contracts

- [x] 2.1 Add user template list/create/get/instantiate handlers and safe error mapping; verify API tests.
- [x] 2.2 Extend OpenAPI and regenerate Go/Python SDKs; verify contract tests.

## 3. Agent Interfaces

- [x] 3.1 Add CLI template upload/export/show/list integration; verify CLI tests.
- [x] 3.2 Add MCP template discovery, upload, and instantiation tools; verify MCP tests.

## 4. Web and Authoring

- [x] 4.1 Add a user template panel to Web authoring with JSON upload and template listing; verify typecheck and component tests.
- [x] 4.2 Include user templates in project export; verify project tests.

## 5. Acceptance and Verification

- [x] 5.1 Update acceptance Registry, traceability, evidence, and Chinese documentation for user template library.
- [x] 5.2 Run `go run ./packages/dev/cmd/solutionbench-dev verify`, resolve failures, archive the change, and record evidence.
