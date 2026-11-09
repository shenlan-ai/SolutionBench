# Proposal

## Why

用户要求重新梳理评测方法的编辑层级，并明确将所有编辑方式选择与对应编辑内容放入同一气泡。现有模式栏与正文缺少共同边界，指标名称和重复的配置折叠行占用两层视觉空间。

## What Changes

- 共享ConfigurationEditor使用一个连续圆角容器包住模式栏、活动编辑区及模式切换错误；所有调用同步生效。
- 评测方法按方法身份/模板参数、评测指标、单项指标配置组织；指标启用、名称和展开入口合为一行，公式与异常处理在其下展开。
- 保留公式联想、试算、阈值权重、原始JSON、校验、五步计划及内存草稿行为。
- 同步指南、开发基线、验收标准和真实页面证据。本次用户请求明确授权替代此前无容器布局。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`：共享编辑模式容器及评测方法层级。

## Impact

仅Web呈现、组件组合与文档验收。沿用Animate UI Tabs、Radix Accordion、HeroUI Checkbox/Select/Modal，不新增依赖、存储、API或业务字段。
