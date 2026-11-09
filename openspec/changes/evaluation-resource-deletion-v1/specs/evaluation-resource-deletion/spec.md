## Purpose

让用户可以在了解引用影响后明确删除六类评测配置，避免误操作和静默破坏评测计划。删除保留既有运行、结果、版本关系和审计证据，并在所有入口统一阻止已删除配置用于新的执行。

## ADDED Requirements

### Requirement: Exact resource deletion preview
系统 SHALL 支持 Dataset、Task、Solution、BenchmarkPlan、SolutionTemplate、EvaluationTemplate 的删除预览，返回精确目标、受影响的未删除计划及原因、历史保留说明和当前影响指纹。模板 SHALL 以 ID 与 version 定位，数据集 SHALL 覆盖所属全部数据版本。

#### Scenario: Trace indirect and exact-version references
- **WHEN** 用户删除被方案引用的模板版本
- **THEN** 预览 SHALL 列出通过这些方案引用该精确版本的计划，包含名称、ID、版本和原因
- **AND** 使用同 ID 其他模板版本的计划 SHALL 不被误报

#### Scenario: Preview an unused resource
- **WHEN** 目标未被任何未删除计划引用
- **THEN** 预览 SHALL 返回空计划集合和零数量，并保留确认步骤

### Requirement: Confirmed deletion is atomic and idempotent
系统 SHALL 仅在显式确认及影响指纹仍有效时提交软删除，并与审计原子保存；同一已完成请求重试 SHALL 返回原删除结果且不重复审计。

#### Scenario: References change while confirmation is open
- **WHEN** 预览之后新增或修改相关计划，再以旧指纹提交
- **THEN** 服务端 SHALL 返回冲突且不删除；客户端 SHALL 刷新影响清单并再次询问确认

#### Scenario: Missing confirmation or failed commit
- **WHEN** 请求缺少确认、指纹错误或提交失败
- **THEN** 目标、计划、历史和审计 SHALL 不被部分修改

### Requirement: Deletion preserves history and blocks new use
已删除目标 SHALL 从目录与新建选项移除，原始配置、DatasetVersion、Case、运行、结果、报告、Artifact 和审计 SHALL 保留。受影响计划 SHALL 保持可读并显示不可执行原因；新增方案、计划、导入、直接 Run 和自动回归 SHALL 不得使用已删除要素。

#### Scenario: Delete an element with historical runs
- **WHEN** 用户确认删除已产生运行结果的要素
- **THEN** 历史运行、报告、结果和配置 Hash SHALL 不变且可读
- **AND** 新执行 SHALL 被服务端拒绝，已排队或开始的运行 SHALL 继续使用原快照

#### Scenario: Delete a builtin template
- **WHEN** 用户删除一个内置模板版本并重启服务
- **THEN** 该版本 SHALL 仍从活动目录隐藏，其他版本与历史血缘 SHALL 保留

#### Scenario: Concurrent creation and deletion
- **WHEN** 创建新引用与确认删除同时发生
- **THEN** 系统 SHALL 按顺序提交，新增引用 SHALL 使旧预览失效，或在删除后被拒绝
