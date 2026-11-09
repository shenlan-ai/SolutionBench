## ADDED Requirements

### Requirement: Compact aligned contextual help

Web中共享问号帮助 SHALL 使用统一14px图标和24px点击目标，在标题、字段、区块、参数、公式与文件标签中与相邻文字垂直对齐且紧凑相邻。问号 SHALL 不随标题字号或hover缩放；帮助与关联Label、链接、Checkbox和折叠触发器 SHALL 保持独立。

#### Scenario: Adjacent labeled fields
- **WHEN** 一行同时显示带帮助与不带帮助的字段
- **THEN** 标签行 SHALL 使用一致高度
- **AND** 问号 SHALL 与标签垂直居中，输入控件顶端保持对齐
- **AND** 布局 SHALL 不依赖问号负边距

#### Scenario: Help in different text contexts
- **WHEN** 用户查看标题、区块、参数、公式或文件标签的问号
- **THEN** 每个图标 SHALL 为14×14px，点击目标为24×24px
- **AND** 普通文字与帮助组合的布局间距 SHALL 为2px，其他操作组间距保持独立
- **AND** 中英文窄屏 SHALL 保留文字换行、图标尺寸且无页面横向溢出

#### Scenario: Operate the compact target
- **WHEN** 用户悬停、键盘聚焦、点击或按Escape操作帮助
- **THEN** 现有说明浮层 SHALL 仍可打开与关闭且焦点可见
- **AND** 帮助操作 SHALL 不切换Checkbox、不打开文件选择、不提交表单或关闭父抽屉
