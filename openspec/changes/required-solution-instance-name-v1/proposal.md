# Proposal

## Why

方案模板可遗漏实例名称，内置模板的 name 也不是必填首项，导致用户创建或编辑方案时无法稳定命名。用户已明确要求模板强制包含方案实例名称并置于第一字段，同时修改创建与编辑的前后端逻辑，本变更据此实施。

## What Changes

- 所有方案模板的有效实例化参数固定以必填字符串 name 开头，作为系统字段，不接受默认值、可选或高级分组降级。
- 新建、导入和编辑另存模板由前后端补齐规范参数和 manifest.name 绑定。
- **BREAKING** 创建及编辑另存方案时必须显式提供非空白 name；JSON 参数不能绕过约束，结果名称及 Manifest、参数快照一致。
- 旧模板原始定义、版本、Hash 和已有方案/计划/运行不改写；其未来实例化使用相同公共名称规则。
- 非目标：不更改评测模板、不原地修改不可变资源、不重建既有 benchmark、不改变组件或视觉基线。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `user-template-library`：方案模板公共名称参数与实例化校验。
- `web-evaluation-workbench`：模板详情、创建与编辑以及方案创建编辑的首字段和必填校验。

## Impact

Go 模型及 Process 服务、API/OpenAPI 契约说明、React 模板参数共享逻辑及四类表单、Go/Vitest/Playwright 回归与验收记录。无数据库结构变更或新依赖。
