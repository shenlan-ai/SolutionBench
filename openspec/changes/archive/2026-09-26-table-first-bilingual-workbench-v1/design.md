# Design

## Context

当前路由、数据加载和业务表单已经稳定，但页面同时渲染目录、详情和创建表单，导致一屏承担多个职责。现有 Animate UI 组件覆盖按钮、Tabs、Tooltip 和 Progress；HeroUI 3.2.6 与 React 19、Tailwind 4 兼容，可补齐 Table、Drawer、Checkbox 等复杂组件。

## Goals / Non-Goals

**Goals:**

- 表格只负责资源浏览、筛选和批量操作。
- 详情与创建只出现在右侧 Drawer。
- 中英文切换覆盖全部静态 UI。
- 复杂交互复用成熟组件库。

**Non-Goals:**

- 不改变 API 资源模型。
- 不把用户数据内容当作界面文案自动翻译。
- 不保留第二套表格或抽屉实现。

## Decisions

### 1. HeroUI Table 承载资源目录

选择：

- 使用 HeroUI Table、Table.Content、Table.Row 和 Checkbox 构建共享 ResourceTable。
- 业务页面只提供列定义、行键、选择状态和名称点击行为。

替代方案：

- 继续使用自研 div 表格。被拒绝，复杂选择、键盘和列语义不可靠。

### 2. HeroUI Drawer 承载详情和创建

选择：

- 将现有 Sheet 适配层改为 HeroUI Drawer。
- 保留页面调用的 `Sheet`、`SheetContent` 接口，内部全部交给 HeroUI 管理遮罩、焦点、关闭、滚动和拖动。

替代方案：

- 继续使用 Radix Sheet。被拒绝，与“HeroUI 补齐复杂组件”的约定不一致。

### 3. 中文源文案 + 英文词典

选择：

- 中文为默认语言。
- 所有静态文案通过 `t()` 获取，英文词典按完整源文案映射。
- 语言切换时重建 RouterProvider，确保全局静态文案立即刷新。

替代方案：

- 页面内维护两套 JSX。被拒绝，重复且容易漏翻。

### 4. Outfit 字体

选择：

- 使用本地 `@fontsource-variable/outfit`，中文回退到系统界面字体。

替代方案：

- 使用系统字体。被拒绝，与参考组件库官网的字体不一致。

## Risks / Trade-offs

- [HeroUI 与现有 CSS 冲突] → 通过数据槽和适配层限制样式影响范围。
- [批量导入部分成功] → 先校验全部定义和重复项，再依次创建；服务端冲突仍会阻止重复版本。
- [用户数据与静态文案语言不一致] → 只翻译 Web 静态词典，不伪造用户数据翻译。

## Migration Plan

1. 引入 HeroUI 和 Outfit。
2. 将 ResourceTable 和 Sheet 切到 HeroUI。
3. 将资源目录改为表格 + Drawer。
4. 完成双语词典和语言切换。
5. 更新测试、截图和验收证据。
