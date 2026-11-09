## ADDED Requirements

### Requirement: 系统执行统计独立于用户指标
系统 SHALL 在运行列表、详情及计划执行详情的 RunSummary.execution 提供已完成个案数、成功数、失败数、执行成功率和平均调用耗时；不依赖模板指标，不修改历史数据。

#### Scenario: 公式评测与历史运行
- **WHEN** 运行仅配置自定义公式或未配置成功率指标
- **THEN** 系统 SHALL 从实际落库结果计算相同统计，列表和详情一致，使用请求内 Run ID 批量查询且不读取原始输出

#### Scenario: 容错运行全部失败
- **WHEN** Run 状态为 succeeded 且全部个案 failed
- **THEN** 执行成功率 SHALL 为 0，成功数为 0，失败数等于已完成数；Run 状态 SHALL 不改变

#### Scenario: 无结果及部分完成
- **WHEN** 没有已完成个案
- **THEN** 成功率与耗时 SHALL 为空且 UI 显示破折号
- **WHEN** 部分个案已落库
- **THEN** 成功率 SHALL 只以这些结果为分母，待处理个案 SHALL 不被算作失败

### Requirement: 结果目录提供可比较的运行数据
Web SHALL 在每次运行对应的方案行展示执行成功率、成功/失败数、平均调用耗时、运行耗时及进度；摘要 SHALL 显示独立的系统统计区域，不用用户指标替代。

#### Scenario: 移除系统 P95 调用耗时
- **WHEN** 用户查看运行目录、摘要或 RunSummary.execution
- **THEN** 系统 SHALL NOT 展示或返回系统 P95 调用耗时
- **AND** 用户配置的同名评测指标 SHALL 保留其原有行为

#### Scenario: 统计口径及移动端
- **WHEN** 用户浏览中英文运行列表或详情
- **THEN** 统计解释 SHALL 使用共享问号，表格保持居中且不能折叠，窄屏 SHALL 可查看成功率与平均耗时且页面无横向溢出
- **AND** 调用耗时 SHALL 包含失败且排除排队，运行耗时 SHALL 使用开始与完成时间差，没有完成时间时 SHALL 显示破折号
