# Spec Delta

## Purpose

让贡献者和自动化系统能够使用一致的 Go、Python 和 TypeScript 目录边界、统一的开发命令以及可追溯的规范和验收流程，从而降低多语言仓库的维护和发布风险。

## ADDED Requirements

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
Behavior changes SHALL be proposed through OpenSpec, active criteria SHALL be versioned in the Acceptance Registry, and traceability SHALL reference only existing specifications and implementation paths.

#### Scenario: 行为变更先于实现
- **WHEN** a behavior-changing implementation is proposed
- **THEN** the corresponding OpenSpec change exists before implementation is accepted

#### Scenario: 验收引用完整
- **WHEN** an active or proposed acceptance criterion is reviewed
- **THEN** its verification command, traceability entry, and specification references resolve to existing repository artifacts
