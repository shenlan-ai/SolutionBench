# Spec Delta

## Purpose

允许用户使用自己的业务数据创建可验证、可版本化、可复现的评测数据集，同时保留大文件和媒体 Artifact 的可追溯关系。

## ADDED Requirements

### Requirement: 业务数据导入
The system SHALL import CSV, JSONL, JSON, and Parquet files from Web, CLI, or API and SHALL validate file structure before creating a dataset version.

#### Scenario: 导入有效 CSV
- **WHEN** a user imports a CSV file with a stable case identifier column
- **THEN** the system parses every row and creates a preview without mutating the source file

#### Scenario: 导入无效文件
- **WHEN** an imported file cannot be parsed or has no stable case identifier
- **THEN** the system rejects the import with a field-level error and does not create a dataset version

### Requirement: Schema 推断与确认
The system SHALL infer fields, types, labels, and slice candidates, and SHALL require explicit confirmation before publishing an imported dataset version.

#### Scenario: 用户确认 Schema
- **WHEN** a user reviews and confirms inferred fields
- **THEN** the system creates an immutable DatasetVersion containing the confirmed schema and source manifest

### Requirement: Artifact 持久化
The system SHALL store uploaded files and extracted media in object storage and SHALL keep only metadata, hashes, and references in PostgreSQL.

#### Scenario: 导入包含图片的数据
- **WHEN** an import references an image artifact
- **THEN** the system stores the image in MinIO and the case record contains a resolvable artifact reference and content hash
