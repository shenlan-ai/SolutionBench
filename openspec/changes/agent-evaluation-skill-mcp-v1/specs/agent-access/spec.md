# Spec Delta

## ADDED Requirements

### Requirement: MCP 资源发现与完整创建路径

MCP SHALL 通过 Platform API 提供 Task、Dataset、DatasetVersion、Solution、SolutionTemplate、EvaluationTemplate、BenchmarkPlan、PlanExecution 和 Run 的必要发现与详情工具，以及数据导入、确认、Task 创建、Solution 实例化和 BenchmarkPlan 创建的操作 Plan/Apply。EvaluationBinding SHALL 作为 BenchmarkPlan 配置提交，不新增独立指标或评审顶层资源。

#### Scenario: 导入确认后创建计划

- **WHEN** Agent 经授权创建 Dataset 并应用导入操作 Plan
- **THEN** MCP SHALL 返回 ImportSession、推断字段和预览，供 Agent 规划字段确认
- **AND** 确认成功 SHALL 返回不可变 DatasetVersion，后续 BenchmarkPlan SHALL 固定该版本和 Task、Solution、评测模板的精确版本

#### Scenario: 发现资源超过一页

- **WHEN** API 资源超过默认一页且 Agent 请求下一页
- **THEN** MCP SHALL 传递 API 的分页与搜索参数，返回 `items` 和原生后续页信息，不将第一页当成完整目录
- **AND** 无分页的模板目录 SHALL 明确表示已完整返回

#### Scenario: 使用已有上传产物导入

- **WHEN** Agent 提供已完成的 `upload_id` 或已有 `artifact_id`
- **THEN** MCP SHALL 经既有导入 API 引用该产物，不要求重新编码或上传全部内容
- **AND** 内联数据超出文档声明的限制时 SHALL 返回可理解的错误和现有上传途径，不静默截断

### Requirement: MCP 可审查的操作 Plan

所有 MCP 资源创建、导入、持久化评审更新和执行操作 SHALL 使用短期操作 Plan，再在已有明确用户授权范围内 Apply。操作 Plan SHALL 固定操作类型、请求、目标与版本，返回预期变更、验证状态、有效期和执行入口；预览 SHALL 不向平台发出写请求。操作 Plan 标识 SHALL 与持久化 BenchmarkPlan 标识明确区分，Apply SHALL 仅执行已固定的请求。

#### Scenario: 预览创建 Task

- **WHEN** Agent 规划 Task 创建
- **THEN** MCP SHALL 返回结构和预期变更，并说明平台业务校验是否尚待 Apply
- **AND** 在 Apply 前 SHALL 不创建 Task、导入产物、Run 或其他持久化资源

#### Scenario: 已授权操作不重复询问

- **WHEN** 用户已明确授权当前操作范围且 Agent 已审阅对应预览
- **THEN** Agent SHALL 能继续 Apply，无须重复请求同一授权
- **AND** Apply SHALL 不允许携带替换原请求的参数扩大已审阅范围

#### Scenario: 操作过期或目标不再可用

- **WHEN** 操作 Plan 已过期、用于错误操作，或精确目标版本已不可用
- **THEN** MCP SHALL 拒绝 Apply 并说明重新发现或规划的步骤，不自动切换至最新版本

#### Scenario: 旧写工具原始参数调用

- **WHEN** 客户端使用旧写工具的原始参数而未提供操作 Plan
- **THEN** MCP SHALL 返回操作预览和新的 Apply 用法，且不直接写入
- **AND** 原有 `plan_run`/`create_run`、`plan_import`/`apply_import` 路径 SHALL 复用相同操作 Plan 机制

### Requirement: MCP 执行跟踪与故障恢复

MCP SHALL 提供 PlanExecution 状态与矩阵、Run 状态、逐题结果、报告及既有评审会话所需读取能力。对同一已成功 Apply 的操作 Plan 重复调用 SHALL 返回原结果而不再次写入；正在应用时 SHALL 报告进行中。平台不支持幂等重放的操作在网络结果未知时 SHALL 显式报告不确定状态并指导查询核对，不自行重新创建。

#### Scenario: 已完成请求的响应丢失

- **WHEN** 同一 MCP 进程已经记录 Apply 成功且客户端重试同一操作 Plan
- **THEN** MCP SHALL 返回原资源标识和结果，平台写入次数不增加

#### Scenario: 写请求结果未知

- **WHEN** 网络失败导致无法判定不支持平台幂等键的创建请求是否成功
- **THEN** MCP SHALL 返回结果未知及关联标识和核对途径，不自动重新发送创建请求
- **AND** 进程重启导致操作 Plan 丢失时 SHALL 明确要求先发现和核对已有资源

#### Scenario: 创建计划与执行计划分开

- **WHEN** BenchmarkPlan 已创建而执行尚未 Apply
- **THEN** MCP SHALL 只返回已保存的计划，不创建 PlanExecution 或调用目标模型
- **AND** 执行 Apply 成功后 SHALL 返回稳定 PlanExecution 标识，可继续查询矩阵与 Run 报告

### Requirement: MCP 工具契约自描述

工具发现 SHALL 返回合法的对象输入 Schema、必填字段、操作类型约束及只读或写入性质；调用结果 SHALL 同时提供 MCP 文本内容和机器可读结构，错误 SHALL 保留可用的平台错误代码、字段细节与关联标识。MCP SHALL 复用平台校验和审计，不复制平台业务规则。

#### Scenario: Agent 发现并调用创建能力

- **WHEN** 客户端读取工具清单并选择一种操作
- **THEN** Schema SHALL 标识该操作的输入结构，不要求猜测任意 HTTP 路径、方法或数据库表
- **AND** 成功结果 SHALL 包含后续步骤所需的资源标识和版本

#### Scenario: 平台拒绝字段或版本

- **WHEN** Platform API 返回配置或版本校验错误
- **THEN** MCP SHALL 返回对应结构化错误和可用细节，不伪造成功结果或隐藏失败原因
