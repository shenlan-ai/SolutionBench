# Design

## Context

见 `proposal.md`。模板是声明式执行蓝图；这三个内置模板尚未对外发布，也没有需要保留的历史 Solution revision。

## Decisions

- 直接更新 `version: 1` 的定义，不新增 v2 revision：保持模板列表简洁，避免出现两行语义重复的内置模板。
- 参数分为基础与高级两层：基础参数直出表单，高级参数收进“高级设置”，`allow_network` 这类安全边界只在高级层出现，避免把 Provider 的全部配置平铺成 JSON 编辑器。
- HTTP `response_path` 取代不准确的 `output_path`；输入映射改为 `$.case.input`，避免固定 `case.input.text`。
- HTTP 的 `query`、`request_body`、`max_retries` 由 Resolver 在参数存在时注入 Config：显式请求体覆盖保留“映射结果即请求体”的默认契约，未提供时 Runner 仍直接使用映射后的输入。
- HTTP Runner 新增 `config.query` 渲染与 `config.max_retries`；`max_retries` 上限 10，缺省时保留既有 3 次尝试。
- OpenAI Provider 已支持的 `system_prompt`、`api_key`、`temperature`、`max_tokens`、`response_format` 通过 v1 参数暴露；OpenAI Runner 同样读取运行时超时与 `max_retries`。
- `api_key` 只接受 `secret://` 引用；留空表示端点不需要认证，`runners/http/openai.go` 已跳过空引用。
- Python 运行限制通过参数和 Manifest Runtime 表达，默认 60 秒、512MB、1 CPU；`dependencies` 写入 `manifest.dependencies`，由 Code Runner 通过 `uv` 安装。
- 数值参数声明 minimum/maximum，越界时返回包含参数名和边界的可读错误。

## Risks / Trade-offs

- [直接改动 v1] → 模板 revision 不可覆盖的约束针对已持久化实例；本次改动发生在首个发布版本之前，本地没有需要保留的 v2 Solution。
- [Python 的 `output_schema` 未暴露] → Solution Manifest 没有该字段，输出契约由 Task 的 `output_schema` 决定；不新增一个无法执行的空参数。多字段返回仍由 Output Mapping 规范化。
- [高级对象参数增加表单复杂度] → 高级参数默认折叠，保留“直接使用 JSON 参数”覆盖层。

## Migration Plan

无数据迁移。
