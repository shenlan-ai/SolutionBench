# Spec Delta

## Purpose

让本地或单机自托管用户能够一条命令体验、离线安装、备份恢复、升级回滚和诊断平台，同时提供可选的单用户访问保护。

## ADDED Requirements

### Requirement: One-command demo

The repository SHALL provide a one-command demo that starts the local deployment, initializes the demonstration project, and reports the Web and API endpoints.

#### Scenario: Demo is repeatable

- **WHEN** the user runs the demo command after a previous run
- **THEN** the command SHALL reuse healthy services and existing demonstration resources without duplicating them

### Requirement: Offline deployment and recovery

The repository SHALL provide offline image preparation, installation, PostgreSQL and MinIO backup, restore, upgrade, and rollback procedures with deterministic scripts.

#### Scenario: Backup captures required state

- **WHEN** a backup is requested
- **THEN** the command SHALL produce a manifest and include database schema/data, object storage, deployment version, and checksums

#### Scenario: Restore verifies compatibility

- **WHEN** a backup is restored
- **THEN** the command SHALL verify the manifest, supported version range, checksums, database migration version, and object storage completeness before marking success

### Requirement: Deployment profiles

The repository SHALL provide Compose profiles for default CPU, ARM, GPU-capable OpenAI-compatible services, and an optional single-user API Token.

#### Scenario: Optional token protects API access

- **WHEN** `SOLUTIONBENCH_API_TOKEN` is configured
- **THEN** API clients SHALL require the matching bearer token except for liveness and version discovery endpoints

#### Scenario: Local trust mode remains available

- **WHEN** no API Token is configured and the service runs within the documented trusted boundary
- **THEN** the existing local behavior SHALL remain available

### Requirement: Health diagnostics

The system SHALL expose dependency health, migration version, storage writability, queue state, deployment profile, and actionable remediation codes.

#### Scenario: Diagnostics identify a failed dependency

- **WHEN** a required dependency is unavailable
- **THEN** diagnostics SHALL identify the dependency, observed error class, and a remediation code without exposing Secret values
