## ADDED Requirements

### Requirement: One formula per metric
指标编辑 SHALL 默认直接显示完整公式，不要求字段绑定、变量别名或独立汇总选择。

#### Scenario: Insert a field while typing
- **WHEN** 用户在光标处输入字段名称、路径或 `[` 
- **THEN** 编辑器 SHALL 显示可筛选的业务字段候选及来源
- **AND** 鼠标或方向键与 Enter SHALL 只替换光标处的片段且保留其余公式
- **AND** Escape SHALL 关闭候选且不关闭抽屉，输入法合成 SHALL 不提交候选

#### Scenario: Discover functions
- **WHEN** 用户输入函数名或打开插入入口
- **THEN** 编辑器 SHALL 显示函数签名及用途，允许继续输入运算符与括号
- **AND** 示例 SHALL 只有显式点击才修改公式

#### Scenario: Write a function without leaving the formula
- **WHEN** 用户通过入口选择函数，或将光标移入函数参数
- **THEN** 函数入口 SHALL 只展示函数，字段入口 SHALL 只展示字段
- **AND** 编辑器 SHALL 在聚焦时显示当前函数用途和参数位置，插入后光标 SHALL 位于待填写的参数内
- **AND** 修改公式中部的函数或字段 SHALL 替换完整名称并保留已有括号及其内容

#### Scenario: Preview and edit on narrow screen
- **WHEN** 用户切换 JSON、修改公式或在 320px 宽度使用编辑器
- **THEN** 草稿 SHALL 保留、旧预览 SHALL 失效、候选 SHALL 保持在抽屉内
- **AND** 中英文名称、错误及键盘焦点 SHALL 可读可达
