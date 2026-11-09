## ADDED Requirements

### Requirement: Semantic typography tokens

Web SHALL 使用共享字体角色和语义字号 token 表达页面层级；页面和共享组件 SHALL NOT 通过随机局部字号值改变同一语义角色。

#### Scenario: Render a bilingual workbench

- **WHEN** 页面同时包含中文、英文、数字和代码值
- **THEN** 英文与常规数字 SHALL 使用 Outfit Variable，中文 SHALL 使用自托管 MiSans VF，代码与确需等宽的值 SHALL 使用 IBM Plex Mono
- **AND** 页面标题、区块标题、正文、标签、辅助信息 SHALL 按语义 token 保持父级大于子级、结构文字高于辅助文字
- **AND** 中文与英文 SHALL 不使用负字距，正文 SHALL 保持可读行高

### Requirement: Stable SaaS reading axis

Web SHALL 使用页头、工具栏、业务区块和内容表面共享的左对齐阅读轴；布局层级 SHALL 通过内容宽度、间距、表面和单层结构线表达。

#### Scenario: Read a primary catalog

- **WHEN** 用户打开任一资源目录或详情 Drawer
- **THEN** 页标题、说明、主动作、筛选、表格或表单 SHALL 保持清楚的父子层级和统一边缘
- **AND** 长文案 SHALL 换行或在所属容器内部滚动，不得通过缩小正文隐藏内容
- **AND** 现有 HeroUI/Animate UI 控件、表格优先目录、右侧 Drawer、双语和桌面支持基线 SHALL 保持

### Requirement: Typography evidence

字体与排版变更 SHALL 提供实际浏览器证据，而不以 computed `font-family` 声明单独作为成功证明。

#### Scenario: Verify loaded fonts

- **WHEN** 字体排版变更准备审核
- **THEN** SHALL 检查中文、英文和代码样本的 Rendered Fonts/CDP 结果、长文本换行、标题层级、焦点和页面无横向溢出
- **AND** SHALL 运行 Web typecheck、lint、build 及与本项相关的 Playwright 检查
