# 可视化优先侧栏编辑交付记录

日期：2026-10-19。变更：`visual-resource-editors-v1`。验收关联：`ACC-VISUAL-RESOURCE-EDITING-001@1`。

## 实现范围

Dataset、Task、Solution、BenchmarkPlan、SolutionTemplate、EvaluationTemplate 的详情编辑默认显示可视化。复杂契约、Manifest、参数/默认值、指标、路径、绑定、切片与策略采用同一结构化编辑能力；JSON 保留为等价入口。Task 与评测模板共用创建表单，方案模板创建也复用同一 Manifest 编辑器。

无后端/协议/数据库变更，无新增依赖或备份，不重新执行 OCR。保存沿用现有不可变修订规则。未知字段和空值通过路径更新保留，不用简化 Schema 重建原始契约。

## 实际检查

- `solutionbench-dev typecheck`：通过（Go 使用 `go test -run ^$` 仅编译，输出明确为 no tests to run；Python pyright 与 Web TypeScript 通过）。
- `solutionbench-dev lint`：通过（Go vet/golangci-lint、Ruff 和 Web ESLint）；交付前最终静态检查结果见下方补充。
- API `/healthz`：status ok，database/artifacts ok。前端 `127.0.0.1:5173`：HTTP 200。
- 内置浏览器已观察计划默认可视化、JSON 入口及切回可视化；Task 四类完整契约和 OCR 评测模板的指标/参数/路径均呈现表单。
- 页面截图位于 [visual-resource-editors-v1](visual-resource-editors-v1/plan-visual.png)，另有 Task 与评测模板截图。截图仅证明所示状态，不等于完整回归。

## 预览中发现并修复

Animate UI 的 TabsTrigger 默认没有 `type="button"`，位于 `<form>` 内时，模式切换会触发提交。新的两种模式入口已显式指定普通按钮类型。修复后再次切换 JSON/可视化，页面停留在原计划的编辑草稿，未新增修订。

首次预览意外创建了未执行计划 `plan_848a58f5-7c91-488e-8bd8-20ea9f31b1cd@1-revision`。通过既有删除 Plan/Apply 接口确认零活动/历史运行、无其他计划引用后软删除；保留平台审计，不直接改数据库，也不创建备份。原计划 `plan_8d74cc0d-7fef-48f2-b4a7-2fb0e10fcc60@1` 仍可读取，configuration_hash 为 `sha256:2f6b79b565cba6740bed85d08a1de843f0d9c110434bde73cb77f164289438d6`。未执行新计划或产生新 OCR 请求。

## 检查边界

最终静态结果：typecheck 与 lint 均 exit 0；`openspec validate visual-resource-editors-v1 --strict` exit 0。`solutionbench-dev validate` 的翻译与组件规范检查通过，OpenSpec 全库为 56 通过、1 失败：既有 `cloud-service-templates-v1` 缺少 delta specs，该目录在本轮开始前已存在，未修改。README、文档导航、编辑指南和 OCR 教程的本地文件链接检查无缺失。

本轮未请求测试，按会话约束未新增或运行单元/E2E 测试及完整 `verify`。不声称六类资源的真实提交、全部错误状态、完整双语/断点/键盘/动态矩阵已通过。现有测试未删除或放宽；聚焦回归及完整门禁保留为待执行任务，当前变更不归档。

## 文档

已同步 README、文档导航、[编辑指南](../../docs/user-guide/editing-resources.md)、阿里云 OCR 教程和 Web 工作台维护清单。API、CLI、SDK、部署与 Agent 协议未改变，无需更新其调用示例。

## 追加：按业务选择与排版优化

用户补充要求可视化应易于理解、能选不填，并避免直接编辑关联 ID。本次继续完善同一变更：

- Plan 按任务与数据、参评方案、评测方法、执行设置分组。任务、数据集/版本、兼容方案和评测模板使用 HeroUI 名称/版本选择；任务和方案版本自动同步。未知引用保留草稿并提示，保存前检查可用性和兼容性。
- 评测方法提供模板参数表单，指标名称使用可读名称选择；保留扩展参数、指标、绑定版本与切片。任务/模板技术标识收进高级区域，通用模板占位任务说明由实例选择。
- 已知标量共用左右标签轴、移动单列；固定字段不逐行展示删除按钮。字段结构管理及 JSON 值类型转换收进“调整配置字段”。Schema 的数据类型使用中文选项，required 从 properties 选择；评测必需路径从任务契约发现，切片字段从数据版本结构发现。
- 静态检查：最终 `typecheck` 与 `lint` 通过；`validate` 的 718 个翻译键和组件规范通过，本变更规范通过；全库仍为 56 通过、1 失败，原因仍是既有 `cloud-service-templates-v1` 没有 delta specs。
- 实际页面：打开 OCR 原计划编辑、展开任务下拉并选择文本分类，观察到原 OCR 方案被提示不兼容；取消草稿后重新打开原 OCR 计划。查看 Task 编辑，确认技术标识折叠，数据类型只显示业务选项。未提交编辑或执行计划。
- 默认视口检查计划的资源选择与下半部执行设置；375×812px 查看单列布局和底部操作，页面 scrollWidth、viewport width 和 Drawer width 均为 375px，随后恢复默认视口。截图：[计划](visual-resource-editors-v1/plan-business.png)、[窄屏](visual-resource-editors-v1/plan-business-mobile.png)、[任务](visual-resource-editors-v1/task-business.png)。

追加范围仍未运行单元/E2E/完整 verify，也未覆盖六类真实保存、所有断点/英文/键盘/加载失败与动态矩阵；本变更继续不归档。共享模块热更新曾触发开发时 Context 边界错误，完整刷新后页面恢复；最终页面已显示最新表单。
