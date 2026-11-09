## MODIFIED Requirements

### Requirement: Public resource Plan composition

BenchmarkPlan SHALL 绑定一个 TaskRevision、一个 DatasetVersion、一个或多个不可变 Solution revision、EvaluationBinding 和执行参数；快照 SHALL 包含解析后的模板、参数、指标、切片和策略。指标绑定与解析指标 SHALL NOT 包含计划级 threshold、weight 或 required，绑定 SHALL NOT 覆盖模板指标 direction。

#### Scenario: Plan captures the public workflow

- **WHEN** 创建 BenchmarkPlan
- **THEN** 快照 SHALL 保存精确资源版本、解析 binding 和执行参数

#### Scenario: Referenced revision changes

- **WHEN** 所引用资源后续产生新版本
- **THEN** 已有 Plan 快照 SHALL 保持不变

## ADDED Requirements

### Requirement: 指标绑定不包含未生效约束

系统 SHALL 从计划指标绑定契约和解析指标中移除阈值、权重、必须达标字段，并从计划绑定移除方向覆盖；指标方向 SHALL 来自评测模板。新建计划接口 SHALL 拒绝指标绑定中已删除的 threshold、weight、required、direction。独立 DecisionPolicy 的有效字段 SHALL 保持原有行为。

#### Scenario: 使用精简绑定创建计划

- **WHEN** 用户提交指标名称、启用状态和模板变量映射
- **THEN** 系统 SHALL 创建计划并按模板方向解析，不生成已删除的约束字段

#### Scenario: 旧客户端提交已删除字段

- **WHEN** 新建计划的 evaluation_bindings.metrics 含 threshold、weight、required 或 direction
- **THEN** API SHALL 返回明确输入错误且不创建计划

#### Scenario: 加载历史计划

- **WHEN** 历史JSONB保存了已删除字段
- **THEN** 系统 SHALL 正常读取历史资源且不再暴露这些字段，不修改原有运行和配置Hash
