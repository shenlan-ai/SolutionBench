## ADDED Requirements

### Requirement: Readable task reference and attachment schema labels

任务详情、创建与编辑 SHALL 将参考 Schema 显示为“参考输出结构”，将资产 Schema 显示为“资源附件结构”；英文 SHALL 分别显示“Reference output schema”和“Attachment schema”。说明 SHALL 区分结构定义和实际样本数据，并举出标准答案和媒体附件示例。名称调整 SHALL 保留现有任务字段与完整 JSON 编辑兼容性。

#### Scenario: 阅读任务详情
- **WHEN** 用户打开任务的数据契约
- **THEN** 两个结构 SHALL 使用清晰名称，并说明参考输出用于评测对照、资源附件包括图片与音频

#### Scenario: 创建或编辑任务
- **WHEN** 用户使用字段表单或完整 JSON 编辑任务
- **THEN** 字段表单 SHALL 使用相同名称和用途说明，完整 JSON SHALL 继续保留 `reference_schema`、`asset_schema` 和原有嵌套约束

#### Scenario: 切换语言与手机阅读
- **WHEN** 用户切换中英文或在手机宽度阅读任务
- **THEN** 标题和说明 SHALL 使用当前语言且不造成页面横向溢出
