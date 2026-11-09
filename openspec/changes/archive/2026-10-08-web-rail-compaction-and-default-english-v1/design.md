# Design

## Context

见 `proposal.md`。当前顶部工具栏已经显示 API 加载状态，各目录页头也显示资源计数，侧边栏底部信息没有新增决策价值。

## Decisions

- 删除 `.rail-status` 整块，不保留重复的计数摘要。
- 桌面侧边栏从 248px 收窄到 224px；移动 Drawer 最大宽度保持 288px。
- 语言优先级为本地存储选择、默认英文；不根据浏览器语言自动切换，避免测试和用户行为不确定。
- 设置 `html lang="en"` 作为加载初始值，I18n Provider 生效后按实际语言同步。

## Risks / Trade-offs

- [初次渲染可能短暂显示英文骨架] → 初始 HTML、默认语言和 I18n Provider 保持一致为 `en`。
- [已有中文用户被切换为英文] → 继续读取 `solutionbench.language`，已有选择优先保留。

## Migration Plan

无数据迁移。新用户默认英文；已保存语言偏好的用户不改变。
