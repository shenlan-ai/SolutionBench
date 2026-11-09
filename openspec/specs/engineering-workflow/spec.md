# engineering-workflow Specification

## Purpose
让贡献者和自动化系统能够使用一致的 Go、Python 和 TypeScript 目录边界、统一的开发命令以及可追溯的规范和验收流程，从而降低多语言仓库的维护和发布风险。

## Requirements

### Requirement: 统一开发入口
The repository SHALL expose doctor, validate, test, lint, typecheck, and verify operations through `solutionbench-dev`.

#### Scenario: 本地执行完整门禁
- **WHEN** a contributor runs the verify operation from the repository root
- **THEN** the command checks layout, OpenSpec, linting, static analysis, and tests in a deterministic order

#### Scenario: CI 使用同一入口
- **WHEN** CI runs the repository gate
- **THEN** it invokes the same `solutionbench-dev` operations used by local development

### Requirement: 多语言仓库边界
The repository SHALL use one root Go module for Go packages, SHALL scope Python projects to Python SDK/Runner/plugin boundaries, and SHALL scope pnpm to the Web application.

#### Scenario: 检查目录边界
- **WHEN** a contributor runs the doctor operation
- **THEN** missing or conflicting Go, Python, and Web workspace files are reported as actionable failures

### Requirement: 规范与验收具有权威来源
Every user-requested repository change SHALL be proposed through OpenSpec before implementation, active criteria SHALL be versioned in the Acceptance Registry when externally visible behavior changes, and traceability SHALL reference only existing specifications and implementation paths.

#### Scenario: 行为变更先于实现
- **WHEN** a behavior-changing implementation is proposed
- **THEN** the corresponding OpenSpec change exists before implementation is accepted

#### Scenario: 修改先于实现
- **WHEN** a user requests an implementation, configuration, UI, style, copy, or documentation change
- **THEN** a corresponding OpenSpec change SHALL exist or be updated before repository edits are made

#### Scenario: 前端视觉修改也进入 OpenSpec
- **WHEN** a request only changes frontend layout, visual style, component choice, responsive behavior, or language rendering
- **THEN** it SHALL still create or update an OpenSpec change and reference the frontend regression guardrails

#### Scenario: 验收引用完整
- **WHEN** an active or proposed acceptance criterion is reviewed
- **THEN** its verification command, traceability entry, and specification references resolve to existing repository artifacts

### Requirement: Web design-system verification is part of repository gates

Repository validation and verification SHALL execute the Web design-system check before accepting frontend changes.

#### Scenario: Run verify

- **WHEN** a contributor runs `go run ./packages/dev/cmd/solutionbench-dev verify`
- **THEN** the design-system check SHALL run as part of validation
- **AND** failures SHALL be reported as frontend design-system failures rather than skipped warnings

### Requirement: Unified runtime and scale verification
开发 CLI SHALL 提供完整构建、真实依赖验收和 1 万/10 万 Case 基准入口；CI 和发布 SHALL 复用这些入口并在失败时保留诊断证据。

#### Scenario: 完整验证
- **WHEN** 执行仓库 verify
- **THEN** Web 生产构建、安全扫描和配置校验 SHALL 成功且缺失的外部验收 SHALL 明确显示

#### Scenario: 数据规模基准
- **WHEN** 执行规模基准
- **THEN** 输出 SHALL 包含 Case 数量、内存分配、耗时和恢复检查结果
