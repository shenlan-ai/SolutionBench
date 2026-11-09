# Design

## Context

见 `proposal.md`。旧的全局 hover 规则同时修改容器和所有子元素颜色。新主题覆盖了容器，但没有统一覆盖所有交互容器的子元素，因此导航出现白字浅底。

## Decisions

- 每个交互容器分别声明容器状态和子元素状态，不依赖全局旧规则。
- 普通导航 hover 使用 surface-subtle 背景、ink 文字和 accent 图标。
- 活动导航 hover 使用 accent-soft 背景、accent 文字和 accent 图标。
- Playwright 审计使用 WCAG 对比度计算，文本叶子节点在 hover 后低于 3:1 即失败。
- 审计运行在 1440px，覆盖所有主要目录和导航，不依赖截图人工判断。

## Risks / Trade-offs

- [算法会将透明背景误判] → 计算有效背景时沿 DOM 向上查找第一个非透明背景。
- [纯图标控件没有文字] → 图标颜色和按钮状态由现有无障碍与视觉测试覆盖。
- [动态内容导致审计遗漏] → 使用 mock API 的稳定页面集合，后续新增主页面时更新路由清单。

## Migration Plan

无数据迁移。修复主题并部署 Web 即可。
