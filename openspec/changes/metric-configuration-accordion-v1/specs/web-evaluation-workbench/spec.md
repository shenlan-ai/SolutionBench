## ADDED Requirements

### Requirement: Metric configuration accordion hierarchy
计划与评测模板中的指标计算配置 SHALL 使用成熟 Accordion 组件，提供整行可点击的标题栏，其高度 SHALL 至少44px，标题及箭头 SHALL 明确区分于内部次要按钮；正文 SHALL 不增加嵌套卡片。

#### Scenario: Open and close metric configuration
- **WHEN** 用户点击标题栏或使用 Enter/Space 切换配置
- **THEN** 箭头与 aria-expanded SHALL 同步显示展开状态，首个指标默认展开且各指标可独立折叠
- **AND** 收起并重新展开 SHALL 保留未保存公式、样例及配置草稿，关闭内容 SHALL 不进入键盘焦点路径

#### Scenario: Narrow editor and formula completion
- **WHEN** 用户在320px或桌面编辑指标
- **THEN** 标题栏 SHALL 完整可辨且无页面横向溢出，键盘焦点 SHALL 清晰
- **AND** 公式联想与试算弹窗 SHALL 可用且不被折叠区裁切，减少动态效果设置 SHALL 被遵守
