# dataset-import Specification

## Purpose
允许用户使用自己的业务数据创建可验证、可版本化、可复现的评测数据集，同时保留大文件和媒体 Artifact 的可追溯关系。

## Requirements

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

### Requirement: 媒体数据格式适配
The system SHALL support importing COCO, Label Studio, SRT, VTT, and JSONL media manifests in addition to CSV and JSON.

#### Scenario: COCO 导入
- **WHEN** a user imports a COCO dataset with images and annotations
- **THEN** the import session previews media references, boxes, and canonical text fields

#### Scenario: 字幕导入
- **WHEN** a user imports SRT or VTT
- **THEN** the import session groups timed segments into Cases with normalized timing metadata

#### Scenario: JSONL 媒体清单
- **WHEN** a JSONL row references an image or audio Artifact
- **THEN** the resulting Case contains a resolved Artifact reference

### Requirement: 数据集版本 Diff
The system SHALL compare two DatasetVersions and report added, removed, changed, and unchanged Cases.

#### Scenario: 比较版本
- **WHEN** a user requests a diff between two versions of the same Dataset
- **THEN** the response reports Case identity-level changes and content-hash changes

#### Scenario: 跨 Dataset
- **WHEN** the requested versions belong to different Datasets
- **THEN** the diff fails validation

### Requirement: 重复与泄漏检测
The system SHALL detect duplicate media hashes and exact normalized text leakage across DatasetVersions.

#### Scenario: 重复媒体
- **WHEN** two Cases reference the same media content hash
- **THEN** the report identifies duplicate Case identities

#### Scenario: 文本泄漏
- **WHEN** normalized reference text appears in another DatasetVersion designated as training data
- **THEN** the report identifies the leaked Case

### Requirement: 数据脱敏和保留
The system SHALL support field-level redaction and media retention metadata for imported Cases.

#### Scenario: 字段脱敏
- **WHEN** a configured sensitive field is imported
- **THEN** the stored Case and exported report omit or redact the field according to policy

#### Scenario: 保留期限
- **WHEN** a media Artifact declares a retention duration
- **THEN** the retention policy is available to cleanup and reporting operations

### Requirement: 上传会话数据集导入
The system SHALL import a dataset from a completed upload session or an existing Artifact reference while retaining the source hash and upload identity.

#### Scenario: 确认上传后导入
- **WHEN** a user confirms an upload session whose object is available
- **THEN** the system creates the import preview without re-uploading the file

#### Scenario: 上传未完成
- **WHEN** a user attempts to import an incomplete upload session
- **THEN** the system rejects the request and reports the next required offset

### Requirement: Data card and governance metadata

The system SHALL persist a Data Card for each DatasetVersion containing intended use, exclusions, source notes, label guidance, sensitive fields, retention policy, slice definitions, challenge markers, holdout markers, and content lineage.

#### Scenario: Data Card survives versioning

- **WHEN** a new DatasetVersion is created
- **THEN** the Data Card SHALL be versioned or explicitly inherited and referenced by the immutable version

### Requirement: Drift and stratified evaluation support

The system SHALL compare slice distribution, label distribution, missingness, and content overlap between DatasetVersions and SHALL support deterministic stratified sampling metadata for plans.

#### Scenario: Drift is reported per field and slice

- **WHEN** two compatible DatasetVersions are compared
- **THEN** the quality response SHALL report measurable distribution changes with sample counts

#### Scenario: Stratified selection is deterministic

- **WHEN** a plan requests stratified sampling with a seed
- **THEN** the selected Case identifiers SHALL be reproducible from the same version and seed

### Requirement: Derived DatasetVersion lineage

系统 SHALL 支持从已完成评审创建不可变派生 DatasetVersion，并保留源 DatasetVersion、Run、ReviewSession、EvaluationTemplate revision、发布 Mapping Hash 和创建时间。

#### Scenario: Derived version is listed

- **WHEN** 读取派生 DatasetVersion
- **THEN** 响应 SHALL 展示来源版本与评审血缘，并区分原始导入

#### Scenario: Dataset diff includes derived version

- **WHEN** 比较原始与派生 DatasetVersion
- **THEN** 差异 SHALL 包含参考输出和血缘变化，同时保留输入 Case 身份

### Requirement: Reference output validation

系统 SHALL 在创建派生 DatasetVersion 前按目标 Task 的参考契约校验映射后的参考输出。

#### Scenario: Mapping matches reference contract

- **WHEN** 所有映射输出满足参考契约
- **THEN** 系统 SHALL 创建含已确认参考字段的派生版本

#### Scenario: Mapping violates reference contract

- **WHEN** 映射输出违反参考契约
- **THEN** 发布 SHALL 被拒绝，并报告所有失败的 external Case 标识
