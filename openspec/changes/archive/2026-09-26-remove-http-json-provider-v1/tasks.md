# Tasks

## 1. Provider Core

- [x] 1.1 Remove `ProviderHTTPJSON` and restrict Solution validation to `openai-compatible`, `http`, and `python-code`; verify `http-json` is rejected with migration guidance.
- [x] 1.2 Remove `http-json` dispatch and API preflight branches; verify generic HTTP execution still covers JSON, form, multipart, async-poll, and response pipelines.

## 2. Public Contracts

- [x] 2.1 Remove `http-json` from OpenAPI and the Solution JSON Schema; regenerate and validate the Go and Python SDKs.
- [x] 2.2 Update Provider catalog, templates, CLI/MCP surfaces, labels, and documentation that expose ProviderType values.

## 3. Fixtures and Tests

- [x] 3.1 Migrate built-in Solutions, examples, acceptance fixtures, and tests from `http-json` to canonical `http` configuration.
- [x] 3.2 Add regression coverage proving `http-json` is rejected while `openai-compatible`, `http`, and `python-code` remain accepted.

## 4. Acceptance and Verification

- [x] 4.1 Add the narrowed ProviderType acceptance version, traceability links, and implementation evidence.
- [x] 4.2 Run OpenSpec strict validation and `go run ./packages/dev/cmd/solutionbench-dev verify`, resolve failures, archive the change, and re-run verification.
