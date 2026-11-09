# 初始化项目工程基线

## Why

SolutionBench 已有产品代码、OpenSpec 主规格和大量变更材料，但缺少由项目治理工具生成的受管基线、完整 Change-Branch Binding、前端设计合同、五个项目工程 Skill 与 `.evidence/` 忽略规则。现有 `AGENTS.md` 和 OpenSpec 配置包含有价值的项目约束，因此本次采用 initialize + merge 模式，保留并合并现存规则。

本变更不改变产品行为。它只建立后续功能、设计和验收工作可依赖的治理基线，并如实记录当前仓库拓扑和前端实现中尚未满足基线的阻塞项。

## What Changes

- 在 `AGENTS.md` 中增加带版本、状态和来源的受管区块，同时保留全部既有项目规则。
- 在 `AGENTS.md` 中声明完整的 Change-Branch Binding、Frontend Surfaces 和 Frontend Design Contract 摘要。
- 在 `openspec/context/frontend-design.contract.yaml` 中记录当前 SolutionBench 工作台设计系统、可观察 token、组件、页面模式、动效和待修正差异。
- 合并 `openspec/config.yaml` 中与基线、分支发布和前端合同有关的事实。
- 将 `project-onboarding`、`frontend-design`、`frontend-acceptance`、`backend-design`、`backend-acceptance` 作为自包含项目 Skill 复制到 `.agents/skills/`。
- 将本地证据、Vite 缓存、SolutionBench 本地二进制和带后缀的 Playwright 运行结果加入忽略规则。

## Non-Goals

- 不修改控制面、Web、Runner、SDK、CLI、MCP、数据模型或部署行为。
- 不归档、关闭或篡改现有 66 个 active change。
- 不补写产品主规格；本变更设置 `skip_specs: true`。
- 不修改现有前端颜色、组件加载逻辑或任何产品代码。
- 不声称未验证的 GitHub 分支保护、PR 设置或 CI 门禁已经生效。
