# Proposal

## Why

当前 Web 工作台虽然已经使用 `@shenlan/ui` 的 `SlTable` 渲染多数资源目录，但搜索、筛选和空结果仍由页面级控件与本地数组处理，原生表格工具栏没有成为唯一的数据操作入口。用户需要所有前端表格统一使用 `SlTable` 内置的搜索、排序、过滤和分页，以便直接比较组件库的原生能力。

## What Changes

- 所有资源目录表格、Dataset Case 表、导入预览表、人工评审表、决策证据表和结构化字段编辑表 SHALL 由 `SlTable` 渲染。
- 业务页面不再在表格外重复渲染搜索框或表格专属筛选下拉；这些操作 SHALL 通过 `SlTable` 原生工具栏提交。
- 共享 `ResourceTable` SHALL 将现有本地数据数组转换为受控的客户端 remote-query 协议，完成搜索、字段过滤、列排序和分页，再交给 `SlTable` 渲染当前页。
- 可排序列 SHALL 显示原生排序语义和方向；筛选 SHALL 使用带类型的字段、操作符和值控件；无结果 SHALL 使用原生 no-results 状态并允许清除条件。
- Dataset Case、导入预览和评审明细 SHALL 保留原有数据内容、行内编辑、长文本约束、选中状态和错误反馈，同时获得原生表格工具栏。
- 字段编辑表 SHALL 保留全部草稿和编辑控件，不因表格搜索或筛选隐藏尚未保存的字段。
- 验证 SHALL 覆盖原生搜索、排序、筛选、清除、分页、选择保持、键盘焦点、空态、无结果、长文本和桌面目标视口。

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `frontend-regression-guardrails`: 保护所有表格统一使用 `SlTable` 原生数据操作、保留现有交互和回归覆盖。
- `web-evaluation-workbench`: 资源目录、数据集、运行结果、评审和结构化编辑的数据表 SHALL 通过原生 SlTable 控件提供搜索、排序、过滤和分页。

## Impact

- Web shared components: `apps/web/src/components/resource-table.tsx`, `apps/web/src/components/editable-field-list.tsx`
- Web pages and workspaces: Tasks, Solution templates, Evaluation templates, Datasets, Solutions, Plans, Schedules, Runs, Results, Review, Decision Evidence
- Styling and localization: table toolbar, filter popover, no-results and pagination copy in `apps/web/src/styles.css` and `apps/web/src/i18n.tsx`
- Tests and evidence: Vitest component tests, focused Playwright table coverage and Chromium screenshots
- No backend API, persistence, runner, authentication or scheduling behavior changes
