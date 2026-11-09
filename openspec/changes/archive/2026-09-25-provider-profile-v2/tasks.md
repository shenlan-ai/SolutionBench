# Tasks

## 1. Provider Core

- [x] 1.1 Remove the eight built-in Preset definitions and implement the canonical HTTP profile resolver; verify old Presets are rejected and nested fields are validated.
- [x] 1.2 Add the HTTP base template model and rewrite Provider Catalog to expose protocol, request encoding, interaction, auth, response encoding, and template parameters.
- [x] 1.3 Update Provider preflight tests for valid orthogonal combinations and invalid combinations; verify error codes and field messages.

## 2. Public Contracts

- [x] 2.1 Update OpenAPI Provider Catalog and template endpoints, remove the Preset endpoint, and regenerate Go/Python SDKs.
- [x] 2.2 Update CLI `provider list/show` and MCP provider discovery; verify command and tool tests.

## 3. Templates and Fixtures

- [x] 3.1 Migrate OCR, ASR, TTS templates, acceptances, examples, and documentation to canonical HTTP communication fields.
- [x] 3.2 Verify all built-in Solution manifests through `solution validate` and template tests.

## 4. Acceptance and Verification

- [x] 4.1 Update acceptance Registry, traceability, evidence, and provider protocol documentation for the breaking change.
- [x] 4.2 Run `go run ./packages/dev/cmd/solutionbench-dev verify`, resolve failures, archive the completed change, and record evidence.
