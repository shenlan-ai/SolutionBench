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

从 3.3.x 升级到 3.4.0 时，AGENTS 受管区块增加 `Change-Branch Binding`：

1. 检查 `dev`、`test`、`main` 是否存在 active changes；发现后先恢复到对应 feature 分支，完成独立验收和归档，再合入 protected branches。
2. 将 active feature 分支校正为精确的 `feature/<change-id>` 或 `feature/hotfix-<change-id>`；不能安全改名时新建正确分支并保留旧引用。
3. feature 分支在最新独立验收通过后归档；普通 feature 的归档、canonical specs 和 `verification.md` 随同一 PR 合入 `dev`，hotfix 随同一 squash PR 合入 `main`。
4. 后续普通 `dev -> test -> main` 不再修改 OpenSpec，protected branches 必须保持零 active changes。
5. `main` 只接受来自 `test` 的普通发布 PR 或精确已归档 hotfix 分支的紧急 PR，并必须使用 squash merge 和 one-commit-per-PR；检查平台是否禁用 merge commit、rebase merge 和直接 push。
6. hotfix 必须从当前 `main` 创建；发布后从同一 hotfix 分支分别提 PR 合入 `test` 和 `dev`，不得以 `main` 为 backport 来源，也不得带入其他 `main` 发布内容。
7. 更新项目验收模板，记录 change ID、feature branch、source branch、active-change count、archive timing、main release PR 来源和 hotfix 同步路径。
8. 检查平台 CI 或分支保护是否有等效检查；没有实际证据时写“Agent 执行、平台未验证”，不得标记机械门禁已配置。
9. 任一分支、归档阶段、main PR 来源、hotfix 同步来源、合并方式或 active-change 状态无法确认时保持旧版本并报告 `blocked`。

从 3.4.x 升级到 4.0.0 时，统一前端 Skill 名称：

1. 将 `shenlan-frontend-skill` 迁移为 `frontend-design`，将 `shenlan-frontend-acceptance` 迁移为 `frontend-acceptance`。
2. 更新两个目录中的 `SKILL.md` frontmatter、`agents/openai.yaml`、AGENTS 路由和所有文档引用。
3. 保留项目定制、`references/`、`assets/`、现有 OpenSpec change 和验收证据。
4. 确认新目录可被发现后移除旧目录，禁止新旧名称同时作为当前路由。
5. 无法安全判断项目定制或完成路由迁移时保持 3.4.x 并报告 `blocked`。

## 4.0.x 升级到 4.1.0 前端设计确定性

4.1.0 增加项目级前端设计合同和 Design Freeze。升级步骤：

1. 扫描现有应用壳、主题、token、组件库、字体、图标、密度、页面模式、文案和动效。
2. 从 `frontend-design/assets/frontend-design.contract.template.yaml` 创建或合并 `openspec/context/frontend-design.contract.yaml`；已有项目优先记录现有体系。
3. 对无法观察、存在冲突或会实质改变界面的字段，按 1 至 3 个问题、每题至少 3 个选项向用户提问。
4. 在 AGENTS 受管区块增加 Frontend Design Contract 摘要，写入相同路径、版本、状态、预设、组件库、密度和 motion profile。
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
