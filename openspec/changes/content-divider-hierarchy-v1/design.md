# Design

## Context

见 proposal.md。共享 EditorSection、WorkbenchSection、business-binding 与 metric-definition 已提供业务分组；现有细线混用、部分参数使用独立外框。复用这些语义结构，用共享主题规则统一权重，不增加交互组件或依赖。用户本次请求授权本视觉变更；目录无行线与模式正文直连约定继续保持。

## Goals / Non-Goals

**Goals:** 主分界2px #525252，普通分界1px #d4d4d4，均无缩进和负边距；标题和16–24px间距配合线条表达层级。

**Non-Goals:** 不更改表格行线、页面标题、接口、公式语义、保存、折叠或五步导航；不在单个字段间加线，不新增备份和业务数据。

## Decisions

| 位置 | 主分界 | 普通分界 |
| --- | --- | --- |
| 六类资源创建与编辑 | 相邻 EditorSection、创建计划的步骤与摘要 | 任务输入/输出 Schema，参数定义，结构化对象子组 |
| 计划评测配置 | 每个评测方法的开头 | 方法内各指标与高级配置 |
| 任务、数据集、计划、评测模板详情 | WorkbenchSection章节 | 任务契约、评测绑定和指标明细 |
| 方案模板和方案参数详情 | 基础参数与高级参数组 | 各参数行 |
| 运行结果摘要 | 有效计算与覆盖章节 | 各指标的覆盖与计算明细 |

首个编辑章节不凭空加线；在同一可视化面板里直接开始的单一步骤无额外横线，计划方法自身的粗线区分每个方法。主、次分界使用共享CSS变量与已有语义类，替换原有相同边界而非追加一条线。原字段控件边框与表格无行线保持不变。普通CSS border承担章节装饰，现有HeroUI/Animate UI/Radix控件继续承担交互，不手写新控件。

参考：已查看 HeroUI Separator（https://heroui.com/en/docs/react/components/separator）和 shadcn Accordion（https://ui.shadcn.com/docs/components/base/accordion）；迁移内容宽度对齐、组间单一边界、折叠标题保持整行点击的做法。仅参考，不导入外部样式或素材。保留既有章节进入和折叠动效；线随内容进入、展开后延续原阅读轴，不单独播放线条动画。

## Risks / Trade-offs

- 样式覆盖冲突 → 使用明确业务结构选择器，并实际检查粗细、长度和边框重复。
- 计划隐藏步骤误加边界 → 保留 plan-step-editor 的顶层无分界例外。
- 小屏堆叠导致线条密集 → 只标记主要章节和内容组，字段继续通过间距区分。

## Validation

运行开发CLI build、lint、validate并记录已知无关错误；进行真实浏览器宽桌面、紧凑桌面、320px与英文检查。依据会话限制不新增/运行自动化测试，包含测试的verify不执行；截图与检查记录支撑本次准则。
