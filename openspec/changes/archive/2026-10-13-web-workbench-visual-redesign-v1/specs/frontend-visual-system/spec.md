# frontend-visual-system Specification Delta

## ADDED Requirements

### Requirement: Shared quiet workbench composition

主页面 SHALL 使用一致的 Quiet Experiment Ledger 构图：页面标题、说明、主动作、筛选、区块和目录按统一间距排列；层级 SHALL 优先通过字号、字重、留白、表面和单层轻分隔表达，SHALL NOT 依赖重复卡片边框或装饰性渐变。

#### Scenario: Render any primary route

- **WHEN** Overview、Tasks、SolutionTemplates、EvaluationTemplates、Datasets、Solutions、Plans 或 Runs 渲染
- **THEN** 页面 SHALL 使用共享 `PageHeader`、`WorkbenchSection`、筛选和 `ResourceTable` 视觉语法
- **AND** 页面标题、主动作和第一块内容 SHALL 在桌面与移动视口保持清晰阅读顺序
- **AND** 普通结构线 SHALL 使用共享 `--divider` 或 `--border`，同一位置 SHALL NOT 出现重复边界

### Requirement: Right drawer visual chrome

详情和创建 Drawer SHALL 使用统一的右侧 dialog chrome：固定顶部关闭区、一次标题身份层、独立滚动正文和可达的底部操作区。

#### Scenario: Render a resource detail or authoring drawer

- **WHEN** 用户从目录打开详情或创建表单
- **THEN** Drawer dialog SHALL 贴合视口右侧并使用统一宽度、内边距和表面 token
- **AND** 关闭按钮 SHALL 位于 dialog 顶部 chrome，滚动正文 SHALL NOT 覆盖该按钮
- **AND** 标题和说明 SHALL 不重复渲染，长内容 SHALL 在 Drawer 内部滚动

### Requirement: Calm navigation hierarchy

桌面侧边栏和移动导航 Drawer SHALL 使用品牌、分组标题、导航项和激活态的稳定纵向节奏，导航标签 SHALL 具备足够对比度，重复的状态/计数摘要 SHALL NOT 挤占主导航空间。

#### Scenario: Navigate from the sidebar

- **WHEN** 用户查看或操作主导航
- **THEN** 当前项 SHALL 通过共享 accent 表面和图标/文字同时表达
- **AND** hover、focus 和移动打开状态 SHALL 保持标签可读且不产生页面横向溢出

### Requirement: Compact catalog comparison summaries

窄屏目录 SHALL 在主字段下保留最多两个带标签的比较摘要；通用说明 SHALL 描述对象用途，而非固定屏幕方向。

#### Scenario: Compare resources on a narrow screen
- **WHEN** 目录在 620px 以下隐藏次要列
- **THEN** 主字段下 SHALL 显示现有的前两个比较字段及其标签
- **AND** 用户 SHALL 无需打开详情即可识别相近资源的关键差异
