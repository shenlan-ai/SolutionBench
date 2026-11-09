# 视觉语言

视觉身份来自项目设计合同。本文件只固定跨项目判断，不定义所有 SaaS 共用的品牌色。合同采用 `shenlan-neutral` 时读取 [预设](presets/shenlan-neutral.md)。

## 合同优先

- 现有项目已有成熟视觉系统时沿用，只修正影响层级、可读性、状态或一致性的缺陷。
- 新项目从合同选择一个预设或用户品牌，不临时混合多个方向。
- 不因为“看起来更高级”而新增渐变、玻璃、发光、重阴影、超大圆角或装饰图。

## 色彩角色

至少使用以下语义角色：

- canvas、surface、subtle。
- ink、muted、line、control。
- action、on-action、focus。
- action-hover、on-action-hover、action-pressed、on-action-pressed。
- action-disabled、on-action-disabled、selected、on-selected。
- danger-action、on-danger-action 及对应 hover/pressed/disabled 色对。
- success、warning、danger、info。

所有可见常规文字至少 4.5:1，包括次要文字、placeholder、帮助、错误、caption、标签、表头、元数据、disabled 和 readonly；大号文字只有真实满足字号条件时才可至少 3:1，必要图标、边界和焦点至少 3:1。必须按实际相邻背景检查。每个 hover、focus、pressed、selected、disabled 和 pending 状态都必须把前景与背景作为一对定义和验证；只改变背景的设计不完整。完整规则读取 [文字与交互态颜色对比度](state-color-contrast.md)。

强调色只用于主动作、选择、焦点和状态。状态色小面积使用，并同时配文字、图标或形状。多系列图表使用直接标签、线型和明度差异，不只靠彩虹色。

## 材质与层级

- 工作区、内容表面和浮层各自只有一个主要层级信号。
- 静态区域使用底色、1px 线或标题和间距；浮层使用边线与轻阴影。
- 不在同一元素叠加粗边框、重阴影、渐变和大圆角。
- 主操作、关键数字和身份信息获得最高对比；灰阶承担大多数分组。
- 不使用装饰噪点、炫光、彩色图标块、巨型胶囊或无意义悬浮跳动。

## 视觉一致性

- 同类元素使用相同 radius、border、shadow、icon size 和 spacing token。
- 导航、Tabs、筛选、表格、状态和动作保持同一套交互语法。
- 页面区块优先全宽和分隔线。卡片只用于重复对象、独立工具和需要明确边界的模块。
- 空态先区分无数据、无匹配、无权限和未配置，再选择视觉表达。

## 交互质感

hover 使用合同中的细微底色或边界响应，同时选用该背景对应的前景 token；focus 有清楚焦点环；按下有短促反馈并保持文字、图标和 spinner 可读；保存、删除和筛选都显示真实结果。

抽屉和浮层保留来源上下文，Escape 关闭并把焦点还给触发控件。失败说明保留了什么、失败原因和恢复动作。

具体 token 见 [Token 与几何](tokens-and-geometry.md)，字体见 [字体规范](typography.md)，页面骨架见 [页面原型](page-patterns.md)，组件组合见 [组件配方](component-recipes.md)。
