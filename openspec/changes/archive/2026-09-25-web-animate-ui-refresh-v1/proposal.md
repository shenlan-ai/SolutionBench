# Proposal

## Why

当前 Web 工作台功能完整，但视觉层级、交互反馈和组件一致性仍偏基础：导航、指标、状态卡片、按钮和 Tabs 主要依赖静态 CSS，页面缺少清晰的层级节奏和符合现代操作台预期的动效。用户希望在不牺牲高密度信息可读性的前提下，使用 Animate UI 提升产品质感。

## What Changes

- 接入 Animate UI 官方 registry 组件源码，不引入传统 UI 包运行时。
- 使用 Animate UI Tabs 替换现有静态 Tabs，提供滑动高亮和无障碍键盘行为。
- 增加 Motion 驱动的按钮、Tooltip、进度和计数反馈。
- 建立新的视觉 token 和层级：背景、表面、边框、文本、状态和焦点在所有页面统一。
- 改进侧边栏、Topbar、指标条、Panel、表单、表格和空状态的密度与层级。
- 为页面切换、列表进入、面板加载和状态变化增加克制的进入动画。
- 尊重 `prefers-reduced-motion`，关闭非必要动画。
- 保持现有业务语义、API、响应式布局和测试可访问名称不变。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`: 增加基于 Animate UI 的统一视觉系统、动效规范和可访问的交互反馈要求。

## Impact

- Web 依赖和 shadcn/Animate UI registry 配置。
- `apps/web/src/components/animate-ui/` 下的本地组件源码。
- Web 全局样式、导航、共享 UI 和工作区组件。
- Vitest、Playwright 和浏览器视觉检查。

## Non-Goals

- 不改变后端 API、领域模型或资源创建语义。
- 不引入营销页、装饰性大面积渐变、orb、bokeh 或纯展示动画。
- 不使用 WebSocket、任意 DAG 或新的 Runner。
