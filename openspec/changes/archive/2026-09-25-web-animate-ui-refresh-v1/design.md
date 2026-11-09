# Design

## Context

Animate UI 是基于 shadcn registry、React、Tailwind CSS、Radix 和 Motion 的组件源码分发体系，不是一个传统 npm 运行时组件包。项目已经使用 React 19、Vite、Tailwind 4 和 Radix Tabs，适合按 registry 引入源码并保留本地可控性。

## Goals / Non-Goals

**Goals:**

- 让高密度操作台更清晰、更现代，但不牺牲信息密度。
- 只引入能提升导航、状态和反馈效率的动画。
- 保持现有页面结构、语义和端到端测试入口。

**Non-Goals:**

- 不使用装饰性背景动画作为主要视觉。
- 不为每个元素添加动画。
- 不在 UI 层引入额外业务逻辑。

## Decisions

### 1. 按 registry 方式本地化组件

选择：从 Animate UI registry 获取所需组件源码并放入 `apps/web/src`，使用 `motion` 作为底层依赖。

理由：符合 Animate UI 官方设计，避免引入不透明的第三方运行时包，也便于后续调整样式和版本。

### 2. 动效只服务于状态变化

选择：导航高亮、Tabs 指示器、按钮按压、计数和内容进入使用 Motion；静态表格和大量数据列表不使用持续动画。

理由：操作台需要可扫描性和稳定性，动效应解释变化，而不是争夺注意力。

### 3. 建立统一 token

选择：统一 surface、border、text、accent、success、warning、danger、sidebar 和 shadow token，所有页面通过共享类名使用。

理由：现有组件已经统一，但颜色和空间仍有零散硬编码；集中 token 能让视觉升级保持一致。

### 4. 保留现有可访问名称

选择：替换内部实现时保留按钮、Tab 和字段的可见文本与 ARIA 名称。

理由：允许现有 Vitest 和 Playwright 继续验证真实业务流程。

## Risks

- Motion 会增加包体积。通过按组件引入和构建检查控制。
- 动画可能影响旧浏览器测试。提供 reduced-motion 和无动画回退。
- Animate UI registry 组件使用 Tailwind/shadcn token。保留兼容变量，不强制重写现有 CSS。

## Migration Plan

先增加依赖和 registry 配置，再引入组件，最后逐页替换视觉元素。业务 API 和数据流保持不变；若出现构建或可访问性回归，可以逐组件回退。

## Open Questions

无。
