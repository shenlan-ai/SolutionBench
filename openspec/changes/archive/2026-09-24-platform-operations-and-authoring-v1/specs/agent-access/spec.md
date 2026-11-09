# Spec Delta

## ADDED Requirements

### Requirement: MCP 评测工作流
The MCP server SHALL expose tools for dataset listing and import, Task and Solution validation, Run planning and creation, Run status, reports, comparisons, Gate checks, and Run Group queries.

#### Scenario: Agent 完成一次评测
- **WHEN** an Agent lists a dataset, validates a Solution, plans a Run, applies it, and reads the report
- **THEN** every operation uses the Platform API and the Agent does not access PostgreSQL, Redis, or MinIO directly

#### Scenario: 变更操作需要 Plan
- **WHEN** an Agent attempts a mutating Run or import operation without a valid plan
- **THEN** the MCP server rejects the operation and returns the required planning tool

#### Scenario: 机器可读 Gate
- **WHEN** an Agent evaluates a Gate
- **THEN** the MCP result contains the same pass/fail and check details as the REST API

