## ADDED Requirements

### Requirement: Consistent content disclosures

全站内容折叠 SHALL 复用共享Accordion视觉与交互，SHALL NOT 使用原生三角summary或小字号目录。标题 SHALL 整行可点、至少44px高，依语义使用20/18/16px且最低16px；18px Lucide箭头 SHALL 位于右侧，明确表示开关状态。

#### Scenario: Open advanced settings
- **WHEN** 中英文界面在1440/960/320px打开资源标识、高级配置、参数、JSON或计算明细
- **THEN** 折叠入口 SHALL 使用同一标题栏、右侧箭头、可见焦点和ARIA关联；长标题 SHALL 换行且不裁切
- **AND** 问号、Checkbox及业务动作 SHALL 保持独立，Enter/Space和键盘导航 SHALL 可用

#### Scenario: Expand table row details
- **WHEN** 用户展开字段列表中的复杂值
- **THEN** 开关 SHALL 复用同一箭头、至少44px目标与状态反馈，行摘要 SHALL 至少16px；编辑和排序控件 SHALL 不嵌套在开关内

#### Scenario: Reduce motion
- **WHEN** 系统要求reduced motion或用户快速重复切换
- **THEN** 状态和焦点 SHALL 正确落定，关闭内容 SHALL 不可聚焦，不保留退出遮挡
