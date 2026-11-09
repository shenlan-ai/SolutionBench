# Proposal

## Why

情感分类与其他 LLM 文本任务使用相同 OpenAI 兼容执行协议，不需要复制专用方案模板。现有通用模板固定输入和输出 Mapping，无法把参数化的 JSON label 解析和输入隔离交给方案实例，导致此前三题 benchmark 创建了重复模板。

## What Changes

- 发布 `openai-compatible-chat@2` 作为推荐通用版本，提供方案名称、输入路径、响应路径与输出字段参数；保持 `@1` 的发现、精确读取与内容 Hash 不变。
- 通过通用模板创建情感分类方案，将分类提示词、模型、Secret 引用和 Mapping 固定为实例参数。
- 复用三题 DatasetVersion、Task 与分类评测模板，新建不可变计划并实际执行、逐题核对、导出验证。
- 按精确标识核查旧方案与模板的引用，仅清理无历史引用的旧资源；受历史引用保护的资源保留并记录，不改绑已有 Run 或删除运行证据。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `built-in-templates`：通用 OpenAI 模板支持可配置 Mapping，发布当前 revision 并兼容历史 revision。

## Impact

影响 Go 内置模板注册、参数与 HTTP Mapping 回归、参数双语文案、本机方案和 benchmark 配置及验收证据。不增加执行 Provider、不新增情感分类模板、不修改 REST 请求结构、通用删除语义、数据库模型、历史 Run/Plan 或安全边界。用户已明确授权重建、切换 benchmark 及旧方案清理；物理清理以历史引用完整为前提。
