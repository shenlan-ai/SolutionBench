# run-reports Specification

## Purpose
把自动指标、个案结果、运行环境和人工评审合并为可审计、可分享的 Run 报告，并支持 JSON、HTML 和 CSV 导出。

## Requirements

### Requirement: Run 报告内容
The system SHALL expose a Run report containing Run metadata, configuration and environment hashes, aggregate metrics, per-case results, and available human-review summaries.

#### Scenario: 完成 Run 的报告
- **WHEN** a user requests a report for an existing Run
- **THEN** the report includes the Run status, task, dataset version, solution, metrics, case results, and review data when a session exists

#### Scenario: 运行中报告
- **WHEN** a Run is queued or running
- **THEN** the report remains available and clearly reports the non-terminal status and current counts

#### Scenario: 不存在 Run
- **WHEN** a user requests a report for an unknown Run
- **THEN** the API returns not-found

### Requirement: 报告导出格式
The system SHALL export run reports as `json`, `html`, or `csv`.

#### Scenario: JSON 导出
- **WHEN** the requested format is `json`
- **THEN** the response is a machine-readable report document

#### Scenario: HTML 导出
- **WHEN** the requested format is `html`
- **THEN** the response is a self-contained escaped HTML document with no required remote assets

#### Scenario: CSV 导出
- **WHEN** the requested format is `csv`
- **THEN** the response contains stable columns for Case identity, status, latency, cost, selected normalized output, and review verdict

#### Scenario: 不支持格式
- **WHEN** the requested format is unsupported
- **THEN** the API returns a validation error

### Requirement: 报告可追溯性
The report SHALL preserve metric and mapping versions, configuration hash, environment hash, Case identity, and result creation timestamps.

#### Scenario: 报告比较
- **WHEN** two report documents are compared
- **THEN** a user can determine whether Task, DatasetVersion, Solution Mapping, metric versions, and environment hashes are compatible

### Requirement: CLI 报告入口
The Go CLI SHALL retrieve and write a Run report to stdout or a requested file in JSON, HTML, or CSV format.

#### Scenario: 输出到 stdout
- **WHEN** no output path is supplied
- **THEN** the CLI writes the selected report format to stdout

#### Scenario: 输出到文件
- **WHEN** an output path is supplied
- **THEN** the CLI writes the report atomically to that path and reports the resulting path

### Requirement: Decision package export

The system SHALL export a plan-level decision package containing the plan revision, candidate snapshots, run matrix, slice evidence, decision report, gate result, review summary, Judge calibration, environment identity, and content hash.

#### Scenario: Decision package is deterministic

- **WHEN** the same evidence versions are exported more than once
- **THEN** the canonical JSON content and content hash SHALL be stable

#### Scenario: Decision package redacts secrets

- **WHEN** a decision package is exported
- **THEN it SHALL contain no Secret values or unredacted sensitive fields
