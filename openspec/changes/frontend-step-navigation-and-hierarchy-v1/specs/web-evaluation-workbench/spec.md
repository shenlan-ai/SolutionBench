## ADDED Requirements

### Requirement: All right-side editors use explicit step navigation

所有多阶段资源新建和右侧编辑 SHALL 每次显示一个阶段，通过目录按钮及上一步/下一步切换；滚动 SHALL 仅滚动当前阶段，不切换阶段。末步 SHALL 提供真实保存，单阶段表单 MAY 直接保存。

#### Scenario: Switch stages while editing
- **WHEN** 用户在六类资源表单中切换阶段
- **THEN** 草稿、复杂字段、JSON与模式 SHALL 保留，隐藏阶段 SHALL 不进入焦点或可访问树
- **AND** 当前阶段校验失败 SHALL 阻止切换并定位可见错误，保存错误 SHALL 显示对应阶段

#### Scenario: Operate on a narrow viewport
- **WHEN** 用户在320px手机或使用键盘、reduced motion操作
- **THEN** 上一步、下一步、关闭与最终保存 SHALL 可达，阶段切换后滚动归顶并聚焦标题，无页面横向溢出

### Requirement: Workbench headings express document hierarchy

整个前端 SHALL 使用语义标题和递减字号表达页面、区块、阶段、方法与指标层级，大量文本和长名称 SHALL 保持可读且不挤占操作。

#### Scenario: Read long structured content
- **WHEN** 用户查看详情、结果、评审或配置中的大量文本
- **THEN** 高级标题字号 SHALL 大于下级，正文与代码 SHALL 保持各自阅读方式，手机 SHALL 保留层级

### Requirement: Explanations are attached contextual help

整个前端的静态说明和解释 SHALL 使用所属标题、字段或动作旁的共享问号，不以常驻小字呈现；问号 SHALL 使用14px图标、24px目标和2px标签间距。

#### Scenario: Read contextual instructions
- **WHEN** 用户悬停、键盘聚焦或触屏点击问号
- **THEN** 解释 SHALL 可读且浮层不被抽屉裁切，Escape SHALL 关闭并保留父编辑状态
- **AND** 错误、状态、数量、名称、参数和结果 SHALL 继续直接显示；用户说明原文 SHALL 保留在编辑字段中，目录和详情中的解释使用问号查看
