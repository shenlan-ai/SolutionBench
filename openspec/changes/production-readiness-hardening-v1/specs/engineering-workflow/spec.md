# Spec Delta

## ADDED Requirements

### Requirement: Unified runtime and scale verification
开发 CLI SHALL 提供完整构建、真实依赖验收和 1 万/10 万 Case 基准入口；CI 和发布 SHALL 复用这些入口并在失败时保留诊断证据。

#### Scenario: 完整验证
- **WHEN** 执行仓库 verify
- **THEN** Web 生产构建、安全扫描和配置校验 SHALL 成功且缺失的外部验收 SHALL 明确显示

#### Scenario: 数据规模基准
- **WHEN** 执行规模基准
- **THEN** 输出 SHALL 包含 Case 数量、内存分配、耗时和恢复检查结果
