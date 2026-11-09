# Proposal

## Why

用户指出“指标计算配置”的原生小三角折叠入口比内部按钮更弱，无法表达整组内容的层级，希望采用更美观且语义相同的组件。

## What Changes

- 计划与评测模板的指标计算配置改用已有 shadcn/Radix Accordion。
- 整行44px标题栏、14px加重标题、浅灰表面和右侧Lucide箭头表示可折叠配置区。
- 展开正文保持开放布局，不增加包裹正文的卡片；保留默认首项展开、独立折叠、草稿与键盘操作。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`：指标配置折叠区层级与可达性。

## Impact

共享指标编辑器、局部样式、指南与验收。复用已有组件，不添加依赖，不改变公式、API或保存语义。用户本次请求授权该视觉与交互优化。
