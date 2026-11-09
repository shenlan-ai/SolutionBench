# Design

## Context

见proposal.md。Field只区分wide，业务方法模板/名称直接排在单列grid；通用结构化标量的输入列使用伸缩比例，数值也被拉满。form-grid固定等分且多处名称强制wide，ParameterFields另有两列grid。人工评审与导入存在直接label控件。

## Goals / Non-Goals

**Goals:** 共享语义宽度、适应实际容器的相关字段行，覆盖六类资源创建编辑、结构化配置、模板参数、导入与评审输入。

**Non-Goals:** 无API、数据、校验语义、基础组件替换、依赖、自动化测试或备份变更。不压缩公式/JSON，不修改只读模板参数的文档式行布局。

## Decisions

- Field添加width意图compact/standard/long/full；标准最大28rem、标准选择24rem、紧凑10rem、长40rem、完整无上限。wide只负责跨行；名称可使用长宽但不强制跨行。排版与值长度分离，避免输入跳变。
- Schema数据类型、参数类型及HTTP方法显式使用compact；模板枚举的全部选项为1–12个ASCII可打印字符时使用compact，否则使用standard。判断依据是完整选项集，不依据当前选项或输入内容，长枚举不被机械压缩。
- 共享form-grid和可编辑parameter-grid使用可换行flex，标准字段最小意图16rem、长字段24rem、紧凑字段10rem，整体不超过容器；窄容器按可用宽度换行，320px单列。避免仅以页面断点判断抽屉内空间。
- 模板/方法名称及任务/数据引用添加明确字段行；基础信息名称/版本并排。通用StructuredValueEditor为数值、枚举、文本和多行标量标记类型，输入宽度依类型约束；对象/列表/代码保留全宽。
- 直接渲染的评审输入与筛选复用共享宽度token，但不把表格列变成卡片。全行Accordion是结构边界而非短值输入，保持44px整行行为。
- 控件来源继续为Animate UI Input/Textarea/Button，HeroUI Select/Table/Drawer/Checkbox；仅新增语义排版，沿用现有焦点与转场。
- 已实际查看GOV.UK Text input的appropriately-sized/fixed/fluid说明（https://design-system.service.gov.uk/components/text-input/）及Carbon Form页面和Formatting区域（https://carbondesignsystem.com/components/form/usage/）。采用按预期内容宽度、标签在上与相关字段分组的思路，不复制其主题。保留原展开/步骤转场，无新动画。

备选：全局给input固定宽会压缩公式和表格；逐页硬编码宽度易漂移；仅max-width不调整行分组仍有过多独占行，故使用共享尺寸+业务分组。

## Risks / Trade-offs

- 长名称与英文选项截断 → 保留可编辑完整值、成熟Select弹层与合理最小宽度，实际检查中英长标签。
- 旧CSS覆写 → 共享规则集中在主题末尾，实查几何与焦点，不改变字体或隐藏溢出。
- 容器不足 → 可换行最小基准，不使用固定最小宽度撑破320px。

## Validation

用户要求检查全项目；源码审计覆盖所有业务表单，浏览器抽查计划、任务、两类模板、方案、数据集导入与现有评审。运行开发CLI build/lint/validate；按上级约束不新增/运行自动化测试，verify包含测试故不执行。如实记录未覆盖状态。
