# Tasks

## 1. HTTP Provider Core

- [x] 1.1 Remove authentication, signing, OAuth token caching, interaction modes, async polling, and asynchronous cancellation from `runners/http`.
- [x] 1.2 Keep single-request Method, URL, Headers, Body, request encoding, response encoding, resource transforms, response pipeline, rate limiting, and Runtime timeout behavior.
- [x] 1.3 Reject legacy `auth`, `interaction`, and `poll` configuration with migration-specific errors.

## 2. Public Contracts and Clients

- [x] 2.1 Remove `auth_types`, `interactions`, and `poll` from Provider Catalog, HTTP Template, OpenAPI, and generated Go/Python SDKs.
- [x] 2.2 Update CLI/MCP discovery tests and remove Web authentication/interaction authoring controls.

## 3. Templates, Fixtures, and Tests

- [x] 3.1 Migrate built-in templates, examples, fixtures, and tests to the synchronous generic HTTP contract.
- [x] 3.2 Add regression coverage for accepted simple requests and rejected authentication/interaction configuration.

## 4. Acceptance and Verification

- [x] 4.1 Update acceptance criteria, traceability, evidence, and provider documentation for the breaking simplification.
- [x] 4.2 Run contract generation, OpenSpec strict validation, Web/Go test suites, and `go run ./packages/dev/cmd/solutionbench-dev verify`; archive only after all gates pass.
