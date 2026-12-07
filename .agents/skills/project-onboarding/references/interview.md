# Interview

## 缺口排序

使用固定层级，不使用隐藏加权分数：

1. Baseline 阻塞项。
2. 明确冲突。
3. 同时影响前端和后端的依赖。
4. 单领域必要决策。
5. 可选偏好。

同一层内：

1. 产品和范围优先于技术。
2. 高影响、跨模块决策优先于局部细节。
3. 用户无法从现有资料合理推断的内容优先。
4. 当前决定会阻塞后续问题的字段先问。

## 问题数量

- 普通轮次问 1 至 3 个。
- 只有一个关键缺口时不要凑满三个问题。
- 依赖前序答案的问题留到后续轮次。
- 每题至少 3 个有说明的选项。

## 前端端面问题

发现用户可见 UI 且端面未确认时，必须询问支持哪些前端端面。不能默认只有 Web，也不能从框架推断。

- 先用一个组合题确定支持的端面，例如纯 Web、Web + 小程序、Web + 原生移动端，允许用户补充其他组合。
- 端面确定后，再按缺口询问每个端面的目标浏览器/系统/设备、视口/断点、方向和输入方式；若一轮只能问 3 题，优先完成会阻塞设计的高影响端面。
- “响应式”“手机适配”或仅给一个框架名不构成有效答案；必须有可检查的端面和尺寸范围。

## Frontend Design Contract 问题

发现用户可见 UI 后，先扫描现有设计系统，再只询问无法确认且会阻塞 UI Apply 的合同字段：

1. 采用现有设计系统、工具包预设，还是用户明确的自定义视觉方向。
2. 主组件库、版本、主题接入、按钮 loading 映射和必要组件例外。按钮加载行为使用工具包固定合同，不把“每种按钮各自处理”作为有效选项。
3. 品牌色、字体和必须保留的视觉资产。
4. 默认密度、应用壳和页面原型。
5. token、字号、整页文字与交互态颜色对、间距尺度、间距语义角色、圆角、边线和阴影的具体值。所有可见常规文字至少 `4.5:1`，placeholder、帮助、错误、caption、表头、元数据、disabled 和 readonly 不能豁免；`color.interactive_states` 必须为实际交互组件族定义 default、hover、focus、pressed、selected、disabled 和 pending 的前景与背景，并记录透明背景的实际 surface context；不能用一个前景 token 覆盖多套明暗背景。`geometry.spacing.roles` 缺失时，不能用一个笼统 `gap` 代替字段内部、字段、组和动作区间距；存在图标、前后缀、清除或展开指示时，还必须确认 `control_inline_inset`、`icon_to_text` 和复合控件内容槽。
6. 每个端面的响应式转换。
7. 文案、日期、金额、数量、状态词和本地化格式。
8. motion profile（推荐 `fluent`）、intensity、surface coverage、实际 recipe 覆盖、打断、性能预算、runtime reduced motion 和允许的 signature 场景。

每轮只问当前阻塞的 1 至 3 项。已有运行界面和源码能证明的值直接记为 `observed`；提供的预设只能标为候选或推荐，不能自动成为用户答案。

完整合同写入 `openspec/context/frontend-design.contract.yaml`。合同至少包含 `status`、`version`、`preset`、带 `interactive_states` 的 color、typography、geometry、density、components、shell、surfaces、page_patterns、完整 `motion`、copy、forbidden_patterns 和 exceptions。`motion` 必须包含 profile、intensity、coverage、grammar、duration/easing tokens、recipes、interruption、reduced_motion、performance、surface_overrides 和可选 signature moments。

## 问题模板

```markdown
**问题 N｜短标题**
缺少什么，为什么现在必须确定，以及会影响哪些文件和流程。

A. 选项名称
含义、主要收益、代价、将写入的 AGENTS/OpenSpec/Skill 规则。

B. 选项名称
含义、主要收益、代价、将写入的规则。

C. 选项名称
含义、主要收益、代价、将写入的规则。
```

推荐项只能标为“推荐”，不能自动计入答案。

## 常见问题不应固定化

不要照搬以下问题。它们只是缺口类型示例：

- 当前项目是新系统还是需要保留现有行为？
- 目标用户和最重要的核心流程是什么？
- 现有代码是权威实现、待重构实现，还是暂时原型？
- CI 配置中的检查哪些是发布必需项？
- 前端支持哪些端面，每个端面的目标设备、视口和输入方式是什么？
- 后端如何处理身份、并发、失败恢复和回滚？

实际提问必须来自当前项目画像。

## 回答映射

用户按 `A/B/C` 回复时：

- 按本轮问题顺序映射。
- 把选择全文写入审计记录，不只保存字母。
- 记录用户额外补充的条件。
- 发现答案与既有规则冲突时，不立即写入，转为冲突题。

## Baseline 完成

必需字段完成且无关键冲突后，先向用户展示简短基线摘要，再标记 ready。有 UI 时还包括完整的 `frontend.surfaces`、`frontend.viewports`、AGENTS Frontend Surfaces 表，以及 `status: ready` 且包含完整 `color.interactive_states` 的前端设计合同。可选字段仍可保持 `missing`，后续由本 Skill 补问。
