## MODIFIED Requirements

### Requirement: Continuous frontend delivery with evidence
用户已授权的前端工作 SHALL 在本次请求范围内连续完成实现、回归验证与交付，不得因每个 UI/UX 子项而暂停等待用户逐项审核。

#### Scenario: Complete an authorized frontend change
- **WHEN** 前端变更通过 OpenSpec 记录并开始实施
- **THEN** SHALL 在已授权范围内连续完成相关实现、测试和真实界面验收
- **AND** SHALL 在交付时提供相关截图或动态证据、验证结果及未验证限制
- **AND** SHALL NOT 要求用户逐项批准、逐项选择保留/回退，或以历史审核台账阻塞当前授权工作

#### Scenario: Work exceeds the authorized scope
- **WHEN** 实施需要执行本次请求未授权的外部发布或其他独立授权动作
- **THEN** SHALL 完成本地可审查准备后，按对应动作的授权要求处理该动作
- **AND** SHALL NOT 将外部动作的授权要求扩展为前端内部实现的逐项审核
