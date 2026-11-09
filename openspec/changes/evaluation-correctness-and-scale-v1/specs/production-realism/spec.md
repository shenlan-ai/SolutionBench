## ADDED Requirements

### Requirement: Wall-clock throughput evidence
吞吐 SHALL 使用实际执行时间窗口；缺少窗口 SHALL 显式标记不可用。耗时预测 SHALL 声明样本依据并考虑观察到的并发与限流。
#### Scenario: Concurrent requests
- **WHEN** 十个请求并发在一秒内完成
- **THEN** 实测吞吐 SHALL 反映十个请求的实际时间窗口，而非十秒服务时间之和

