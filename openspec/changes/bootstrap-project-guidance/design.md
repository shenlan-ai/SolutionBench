# 基线初始化设计

## Context

本仓库已有实现与规格，当前请求属于 governance initialize + merge。扫描依据按优先级来自 `AGENTS.md`、`openspec/specs/`、`design.md`、`apps/web/`、`docs/development/web-workbench.md`、`.github/workflows/`、`go.mod`、`pyproject.toml` 与 `apps/web/package.json`。

本地首个基线提交 `ed91396` 已建立在 `main`，`dev` 与 `test` 指向同一提交，治理工作位于 `feature/bootstrap-project-guidance`。远端仓库当前仍无已验证 head，平台保护配置不可读。基线提交也包含原有 66 个 active change，因此受保护分支尚未满足零 active-change 门禁。

## Project Profile

| Field | Value | Status | Source | Confidence | Required |
| --- | --- | --- | --- | --- | --- |
| Product | SolutionBench | observed | `AGENTS.md`, `README.md` | high | yes |
| Primary stack | Go control plane, Python execution runtime, TypeScript React Web | observed | `AGENTS.md`, `go.mod`, `pyproject.toml`, `apps/web/package.json` | high | yes |
| Package layout | Root Go module, scoped pnpm Web, scoped Python workspaces | observed | `go.mod`, `apps/web/package.json`, `pyproject.toml` | high | yes |
| Web entry | TanStack Router React application | observed | `apps/web/src/main.tsx`, `apps/web/src/router.tsx` | high | yes |
| Supported surface | One desktop Web workbench | observed | `AGENTS.md`, `openspec/specs/frontend-regression-guardrails/spec.md` | high | yes |
| Target viewports | 1280x720, 1440x900, 1920x1080 landscape | observed | `AGENTS.md`, `docs/development/web-workbench.md`, Playwright evidence | high | yes |
| Input methods | Mouse and keyboard | observed | `AGENTS.md`, browser interaction code and tests | high | yes |
| Component system | HeroUI 3.2.6 for shared controls/tables/drawers; Animate UI for motion primitives | observed | `apps/web/package.json`, `apps/web/src`, `AGENTS.md` | high | yes |
| Typography | Outfit Variable, MiSans VF, IBM Plex Mono | observed | `AGENTS.md`, `apps/web/src/styles.css`, `apps/web/public/fonts` | high | yes |
| Color system | Monochrome workbench with success/warning/danger accents | observed | `apps/web/src/theme.css`; Chromium computed styles | high | yes |
| Density | Compact-to-standard operational density | observed | `apps/web/src/theme.css`, `design.md` | high | yes |
| Motion profile | Signature but restrained workbench choreography with reduced-motion parity | observed | `styles.css`, `workbench.tsx`, `AppShell.tsx` | high | yes |
| Current branch | `feature/bootstrap-project-guidance` | observed | `git symbolic-ref --short HEAD` | high | yes |
| Long-term branches | Local `main`, `dev`, `test` refs at protected-tree migration commit `e4f1b31` | observed | `git branch --list`, `git rev-parse` | high | yes |
| GitHub branch protection | Unknown / platform unverified | blocked | GitHub branch list empty; no protection API evidence | high | yes |
| Active changes | Protected branches: 0; initialization branch: 1 (`bootstrap-project-guidance`); historical backlog: 66 exact feature branches plus `legacy/active-change-backlog` | observed | `git ls-tree`, `git for-each-ref`, `openspec/changes/` | high | yes |
| Status text contrast | success 4.39:1, warning 3.98:1, danger 4.20:1 on soft surfaces | conflict | `apps/web/src/theme.css`; WCAG calculation | high | yes |
| Shared button pending API | Not implemented by shared Button wrapper | conflict | `apps/web/src/ui.tsx`, Animate UI button source | high | yes |

## Baseline Decisions

- Adopt the existing SolutionBench monochrome workbench as project design system v1. This is observable in source and Chromium computed styles; it does not require a new visual direction.
- Keep the current desktop-only support promise and retain existing narrow-viewport code and tests as compatibility coverage. New work is not required to add mobile or touch support.
- Use exact feature-branch binding: `feature/<change-id>` or `feature/hotfix-<change-id>`, with one active primary change per branch.
- Target normal promotion as `feature -> test -> main`; `main` is PR-only and squash-only. Emergency release PRs may come only from an exact archived hotfix change branch. One release PR creates one commit.
- After a hotfix release, open separate PRs from the same hotfix branch to `test` and `dev`. Never use `main` as the backport source.
- Keep platform branch-protection and repository-rule status as unverified until API or UI evidence is recorded.
- Preserve the user-authored project rules in `AGENTS.md` after the managed block.

## Frontend Contract

The full contract is `openspec/context/frontend-design.contract.yaml` version 1. It adopts the existing system and records exact typography, geometry, shell, surfaces, page patterns, motion, copy and forbidden patterns.

Contract status remains `pending` because current status text colors fail the 4.5:1 reading-text gate and the shared Button does not expose a single pending lifecycle. Those are implementation gaps recorded for a separately approved UI change; this bootstrap change does not modify product code.

## Change-Branch Binding

The working branch matches `feature/bootstrap-project-guidance`, local `dev`, `test` and `main` each contain zero active changes, and all historical changes are preserved on exact feature branches. The local binding is executed. Platform branch protection and repository merge rules remain unverified until GitHub provides readable evidence. The initialization change remains active until the frontend contract blockers are closed.

## Merge Strategy

- Add one managed core block to `AGENTS.md`; preserve the original file body verbatim below it.
- Merge project facts into the existing `openspec/config.yaml` context without replacing rules or operations.
- Add the five Skill directories without deleting OpenSpec-managed Skills.
- Add local evidence, Vite cache, local executable and Playwright result ignore rules.
- Commit the product tree to local `main` as `ed91396`, create local `dev` and `test` at that commit, and keep governance changes on `feature/bootstrap-project-guidance`.

## Alternatives Considered

- Replacing `AGENTS.md`: rejected because it would discard confirmed project decisions.
- Using `shenlan-neutral`: rejected because the repository already has a coherent, implemented visual system and no approved redesign.
- Treating the repository as a genesis exception: rejected because the repository contains product code and many product changes; the exception cannot cover that state.
- Marking the baseline ready solely after creating local refs: rejected because the frontend contract remains pending until the status-color and Button lifecycle corrections are implemented and verified.
