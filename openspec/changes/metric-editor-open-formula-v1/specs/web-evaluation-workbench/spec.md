## ADDED Requirements

### Requirement: Metric presets are optional starting points

Web 指标编辑器 SHALL 把内置计算规则明确标识为可选快捷规则，并让自定义公式与其同级可达。快捷规则 SHALL 仅在用户显式选择时填入 MetricCalculation；打开编辑、切换语言和切换可视化/JSON SHALL 保留已有表达式、绑定、聚合、分母及扩展属性。

#### Scenario: Open a known rule

- **WHEN** 用户打开可精确识别的指标公式
- **THEN** 编辑器 SHALL 展示快捷规则名称、对应字段和简要算法说明
- **AND** SHALL 清楚展示进入自定义公式的操作，不能暗示规则列表穷尽可用计算

#### Scenario: Open or select a custom formula

- **WHEN** 用户打开未识别公式，或显式选择自定义公式
- **THEN** 表达式、变量绑定、聚合及需要时的分母 SHALL 直接可编辑
- **AND** 仅进入自定义界面 SHALL 不改写现有计算
- **AND** 选择某个快捷规则后 SHALL 才由该预设填入公式

### Requirement: Compact metric editing keeps capability boundaries clear

Web SHALL 使用简短、可扫描的字段标题组织指标规则、字段绑定、汇总与样例试算，避免以多个问句和重复说明扩大编辑面板。样例试算 SHALL 保持默认可见；不改变预览 API、草稿及缺失值行为。

#### Scenario: Configure and preview on narrow screens

- **WHEN** 用户在中英文 1440、960、375 或 320px 编辑指标
- **THEN** 规则、自定义入口、字段、汇总和试算 SHALL 可达且不产生页面横向溢出
- **AND** 用户自定义表达式时预设选择不应重写或限制其规则
- **AND** 汇总及必要分母 SHALL 保持在同一区段，函数帮助与原始字段路径 SHALL 可按需展开

### Requirement: Metric help uses compact, accessible tooltips
指标编辑器 SHALL 将解释性辅助文案放入相邻的问号图标 Tooltip，避免重复显示大量小字。每个提示图标 SHALL 是可键盘聚焦的按钮并提供可访问名称；提示 SHALL 可由鼠标悬停与键盘焦点显示。字段名、区段名、错误、校验和试算结果 SHALL 保持可见，不得只放在 Tooltip 中。

#### Scenario: Read formula help without visual clutter
- **WHEN** 用户浏览指标公式、字段绑定、汇总或样例试算
- **THEN** 相关解释 SHALL 通过相邻问号图标按需显示
- **AND** 页面 SHALL 不持续铺陈重复的辅助小字
- **AND** 核心字段和操作仍可直接辨认

#### Scenario: Access help without a mouse
- **WHEN** 用户使用键盘导航到问号图标
- **THEN** Tooltip SHALL 在焦点时显示，触发器有可访问名称且保持清晰焦点样式
- **AND** 窄屏中提示内容 SHALL 在视口内可读且不造成页面横向溢出
