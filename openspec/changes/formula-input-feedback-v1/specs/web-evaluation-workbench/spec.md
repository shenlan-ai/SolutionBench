## ADDED Requirements

### Requirement: Formula authoring uses direct completion

共享指标公式编辑 SHALL 移除“插入字段”和“插入函数”两个按钮，保留输入字段名、路径、`[`、函数名触发的候选和直接运算。

#### Scenario: Continue editing without insertion buttons
- **WHEN** 用户在计划或评测模板中编辑公式
- **THEN** 输入框附近 SHALL 不显示两个插入按钮
- **AND** 鼠标、方向键与 Enter、Escape、Ctrl/Cmd+Space、输入法合成及光标中部替换 SHALL 保留原交互

### Requirement: Formula syntax status is inside the input

公式输入框 SHALL 在右下角显示当前公式的状态图标，语法有效为绿色圆圈勾，无效为红色圆圈叉。状态 SHALL 随输入自动更新。

#### Scenario: Read or correct formula syntax
- **WHEN** 当前公式通过后端编译或编译报错
- **THEN** 右下角 SHALL 显示相应绿色勾或红色叉
- **AND** 鼠标悬停、键盘聚焦或触屏点击 SHALL 显示“公式语法有效”或“公式语法无效”提示
- **AND** 具体语法错误 SHALL 继续可见，图标 SHALL 不遮挡正文、光标或缩放手柄
- **AND** 中英文及 320px 视口 SHALL 保持可达与无页面横向溢出

#### Scenario: Wait for the current validation
- **WHEN** 输入已改变而校验未返回，或校验服务不可用
- **THEN** 状态 SHALL 为中性圆圈及相应提示，不沿用旧的勾叉结果
- **AND** 过期响应 SHALL 不覆盖当前输入状态
- **AND** 样例计算失败而编译通过 SHALL 不误报为语法无效
