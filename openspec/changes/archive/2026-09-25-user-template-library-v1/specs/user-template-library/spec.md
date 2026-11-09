# Spec Delta

## Purpose

允许用户在本地 SolutionBench 后端上传、版本化、发现和复用声明式评测模板，同时保持模板与正式运行资源、Secret 和 Runner 执行边界分离。

## ADDED Requirements

### Requirement: Versioned user templates

The system SHALL persist immutable user templates by `(id, version)` with metadata, parameters, files, source, and content hash.

#### Scenario: Upload a template

- **WHEN** a user uploads a valid template bundle
- **THEN** the backend SHALL return the persisted template with `source=user`

#### Scenario: Duplicate revision is rejected

- **WHEN** the same template ID and version is uploaded again
- **THEN** the system SHALL reject the upload without overwriting the existing revision

#### Scenario: Built-in ID is reserved

- **WHEN** a user tries to use an existing built-in template ID
- **THEN** the system SHALL reject the upload

### Requirement: Safe template package

The system SHALL validate file names, file count, total size, file types, and Secret references before persisting a template.

#### Scenario: Path traversal is rejected

- **WHEN** a template contains an absolute path or `..` file name
- **THEN** validation SHALL reject the package with a field-specific file error

#### Scenario: Inline Secret is rejected

- **WHEN** a template contains an inline secret value instead of a `secret://` reference
- **THEN** validation SHALL reject the upload

### Requirement: Parameterized instantiation

The system SHALL instantiate a user template with validated parameters and deterministic placeholder replacement.

#### Scenario: Defaults are applied

- **WHEN** an optional parameter is omitted
- **THEN** the template default SHALL be applied

#### Scenario: Required parameter is missing

- **WHEN** a required parameter is omitted
- **THEN** instantiation SHALL fail with the parameter name

#### Scenario: Generated files are drafts

- **WHEN** a template is instantiated
- **THEN** the response SHALL contain generated files and a parameter hash and SHALL NOT create Task, Solution, Plan, or Rubric records
