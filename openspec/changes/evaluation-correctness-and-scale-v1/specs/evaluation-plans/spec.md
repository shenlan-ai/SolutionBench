## ADDED Requirements

### Requirement: Idempotency binds request identity
同一幂等键 SHALL 仅复用相同计划身份的执行；不同计划复用 key SHALL 返回 conflict，事务内检查 SHALL 使用相同规则。
#### Scenario: Reuse key across plans
- **WHEN** Plan B 使用 Plan A 已使用的 key
- **THEN** 系统 SHALL 返回 conflict，不返回 A 的执行

### Requirement: Shared method capabilities
API 与 Worker SHALL 按方法使用同一能力配置；部署执行器 SHALL 只声明实际支持的方法，缺少配置 SHALL 保留执行前不可用错误。
#### Scenario: Enabled external method
- **WHEN** 已配置支持绑定的方法执行器
- **THEN** API SHALL 允许调度且 Worker SHALL 运行该方法

