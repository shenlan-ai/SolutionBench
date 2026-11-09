# Proposal

## Why

六类评测要素已有创建、阅读和编辑，但缺少前端删除入口。用户要求删除前提醒可能受影响的评测计划并明确确认，避免删除配置后计划静默失效。

## What Changes

- Dataset、Task、Solution、BenchmarkPlan、SolutionTemplate、EvaluationTemplate 详情抽屉增加删除入口和共享确认弹窗。
- 删除前由服务端计算直接及间接引用，返回受影响计划的身份、名称、版本与原因；无引用、加载失败、活动运行与引用变化均有明确状态。
- 沿用 D041 的软删除和历史保留规则：目录及新建选项隐藏已删除资源，原始配置、版本关系、运行、指标、报告和审计保留。模板按当前精确版本删除，Dataset 覆盖该数据集的所有版本使用资格。
- 受影响计划保持可读，禁止再次执行；已开始的运行继续使用原快照，不在删除时中断。新建、重试和自动回归均由服务端阻止使用已删除要素。
- Plan/Apply 校验当前影响指纹，事务重新计算、原子记录删除与审计，重试幂等。删除期间新增引用触发冲突并要求重新确认。
- 非目标：不级联清除计划或历史、不回收 Artifact、不增加恢复界面、批量删除或新权限体系，不改变组件/双语/响应式基线。

## Capabilities

### New Capabilities

- `evaluation-resource-deletion`：六类要素的影响预览、确认软删除、目录和执行生命周期约束。

### Modified Capabilities

- `web-evaluation-workbench`：抽屉删除入口、共享确认弹窗与不可执行提示。
- `platform-api`：公开删除 Plan/Apply 契约、错误及同源 SDK。

## Impact

Go Core 生命周期服务、Memory/PostgreSQL 仓储与显式 SQL 迁移、计划和直接 Run 的执行校验、API/OpenAPI/两种 SDK、React 共享弹窗及六个目录、聚焦与完整验证、验收映射。用户本次请求授权新增删除能力；保持 D041 历史保留决策，不实际删除现有 benchmark 来演示功能。
