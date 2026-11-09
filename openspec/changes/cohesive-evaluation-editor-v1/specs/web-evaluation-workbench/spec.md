## ADDED Requirements

### Requirement: Unified configuration editing surface

全部ConfigurationEditor以及参数定义、字段结构专用编辑器 SHALL 将编辑方式选择、活动编辑内容和模式切换错误放入同一连续圆角容器。模式栏与正文 SHALL 共享阅读轴，不在二者之间添加解释小字、分隔横线或独立正文气泡。专用编辑器 SHALL 保留原有切换校验与只读系统参数规则。

#### Scenario: Switch visual and JSON editors
- **WHEN** 用户在任一资源编辑器切换可视化与JSON
- **THEN** 模式栏及当前编辑正文 SHALL 保持在同一外边界内
- **AND** 草稿、错误、Tab/方向键/Home/End以及aria关联 SHALL 保留
- **AND** 无效JSON SHALL 保留并阻止返回可视化

#### Scenario: Read a narrow editing surface
- **WHEN** 用户在320px或英文界面使用编辑器
- **THEN** 模式入口 SHALL 可完整访问，正文与外容器 SHALL 无页面横向溢出
- **AND** 联想浮层、问号和键盘焦点 SHALL 不被共同边界裁切

### Requirement: Evaluation method editing hierarchy

计划评测方法编辑 SHALL 清楚区分方法、模板参数、评测指标及单个指标配置。单项指标的名称、启用选择与展开入口 SHALL 组成同一行，不在名称下再增加独立的同级配置栏。

#### Scenario: Configure a metric
- **WHEN** 用户展开一个启用的指标
- **THEN** 公式、异常处理及阈值权重 SHALL 直接显示在该指标行下
- **AND** 折叠后 SHALL 仅保留至少44px高的指标行
- **AND** Checkbox、帮助、折叠操作 SHALL 独立，不发生连带切换

#### Scenario: Preserve metric state
- **WHEN** 用户启用/禁用指标、切换计划步骤或往返编辑模式
- **THEN** 原有启用配置、公式和未知字段 SHALL 无损保留
- **AND** 试算及字段联想 SHALL 使用原计算接口与安全边界
