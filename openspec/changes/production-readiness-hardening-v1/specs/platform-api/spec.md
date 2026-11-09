# Spec Delta

## ADDED Requirements

### Requirement: 大数据导入保持原子且可复现
CSV/JSONL 导入 SHALL 逐条读取并生成与小数据路径一致的 Schema、预览和内容 Hash；确认导入 SHALL 分批保存 Case，全部成功后才公开不可变 DatasetVersion。

#### Scenario: 导入十万条记录
- **WHEN** 用户上传大规模 CSV/JSONL 并确认
- **THEN** 平台 SHALL 返回一致的 Case 数量、Schema 和 Hash，输入记录正文 SHALL 不以多个完整副本保留在内存

#### Scenario: 分批写入失败
- **WHEN** 导入确认任一批次失败
- **THEN** 平台 SHALL 回滚版本和 Case，保留原始上传证据供重试

### Requirement: Resource pagination and token protection are consistent
列表接口 SHALL 提供稳定且可连续读取的游标；Token 保护的 SSE 与报告下载 SHALL 接受与 JSON 接口相同的 Bearer 凭据。

#### Scenario: Client follows a list cursor
- **WHEN** 列表响应包含 `next_cursor`
- **THEN** 请求该游标 SHALL 返回不重叠的下一页，不得静默丢失资源

#### Scenario: Token-protected run events
- **WHEN** API Token 模式启用且客户端携带有效凭据读取 Run 事件
- **THEN** 事件流 SHALL 完成鉴权并传递事件

#### Scenario: Token-protected report download
- **WHEN** API Token 模式启用且客户端携带有效凭据请求报告
- **THEN** 报告 SHALL 成功下载，Token SHALL 不出现在 URL 中

