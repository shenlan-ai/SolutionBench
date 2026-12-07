# Merge Protocol

## AGENTS.md

只修改以下受管区块：

```markdown
<!-- dev-skill:begin id=core version="x.y.z" -->
...
<!-- dev-skill:end id=core -->
```

规则：

- 新文件可以使用完整模板。
- 已有文件必须保留受管区块外的全部内容。
- 存在多个 begin 或 end 标记时先停止并修复歧义。
- 新旧版本不兼容时执行语义合并，不盲目替换。
- 项目自定义规则优先放在受管区块之后的独立标题下。
- 项目规则可以增加严格度，不能弱化受保护门禁。
- 必须保留完整 `Change-Commit Binding`，包括每个 change 唯一 delivery commit、必要 commit trailer、worktree 单 active change、feature 可交付多个 change、protected branches 零 active changes 和普通晋级不修改 OpenSpec。
- 必须保留 `Quality-Preserving Efficiency`，不得用项目自定义规则删除最小充分上下文、风险匹配验证和不可跳过的质量门禁。
- 必须保留 `main` PR-only、squash-only、每个发布 PR 只产生一个聚合 commit，以及只允许普通 `test` 发布 PR 和已归档 `feature/hotfix-*` PR 的规则。
- 必须保留聚合 `main` commit 使用 `Included-OpenSpec-Changes:` 且不使用 `OpenSpec-Change:` 的规则。
- 必须保留 hotfix 发布后从同一 hotfix 分支直接提 PR 同步 `test` 和 `dev` 的规则；不得以 `main` 作为 backport 来源。
- 已有分支、commit 或归档规则与本绑定冲突时，先迁移或报告 `blocked`，不得以项目自定义规则覆盖。
- 有 UI 时保留并合并 Frontend Surfaces 表；所有受支持端面必须有稳定 ID、入口、目标平台、视口/断点、方向和输入方式。
- 有 UI 时保留并合并 Frontend Design Contract 摘要；合同路径、版本和状态必须与 `openspec/context/frontend-design.contract.yaml` 一致。
- 有 UI 时保留并合并整页文字和 `color.interactive_states`；正文、次要文字、placeholder、帮助、错误、caption、标签、元数据、disabled 和 readonly 都至少达到 `4.5:1`，实际组件族必须同时包含状态前景和背景，禁止用只改背景的局部覆盖替换合同。
- 有 UI 时保留并合并完整 `motion`：profile、intensity、coverage、grammar、tokens、recipes、interruption、runtime reduced motion、性能预算、surface overrides 和 signature moments。项目已有动效可映射，但不得保留单一 `functional` 或一个全局 duration 来替代完整合同。

## OpenSpec

- 没有 `openspec/` 时使用 `openspec init --tools codex --language <language> --profile core --no-animation`。
- 已有 config 时保留项目自己的 `rules` 和 `operations`，只合并缺失或确认替换的内容。
- `context` 保持项目事实，不放入短暂实现细节。
- 不删除已有 change、specs 或 archive。
- Bootstrap change 使用 `skip_specs: true`。
- 有 UI 时创建或合并 `openspec/context/frontend-design.contract.yaml`；保留项目已有 token 和品牌事实，冲突走选择题。
- 额外审计文件可以放在 change 目录中；归档前验证它们仍在 change 目录内。

## Skills

- 同名 Skill 已存在时逐文件读取。
- 项目定制和工具包新增内容可以合并。
- 语义冲突使用冲突选择题。
- 不覆盖 OpenSpec 自动生成的 `openspec-*` Skills。
- 五个工程 Skill 保持自包含。`frontend-design` 和 `frontend-acceptance` 保留完整内容、`references/` 和 `assets/`。
- `frontend-design` 的 design contract、page patterns、component recipes、states/copy、state-color-contrast、Design Freeze 和 `shenlan-neutral` 预设必须随包复制。

## .gitignore

确保存在独立一行：

```gitignore
.evidence/
```

不要删除或重排其他忽略规则。已有相同规则时不重复添加。

## 合并结束

检查：

- AGENTS 受管标记成对且版本正确。
- 有 UI 时 Frontend Surfaces 表完整；非 UI 项目有明确 `Not applicable` 和依据。
- 有 UI 时设计合同存在、状态为 `ready`，整页文字和 `color.interactive_states`、几何、按钮 loading、复合控件和完整动效合同完整，并与 AGENTS 摘要版本一致。
- OpenSpec config 可被 CLI 解析。
- 五个 Skill 都有合法 frontmatter，且目录名分别为 `project-onboarding`、`frontend-design`、`frontend-acceptance`、`backend-design`、`backend-acceptance`。
- `.evidence/` 被忽略。
- 没有未解决的受保护规则冲突。
- `Change-Commit Binding` 存在且未被弱化。
- 每个 change 只对应一个 delivery commit，commit 标题和 trailer 完整，分支可包含多个顺序交付的 change。
- `Quality-Preserving Efficiency` 存在，且没有通过效率规则减少 OpenSpec、测试、安全、CI、证据或独立验收要求。
- 记录了当前工作流分支、worktree active change、protected branches 的 active-change 状态和归档边界。
- 记录了 `main` 允许的 PR 来源、squash-only 规则、聚合 commit 记录方式、hotfix 到 `test`/`dev` 的直接同步路径及平台证据；没有证据时标记“平台未验证”。
- 没有覆盖项目自定义内容。
