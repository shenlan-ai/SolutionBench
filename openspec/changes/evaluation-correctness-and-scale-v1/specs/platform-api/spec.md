## ADDED Requirements

### Requirement: Bounded result navigation
结果和指标接口 SHALL 支持稳定 cursor 与 limit；结果 SHALL 支持状态过滤与按需 Case 上下文，详情 SHALL 不要求获取完整数据集。
#### Scenario: Failed results page
- **WHEN** 请求失败状态、limit 和 cursor
- **THEN** 响应 SHALL 仅含该页匹配结果并返回下一游标与过滤后总数

