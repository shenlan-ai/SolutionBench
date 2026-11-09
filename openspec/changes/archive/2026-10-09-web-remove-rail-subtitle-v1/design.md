# Design

## Context

见 `proposal.md`。品牌锁定区的二级小字没有导航、状态或操作作用。

## Decisions

- 删除 `brand-lockup` 中的 `<small>`。
- 保留品牌图标、名称、链接和无障碍名称。
- 不调整侧边栏宽度。

## Risks / Trade-offs

- [品牌说明减少] → 页面整体标题和工具栏仍能表明当前是本地评测工作台。

## Migration Plan

无数据迁移，部署 Web 即可生效。
