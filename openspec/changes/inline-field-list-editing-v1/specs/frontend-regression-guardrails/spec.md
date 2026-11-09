## ADDED Requirements

### Requirement: Inline field lists preserve responsive editing

动态字段编辑 SHALL 复用共享HeroUI三列列表，保留语义标题、问号、键盘焦点及按钮分步基线。复杂值 SHALL 在所属行下方全宽编辑，SHALL NOT 因嵌套压缩至不可操作的窄列。

#### Scenario: Edit a nested list on a narrow viewport
- **WHEN** 中英文界面在1440/960/620/375/320px编辑长名称、复杂对象及数组
- **THEN** 名称、值与删除 SHALL 可读可达，无页面横向溢出；尾行和键盘新增 SHALL 可用
- **AND** JSON、错误聚焦、取消、排序和reduced motion SHALL 保持可用
