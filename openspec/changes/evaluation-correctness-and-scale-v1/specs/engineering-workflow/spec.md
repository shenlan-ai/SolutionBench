## ADDED Requirements

### Requirement: Complete gates with reusable dependencies and scale evidence
CI SHALL 缓存锁文件对应依赖且继续运行既有完整 verify、integration 和 scale。scale SHALL 包含多批次执行、报告和分页证据，并如实说明精确统计标量内存与真实数据库测试边界。
#### Scenario: Scale verification
- **WHEN** scale 命令运行
- **THEN** 输出 SHALL 覆盖执行和报告多批次场景，不以导入 benchmark 代替完整运行验证

