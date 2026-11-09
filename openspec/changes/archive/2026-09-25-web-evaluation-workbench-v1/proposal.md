# Proposal

## Why

SolutionBench 已经具备 Task、Dataset、Solution、Template、Benchmark Plan、Run、Review 和 Decision Report 后端能力，但 Web 仍主要是一个运行监视器。用户可以查看结果，却必须通过手工 JSON、CLI 或直接调用 API 完成数据导入、资源创建和模板复用，无法在浏览器中完成一次可追溯的端到端测评。

本变更把 Web 提升为本地部署的主要操作界面，同时保持现有 API、不可变资源版本和 Plan/Apply 语义。

## What Changes

- 增加面向首次使用的引导式工作流：准备数据、创建 Task、创建 Solution、选择模板、创建并执行 Plan、审核结果。
- 增加数据集创建、文件导入、Schema 预览与确认界面。
- 增加 Task 和 Solution 的可编辑表单，同时保留 JSON 高级编辑，并支持创建后校验。
- 增加内置 Stage Kit、内置 Provider Template 和用户模板的统一发现入口。
- 支持用户模板参数填写、实例化、文件预览、资源识别和按依赖顺序应用。
- 支持从用户模板生成 Task、Solution、Rubric、Plan，也支持从空白或已有资源开始自定义。
- 改进 Benchmark Plan 向导，使候选、切片、重复、并发、失败策略和决策政策易于理解和复核。
- 改进运行结果、运行矩阵、错误明细、人工评审、仲裁和决策报告导出界面。
- 增加清晰的空状态、下一步提示、错误反馈、加载状态和移动端布局。

## Capabilities

### New Capabilities

- `web-evaluation-workbench`: 浏览器内完成本地测评数据、资源、模板、计划、运行和审核的完整操作闭环。

### Modified Capabilities

无。

## Impact

- React/Vite Web 应用的信息架构、页面组件、API 客户端和视觉样式。
- Web 单元测试和 Playwright 端到端测试。
- 不新增 Provider、TaskKind、Metric、认证模型或运行时扩展点。
- 不改变已有 REST/OpenAPI 契约；所有写入继续经过现有校验和不可变资源版本。

## Non-Goals

- 不引入账户、团队、计费、多租户或权限系统。
- 不实现插件市场、动态 Go 代码、任意 DAG 或 Agent 工作流。
- 不在浏览器中直接执行用户代码。
- 不绕过现有隔离 Runner、Secret 引用或审计边界。
