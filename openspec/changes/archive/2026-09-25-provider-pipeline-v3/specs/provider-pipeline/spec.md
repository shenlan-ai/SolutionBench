# Spec Delta

## Purpose

为 HTTP Provider 增加可组合的请求签名、资源转换和响应聚合阶段，使同一通信模板能够适配更多云厂商和复杂 API。

## ADDED Requirements

### Requirement: Built-in authentication strategies

The system SHALL provide built-in authentication strategies for Bearer, API Key, Basic, OAuth2 Client Credentials, OAuth2 JWT Bearer, Google Service Account, AWS SigV4, Tencent TC3, and Aliyun RPC HMAC.

#### Scenario: AWS SigV4 signature

- **WHEN** an HTTP request uses `auth.type=aws-sigv4`
- **THEN** the provider SHALL sign the final method, URL, query, headers, payload hash, region, service, and timestamp

#### Scenario: Google service account token

- **WHEN** an HTTP request uses `auth.type=google-service-account`
- **THEN** the provider SHALL parse service-account credentials, create a signed JWT, exchange it for an access token, cache the token, and apply Bearer authentication

#### Scenario: Missing signing credentials

- **WHEN** a signing strategy misses a required field
- **THEN** solution validation SHALL fail with a field-specific configuration error

### Requirement: Resource transforms

The system SHALL support structured `$resource` request values that resolve URLs or Artifacts and encode them as Base64 or Data URI before request encoding.

#### Scenario: JSON image embedding

- **WHEN** a JSON request body contains a `$resource` value with `encoding=base64`
- **THEN** the provider SHALL read the resolved resource and place its Base64 content into the JSON field

#### Scenario: Resource limit is enforced

- **WHEN** a resource exceeds the configured `max_resource_bytes`
- **THEN** the request SHALL fail without sending partial content

### Requirement: Response pipeline

The system SHALL apply an ordered, deterministic response pipeline whose operators are limited to select, filter, sort, project, join, concat, first, last, length, count, unique, and flatten.

#### Scenario: OCR lines are assembled

- **WHEN** a response pipeline selects Blocks, filters LINE blocks, sorts them, projects Text, and joins with newlines
- **THEN** the resulting response SHALL expose the assembled string under the configured target field

#### Scenario: Unsupported operator is rejected

- **WHEN** a pipeline contains an unsupported operator
- **THEN** solution validation SHALL fail with the pipeline index and operator
