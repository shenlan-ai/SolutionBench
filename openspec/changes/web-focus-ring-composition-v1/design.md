# Design

## Context

见 `proposal.md`。HeroUI 的 SearchField 和 Select 是由多个可聚焦或可绘制边界的子元素组成的复合控件。全局 `:focus-visible` 适合独立按钮和原生输入，但不能让复合控件内部元素各自绘制轮廓。

## Decisions

- `LibrarySearchField` 使用 `SearchField.Group:focus-within` 作为单一焦点环。
- 搜索输入和图标不绘制 outline、border 或 focus shadow；文本光标继续由浏览器原生 caret 提供。
- 清除按钮不绘制独立 outline；由于 HeroUI 将其保持为非 Tab 停靠点，键盘焦点由外层搜索框环表达。
- `LibrarySelect` 继续使用触发按钮自身的焦点环，触发按钮内部的值和指示图标不绘制轮廓。
- 独立按钮、原生输入、复选框和链接仍保留全局可访问焦点环。

## Alternatives Considered

- 完全移除全局 `:focus-visible`：会破坏键盘可访问性，不采用。
- 只隐藏搜索输入 outline：清除按钮和其他内部元素仍可能再次叠加轮廓，不能解决整个复合控件类别。
- 依赖浏览器默认 outline：会在 HeroUI 的圆角容器内产生矩形或竖线，不满足视觉一致性和可读性。

## Risks / Trade-offs

- [清除按钮不再提供独立焦点环] → 它本身不是 Tab 停靠点，外层搜索框焦点环持续表达控件焦点状态。
- [不同浏览器生成不同内部节点] → 使用共享 wrapper 作用域和 `:focus-visible` 选择器覆盖已知 HeroUI 节点，并加入浏览器回归测试。

## Migration Plan

无数据迁移。仅调整共享 CSS、回归检查、文档和 E2E。
