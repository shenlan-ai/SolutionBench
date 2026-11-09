## ADDED Requirements

### Requirement: Editable lists add rows with a bottom plus button

支持增删改查的共享编辑列表 SHALL 通过列表下方的加号按钮新增一行，SHALL NOT 使用尾部空白输入行作为新增入口。

#### Scenario: Add a row
- **WHEN** 用户点击共享编辑列表下方的加号按钮
- **THEN** 系统 SHALL 新增一行并聚焦该行第一处可编辑控件
- **AND** 新增按钮 SHALL 使用本地化可访问名称说明新增对象
- **AND** 未点击新增按钮时 SHALL NOT 渲染尾部空白输入行

### Requirement: Sortable editable lists reorder with a left drag handle

支持调整顺序的共享编辑列表 SHALL 在行左侧显示六点拖拽手柄，并 SHALL 通过拖动调整顺序。

#### Scenario: Reorder rows
- **WHEN** 用户拖动一行左侧六点手柄到另一行
- **THEN** 系统 SHALL 按拖放目标更新当前草稿顺序
- **AND** 行名称、复杂值、展开状态和后续编辑 SHALL 跟随对应业务行
- **AND** 支持排序的列表 SHALL NOT 再显示上移或下移箭头按钮

#### Scenario: Non-sortable lists
- **WHEN** 列表只支持增删改查但没有排序语义
- **THEN** 系统 SHALL 只显示新增加号、编辑值和删除控件
- **AND** 系统 SHALL NOT 为该列表新增拖拽排序能力

#### Scenario: Reorder with touch or keyboard
- **WHEN** 用户在触屏拖动六点手柄，或键盘聚焦手柄后按空格/Enter选取、方向键定位并确认
- **THEN** 系统 SHALL 更新对应列表的草稿顺序并保持焦点
- **AND** 嵌套列表排序 SHALL NOT 改动父列表
- **AND** 计划参评方案与评测方法 SHALL 使用底部加号新增，评测方法 SHALL 使用左侧六点手柄排序
