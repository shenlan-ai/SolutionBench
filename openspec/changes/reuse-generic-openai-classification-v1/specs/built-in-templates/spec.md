## MODIFIED Requirements

### Requirement: Built-in SolutionTemplate parameter set

内置模板目录 SHALL 提供 HTTP JSON、OpenAI Compatible Chat 和 Isolated Python Code 的版本化 SolutionTemplate，暴露 Provider 支持的请求、提示词、模型、Mapping 和运行参数，并将参数分为基础与高级分组。`http-json@1`、`openai-compatible-chat@1` 和 `python-code@1` SHALL 保留；目录 SHALL 增加可配置 Mapping 的 `openai-compatible-chat@2`。

#### Scenario: Discover built-in templates

- **WHEN** 用户列出内置 SolutionTemplate
- **THEN** 结果 SHALL 包含 `http-json@1`、`openai-compatible-chat@1`、`openai-compatible-chat@2` 和 `python-code@1`
- **AND** 每个参数 SHALL 声明基础或高级分组
- **AND** 不提供版本的 OpenAI 模板读取 SHALL 返回当前 `@2`，已保存的 `@1` 精确引用 SHALL 保持内容与 Hash 不变

#### Scenario: Instantiate HTTP JSON

- **WHEN** 用户提供 `url`、`response_path` 与可选请求参数
- **THEN** 实例 SHALL 在不可变 Manifest 中保留参数值，输入映射默认使用完整 Case input
- **AND** `method`、`headers`、`query`、`request_body`、`timeout_seconds`、`max_retries` 和 `allow_network` SHALL 为高级参数
- **AND** Runtime SHALL 保存所选超时

#### Scenario: Instantiate OpenAI Compatible Chat

- **WHEN** 用户提供系统提示词、模型参数或 API Key 引用
- **THEN** Manifest SHALL 保存提示词与模型配置
- **AND** 非空 API Key SHALL 为 `secret://` 引用，省略时 SHALL 保持空以支持本地无认证端点
- **AND** 执行 SHALL 不依赖 Provider 的分类后备提示词
- **AND** `temperature`、`max_tokens`、`response_format`、`timeout_seconds` 和 `max_retries` SHALL 为高级参数

#### Scenario: Configure task mappings on the generic OpenAI template

- **WHEN** 用户从 `openai-compatible-chat@2` 创建方案
- **THEN** 用户 SHALL 能提供基础参数 `name` 和高级参数 `input_path`、`response_path`、`output_field`
- **AND** 默认值 SHALL 保持完整 Case input 映射到 `input`，响应 content 映射到 `output`
- **AND** 实例 SHALL 固定实际名称、Mapping、解析参数与配置 Hash

#### Scenario: Run sentiment classification without a dedicated template

- **WHEN** 通用模板方案的输入路径仅选择 `$.case.input.text`，响应路径解码 content JSON 的 `label`，输出字段为 `label`
- **THEN** Provider 请求 SHALL 仅接收所选文本，不包含参考标签或其他原始 Case 字段
- **AND** 正确的响应 SHALL 映射为满足 Task 的 `{label}` 输出并独立保存原始响应
- **AND** 格式错误的响应 SHALL 按现有映射错误规则失败，不推测标签

#### Scenario: Reject invalid mapping expressions before persistence

- **WHEN** 用户实例化模板且解析后的 Mapping 含不支持的表达式操作
- **THEN** 预览与实际创建 SHALL 返回可读的 Mapping 错误
- **AND** 实际创建 SHALL 不保存无效方案

#### Scenario: Instantiate Isolated Python Code

- **WHEN** 用户提供代码和运行限制
- **THEN** 方案 SHALL 保存超时、内存、CPU、输出字段和网络白名单
- **AND** `code` 参数说明 SHALL 明确 `run(input) -> dict`、Case 输入参数和 JSON 对象返回契约
- **AND** `dependencies` 和 `allow_network` SHALL 为高级参数

#### Scenario: Reject out-of-range numeric parameters

- **WHEN** 数值参数超出声明范围
- **THEN** 实例化 SHALL 拒绝并以可读错误指出参数和越界范围
