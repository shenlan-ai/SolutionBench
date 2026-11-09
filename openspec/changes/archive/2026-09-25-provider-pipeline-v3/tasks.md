# Tasks

## 1. Request and Auth Pipeline

- [x] 1.1 Add final-body preparation, signed-body limits, and AuthStrategy dispatch for static, OAuth2, JWT, cloud signing, and no-auth modes; verify provider tests.
- [x] 1.2 Implement AWS SigV4, Tencent TC3, Aliyun RPC HMAC, and Google/JWT Bearer token acquisition with SecretResolver and token caching; verify with signing and mock token tests.
- [x] 1.3 Add field-specific validation for every new authentication strategy; verify invalid configuration cases.

## 2. Resource and Response Pipeline

- [x] 2.1 Implement structured `$resource` transforms for Base64 and Data URI with resource size enforcement; verify resource tests.
- [x] 2.2 Implement deterministic response pipeline operators and target injection; verify OCR Blocks aggregation and invalid operator tests.
- [x] 2.3 Expose new strategies, operators, and template parameters through Provider Catalog and contracts; verify CLI/API tests.

## 3. Templates and Documentation

- [x] 3.1 Document cloud OCR, ASR, TTS, and LLM adaptation patterns with the new pipeline; verify examples and solution tests.
- [x] 3.2 Update acceptance Registry, traceability, evidence, and analyze template coverage for OCR/ASR/TTS/LLM providers.

## 4. Release Verification

- [x] 4.1 Run `go run ./packages/dev/cmd/solutionbench-dev verify`, resolve failures, archive the change, and record evidence.
