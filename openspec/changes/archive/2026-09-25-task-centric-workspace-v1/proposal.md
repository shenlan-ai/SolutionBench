# Proposal

## Why

Solution 和 Benchmark Plan 当前已经在数据模型中引用 Task，但 Web 和用户工作流仍把它们视为平级全局资源。用户需要在不同页面间切换才能回答“这个 Task 下有哪些候选方案、计划和结果”，与 SolutionBench 聚焦单阶段生产环节的定位不一致。

## What Changes

- Web 顶层导航改为 Task、模板和数据集三个入口。
- Task 成为首要工作区；进入 Task 后管理 Solution Profile、Benchmark Plan、运行、结果与审核。
- 全局模板库继续提供 Task、Solution Profile 和 Benchmark Plan 模板；Stage Kit 作为组合模板。
- Benchmark Plan 增加显式 `task_version`，固定到创建时的 Task Revision。
- Task 目录显示每个 Task 下的方案数、计划数和最近运行状态。
- 数据仍保存在全局数据集库，由 Plan 选择具体 DatasetVersion，不强制归属单一 Task。
- Web 工作区使用统一组件库 primitive 呈现导航、表单、状态、进度和空状态，减少页面内重复且互相覆盖的视觉实现。

## Capabilities

### New Capabilities

- `task-centric-workspace`: 以 Task 为聚合上下文的 Web 工作区和资源导航。

### Modified Capabilities

- `evaluation-plans`: Plan 必须显式绑定 TaskVersion。
- `web-evaluation-workbench`: 主导航改为 Task 优先，Solution 与 Plan 在 Task 下管理。

## Impact

- Web 应用导航、Task 目录和 Task Workspace。
- Web 共享组件层、页面布局和各工作区视觉层级。
- Benchmark Plan 模型、数据库迁移、API/Web 类型与测试。
- 不改变 Dataset、Template 的全局库定位。

## Non-Goals

- 不在首版实现跨 Task 共享 Solution 或 Dataset 绑定表。
- 不引入多 Task Benchmark Plan。
- 不改变现有平级 REST API 的兼容行为。
