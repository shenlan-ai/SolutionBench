# Spec Delta

## ADDED Requirements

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
