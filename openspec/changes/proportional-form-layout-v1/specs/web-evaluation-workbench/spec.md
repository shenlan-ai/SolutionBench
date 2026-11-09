## ADDED Requirements

### Requirement: Proportional form controls

全站创建、编辑、导入及评审表单 SHALL 根据输入用途分配宽度：版本、次数和数值使用紧凑控件；名称及枚举使用适中控件；较长资源引用使用较宽控件；说明、公式、JSON与复杂结构保留完整编辑区域。控件 SHALL 不因父容器宽而无条件拉满，也 SHALL 不根据当前值长度在输入中跳变。

#### Scenario: Edit related scalar fields
- **WHEN** 用户在桌面编辑评测方法的模板与名称，或资源的名称与版本
- **THEN** 相关字段 SHALL 在空间足够时并排且顶端对齐
- **AND** 版本与数值控件 SHALL 比名称、资源引用更短
- **AND** 单独显示的短字段 SHALL 具有合理最大宽度

#### Scenario: Edit complex content
- **WHEN** 用户编辑公式、JSON、说明或嵌套对象
- **THEN** 编辑区域 SHALL 保留所需宽度与内部滚动
- **AND** 按钮 SHALL 按内容宽度呈现，折叠标题仍保持整行点击语义

#### Scenario: Narrow and bilingual forms
- **WHEN** 可用内容宽度不足，或切换为英文
- **THEN** 相关字段 SHALL 自然换行或转为单列，不出现窄小残列、遮挡或页面横向溢出
- **AND** 选项弹层、标签、问号、键盘焦点、草稿与保存语义 SHALL 保持可用
