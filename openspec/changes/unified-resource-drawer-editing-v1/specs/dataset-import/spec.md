## ADDED Requirements

### Requirement: Preserve version numbering after scoped maintenance

数据导入确认 SHALL 在已有非连续 DatasetVersion 编号时，使用当前最大版本号加一生成新版本；空数据集 SHALL 从 1 开始。

#### Scenario: Import after removing an unused earlier version
- **WHEN** 数据集仅保留版本 2，用户确认一次新导入
- **THEN** 新 DatasetVersion SHALL 使用版本 3
- **AND** 原版本 2 的身份、Case 和内容 SHALL 保持不变
