---
name: project-onboarding
description: 初始化、续接或升级项目的 Codex 工程规范基线，扫描项目缺口，按 1-3 个带选项的问题补全 AGENTS.md、OpenSpec、项目级前端设计合同和项目 Skills。用于 Baseline 未就绪、首次使用规范、合并已有规则或显式升级工具包；不用于实现产品功能。
---

# Project Onboarding

## 目标

建立足够明确且可追溯的项目基线，让后续功能开发能够遵守规范驱动流程。完成时应有：

- `AGENTS.md` 中带版本的受管区块，且 `Baseline: ready`。
- `AGENTS.md` 包含完整的 `Change-Commit Binding`，且没有被项目规则弱化。
- `AGENTS.md` 包含 `Quality-Preserving Efficiency`，能在不弱化质量门禁的前提下指导 Agent 减少重复探索、无关改动和无效验证。
- 有 UI 的项目在 AGENTS 中具有完整 Frontend Surfaces 表，并记录每个端面的目标视口和输入方式。
- 有 UI 的项目具有 `openspec/context/frontend-design.contract.yaml`，合同 `status: ready`，完整记录动效 profile、intensity、coverage、tokens、recipes、打断、性能预算和 reduced motion；AGENTS 记录相同路径、版本和摘要。
- 项目特定的 `openspec/config.yaml`。
- `.agents/skills/` 中五个工程 Skill：`project-onboarding`、`frontend-design`、`frontend-acceptance`、`backend-design` 和 `backend-acceptance`。
- `.evidence/` 的忽略规则。
- 已归档的 `bootstrap-project-guidance` change；若适用 repository genesis exception，则记录例外范围和关闭条件。

## 先判模式

| 条件 | 模式 | 必读 |
| --- | --- | --- |
| 没有本工具包生成的 AGENTS 区块 | initialize | `references/discovery.md`、`references/interview.md`、`references/merge.md` |
| Baseline 未就绪或 bootstrap change 未归档 | resume | 同上 |
| 请求升级工具包 | update | `references/update.md`、`references/merge.md` |
| 已有 AGENTS、OpenSpec 或同名 Skill | merge | `references/merge.md`，并结合当前模式 |

先读取项目根 `AGENTS.md`、`openspec/config.yaml`、现有 `bootstrap-project-guidance` change 和同名 Skill。不要从固定问卷开始。

## 工作流程

1. 只读扫描项目，按 `references/discovery.md` 记录值、来源和置信度。
2. 记录 Git 仓库、当前工作流分支、worktree 当前 active change、`dev`/`test`/`main`、delivery commit 状态、`main` 的 PR-only/squash-only 配置、允许的 `test`/hotfix PR 来源、hotfix 到 `test`/`dev` 的直接同步路径和 repository genesis exception 状态。
3. 扫描现有应用壳、组件库、字体、token、密度、页面模式、文案、motion profile、页面/浮层/列表/详情转场、时长/easing、打断、性能与 reduced motion，建立前端设计合同候选。
4. 构建 Project Profile，字段状态只使用 `observed`、`answered`、`missing`、`conflict`、`blocked`。
5. 按 `references/interview.md` 选择最多 3 个当前最重要的问题。每题至少 3 个选项，每个选项解释影响和将写入的规则。
6. 用户回答后立即更新画像、AGENTS 摘要和 Frontend Surfaces 表、前端设计合同、OpenSpec context、受影响 Skill 配置和 bootstrap change。
7. 按 `references/merge.md` 创建或合并文件，绝不覆盖项目自定义内容。
8. 检查 Baseline、Frontend Design Contract 和 Change-Commit Binding 门禁。未通过时继续提问或记录 `blocked`。
9. Baseline 通过后写 `Baseline: ready` 和日期；有可用 Git 拓扑时在非保护 `feature/*` 工作流分支归档初始化 change，并创建唯一 delivery commit；适用 genesis exception 时记录关闭条件。随后运行 OpenSpec 校验。
10. 如果用户在此前提出了产品开发请求，初始化完成后恢复该请求，不把初始化误当成产品需求。

## 强制边界

- Baseline 未就绪时只能只读、访谈和维护规范文档；不得修改产品代码。
- 不替用户选择重大方案，不把 Agent 推断写成 `answered`。
- 初始化 change 必须设置 `skip_specs: true`，不得虚构产品主规格。
- 只有本 Skill 可以修改项目基线。设计 Skill 和验收 Skill 只能读取。
- 使用 1-3 个问题、每题至少 3 个选项；用户只回复字母时按本轮顺序映射。
- 高置信扫描结果可直接记为 `observed`，但最终摘要必须展示来源。
- `Baseline: ready` 不要求所有可选字段完成，但不能存在关键 `blocked` 或受保护规则冲突。
- 发现用户可见 UI 时，`frontend.surfaces` 和 `frontend.viewports` 未确认、端面表缺失或只有“响应式”这类笼统描述时，`Baseline` 必须保持 `pending`。
- 发现用户可见 UI 时，设计合同缺失、`status` 不是 `ready`、关键 token/组件/页面原型/响应式决策未确认、整页文字色对和 `color.interactive_states` 未覆盖正文/次要文字/placeholder/帮助/错误/caption/标签/元数据/disabled/readonly 与实际交互组件族、`geometry.spacing.roles` 缺少字段内部/字段/组/动作区层级或 `control_inline_inset`/`icon_to_text`、`components.button_loading` 未覆盖统一 pending/重复触发/恢复、`components.control_content_slots` 未覆盖带图标或尾随内容的复合控件、`motion` 未覆盖实际页面/壳层/浮层/列表/详情/加载/提交 recipe 或缺少打断/性能/reduced motion、或与现有系统冲突时，`Baseline` 必须保持 `pending`。
- 已有项目设计系统可以通过代码和运行界面高置信识别；只有无法观察、互相冲突或会实质改变产品的选择才向用户提问。
- 完整设计合同写入 `openspec/context/frontend-design.contract.yaml`，AGENTS 只保存摘要。合同模板来自 `frontend-design/assets/frontend-design.contract.template.yaml`。
- 设计合同采用 `shenlan-neutral` 时，用该 Skill 的正式预设填充；选择现有系统或用户品牌时，不从预设复制冲突值。
- 已有 Git 拓扑和 OpenSpec 时，初始化修改必须在非保护 `feature/*` 工作流分支；分支名不用于承载或匹配 change ID。
- 全新仓库的 genesis exception 只能覆盖治理文档和空分支拓扑，不得覆盖任何产品代码，且必须在首个产品 change 前关闭。
- `dev`、`test`、`main` 存在 active changes，或 worktree 同时存在多个待提交 change 时不得将初始化结果合入，也不得声称 change-commit 绑定已验证。

## 执行效率

- 只读扫描只覆盖完成画像所需文件，同一事实读取一次并记录来源；未变化内容不重复扫描。
- 高置信证据足够时停止提问，一次回答后立即批量写入本轮受影响的画像、合同、AGENTS、config 和 bootstrap change。
- Baseline 满足且校验通过后立即结束初始化并恢复用户原始开发请求，不继续补问可选偏好或扩展治理范围。

## 完成报告

报告至少包含：

- 初始化或升级模式。
- 自动识别的项目画像和来源。
- 用户确认的关键决策。
- AGENTS、OpenSpec 和 Skill 的生成/合并结果。
- 质量约束下的高效执行规则是否已写入 AGENTS，以及是否保留了全部必需门禁。
- 前端设计合同路径、版本、状态、预设/既有系统、组件库、交互态颜色对、密度、页面原型、motion profile/intensity/coverage、tokens、recipes、打断、性能、reduced motion 和未解决例外。
- 当前工作流分支、长期分支、bootstrap change ID、worktree 当前 active change、protected-branch active-change 检查结果和归档位置。
- Change-Commit Binding 是已执行、genesis exception 还是 `blocked`。
- bootstrap delivery commit 的 subject、SHA、唯一 `OpenSpec-Change:` trailer、archive path、verification 和 tested tree。
- 平台 CI 或分支保护是否有实际证据；没有时明确写“平台未验证”。
- `main` 是否为 PR-only、squash-only，普通发布是否只来自 `test`，紧急发布是否只来自已归档 `feature/hotfix-*` 分支，以及一个发布 PR 是否只生成一个聚合 commit。
- hotfix 发布后是否从同一 hotfix 分支分别通过 PR 同步到 `test` 和 `dev`，以及是否禁止以 `main` 作为 backport 来源。
- 可选的未完成字段。
- 校验和归档结果。
- 初始化结束后的下一步。
