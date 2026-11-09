# Spec Delta

## MODIFIED Requirements

### Requirement: Built-in SolutionTemplate parameter set

内置目录 SHALL 提供 HTTP JSON、OpenAI Compatible Chat 和 Isolated Python Code，参数按基础和高级分组；纯计算与服务接入 SHALL 共用 `python-code@2`，底层执行类型仍为 `python-code`。

#### Scenario: Discover built-in templates

- **WHEN** a user lists built-in SolutionTemplates
- **THEN** 目录 SHALL 包含 `http-json@1`、`openai-compatible-chat@1`、`openai-compatible-chat@2`、`python-code@1` 和 `python-code@2`，SHALL NOT 单独列出 `service-adapter@1`
- **AND** 历史版本 SHALL 保持可读，新方案 SHALL 显式选择版本
- **AND** each parameter SHALL declare whether it is basic or advanced

#### Scenario: Instantiate HTTP JSON

- **WHEN** a user provides `url`, `response_path`, and optional request settings
- **THEN** the resolved Solution SHALL preserve those values in its immutable manifest
- **AND** the input mapping SHALL use the whole Case input rather than only `case.input.text`
- **AND** the template SHALL expose `method`, `headers`, `query`, `request_body`, `timeout_seconds`, `max_retries`, and `allow_network` as advanced parameters
- **AND** the resolved Runtime SHALL carry the selected request timeout

#### Scenario: Instantiate OpenAI Compatible Chat

- **WHEN** a user provides a system prompt, model settings, or an API key reference
- **THEN** the manifest SHALL contain the prompt and model settings
- **AND** a non-empty API key value SHALL be a `secret://` reference
- **AND** an omitted API key SHALL stay empty so unauthenticated local endpoints remain supported
- **AND** the provider-specific fallback classification prompt SHALL not be relied on
- **AND** `temperature`, `max_tokens`, `response_format`, `timeout_seconds`, and `max_retries` SHALL be advanced parameters

#### Scenario: Instantiate Isolated Python Code

- **WHEN** a user provides code and runtime limits
- **THEN** the resolved Solution Runtime SHALL contain the selected timeout, memory, CPU, output field, and network allowlist
- **AND** @1 SHALL 保持 `run(input) -> dict` 和原参数；@2 SHALL 说明 `run(input)`、`run(input, context)`、Mapping 封装输入及 dict/context.result 返回约定
- **AND** @1 的 `dependencies` 和 `allow_network` SHALL 为高级参数；@2 的 Secret、options、allow_network 与能力预算 SHALL 为高级参数，网络默认空表示禁止外部访问

#### Scenario: Reject out-of-range numeric parameters

- **WHEN** a user provides a numeric parameter outside its declared minimum or maximum
- **THEN** instantiation SHALL fail with a readable message naming the parameter and the violated bound

#### Scenario: Instantiate service adapter

- **WHEN** 用户需要动态签名、Token 获取或有限轮询
- **THEN** 用户 SHALL 复用 `python-code@2`，通过方案代码、选项和 Secret 引用表达服务差异
- **AND** 系统 SHALL 不为阿里云 OCR 等单个厂商创建专用内置模板

#### Scenario: Read historical service adapter

- **WHEN** 请求已有方案引用且尚未删除的 `service-adapter@1`
- **THEN** 系统 SHALL 返回原模板及原 content_hash，SHALL NOT 重写历史 Solution、计划或报告
- **AND** 未指定版本的 `python-code` 请求 SHALL 返回 @2
- **AND** 已删除模板 SHALL 继续遵循既有资源生命周期规则，返回 `410 resource_deleted`，模板整合 SHALL NOT 恢复已删除资源
