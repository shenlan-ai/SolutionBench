# Design

## Context

见 `proposal.md`。导航在桌面、嵌入式宽度和移动 Drawer 中均显示完整文字，因此 Tooltip 没有提供额外含义。

## Decisions

- 导航项直接渲染共享 `Link`，不再包裹 Tooltip。
- 工具按钮的 Tooltip 保持不变，因为它们仍可能只有图形或需要补充操作说明。
- 导航链接保留 `aria-label`、`aria-current` 和原有选中样式。

## Risks / Trade-offs

- [未来若引入折叠导航] → 折叠模式下再按 OpenSpec 增加仅图标 Tooltip，不能恢复当前重复文字行为。

## Migration Plan

无数据迁移。部署 Web 即可生效。
