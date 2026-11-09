# Design

## Context

当前 Solution 已包含 `task_id`，Plan 已包含 `task_id`，运行和结果可沿 Plan 追溯到 Task。Web 缺少的是 Task 聚合上下文和 Plan 的 TaskRevision 绑定。

## Decisions

### 1. Task 是 Web 的一级上下文

选择：顶层导航为 Task、Templates、Datasets；Solutions、Plans、Runs、Reviews 都在 Task workspace 内。

### 2. 模板和数据集保持全局

选择：模板是可复用工厂，数据集是全局治理资源。Plan 使用具体 DatasetVersion；首版不引入 Task-Dataset binding。

### 3. Solution Profile 是 Task 下的版本化接入定义

选择：不新增独立数据库实体，继续使用现有 Solution，只在 Web 和文案中将其呈现为 Task 下的 Solution Profile。

### 4. Plan 绑定 TaskVersion

选择：新增 `task_version` 列，创建时从 Task revision 固化；历史数据迁移时从 Task 当前版本回填。

### 5. 保持平级 API 兼容

选择：Web 通过 Task ID 过滤现有数据；本变更不删除 `/solutions`、`/plans`、`/runs`。

### 6. 使用现有组件库建立统一视觉语言

选择：以 shadcn/Base UI/Animate UI primitive 作为交互基础，保持现有黑白与中性灰品牌系统，通过石墨层级、留白和必要的状态语义色建立视觉重点。页面骨架保持低噪声，Task 目录是唯一持续强化的导航焦点；重复资源使用列表，表单用折叠或对话框降低页面高度，状态与指标使用统一 Badge、Progress 和 callout。

选择理由：当前样式集中在全局 CSS 且通过多轮覆盖收敛，继续叠加会扩大选择器冲突。组件层负责交互和结构，CSS 只负责 token、尺寸和响应式布局。

## Migration Plan

新增 benchmark_plans.task_version 迁移并回填。Web 只改变信息架构，现有 API 与 CLI 保持兼容。

## Open Questions

无。
