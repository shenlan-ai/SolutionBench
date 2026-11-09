## ADDED Requirements

### Requirement: Redacted bounded report export
所有导出 SHALL 统一处理原始输出、标准化输出、错误和评审敏感字段，非结构化调试错误 SHALL 不绕过敏感策略。导出 SHALL 分页读取内容并流式写出 JSON、HTML、CSV，不整体缓存结果或文件。
#### Scenario: Raw nested sensitive data
- **WHEN** 敏感值仅出现在 raw_output 或 provider_raw
- **THEN** 导出 SHALL 不包含该值且内部原始记录不被修改
#### Scenario: Large report
- **WHEN** 导出超过一页的结果
- **THEN** 文件 SHALL 保留全部结果，内容读取内存 SHALL 受批次控制

