## ADDED Requirements

### Requirement: OpenAI 原文输入模板修订

内置 openai-compatible-chat SHALL 提供新修订，暴露 user_content_format 的 json/text 选项；默认 SHALL 为 json，text SHALL 原样使用 input_path 选中的字符串。已发布旧模板内容与 Hash SHALL 保持不变。

#### Scenario: 模板参数发现与实例化
- **WHEN** 用户读取新修订并选择 text
- **THEN** 解析后的方案 SHALL 固化 user_content_format、模型、系统提示词、响应格式与 Secret 引用
- **AND** 参数值不在选项中 SHALL 在实例化时被拒绝

#### Scenario: 历史修订保持兼容
- **WHEN** 用户读取旧模板修订或未选择 text
- **THEN** 旧修订内容 SHALL 保持不变，默认输入 SHALL 仍按 JSON 序列化
