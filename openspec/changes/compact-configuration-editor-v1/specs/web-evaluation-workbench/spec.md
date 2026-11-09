## ADDED Requirements

### Requirement: Direct compact configuration editing
共享配置编辑器 SHALL 在编辑方式切换项下直接呈现活动表单或 JSON，SHALL NOT 在切换项与实际编辑内容之间显示通用用途小字、重复模式标题、分隔横线或内层卡片。模式项与编辑区次要文字动作 SHALL 至少 32px 高，并保留清晰选中与键盘焦点。

#### Scenario: Switch editing mode
- **WHEN** 用户打开资源编辑并切换可视化或 JSON
- **THEN** 切换项下直接呈现同一草稿的相应内容，无“当前编辑内容”等重复标题
- **AND** 切换 SHALL 保留未修改配置，且无效 JSON SHALL 保留原文并阻止切回可视化

#### Scenario: Compact keyboard and narrow viewport
- **WHEN** 用户在中英文或 320px 窄屏操作配置编辑器
- **THEN** 模式项 SHALL 完整可辨且不溢出，左右方向键/Home/End SHALL 切换选中并定位焦点
- **AND** Tab SHALL 进入当前编辑内容，页签与面板的可访问关联 SHALL 有效
