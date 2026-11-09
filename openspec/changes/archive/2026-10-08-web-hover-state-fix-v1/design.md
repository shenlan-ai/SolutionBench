# Design

## Context

见 `proposal.md`。当前主题在表格行悬停时设置浅蓝背景，但旧样式仍向行内所有子元素传播黑色背景。结果是名称和说明的文字颜色没有消失，背景却变成深色，形成严重对比错误。

## Decisions

- 行悬停使用新的 `--surface-hover` 浅冷灰，不直接使用全量 accent-soft。
- `tr:hover` 只设置行表面、边框和轻微过渡；`td` 与行内子元素保持透明背景。
- 主字段在行悬停时保持 ink，次要字段保持 muted，复选框保持原状态色。
- 名称按钮直接 hover 或 focus-visible 时才使用 accent，避免整行所有内容同时变蓝。
- selected 状态继续使用 accent-soft 和左侧强调线，与 hover 保持明确区分。
- 所有 hover 状态在 120-160ms 内完成，并遵守 `prefers-reduced-motion`。

## Risks / Trade-offs

- [悬停反馈过弱] → 使用浅冷灰背景、边框变化和详情箭头反馈，不使用大面积高饱和色。
- [行内元素被旧规则污染] → 对 hover 和 selected 行内子元素显式重置背景，并增加 Playwright 可读性断言。

## Migration Plan

无数据迁移。部署新的 Web 样式即可生效。
