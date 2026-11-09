# Proposal

## Why

现有页面的搜索框和下拉框仍使用原生 HTML 控件，且部分页面叠加了旧样式，视觉与 HeroUI 官网展示不一致。目录表格的每一行、页头、区块标题和表头又同时使用横线分隔，造成明显的视觉噪声。运行评审表格还因长 JSON 内容把下拉框压成窄列，降低了可读性和操作效率。

## What Changes

- 增加共享的 `LibrarySelect` 和 `LibrarySearchField`，内部严格使用 HeroUI `Select`、`SearchField`、`ListBox` 官方 anatomy。
- 将所有可见的原生 `select` 替换为 HeroUI Select。
- 将所有搜索输入替换为 HeroUI SearchField，包含搜索图标、受控值和清除按钮。
- 移除页面标题底边、表格外框、表头分隔线和数据行分隔线；保留区块标题这一条结构线。
- 运行评审表格固定列宽、限制长文本为两行，并避免下拉框文字竖排。
- 增加 Playwright 回归：可见原生选择框数量为零、搜索框和下拉开销可用、主表格行无边框。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`: 搜索、筛选和评审控件统一使用 HeroUI，并细化工作台横线层级。

## Impact

- `apps/web/src/components/library-controls.tsx`
- 所有使用搜索框或下拉框的页面
- `apps/web/src/ResultsWorkspace.tsx`
- `apps/web/src/styles.css`
- Web Playwright 回归。

不修改 API、路由参数、表单提交结构或数据模型。

## Non-Goals

- 不替换普通文本输入、文本域和文件输入。
- 不改变现有黑白工作台视觉体系。
- 不引入新的组件库依赖。
