## ADDED Requirements

### Requirement: Direct-code neutral workbench
Web SHALL 使用一致的中性灰阶、字体和空间层级呈现真实资源，不依赖生成设计图或预览 HTML。

#### Scenario: Open a resource catalog
- **WHEN** 用户打开任意资源目录
- **THEN** 页头、主动作、工具栏、表格和右侧详情 SHALL 采用共享视觉规范
- **AND** 原有资源字段、路由、双语、共享组件和无数据行分隔线行为 SHALL 保留

### Requirement: User-controlled compact navigation
桌面导航 SHALL 使用无分类标题的连续页签列表，并支持主动展开和收起，保留当前页和可访问名称。

#### Scenario: Collapse navigation
- **WHEN** 用户收起导航
- **THEN** 导航 SHALL 仅显示图标和可恢复展开的入口
- **AND** 图标 SHALL 有 tooltip 和可访问名称
- **AND** 路由切换 SHALL 保留用户偏好

#### Scenario: Render compact tabs
- **WHEN** 用户在桌面查看导航
- **THEN** 导航 SHALL 只显示品牌和连续页签
- **AND** 页签间距 SHALL 保持紧凑，不渲染类别标题或多余分组空白

#### Scenario: Keep brand and collapse control aligned
- **WHEN** 用户查看展开或收起的桌面导航
- **THEN** 品牌名称 SHALL NOT 与折叠控件重叠
- **AND** 当前页签 SHALL 在展开和收起状态中保持清晰的选中标记

#### Scenario: Restore mobile labels after desktop collapse
- **WHEN** 用户已收起桌面导航并切换到手机视口
- **THEN** 打开的导航抽屉 SHALL 显示完整品牌和页签文字
- **AND** 手机关闭控件与页签 SHALL 保持至少 44px 的触屏目标

#### Scenario: Mobile navigation
- **WHEN** 用户在手机打开导航
- **THEN** 导航 SHALL 可通过关闭入口、遮罩或 Escape 退出
- **AND** 关闭 SHALL 恢复触发器焦点

### Requirement: Bounded content entrance
已就绪内容 SHALL 按阅读顺序入场且不阻塞交互。

#### Scenario: Loaded catalog
- **WHEN** 资源数据就绪
- **THEN** 首屏行 SHALL 以有界错峰短距离上浮
- **AND** 长列表 SHALL 不累计无限延迟

#### Scenario: Reduced motion
- **WHEN** 系统偏好 reduced motion
- **THEN** 内容、数字和进度 SHALL 直接显示最终状态且保留焦点反馈

### Requirement: Discard rejected design artifacts
仓库 SHALL 移除用户拒绝的本轮生成设计稿和过程产物。

#### Scenario: Cleanup rejected design
- **WHEN** 执行本轮重设计
- **THEN** web-saas-design-refresh-v1 生成图片、预览、提示词、取证脚本、日志及专属证据 SHALL 被移除
- **AND** 当前证据索引 SHALL 不再引用已删除文件
