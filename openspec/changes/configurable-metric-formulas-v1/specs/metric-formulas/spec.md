## ADDED Requirements

### Requirement: 受限字段公式
系统 SHALL 支持版本固定的公式，绑定 input、answer、output、record、params 中的字段。record SHALL 只公开执行耗时、排队耗时、总耗时、状态、错误类型、错误消息与超时。Token 与费用 SHALL 通过任务输出读取。非法路径、函数与超限输入 SHALL 被拒绝。

#### Scenario: 使用输出计算费用
- **WHEN** 用户绑定 output.total_tokens 并配置乘以单价的公式
- **THEN** 计算使用该输出值，缺失时执行显式 missing 策略而不默认补零

### Requirement: 单例计算与聚合分离
系统 SHALL 支持 mean、sum、count、rate、percentile、ratio-of-sums 及分类宏聚合，记录有效公式、样本覆盖和计算错误。预览 SHALL 使用同一执行器且不调用方案服务。

#### Scenario: OCR 错误率
- **WHEN** 两个样本错误数分别为 1 和 2，参考长度分别为 2 和 10
- **THEN** ratio-of-sums 得到 3/12 而非两个错误率的平均值

#### Scenario: 缺失值
- **WHEN** 必需字段不存在且策略为 skip
- **THEN** 该样本不进入聚合分母并在覆盖信息中记录原因
