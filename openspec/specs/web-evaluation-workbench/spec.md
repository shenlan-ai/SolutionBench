# web-evaluation-workbench Specification

## Purpose
让本地部署用户无需命令行或手写配置文件，即可在 Web 中准备数据集、创建和复用评测资源、执行 Benchmark Plan、审核结果并导出决策证据。

## Requirements

### Requirement: Dataset creation and import

The Web application SHALL create a Dataset, upload a CSV, JSON, JSONL, or Parquet source, show the import preview and inferred fields, confirm the schema, and display the resulting DatasetVersion and Cases.

#### Scenario: User imports a valid file

- **WHEN** the user creates a Dataset and uploads a supported file
- **THEN** the Web SHALL show the preview, inferred schema, and case count before confirmation

#### Scenario: User confirms an import

- **WHEN** the user selects the ID field and confirms the reviewed schema
- **THEN** the Web SHALL create a DatasetVersion and make it available to the Plan builder

#### Scenario: Import fails validation

- **WHEN** the file or selected schema is invalid
- **THEN** the Web SHALL show field-level or API errors without losing the selected local file

### Requirement: Results and human review

The Web application SHALL present Run metrics, case-level output and errors, cost and latency, review progress, reviewer decisions, conflicts, adjudication, and decision-report export.

#### Scenario: User reviews failed cases

- **WHEN** a Run contains failed or uncertain cases
- **THEN** the user SHALL be able to filter or identify those cases and inspect input, reference output, normalized output, and error details

#### Scenario: User resolves a review conflict

- **WHEN** reviewers submit different verdicts and the session requires adjudication
- **THEN** the Web SHALL expose the conflict and allow an adjudicator to record the final verdict

#### Scenario: User exports a decision

- **WHEN** a Plan execution has a decision report
- **THEN** the Web SHALL provide deterministic JSON export and preserve the report identifier and content hash

### Requirement: Usable local-first interface

The Web application SHALL use task-focused navigation, explicit loading, empty, disabled, error, and success states, and SHALL remain usable on desktop and mobile-compatible widths without hiding primary actions. The interface SHALL use the Graphite Ledger visual system through `@shenlan/ui`, with shared neutral, accent, and semantic status tokens, Outfit for English interface copy, IBM Plex Mono for structured data, the project-hosted MiSans VF stack for Chinese, restrained Motion feedback, keyboard accessibility, and reduced-motion behavior.

#### Scenario: A request is pending

- **WHEN** a mutation or import is in progress
- **THEN** the relevant action SHALL show a pending state and SHALL prevent accidental duplicate submission

#### Scenario: A request fails

- **WHEN** an API request fails
- **THEN** the Web SHALL display an actionable error near the affected workflow

#### Scenario: Mobile layout

- **WHEN** the viewport is narrow
- **THEN** navigation, forms, tables, and primary actions SHALL remain reachable without horizontal page overflow

#### Scenario: Monochrome visual hierarchy

- **WHEN** a primary page is rendered
- **THEN** surfaces SHALL use paper, surface, and surface-subtle tokens
- **AND** the accent SHALL identify links, focus, selection, active navigation, and progress without becoming the dominant page color
- **AND** semantic colors SHALL identify known success, warning, and failure states

#### Scenario: Semantic exceptions

- **WHEN** a failure, cancellation, warning, or running state needs recognition
- **THEN** the Web MAY use a restrained semantic color without making it the page's dominant accent

#### Scenario: Tabs use Animate UI interaction

- **WHEN** the user changes a tab
- **THEN** the `@shenlan/ui` active indicator SHALL move with the contracted transition and the selected panel SHALL remain keyboard accessible
- **AND** the legacy scenario name SHALL be retained only for contract continuity

#### Scenario: User requests reduced motion

- **WHEN** the operating system or browser enables `prefers-reduced-motion`
- **THEN** non-essential movement SHALL be removed or reduced without hiding content or changing layout

#### Scenario: Interactive icon has a clear label

- **WHEN** a control is represented primarily by an icon
- **THEN** it SHALL expose an accessible name or a `@shenlan/ui` tooltip

### Requirement: Human-readable visible identifiers

The Web application SHALL prioritize names, versions, timestamps, states, and user-provided external identifiers in normal views. Technical resource identifiers, configuration hashes, environment hashes, and raw internal case identifiers SHALL NOT be rendered as primary user-facing labels.

#### Scenario: Run is displayed

- **WHEN** a Run is shown in a list or detail header
- **THEN** the Web SHALL show its Task, Dataset, Solution, status, and time rather than the internal Run ID

#### Scenario: Dataset and Plan are displayed

- **WHEN** a Dataset or Benchmark Plan is listed
- **THEN** the Web SHALL show its name, description, version, size, or date rather than the internal Database ID

#### Scenario: Technical detail is needed

- **WHEN** an advanced JSON editor or exported report is opened
- **THEN** technical identifiers MAY remain available in that explicit technical context

### Requirement: Component-library visual system

The Web application SHALL use the repository's component-library primitives for interactive controls, status display, tab navigation, progressive disclosure, and feedback so that equivalent actions and states share one visual and accessible behavior.

#### Scenario: Equivalent controls are visually consistent

- **WHEN** a user encounters buttons, selects, checkboxes, tabs, status badges, progress, or empty states
- **THEN** they SHALL use the shared component vocabulary rather than page-specific visual implementations

#### Scenario: Dense authoring stays scannable

- **WHEN** a user creates a Task, Solution Profile, Dataset, or Benchmark Plan
- **THEN** progressive-disclosure or overlay components SHALL keep the primary workspace scannable without hiding validation or required fields

#### Scenario: Responsive and accessible states

- **WHEN** a page is viewed on mobile or keyboard navigation is used
- **THEN** controls SHALL retain visible focus, readable labels, and non-overlapping responsive layout

### Requirement: 核心 Task 创建范围
The Web application SHALL present OCR, ASR, TTS, and text classification as the selectable Task kinds for new Tasks.

#### Scenario: 新建 Task
- **WHEN** the user opens the new Task form
- **THEN** the Task kind selector contains exactly OCR, ASR, TTS, and text classification

#### Scenario: 旧 Task 保持可读
- **WHEN** the workspace contains a Task kind outside the four core kinds
- **THEN** the Web MAY display its label without adding that kind to the creation selector

### Requirement: 核心评测目录
The EvaluationTemplate catalog SHALL identify the four task-specific automatic templates and the shared human-review template without presenting removed built-in methods.

#### Scenario: 浏览评测模板
- **WHEN** the user opens the EvaluationTemplate catalog
- **THEN** the built-in entries SHALL be limited to OCR, ASR, TTS, classification, and human review

#### Scenario: 创建 Plan
- **WHEN** the user configures EvaluationBindings for a Plan
- **THEN** the corresponding task-specific template and `human-review` SHALL be selectable

### Requirement: Neutral business workbench visual system

The Web application SHALL use the Graphite Ledger palette with cool neutral surfaces, near-black text, white content surfaces, a restrained cobalt accent, neutral borders, and semantic colors for status or validation. Colors SHALL come from shared tokens and SHALL not become decorative noise.

#### Scenario: Primary page uses neutral hierarchy

- **WHEN** a primary resource, detail, authoring, or result page is rendered
- **THEN** paper, surface, and surface-subtle SHALL dominate the layout
- **AND** near-black ink SHALL identify text hierarchy
- **AND** cobalt SHALL identify links, focus, selection, active navigation, and progress

#### Scenario: Semantic color has state meaning

- **WHEN** success, warning, error, running, or informational state is displayed
- **THEN** color SHALL be accompanied by a label or icon and SHALL NOT be the only state indicator

#### Scenario: Decorative effects are absent

- **WHEN** the user browses any primary page
- **THEN** the interface SHALL NOT use decorative gradients, glass effects, glow, or non-functional animation

### Requirement: Information-first SaaS composition
The Web application SHALL prioritize page structure, hierarchy, alignment, density, and data organization over decorative cards or oversized presentation.

#### Scenario: Index page uses list or table
- **WHEN** comparable resources such as Tasks, templates, datasets, Solutions, or Runs are listed
- **THEN** the page SHALL use a dense table or structured list with stable columns and one primary action

#### Scenario: Detail page uses readable main and metadata regions
- **WHEN** a resource detail or authoring form is displayed
- **THEN** the primary content SHALL occupy a readable main region and metadata or secondary settings SHALL be visually subordinate

#### Scenario: Cards are used only for independent boundaries
- **WHEN** a page section does not represent a modal, menu, repeated independent item, or independent tool
- **THEN** it SHALL use spacing and structural rules instead of a floating rounded card

### Requirement: Stable responsive and accessible rendering
The Web application SHALL remain usable at 375px, 768px, 1024px, and 1440px widths and at 200% text scaling without page-level horizontal overflow, clipped content, hidden primary actions, or incoherent overlap.

#### Scenario: Narrow viewport
- **WHEN** the viewport is 375px wide
- **THEN** navigation, page header, filters, tables, forms, and action areas SHALL collapse to a single usable column or internal scroll container

#### Scenario: Text scaling
- **WHEN** browser text scaling is increased to 200%
- **THEN** labels, values, controls, and status copy SHALL remain readable without loss or overlap

#### Scenario: Keyboard navigation
- **WHEN** the user navigates with a keyboard
- **THEN** focus SHALL be visible, skip navigation SHALL be available, and menus or dialogs SHALL manage focus without trapping it

#### Scenario: Reduced motion
- **WHEN** the user enables reduced motion
- **THEN** non-essential transitions SHALL be removed while interaction feedback and content visibility remain intact

### Requirement: Table-first resource catalogs
Resource directory pages SHALL use a table as the primary browsing and comparison surface, SHALL open details in a right-side drawer when the resource name is selected, and SHALL NOT place a persistent detail editor below the table.

#### Scenario: Open resource details
- **WHEN** a user selects the name of a Task, template, dataset, Solution, Plan, or Run
- **THEN** the details SHALL open in a right-side drawer without replacing the table with a detail page

#### Scenario: Create a resource
- **WHEN** a user starts creating a Task, template, dataset, Solution, or Plan
- **THEN** the creation form SHALL open in a right-side drawer

### Requirement: Row selection and bulk template exchange
Template tables SHALL support row selection and SHALL expose bulk actions for the selected rows.

#### Scenario: Select template rows
- **WHEN** one or more SolutionTemplate or EvaluationTemplate rows are selected
- **THEN** the table SHALL show the selected count and available bulk actions

#### Scenario: Export selected templates
- **WHEN** the user exports selected template rows
- **THEN** the Web SHALL download a JSON object or array containing only the selected templates

#### Scenario: Import multiple templates
- **WHEN** the user imports one or more JSON files containing template objects or arrays
- **THEN** the Web SHALL validate all definitions, report duplicates, and create importable revisions in one operation

### Requirement: Complete language switching
The Web application SHALL support Chinese and English UI languages and SHALL render all static interface copy, labels, states, errors, and actions in the selected language.

#### Scenario: Switch to English
- **WHEN** the user switches the interface language to English
- **THEN** navigation, page titles, table headers, forms, buttons, states, and errors SHALL use English consistently

#### Scenario: Switch back to Chinese
- **WHEN** the user switches the interface language back to Chinese
- **THEN** the same interface elements SHALL return to Chinese without reloading the page

### Requirement: Component-library-first implementation
The Web application SHALL use `@shenlan/ui` as the primary component library for interactive and data-display controls, including buttons, forms, selections, tables, drawers, dialogs, tabs, feedback and overlays. Compound capabilities not directly exported by the library SHALL be composed from its public primitives through shared application adapters.

#### Scenario: Table interaction
- **WHEN** a resource directory is rendered
- **THEN** the table and selection controls SHALL use `@shenlan/ui` components

#### Scenario: Drawer interaction
- **WHEN** details or authoring content opens
- **THEN** focus management, dismissal, scroll locking, and positioning SHALL be delegated to the `@shenlan/ui` sheet and dialog behavior

#### Scenario: Animate UI coverage
- **WHEN** `@shenlan/ui` provides a suitable button, field, tab, tooltip, progress or feedback component
- **THEN** the Web SHALL use that component instead of a duplicate legacy or page-specific implementation
- **AND** the legacy scenario name SHALL not describe a surviving Animate UI dependency

### Requirement: Responsive table-first catalogs

The Web application SHALL keep each resource table inside the available page width and SHALL preserve a readable primary column on narrow viewports.

#### Scenario: Mobile resource catalog

- **WHEN** a resource catalog is rendered below 620px
- **THEN** the table container SHALL NOT exceed the viewport width
- **AND** secondary comparison columns SHALL be hidden from the table row
- **AND** the resource name SHALL remain selectable to open details

#### Scenario: Desktop resource catalog

- **WHEN** a resource catalog is rendered at desktop width
- **THEN** all configured comparison columns SHALL remain visible

### Requirement: Mobile detail drawer

The Web application SHALL present detail and authoring drawers with enough width to preserve content hierarchy on narrow viewports.

#### Scenario: Open a mobile drawer

- **WHEN** a user opens a resource detail or creation drawer below 620px
- **THEN** the drawer SHALL fill the available viewport width and height
- **AND** the close control SHALL remain visible and operable

### Requirement: Complete static-interface language switching

The Web application SHALL render all static business terms, status copy, built-in catalog metadata, and interface actions in the selected language while preserving user-authored data verbatim.

#### Scenario: Chinese interface

- **WHEN** the selected language is Chinese
- **THEN** static interface copy SHALL NOT mix English business terms such as Task, Solution, Plan, Dataset, Case, or Run
- **AND** user-authored names and descriptions MAY remain in their original language

#### Scenario: English interface

- **WHEN** the selected language is English
- **THEN** navigation, page copy, table headers, states, actions, and built-in catalog metadata SHALL use English consistently

### Requirement: Routed drawer lifecycle

The Web application SHALL keep table context when a resource detail URL is opened directly and SHALL close that detail back to its catalog route.

#### Scenario: Close a direct detail URL

- **WHEN** a user opens a Task, SolutionTemplate, EvaluationTemplate, Solution, BenchmarkPlan, or Run detail URL directly
- **THEN** the resource detail SHALL render in the right-side drawer over its catalog
- **AND** closing the drawer SHALL navigate to the corresponding catalog route
- **AND** the drawer SHALL NOT reopen from the retained route state

### Requirement: Complete Plan authoring metadata

The Web application SHALL render a readable source and version for every selectable Solution in the Plan builder.

#### Scenario: Legacy Solution without template metadata

- **WHEN** a selectable Solution has no template ID or template version
- **THEN** the Plan builder SHALL show its Provider and Solution version
- **AND** the interface SHALL NOT render `undefined`

### Requirement: Workbench visual legibility

The Web application SHALL use a restrained, consistent workbench hierarchy with accessible contrast and predictable interaction affordances.

#### Scenario: Read table and helper text

- **WHEN** a resource catalog is rendered
- **THEN** normal and helper text SHALL meet at least a 4.5:1 contrast ratio against its background
- **AND** heading text SHALL NOT use viewport-based font sizing or negative letter spacing
- **AND** the main column SHALL expose a visible indication that selecting it opens details

#### Scenario: Refresh run data

- **WHEN** the user activates Refresh on the Runs page
- **THEN** the Web SHALL invalidate and reload Run data without requiring a page reload

### Requirement: Component-library search and selection controls

The Web application SHALL render every visible search and selection control with `@shenlan/ui` components and SHALL NOT expose a visible native select or search input.

#### Scenario: Filter a resource catalog

- **WHEN** a catalog exposes a search field or a selection filter
- **THEN** the control SHALL use the shared search adapter or `@shenlan/ui` select
- **AND** keyboard focus, option navigation, and clearing SHALL be handled by the target-library control or its shared adapter

#### Scenario: Author and review resources

- **WHEN** a user opens a creation drawer or a review form
- **THEN** every visible dropdown SHALL use the `@shenlan/ui` select anatomy

### Requirement: Calm workbench line hierarchy

The Web application SHALL reserve horizontal rules for structural section boundaries and SHALL NOT use row borders to separate every resource record.

#### Scenario: Browse a resource table

- **WHEN** a resource catalog renders rows
- **THEN** the page header and table rows SHALL NOT use separator borders
- **AND** rows SHALL remain distinguishable through alignment, spacing, and hover state

#### Scenario: Inspect a review table

- **WHEN** long input or output text is rendered
- **THEN** the review table SHALL preserve stable action-column widths
- **AND** long text SHALL be constrained without breaking dropdown labels

### Requirement: Primary workbench visual rhythm

主工作台 SHALL 在桌面和移动视口保持清晰、紧凑且一致的 Graphite Ledger 视觉节奏，页面只显示一个主要标题区域和一组主操作。

#### Scenario: Render a primary route

- **WHEN** 用户打开任一主要资源目录或结果页面
- **THEN** 页面标题、说明、计数、筛选和主操作 SHALL 按稳定层级排列
- **AND** 活动表面、文字、图标和有效边框 SHALL 使用共享中性、强调和语义 token
- **AND** 页面 SHALL 不产生横向溢出、控件裁切或文字重叠

#### Scenario: View at desktop and mobile widths

- **WHEN** 页面在 1440px、1100px、960px、375px 或 320px 渲染
- **THEN** 桌面导航 SHALL 保持稳定宽度和可扫描分组
- **AND** 移动导航 SHALL 通过明确按钮打开和关闭
- **AND** 主操作和清除操作 SHALL 保持至少 32px 的可点击高度

### Requirement: Browser title follows route and language

浏览器标题 SHALL 随当前路由和界面语言更新，并使用可识别的本地化页面名称。

#### Scenario: Navigate to a route

- **WHEN** 用户打开 Overview、Tasks、SolutionTemplates、EvaluationTemplates、Datasets、Solutions、Plans 或 Runs
- **THEN** 浏览器标题 SHALL 包含当前本地化页面名称和 `SolutionBench`

#### Scenario: Switch language

- **WHEN** 用户切换界面语言
- **THEN** 浏览器标题和 `html.lang` SHALL 立即使用新语言

### Requirement: Information-first copy restraint

The Web workbench SHALL prefer headings, labels, counts, state, and empty-state actions over repetitive fixed descriptions. Remaining descriptions SHALL add operational meaning rather than restate the page structure.

#### Scenario: Browse a resource catalog

- **WHEN** a resource catalog renders
- **THEN** the page SHALL show the title, count, filters, table headers, and rows as the primary information
- **AND** redundant catalog explanations SHALL not be rendered below the section title

#### Scenario: Explain a risky operation

- **WHEN** an operation can affect immutable history, compatibility, validation, or destructive state
- **THEN** the Web SHALL retain a concise explanation near the affected action or result

### Requirement: Narrow desktop and tablet composition

The Web workbench SHALL preserve a readable composition from wide desktop down to tablet and phone widths by reflowing page headers, filters, sections, tables, and drawers before content clips or overlaps.

#### Scenario: View a primary route at 1100px, 960px, and 768px

- **WHEN** a primary route renders at these widths
- **THEN** the page heading and actions SHALL remain in the visible viewport
- **AND** filters SHALL wrap into stable rows
- **AND** table scrolling SHALL remain internal to the table shell

#### Scenario: View a detail or authoring view at 620px and below

- **WHEN** a detail or authoring Drawer renders on a phone or narrow tablet
- **THEN** the dialog SHALL use the available viewport width
- **AND** the close action SHALL remain outside the scroll content
- **AND** no control SHALL overlap another control

### Requirement: Web catalogs do not hide resources beyond the first page
资源目录 SHALL 跟随 API 游标或使用服务端过滤；请求资源不在当前目录页时，详情 SHALL 按 ID 独立加载。

#### Scenario: Open an older Run
- **WHEN** 用户打开不在目录第一页中的 Run 详情 URL
- **THEN** 详情 SHALL 独立加载该 Run

### Requirement: Terminal Run events invalidate dependent queries
Web SHALL 在终态事件后刷新全部可见 Run 证据，并停止轮询已完成的 Run。

#### Scenario: Terminal event arrives
- **WHEN** 收到 `run.succeeded`、`run.failed` 或 `run.cancelled`
- **THEN** Run、结果、指标、评审和 PlanExecution 查询 SHALL 失效刷新，活动轮询 SHALL 停止

### Requirement: Decision evidence is usable in the Web
Web SHALL 在计划执行详情展示候选资格、约束理由、Pareto、指标、置信区间、样本不足状态和具体 Run 证据链接。

#### Scenario: 用户查看完成的比较
- **WHEN** 计划执行已完成并存在决策报告
- **THEN** 用户 SHALL 在当前详情中比较候选并查看淘汰理由和来源运行

#### Scenario: 移动端比较长约束理由
- **WHEN** 用户在 375px 或 320px 宽度查看中英文决策报告
- **THEN** 候选资格、约束理由和置信区间 SHALL 在共享表格摘要内完整换行，不被主字段的单行截断规则裁切

### Requirement: Public workflow navigation

Web SHALL 提供模板、Dataset、Task、Solution、Plan 和 Run 资源目录；执行、报告和评审 SHALL 在相关 Plan/Run 结果中访问。

#### Scenario: User opens navigation

- **WHEN** 渲染导航
- **THEN** Web SHALL NOT 显示 Provider、Stage Kit、Rubric、通用模板或独立评审入口

#### Scenario: User follows the recommended workflow

- **WHEN** 完成推荐流程
- **THEN** Web SHALL 引导 Dataset → Task → SolutionTemplate → Solution → EvaluationTemplate → Plan → 执行 → 结果

### Requirement: Task contract authoring

Web SHALL 创建和修订仅包含输入、输出、参考、资产和校验契约的 Task，不暴露指标或 evaluator 字段。

#### Scenario: User creates a Task

- **WHEN** 用户填写有效契约
- **THEN** Web SHALL 校验并创建不可变 TaskRevision

#### Scenario: User needs to define evaluation

- **WHEN** 用户在 Task 中需要选择指标或阈值
- **THEN** Web SHALL 引导 EvaluationTemplate 和 Plan，不向 Task 添加字段

### Requirement: Typed template and instance authoring

Web SHALL 发现类型化模板、校验参数、预览 Solution/EvaluationBinding 并仅保存不可变公开资源版本。

#### Scenario: User instantiates a SolutionTemplate

- **WHEN** 选择 TaskRevision 和有效模板参数
- **THEN** Web SHALL 展示解析后的非 Secret 配置并创建 Solution revision

#### Scenario: User configures an EvaluationTemplate

- **WHEN** 为 Plan 选择评测模板
- **THEN** Web SHALL 展示必要字段、指标、参数、阈值及兼容错误，不创建 Rubric 或 Policy 资源

### Requirement: Plan builder with evaluation bindings

Web SHALL 从资源版本、EvaluationBinding 和执行参数创建 Plan，并在执行前展示兼容性校验。

#### Scenario: User adds evaluations

- **WHEN** 用户添加和参数化评测模板
- **THEN** Web SHALL 在创建前展示指标、阈值、权重、切片和血缘

#### Scenario: Plan is created

- **WHEN** 所有引用与 binding 有效
- **THEN** Web SHALL 保存快照并提供派生 Run 矩阵

#### Scenario: Plan has incompatible resources

- **WHEN** 资源或 binding 不兼容
- **THEN** Web SHALL 阻止执行并标识受影响版本或 binding

### Requirement: Execution and result access

Web SHALL 展示 PlanExecution 进度、Run 成员、Case 结果、指标、报告和评审，保持创建资源不可变。

#### Scenario: Plan execution runs

- **WHEN** 用户开始 PlanExecution
- **THEN** Web SHALL 展示该执行的进度、失败、指标、报告和评审入口

#### Scenario: User inspects a metric

- **WHEN** 打开指标结果
- **THEN** Web SHALL 展示定义、血缘、聚合、切片和贡献 Case

### Requirement: Legacy workflow migration in Web

Web SHALL 识别旧公共资源和 Task 指标配置的迁移需求。

#### Scenario: Legacy resource is opened

- **WHEN** 打开旧资源
- **THEN** Web SHALL 展示只读迁移视图，并引导新资源流程

#### Scenario: Legacy mutation is attempted

- **WHEN** 尝试修改旧资源
- **THEN** Web SHALL 阻止变更并提供迁移动作

### Requirement: Human review configuration and publication UI

Web SHALL 在 EvaluationTemplate/EvaluationBinding 及 PlanExecution 或 Run 结果上下文配置人工评审、采集结构化输出并发布派生 DatasetVersion，不新增独立评审导航。

#### Scenario: Input-only dataset filters methods

- **WHEN** 从没有参考输出的 DatasetVersion 创建 Plan
- **THEN** Web SHALL 隐藏或禁用参考策略不兼容的方法

#### Scenario: Review form uses template Schema

- **WHEN** 从结果上下文打开评审项
- **THEN** Web SHALL 按输出 Schema 展示输入并拒绝无效提交

#### Scenario: User publishes completed review

- **WHEN** 会话已完成且允许发布
- **THEN** Web SHALL 展示派生版本血缘及参考数据

#### Scenario: Primary navigation is inspected

- **WHEN** 渲染主导航
- **THEN** Web SHALL NOT 展示独立 human-review 或 Review 区域

### Requirement: SolutionTemplate catalog management

Web 的 SolutionTemplate 目录及详情页 SHALL 展示所有内置与用户模板版本，允许查看身份、类型、来源、参数定义与执行 Manifest；页面 SHALL 提供模板创建、单模板 JSON 导入与导出，且 SHALL NOT 在这些页面创建 Solution 实例。

#### Scenario: Browse templates

- **WHEN** 用户搜索、按类型筛选或选择模板版本
- **THEN** 目录 SHALL 显示匹配项，详情 SHALL 显示对应版本的参数和 Manifest，并在空结果或加载失败时显示明确状态

#### Scenario: Create or import template

- **WHEN** 用户填写模板定义或选择单个有效的 JSON 模板文件并确认
- **THEN** Web SHALL 使用相同的模板创建校验及版本持久化接口，成功后刷新目录；重复 `(id, version)` 或无效定义 SHALL 显示错误且不覆盖既有模板

#### Scenario: Export template

- **WHEN** 用户导出一个内置或用户模板版本
- **THEN** Web SHALL 下载仅包含可重用的模板定义字段的 JSON 文件，不包含服务端来源、内容 Hash、时间戳或运行结果；文件 SHALL 可重新导入为模板定义

#### Scenario: Navigate to Solution authoring

- **WHEN** 用户从 SolutionTemplate 目录或详情浏览模板
- **THEN** 页面 SHALL NOT 展示 Task 绑定、参数实例化或创建 Solution 表单；Solution 实例创建仍可在 Solution 页面完成

### Requirement: Template detail drawer composition

模板详情 SHALL 以单条工具栏展示身份，参数 SHALL 使用两列行而非多列卡片。

#### Scenario: Open a SolutionTemplate detail

- **WHEN** 打开 SolutionTemplate 详情
- **THEN** 正文 SHALL 不重复名称/类型/版本栅格；工具栏 SHALL 展示来源、`manifest.provider`、修订、参数数和导出

#### Scenario: Read template parameters

- **WHEN** 模板包含参数
- **THEN** 行 SHALL 在前列展示名称、类型和必填状态，后列展示说明与默认值；Solution 参数 SHALL 分基础和高级

#### Scenario: Render a parameter list on a narrow viewport

- **WHEN** Drawer 宽度不超过 620px
- **THEN** 参数行 SHALL 折叠单列且不裁切或重叠

### Requirement: SolutionTemplate UI uses Manifest Provider

Web 模板目录、详情、筛选和创建 SHALL 仅依赖 `manifest.provider` 表达执行类型。

#### Scenario: Render a SolutionTemplate

- **WHEN** 渲染模板行或详情
- **THEN** 标签和筛选 SHALL 使用 `manifest.provider`

#### Scenario: Create or import a SolutionTemplate

- **WHEN** 创建或导入模板
- **THEN** 定义 SHALL 包含 `manifest.provider`，不含顶层 `kind`

### Requirement: Solution instance parameter detail

Web Solution 目录和详情 SHALL 展示来源模板、目标任务、解析参数与固定配置，不用 Hash 或内部标识代替业务信息；详情 SHALL 使用身份摘要和参数/执行配置页签。

#### Scenario: Open a Solution created from a template

- **WHEN** 打开含 `resolved_parameters` 的 Solution
- **THEN** 摘要 SHALL 展示模板名/版本与 Task revision，默认参数页签 SHALL 展示每个解析值，配置页签 SHALL 可检查固化配置

#### Scenario: Open a legacy Solution without parameter snapshot

- **WHEN** 打开没有参数快照的历史实例
- **THEN** Drawer SHALL 明确未记录参数，并展示 `manifest.config`

#### Scenario: Browse the Solution catalog

- **WHEN** 渲染 Solution 目录
- **THEN** 标签 SHALL 为方案、目标任务、来源模板和固化时间，不展示内部 Hash 或 ID

### Requirement: Consistent visual entry points for evaluation workflow

评测工作流的所有主页面 SHALL 使用统一页面标题、区块、目录与右侧 Drawer 入口，使用户可以从数据、Task、Solution、Plan 到 Run 维持稳定的视觉认知和操作位置。

#### Scenario: Move across primary resource pages

- **WHEN** 用户在主导航切换资源目录或打开资源详情
- **THEN** 页面 SHALL 保持统一的标题/说明/主动作位置
- **AND** 资源目录 SHALL 继续以表格为主并从右侧打开详情
- **AND** 视觉改版 SHALL NOT 改变现有资源流程、路由或保存语义

### Requirement: Guided evaluation workflow
Web SHALL 按公开资源目录引导用户准备数据集、定义 Task 数据契约、实例化 Solution、配置 BenchmarkPlan、执行并审核运行证据。

#### Scenario: 环境缺少资源
- **WHEN** 当前目录没有 Task、Solution 或 BenchmarkPlan
- **THEN** Web SHALL 显示该目录对应的创建入口及本地化空态

#### Scenario: 创建前置资源
- **WHEN** 用户创建 Task、Solution 或 BenchmarkPlan
- **THEN** 对应目录 SHALL 刷新，资源 SHALL 可用于后续计划创建

#### Scenario: 复用资源始终可访问
- **WHEN** 用户切换资源目录
- **THEN** SolutionTemplate、EvaluationTemplate 与 Dataset SHALL 保持独立入口

### Requirement: Two-level workspace navigation
Web SHALL 按复用资源、用户资源与实验资源分组提供全局目录导航；Task SHALL 作为独立数据契约目录，所有资源详情 SHALL 使用对应 URL 与 Drawer。导航 SHALL 在桌面和移动端保持可读。

#### Scenario: 用户选择 Task
- **WHEN** 用户点击 Task 目录中的资源
- **THEN** Web SHALL 打开该 Task 的详情 Drawer 并写入详情 URL

#### Scenario: 用户返回目录
- **WHEN** 用户关闭资源详情
- **THEN** Web SHALL 返回对应目录，全局导航 SHALL 保持可用

#### Scenario: 调整窗口宽度
- **WHEN** 桌面窗口宽度改变或进入移动断点
- **THEN** 导航 SHALL 避免横向滚动、标签裁切和控件重叠

### Requirement: Page-level information hierarchy
Web SHALL 先展示资源名称、当前状态与主要操作，再通过结构化区域或渐进展开显示次要配置和技术细节。Task SHALL 只定义数据契约，评测与评审 SHALL 通过计划和运行证据组织。

#### Scenario: 总览保持只读
- **WHEN** 用户打开总览
- **THEN** Web SHALL 展示资源统计与最近活动，详情入口 SHALL 指向具体资源

#### Scenario: 查看 Task 定义
- **WHEN** 用户打开 Task 详情
- **THEN** Web SHALL 展示输入、输出、参考数据、资产 Schema 和关联资源，不添加评测策略编辑

#### Scenario: 密集创建表单
- **WHEN** 用户创建 Solution、BenchmarkPlan、Dataset 或 Task
- **THEN** 可选高级参数 SHALL 使用渐进展开，提交操作 SHALL 保持可发现

#### Scenario: 空资源目录
- **WHEN** 计划、运行、版本或评审没有数据
- **THEN** 空态 SHALL 紧凑并提供适当的后续操作或说明

#### Scenario: 评审属于运行证据
- **WHEN** 用户查看包含 human-review 的运行
- **THEN** 结果区域 SHALL 展示评审进度、冲突和裁决，不建立独立 Task 评审页面

#### Scenario: 查看结构化结果
- **WHEN** 用户检查输出、usage、成本或事件
- **THEN** 常见字段 SHALL 结构化显示，重复事件 SHALL 合并，原始 JSON SHALL 只进入适当的技术细节区域

#### Scenario: 桌面与移动布局
- **WHEN** 用户连续调整窗口宽度
- **THEN** 列 SHALL 按确定的断点收缩，不产生页面横向溢出

### Requirement: Task editor unsaved draft protection
任务编辑器 SHALL 在有未保存修改时保护草稿，离开确认 SHALL 使用现有弹窗组件并提供“保存并离开”“放弃修改”。草稿 SHALL 不写入浏览器持久化存储，只有明确保存才写入服务端新修订。

#### Scenario: Close or cancel a dirty task editor
- **WHEN** 已修改任务名称或数据契约并点击关闭、取消、遮罩或按 Escape
- **THEN** SHALL 保留侧栏和当前草稿并询问是否放弃修改
- **AND** 选择保存并离开 SHALL 保存新修订成功后返回目录，选择放弃修改 SHALL 返回任务目录且不发送写请求

#### Scenario: Navigate away with unsaved changes
- **WHEN** 有未保存任务修改时进行站内路由切换或浏览器前进后退
- **THEN** SHALL 先显示相同离开确认，保存并离开 SHALL 保存新修订后继续原导航，放弃 SHALL 继续原导航且不保存

#### Scenario: Save from the leave confirmation
- **WHEN** 在离开确认中选择保存并离开
- **THEN** SHALL 校验并保存当前完整草稿，保存中禁止重复保存、放弃及关闭确认
- **AND** 校验或请求失败 SHALL 在确认内显示错误，保留原路由和草稿，允许重试或按 Escape 返回修改
- **AND** 成功 SHALL 只保存一个新修订，不先跳转新修订页而覆盖原导航目的地

#### Scenario: Close a clean or restored task editor
- **WHEN** 未修改任务配置，或修改后恢复原配置
- **THEN** SHALL 直接离开，不显示放弃确认

#### Scenario: Save settles before leaving
- **WHEN** 任务成功保存并打开新修订
- **THEN** SHALL 不显示离开确认
- **AND** 保存失败 SHALL 保留草稿且继续提供离开保护

#### Scenario: Refresh or close the browser
- **WHEN** 有未保存任务修改时刷新页面或关闭浏览器
- **THEN** SHALL 使用浏览器原生离开提示，文案由浏览器决定

#### Scenario: Cancel the confirmation itself
- **WHEN** 未在保存中且离开确认中按 Escape
- **THEN** SHALL 只关闭确认，不关闭任务侧栏，并返回触发前的焦点

### Requirement: Resource saves require an actual draft change
已有 Task、Dataset、SolutionTemplate、EvaluationTemplate、Solution 与 BenchmarkPlan 编辑器 SHALL 在当前草稿与打开时的初始草稿相同时禁用保存；SHALL 同时防止表单提交绕过禁用状态。新建资源流程 SHALL 保持原有创建与校验规则。

#### Scenario: Open an existing resource without changes
- **WHEN** 打开任一已有资源编辑器并进入最后一步，未改变任何配置
- **THEN** 保存 SHALL 禁用，自动生成的新修订 ID 或版本 SHALL 不算用户修改
- **AND** 上一步、下一步、模式与业务页签切换 SHALL 仍然可用

#### Scenario: Change and restore a draft
- **WHEN** 修改名称、参数或任一步配置
- **THEN** 保存 SHALL 在满足原有必填条件时启用
- **AND** 恢复原内容 SHALL 再次禁用；JSON 仅缩进与对象键顺序变化 SHALL 不构成修改

#### Scenario: Save fails or succeeds in the same editor
- **WHEN** 修改后的资源保存失败
- **THEN** SHALL 保留草稿并允许重试
- **AND** Dataset 在原编辑器成功保存后 SHALL 以刚保存配置作为新基准并禁用保存，再修改 SHALL 重新启用

#### Scenario: Preserve task save and leave
- **WHEN** 已修改任务并选择保存并离开
- **THEN** SHALL 沿用第 01 项保存并离开的真实保存与原导航行为，不因普通保存禁用逻辑而受阻

### Requirement: Overview recent plans use creation time
总览最近计划 SHALL 按 created_at 对完整计划列表按时间倒序后取前 4 项，不依赖 API 返回顺序；SHALL 保留原计划详情链接与列表数据，不修改共享缓存中的计划顺序。

#### Scenario: API returns plans out of order
- **WHEN** 总览收到超过 4 项、按名称或其他顺序返回的计划
- **THEN** 最近计划 SHALL 展示创建时间最新的 4 项，最新项在首位
- **AND** SHALL 按时间值比较不同时区时间，不按时间字符串字典序比较

#### Scenario: Equal or unknown creation times
- **WHEN** 多个计划创建时间相同或存在缺失/不可解析时间
- **THEN** 相同时间 SHALL 保持原相对顺序，未知时间 SHALL 排在已知时间之后
- **AND** 不足 4 项 SHALL 全部展示，未知时间显示“—”，空列表 SHALL 保留原有空态

#### Scenario: Open a recent plan
- **WHEN** 点击排序后的某一最近计划
- **THEN** SHALL 打开该行的计划详情右侧编辑栏，URL 标识该行计划
- **AND** 查看全部 SHALL 保持原目录入口，不因总览展示排序改变目录数据顺序

### Requirement: Run completion is separate from call success
运行详情 SHALL 为完成百分比与进度条提供明确可见的“完成进度”标签和无障碍名称；SHALL 保持独立系统执行成功率及成功/失败统计，不使用完成比例替代成功率或用户指标。运行目录 SHALL 标明个案比值是已完成数，并将流程状态称为“运行状态”。说明 SHALL 使用共享问号提示，不新增说明小字。

#### Scenario: Completed run with failed calls
- **WHEN** Run 状态为 succeeded 且全部个案调用失败
- **THEN** 完成进度 SHALL 显示 100%，系统执行成功率 SHALL 显示 0%，成功/失败 SHALL 与接口一致，流程状态仍显示已完成
- **AND** 完成进度与状态标签旁的问号 SHALL 解释流程完成不代表调用成功或答案正确，支持悬停、键盘聚焦及 Escape 关闭

#### Scenario: Running, empty or interrupted run
- **WHEN** 运行部分完成、排队、总个案为零、失败或取消
- **THEN** 完成进度 SHALL 由 completed_cases 与 total_cases 计算，零个案显示 0% 且无非法数值；未处理个案 SHALL 不被计作失败
- **AND** 无系统成功率时 SHALL 保留破折号；运行状态更新后 SHALL 刷新完成进度和系统统计，不通过状态强行将进度设为 100%

#### Scenario: Preserve result navigation and metrics
- **WHEN** 用户查看中英文桌面列表、打开并关闭运行详情或切换个案结果
- **THEN** SHALL 保留既有右侧栏路由、原始统计值、自定义指标、取消与报告动作，不发生页面横向溢出
- **AND** SHALL 不新增 API 写请求、后端统计规则或外部评测调用

### Requirement: Resource detail links expose resolution states
Task、Dataset、SolutionTemplate、EvaluationTemplate、Solution、BenchmarkPlan 与 Run 的详情路由 SHALL 在同一右侧栏内区分加载、资源不存在、加载失败和已就绪；URL 含资源 ID 时 SHALL 不静默显示目录而隐藏反馈。核心状态 SHALL 可见，次级解释 SHALL 使用共享问号。

#### Scenario: Resolve a direct detail link
- **WHEN** 用户直接进入、刷新或通过历史恢复详情链接，且资源尚未在目录缓存中
- **THEN** SHALL 显示正在加载资源，读取对应详情；成功后 SHALL 在同一右侧栏显示原编辑器或运行结果
- **AND** SHALL 不因目录尚未加载或未包含资源而提前声称不存在，不展示其他 ID 的过期数据

#### Scenario: Resource is missing or unavailable
- **WHEN** 详情接口返回 404
- **THEN** SHALL 显示资源不存在；网络失败、权限拒绝、5xx 或响应身份不匹配 SHALL 显示加载失败而非不存在
- **AND** SHALL 提供重试及返回目录，重试中 SHALL 显示加载并阻止重复重试，不泄露内部服务错误

#### Scenario: Resolve a versioned template
- **WHEN** 路由指定模板 id@version，目录缓存中不存在该具体版本
- **THEN** SHALL 使用既有模板详情接口的 version 参数读取，并校验返回标识与版本
- **AND** 版本不存在 SHALL 不回退到其他版本；无版本历史链接 SHALL 继续兼容既有匹配行为

#### Scenario: Leave a pending or failed detail
- **WHEN** 用户通过关闭、Escape 或返回目录离开尚未就绪的详情，或改为另一个资源链接
- **THEN** SHALL 保留正确目录 URL 与键盘可访问性；旧请求晚到 SHALL 不重新打开侧栏或覆盖新资源
- **AND** 正常详情中的未修改保存、任务草稿保护与运行完成/成功率表达 SHALL 保持已批准行为，不新增 API 写请求

### Requirement: Resource catalogs expose SlTable native search and filters

Task, SolutionTemplate, EvaluationTemplate, Dataset, Solution, Plan, Schedule and Run catalogs SHALL expose their searchable and structured filters through `SlTable`'s native toolbar.

#### Scenario: Search a resource catalog

- **WHEN** the user searches a resource catalog
- **THEN** the query SHALL match the catalog-specific name, description, type, provider, state, labels or other explicitly searchable values
- **AND** the resulting table SHALL update without an API write request or page reload

#### Scenario: Filter a resource catalog

- **WHEN** a catalog has typed fields such as task kind, template method, provider, status, task or schedule state
- **THEN** those fields SHALL be available as native table filter definitions
- **AND** applying or clearing conditions SHALL update only the table result and preserve unrelated page state

### Requirement: Dataset detail tables use SlTable

Dataset version cases and import previews SHALL use `SlTable` while preserving generated columns, reference and slice values, the current preview row limit and long-value access.

#### Scenario: Inspect dataset cases

- **WHEN** a DatasetVersion contains Cases
- **THEN** the Case table SHALL use native search, sorting and pagination
- **AND** dynamic input columns, reference output and slices SHALL remain readable and available

#### Scenario: Preview an import

- **WHEN** an import session has preview rows
- **THEN** the preview SHALL use `SlTable` with at most eight rows
- **AND** the preview SHALL not add pagination when all preview rows fit on one page

### Requirement: Result and review tables use SlTable

Run case results, review items and decision evidence SHALL use `SlTable` native controls without losing editing, adjudication, evidence navigation or failure information.

#### Scenario: Review and filter review items

- **WHEN** the user searches, filters or sorts review items
- **THEN** editable verdict, score, reviewer, notes, output fields and adjudication controls SHALL remain operable
- **AND** mutation errors SHALL remain visible in the table

#### Scenario: Inspect run and decision evidence

- **WHEN** a Run result or decision report renders case and candidate rows
- **THEN** the table SHALL support native search, sorting and filters where configured
- **AND** long input, output, eligibility reason and confidence interval content SHALL remain contained or scrollable inside the table surface

### Requirement: Structured editors use conventional fields without hiding drafts

Structured object, array, parameter, metric and mapping editors SHALL use conventional labeled field forms with shared `@shenlan/ui` controls and collapsible item panels. They SHALL NOT use `SlTable`, raw tables or nested tables as their editing layout, and unsaved content SHALL remain available while items expand, collapse, add, remove or reorder.

#### Scenario: Edit a structured value

- **WHEN** the user edits a field name, type, value, parameter, metric or nested object
- **THEN** the editor SHALL render conventional fields in the current collapsible item panel
- **AND** add, remove and reorder actions SHALL retain their current behavior
- **AND** the editor SHALL NOT render a table inside another table

#### Scenario: Add a draft row

- **WHEN** the user appends a new field or metric item
- **THEN** the draft item SHALL remain visible, focusable and possibly expanded
- **AND** collapsing a different item SHALL NOT remove or reset the draft
- **AND** validation errors SHALL remain associated with their visible field

### Requirement: Template parameters and metrics use collapsible field bubbles

Solution 模板参数编辑器和评测模板指标配置 SHALL 使用常规字段表单。每个模板参数或指标 SHALL 对应一个可折叠气泡或面板；一个指标对应一个气泡，不得把整组指标压成表格行或单个大表格。

#### Scenario: Edit Solution template parameters

- **WHEN** 用户展开一个 Solution 模板参数
- **THEN** 气泡内 SHALL 按阅读顺序显示名称、类型、必填状态、默认值、说明和适用的高级字段
- **AND** 用户 SHALL 能在不离开当前页面的情况下新增、删除、排序、展开和收起参数
- **AND** 未保存参数 SHALL 不因其他气泡收起而丢失

#### Scenario: Configure evaluation template metrics

- **WHEN** 用户打开评测模板指标配置
- **THEN** 每个指标 SHALL 拥有独立的可折叠气泡
- **AND** 气泡摘要 SHALL 显示可扫描的指标名称、方法、权重或阈值状态
- **AND** 展开内容 SHALL 使用常规表单字段承载指标方法、参数、阈值、切片和说明
- **AND** 页面 SHALL NOT 使用表格或表格嵌套来布局指标配置

#### Scenario: Switch pages with unsaved template edits

- **WHEN** 用户在模板配置存在未保存修改时请求切换侧边栏页签或关闭编辑器
- **THEN** 宿主与远程 SHALL 保留既有草稿保护选择
- **AND** 选择继续编辑 SHALL 保留当前气泡展开状态和字段内容
- **AND** 选择放弃修改 SHALL 继续原本请求的导航
