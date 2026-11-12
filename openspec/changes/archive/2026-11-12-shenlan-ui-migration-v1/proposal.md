# 迁移工作台到沈蓝组件库

## Why

SolutionBench Web 当前同时使用 HeroUI、Radix/shadcn 与本地 Animate UI 组件，控件来源、主题适配和交互状态分散在多套体系。用户已要求在一个独立分支中改用公司自有 `@shenlan/ui`，以便直接比较新旧组件库在同一业务流程中的实际效果。

## What Changes

- 将 `web-workbench` 的主组件库切换为本地包 `@shenlan/ui`，通过 `SlProvider`、`@shenlan/ui/styles.css` 与 `data-sl-surface="workbench"` 接入。
- 将业务页面使用的按钮、表单、选择器、搜索、Checkbox、Switch、日期、弹层、Drawer、Dialog、表格、Tabs、Tooltip、状态反馈、Progress 和滚动容器迁移到目标库公开组件或目标库基础组件的应用层组合。
- 保留当前业务流程、路由、数据契约、双语文案、用户数据原文、表格优先目录、右侧 Drawer、焦点返回、保存/失败恢复和风险确认。
- 业务源码 SHALL NOT 继续导入 `@heroui/react`、`radix-ui`、本地 `components/animate-ui` 或把 Tailwind/shadcn 组件作为可见通用控件。
- 对目标库没有直接等价导出的通用能力，使用目标库基础组件加共享应用适配层完成，并在 Design Freeze 登记能力缺口与替代方式。
- 更新前端设计合同、工程约束、开发检查表和验收映射，使当前组件来源与目标库一致。
- 使用同一业务版本在新旧分支或旧版证据基础上生成真实 Chromium 对比截图，覆盖桌面视口、目录、表单、Drawer、选择器、状态和焦点。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-regression-guardrails`：将受保护的 HeroUI/Animate UI 控件来源替换为 `@shenlan/ui`，并保留表格、Drawer、双语、焦点、pending、状态可读性和无页面溢出回归。
- `frontend-visual-system`：将主组件库、主题接入、控件来源和共享配方切换到 `@shenlan/ui`，保留 Graphite Ledger 排版、颜色、几何与页面层级。
- `web-evaluation-workbench`：将工作台交互控件、目录表格、Drawer、搜索和选择的实现来源切换到 `@shenlan/ui`，业务流程不变。

## Impact

- Frontend surface：`web-workbench`，目标视口 `1280x720`、`1440x900`、`1920x1080`。
- OpenSpec change ID：`shenlan-ui-migration-v1`。
- Planned delivery commit subject：`feat(web): migrate workbench to shenlan ui [shenlan-ui-migration-v1]`。
- UI source：`apps/web/src/ui.tsx`、共享控件适配器、资源目录/编辑器、所有主要页面、App shell 与主题入口。
- Dependencies：新增本地 `@shenlan/ui`；移除不再使用的 HeroUI、Radix、Base UI 与本地 Animate UI 运行时依赖。
- Tests and evidence：Web unit、typecheck、lint、build、相关 Playwright 回归、新旧 Chromium 截图和未验证限制。
- Backend、公开 API、数据模型、权限、运行协议和业务流程：无变化。

## Non-Goals

- 不重新设计 SolutionBench 的 Graphite Ledger 视觉方向、页面原型、字体角色或信息架构。
- 不修改保存、删除、发布、执行、评审、权限或审计语义。
- 不扩展桌面端以外的支持承诺；既有窄视口兼容代码和测试保持可运行。
- 不在本分支同时修改 `shenlan-UI-library` 的公开 API；目标库缺口优先由应用层组合处理。
