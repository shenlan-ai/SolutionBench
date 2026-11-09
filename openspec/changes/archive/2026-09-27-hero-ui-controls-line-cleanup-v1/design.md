# Design

## Context

项目已经确定 Animate UI 优先、HeroUI 补齐复杂组件。HeroUI 3.2.6 提供 `Select` 和 `SearchField` 的完整组合 API，使用 React Aria 负责键盘、焦点、弹层和可访问性。业务页面当前直接使用原生控件，导致外观、disabled、focus、清空和弹层行为与组件库官网不一致。

## Goals / Non-Goals

**Goals:**

- 所有搜索和下拉选择均使用 HeroUI 官方组件结构。
- 页面只保留必要的结构线，表格通过留白、列对齐和 hover 表达分组。
- 运行评审表格中的控件稳定对齐，长内容不会撑散布局。

**Non-Goals:**

- 不封装自己的弹层、键盘导航或选项状态机。
- 不替换业务层 `value` / `onChange` 接口。
- 不改变资源查询和写入方式。

## Decisions

### 1. 使用薄适配层连接 HeroUI 官方 anatomy

选择：

- `LibrarySelect` 内部使用 `Select.Trigger`、`Select.Value`、`Select.Indicator`、`Select.Popover`、`ListBox` 和 `ListBox.ItemIndicator`。
- `LibrarySearchField` 内部使用 `SearchField.Group`、`SearchField.SearchIcon`、`SearchField.Input` 和 `SearchField.ClearButton`。
- 适配层只转换 `value`、`onChange` 和 `options`。

替代方案：

- 每个页面重复相同的 HeroUI 组合。被拒绝，容易产生行为和样式分叉。

### 2. 组件视觉使用 HeroUI 次级变体

选择：

- 使用 `variant="secondary"`，保持低阴影、清晰边界和统一 focus ring。
- 在组件类上补充工作台密度、间距和边界 token。

替代方案：

- 继续依赖全局原生 `input` 和 `select` 样式。被拒绝，无法覆盖 HeroUI 的组合结构。

### 3. 横线只表达结构层级

选择：

- 页头不再使用底线。
- 区块标题保留一条横线。
- 目录表格取消外框和行分隔线。
- 数据预览及评审表格取消单元格底线。

替代方案：

- 全页面统一加边框。被拒绝，会再次制造高密度网格。

### 4. 评审表格固定列策略

选择：

- 为 Case、输入、输出、判定、评分、评审员、评审输出和操作列设置稳定宽度。
- 输入和输出最多两行，并保留完整值在 `title` 中。

替代方案：

- 让浏览器自动分配列宽。被拒绝，长 JSON 会把核心控件挤压到不可用宽度。

## Risks / Trade-offs

- [HeroUI 隐藏原生 select 用于表单语义] → 回归测试排除 `hidden-select-container`，只要求不存在可见原生控件。
- [表格横向滚动] → 评审表的复杂列保留横向滚动，但主按钮列始终可滚动到达。
- [样式覆盖链复杂] → 最终覆盖区使用组件专属类名，避免再次影响 HeroUI 官方结构。

## Migration Plan

1. 增加共享控件适配层。
2. 替换目录筛选和所有表单、评审下拉框。
3. 删除非必要横线并收敛表格行样式。
4. 修复评审表格列宽和长文本。
5. 增加 Playwright 回归并执行完整仓库验证。
