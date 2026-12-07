# Toolkit Update

## 比较

对比以下内容：

- AGENTS 受管版本和当前 bootstrap 版本。
- 五个 Skill 的文件级差异；前端固定为 `frontend-design` 和 `frontend-acceptance`。
- OpenSpec config 的 context、rules 和 guidance。
- 模板新增或废弃字段。
- 项目自定义的非受管内容。

## 差异分类

| 类型 | 处理 |
| --- | --- |
| 新增兼容规则 | 直接加入受管内容和对应 reference |
| 文案或缺陷修复 | 更新匹配内容 |
| 删除或迁移 | 先报告影响，再执行选择题 |
| 语义冲突 | 使用冲突选择题 |
| 项目定制相同 | 保留项目版本，记录等价 |
| 不兼容 MAJOR 变化 | 暂停升级，输出迁移方案 |

## 更新步骤

1. 确认 Baseline 状态。
2. 创建或恢复一次显式升级记录；不要在后台自动执行。
3. 更新 AGENTS 受管区块版本。
4. 合并五个 Skill。两个前端 Skill 使用固定名称 `frontend-design` 和 `frontend-acceptance`，并保留完整内容与资源。
5. 合并 OpenSpec config。
6. 必要时更新 `.gitignore`。
7. 校验 Skill 和 OpenSpec。
8. 报告保留、增加、替换、阻塞和项目自定义内容。

只有全部受保护规则和新版必需字段安全合并后，才更新版本和基线日期。

从 1.x 升级到 2.0.0 时，把 `frontend-design` 映射到 `shenlan-frontend-skill`、`frontend-acceptance` 映射到 `shenlan-frontend-acceptance`。从 2.x 升级到 3.0.0 时，把 `shenlan-frontend-qa` 迁移到 `shenlan-frontend-acceptance`。比较旧 Skill 定制并完成路由迁移后再删除旧目录；无法安全完成时保持旧版本并报告 `blocked`。

从 3.1.x 升级到 3.2.0 时，有 UI 的项目必须补齐 `frontend.surfaces`、`frontend.viewports` 和 AGENTS Frontend Surfaces 表，并在 `verification-plan.md` 中建立逐端覆盖行。端面或目标尺寸仍不明确时保持 Baseline `pending` 并报告 `blocked`，不能用通用 Web 尺寸代替。

从 3.2.x 升级到 3.3.0 时，Skill 名称和路由保持不变，但四个设计/验收 Skill 的 references 改为按 `workflow/`、`design/` 或 `domains/`、`checks/`、`surfaces/` 加载。先保留项目新增参考文件并更新旧路径引用，再替换或合并新版 Skill。无法判断项目定制归属时保留旧包并报告 `blocked`。

从 3.3.x 升级到 3.4.0 时曾引入单 feature 分支绑定一个 change，该模型已被 5.0.0 撤销。旧项目升级时不要先迁移到该历史模型，直接采用本文件末尾的 Change-Commit Binding。

从 3.4.x 升级到 4.0.0 时，统一前端 Skill 名称：

1. 将 `shenlan-frontend-skill` 迁移为 `frontend-design`，将 `shenlan-frontend-acceptance` 迁移为 `frontend-acceptance`。
2. 更新两个目录中的 `SKILL.md` frontmatter、`agents/openai.yaml`、AGENTS 路由和所有文档引用。
3. 保留项目定制、`references/`、`assets/`、现有 OpenSpec change 和验收证据。
4. 确认新目录可被发现后移除旧目录，禁止新旧名称同时作为当前路由。
5. 无法安全判断项目定制或完成路由迁移时保持 3.4.x 并报告 `blocked`。

## 4.0.x 升级到 4.1.0 前端设计确定性

4.1.0 增加项目级前端设计合同和 Design Freeze。升级步骤：

1. 扫描现有应用壳、主题、token、组件库、字体、图标、密度、页面模式、文案、motion profile、转场 recipes、时长/easing、打断、性能和 reduced motion。
2. 从 `frontend-design/assets/frontend-design.contract.template.yaml` 创建或合并 `openspec/context/frontend-design.contract.yaml`；已有项目优先记录现有体系。
3. 对无法观察、存在冲突或会实质改变界面的字段，按 1 至 3 个问题、每题至少 3 个选项向用户提问。
4. 在 AGENTS 受管区块增加 Frontend Design Contract 摘要，写入相同路径、版本、状态、预设、组件库、密度以及 motion profile/intensity/coverage。
5. 将 `frontend-design` 的 design contract、page patterns、component recipes、states/copy、presets 和 Design Freeze 参考合并到项目 Skill，保留项目定制。
6. 将 `frontend-acceptance` 的 design conformance 检查合并到项目 Skill。
7. 更新 OpenSpec context、verification-plan 和 verification 模板，要求合同版本、页面原型、Design Freeze 和一致性结果。
8. 合同未达到 `ready` 时保持 Baseline `pending` 或报告 `blocked`，不得开始 UI Apply。

## 4.1.x 升级到 4.2.0 复合控件内容槽

4.2.0 增加 Input、Select、Combobox、DatePicker 和搜索框的图标、值区和尾随内容防重叠合同。升级步骤：

1. 在项目设计合同的 `geometry.spacing.roles` 增加 `control_inline_inset` 和 `icon_to_text`，优先映射现有 token，但不能留空。
2. 增加 `components.control_content_slots`，记录槽结构、值区收缩与省略、装饰图标语义、原生/自定义指示策略和状态一致性。
3. 观察现有带图标、清除或 chevron 的控件；无法观察或存在冲突时，按 1 至 3 个问题、每题至少 3 个选项向用户补齐。
4. 更新 AGENTS 合同摘要和 Frontend Design Contract 完整性门禁，保留项目已有品牌与组件定制。
5. 合并新版 `frontend-design`、`frontend-acceptance`、合同模板和 `shenlan-neutral` token。
6. 在 `verification-plan.md` 增加图标、真实文字 Range、尾随控件和 `icon_to_text` 的边界框检查。
7. 合同字段未补齐或无法安全合并时保持 Baseline `pending` 或报告 `blocked`。

## 4.2.x 升级到 4.3.0 交互态颜色对

4.3.0 增加 default、hover、focus、pressed、selected、disabled 和 pending 的状态颜色对。升级步骤：

1. 在项目设计合同增加 `color.interactive_states`，记录最低对比度和实际交互组件族。
2. 为每种实际控件同时记录前景与背景 token；透明背景记录实际 surface context，渐变、图片、opacity、filter 和 blend mode 记录最差背景取证方式。
3. 用真实运行界面核对按钮、导航、Tabs、菜单、输入、选择器、开关和可选中行；无法观察或存在冲突时按 1 至 3 个问题、每题至少 3 个选项补齐。
4. 更新 AGENTS 合同完整性门禁、Design Freeze、验收计划、证据模板和前端设计合同模板。
5. 合并新版 `frontend-design` 与 `frontend-acceptance`，保留项目已有品牌、组件和自定义规则。
6. 缺少状态色对、只验证默认态或无法确定有效背景时不得把合同标为 `ready`，也不得给出前端 `passed`。

## 4.3.x 升级到 4.4.0 全页面文字对比度

4.4.0 将所有可见文字升级为发布硬门禁。升级步骤：

1. 将项目设计合同 `color.interactive_states.minimums.disabled_text` 提升到 `4.5`，并把整页文字角色纳入合同检查。
2. 逐页记录正文、次要文字、placeholder、帮助、错误、caption、标签、表头、元数据、空态、Toast 和浮层文字的实际前景与有效背景。
3. 对 disabled、readonly、pending 和自定义主题重新计算对比度；任何可读常规文字低于 `4.5:1` 都不得保持 `ready`。
4. 合并新版 `frontend-design`、`frontend-acceptance`、AGENTS、OpenSpec config、验收计划和报告模板。
5. 验收必须包含整页文字对比度表；不能只检查按钮、token 或默认截图。真实截图难以辨认时直接 `failed`，有效背景无法确定时 `blocked`。

## 4.4.x 升级到 4.5.0 质量约束下的高效执行

4.5.0 在 AGENTS 和五个项目 Skill 中加入质量约束下的高效执行规则。升级步骤：

1. 合并 AGENTS 的 `Quality-Preserving Efficiency`，保留最小充分上下文、最小连贯改动、风险匹配验证、并行边界和完成条件。
2. 合并新版 `frontend-design`、`frontend-acceptance`、`backend-design`、`backend-acceptance` 和 `project-onboarding`，保留项目已有更严格规则。
3. 合并 OpenSpec apply guidance，要求停止无效探索、复用现有实现、按风险扩大测试，并避免重复检查。
4. 确认效率规则没有弱化 Baseline、OpenSpec、Change-Commit Binding、安全、CI、证据、风险确认和独立验收。
5. 已有项目不得为了套用效率规则删除测试、回滚方案、兼容检查或项目审批。

## 4.5.x 升级到 4.6.0 分层动效系统

4.6.0 把单一动效等级扩展为可设计、可实现、可验收的系统。升级步骤：

1. 读取现有页面、路由、壳层、浮层、列表、详情、加载、提交、Toast、拖动和面板交互，记录实际 motion profile、时长、easing、打断和 reduced motion。
2. 将合同 `motion` 合并为 profile、intensity、coverage、grammar、tokens、recipes、interruption、reduced_motion、performance、surface_overrides 和 signature_moments。无明确偏好时推荐 `fluent / balanced / all_surfaces`，但不能自动覆盖项目已有明确选择。
3. 为实际场景映射 recipes；`functional` 可保持低干扰，`fluent` 和 `expressive` 必须覆盖合同中的页面、壳层、浮层、列表、详情、加载和状态转场。
4. 补齐 runtime reduced motion、目标帧率、主转场长任务、掉帧和 CLS 预算，以及 Web、桌面壳、原生移动、小程序/WebView 的降级策略。
5. 更新 AGENTS 摘要、OpenSpec context、Design Freeze、验收计划、证据和报告模板，要求实际时长/easing、打断、性能和运行时 reduced-motion 证据。
6. 合并新版 `frontend-design`、`frontend-acceptance`、`project-onboarding`、合同模板、预设 token 和相关 Skill metadata。
7. 无法确认现有动效、目标端面性能或无法安全合并自定义动画时保持旧合同 `pending` 并报告 `blocked`。

## 4.6.x 升级到 5.0.0 Change-Commit Binding

5.0.0 不再要求一个 feature 分支只绑定一个 OpenSpec change：

1. 将 AGENTS 的 `Change-Branch Binding` 合并为 `Change-Commit Binding`，删除分支名必须等于 change ID、分支只能有一个 change 和 feature PR 只能包含一个 change 的规则。
2. 普通分支使用 `feature/<workstream>`，hotfix 使用 `feature/hotfix-<workstream>`。一个分支可以按顺序交付多个 change。
3. 当前 worktree 在 Apply 时只能选中一个 active primary change。每个 change 完成独立验收和归档后，创建一个唯一 delivery commit。
4. delivery commit 标题包含 `[<change-id>]`，正文包含唯一 `OpenSpec-Change:`、`OpenSpec-Archive:`、`Verification: passed` 和 `Tested-Tree:` trailer，并包含实现、归档、canonical specs 和验证报告。
5. feature-to-`dev` PR 可包含多个完整 delivery commit，并列出全部 change ID 和 commit SHA；protected branches 仍保持零 active changes。
6. `main` 聚合 commit 使用 `Included-OpenSpec-Changes:` 记录所有 change ID 和 delivery commit SHA，但不得使用 `OpenSpec-Change:`。
7. 更新 OpenSpec config、项目画像、onboarding、前端/后端设计 Skill、验收 Skill 和模板，删除所有分支名与 change ID 的一对一匹配要求。
8. 检查平台是否校验 commit trailer、change ID 唯一性、单 change commit、归档、canonical specs 和独立验收；没有实际证据时写“Agent 执行、平台未验证”。
9. 任一 change、worktree active 状态、delivery commit、归档、验收、main PR 来源或 hotfix 同步来源无法确认时保持旧版本并报告 `blocked`。
