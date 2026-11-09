## MODIFIED Requirements

### Requirement: Workbench color system

Web SHALL 使用克制的 Graphite Ledger 黑白主配色：近黑文字、白色表面、中性灰背景、黑色主操作与独立语义 success、warning、danger 颜色。颜色 SHALL 定义为共享 token，SHALL NOT 散落为组件任意颜色值。

#### Scenario: Render the primary workbench
- **WHEN** a primary route renders
- **THEN** the page SHALL use the shared neutral, accent, and semantic tokens
- **AND** the accent color SHALL be limited to links, focus, selected states, active navigation, and progress
- **AND** status color SHALL always be accompanied by a localized label or icon

#### Scenario: Use semantic status
- **WHEN** a run, review, dataset version, or validation result renders a known state
- **THEN** the state SHALL use its success, warning, danger, or informational token
- **AND** unknown future states SHALL preserve the raw server value

## ADDED Requirements

### Requirement: Latest mockup composition fidelity
Web SHALL 以已生成的最新黑白目录与 Drawer 设计稿为视觉基线，落实共享目录与参数阅读层级；真实数据、组件库和保护基线 SHALL 优先于位图中的虚构内容。

#### Scenario: Read a catalog with filters
- **WHEN** 桌面用户打开资源目录
- **THEN** 标题、说明、筛选和资源表 SHALL 连续左对齐，重复目录标题 SHALL NOT 再占据单独可见区块
- **AND** 全局语言、刷新和连接状态 SHALL 保持可达且不占据顶部目录阅读空间

#### Scenario: Read parameter definitions
- **WHEN** 用户打开模板参数页签
- **THEN** 元数据 SHALL 使用普通文本和可读版本，分组 SHALL 显示标题、计数和参数/说明列标题
- **AND** 标量默认值 SHALL 使用清晰的只读数值区域，SHALL NOT 被误认为编辑控件
- **AND** 参数名、说明、必填状态和数值 SHALL 在中文、英文和窄屏下保持完整可读

### Requirement: White reading canvas and restrained detail surfaces
Web SHALL 以黑白主配色、白色阅读工作区、中性灰导航、黑色主操作和文档式详情段落精修共享 Graphite Ledger 视觉系统；现有语义颜色、字体与组件归属 SHALL 保持一致。

#### Scenario: Read compact darker navigation
- **WHEN** 用户阅读桌面侧栏或打开手机导航
- **THEN** 非活动导航文字 SHALL 使用既有 ink，分组标题与非活动图标 SHALL 使用既有 ink-soft
- **AND** 同组条目间距 SHALL 为 2px，分组间距 SHALL 为 16px，相邻组 SHALL NOT 叠加额外顶部 padding
- **AND** 桌面和手机条目 SHALL 至少 44px 高，活动项及键盘焦点 SHALL 保持可辨认
- **AND** 中文和英文标签 SHALL 保持可读且导航 SHALL 保留全部入口及移动关闭行为

#### Scenario: Read a resource catalog
- **WHEN** 用户打开资源目录
- **THEN** 目录 SHALL 使用白色阅读表面、中性表头和间距充足的资源行
- **AND** 段落与资源表 SHALL NOT 引入嵌套外框
- **AND** 页头数量 SHALL 保持低于资源标题的视觉权重

#### Scenario: Inspect a template
- **WHEN** 用户打开模板详情
- **THEN** Drawer SHALL 使用固定、可读的标题、不模糊的轻量中性遮罩和统一的参数参考排版
- **AND** 选中内容页签 SHALL 使用共享强调色与明确下划线
- **AND** 参数名称、说明与技术值 SHALL 在双语和窄屏下保持可读

#### Scenario: Render the monochrome workbench
- **WHEN** 用户浏览总览、任一目录或创建与详情 Drawer
- **THEN** 品牌、导航、主操作、选中页签和焦点 SHALL 使用黑白及中性灰 token
- **AND** 彩色 SHALL 仅用于已有成功、警告、错误等语义状态
- **AND** 模板参数与实例参数 SHALL 使用对齐的术语/内容阅读轴；高级参数展开 SHALL NOT 额外缩进
- **AND** 标量参数包括 0 SHALL 与参数名对齐，结构化值 SHALL 保留源码行结构

#### Scenario: Prioritize experiment relationships
- **WHEN** 用户阅读总览与运行摘要
- **THEN** 六步实验链路 SHALL 以连续序列组织；桌面与最近资源并列，移动纵向接续
- **AND** 运行摘要的评测指标 SHALL 比完成进度线具有更高视觉权重
- **AND** 日期和时间 SHALL 作为完整元数据单位阅读
