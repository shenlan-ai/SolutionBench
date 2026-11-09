# Design

## Context

见 `proposal.md`。现有模板列表／详情共用一个页面组件，详情嵌入了实例创建面板；Solution 页面已有独立的实例创建入口。后端已有模板列表、详情和创建接口，服务端对 Manifest、Secret 引用和不可变版本进行校验。

## Goals / Non-Goals

**Goals:** 清晰分隔模板资产管理与实例创建；使任一模板版本可观察、可交换，保持现有 API 与黑白响应式工作台风格。

**Non-Goals:** 不新增服务端导入／导出接口、批量文件格式、模板编辑／覆盖或 Solution 工作流迁移。

## Decisions

- 单文件 JSON 是现有创建接口的请求体：`id`、`version`、`name`、`description`、`parameters`、`manifest`；执行类型只存在于 `manifest.provider`。导出不包含 `source`、`content_hash`、`created_at`、`legacy_source`，内置模板也可导出；再次导入已有 ID／版本由后端拒绝。相比全量 API 响应或新文件协议，这保持稳定的复用边界。
- 前端先检查文件扩展名、大小和 JSON 对象结构，再展示导入预览，由用户确认提交；最终有效性以服务端校验为准。保留失败文件和错误，不做自动改名或覆盖。单文件最大 1 MiB，避免无意义的大文件读取。
- 目录保持选择式主从布局，详情显示参数默认值／必填状态及 Manifest JSON；窄屏纵向堆叠，所有操作保留可访问名称。创建表单使用现有 Sheet；导入使用独立 Sheet。
- 复用现有 animate-ui Button、WorkbenchSection 的动画行为，交互切换使用现有 motion／animate-ui 组件，不增加依赖。

## Risks / Trade-offs

- [导出的模板含声明式配置] → 仅下载明确选择的模板定义，不包含服务端元数据或执行结果；服务端禁止明文 Secret，UI 提醒在分享文件前检查配置。
- [导入文件可能与现有版本冲突] → 保留原文件、显示可读错误，不自动覆盖或改名。
- [老模板 Manifest 不符合当前创建校验] → 展示服务端错误，导出保持原始定义供检查，不暗中修改语义。

## Migration Plan

无数据迁移。部署新前端即可；回滚前端恢复旧交互，不影响已存模板。
