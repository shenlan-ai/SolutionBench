## ADDED Requirements

### Requirement: OpenAI 原文消息与空系统提示词

OpenAI 兼容方案 SHALL 支持显式原文输入模式，将映射后唯一 input 字符串原样发送为 user 消息；显式空 system_prompt SHALL 不发送 system 消息。未选择原文模式的方案 SHALL 保持 JSON 输入语义，未声明系统提示词的历史方案 SHALL 保持原有默认行为。

#### Scenario: 只询问训练截止日期
- **WHEN** 方案选择原文模式、空系统提示词及 text 响应格式
- **THEN** 请求 SHALL 只包含一条原始 user 消息，不增加引号、对象包装或分类说明
- **AND** 返回内容 SHALL 通过显式 Mapping 成为标准 text 输出并保留原始响应

#### Scenario: 原文输入类型错误
- **WHEN** 原文模式的映射结果不是唯一 input 字符串
- **THEN** 执行 SHALL 返回配置错误，且 SHALL 不发送外部请求

### Requirement: GPT 渠道方案使用 OpenAI 模板

GPT 渠道评测 SHALL 使用 OpenAI Compatible Chat 的明确模板修订实例，每个完整 gpt 分组渠道对应一个固定凭证引用；单题计划 SHALL 固定模型 gpt-6-sol、原始提问、零重试、既有指标和变量映射，并保留历史资源。

#### Scenario: 重建渠道方案
- **WHEN** 用户要求使用 OpenAI 兼容接口重建方案
- **THEN** 新计划 SHALL 引用 10 个 OpenAI 模板方案及既有单题数据版本
- **AND** Secret SHALL 仅保存引用，Authorization SHALL 仅拼接一次 Bearer
- **AND** 创建配置 SHALL 不自动执行模型调用
