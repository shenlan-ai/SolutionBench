<!-- dev-skill:begin id=core version="5.0.0" -->
# Codex Project Baseline

- Baseline: ready
- Baseline version: 5.0.0
- Initialized: 2026-11-10
- Updated: 2026-11-17
- Bootstrap change: `bootstrap-project-guidance`
- Mode: update + merge
- Evidence: `openspec/changes/archive/2026-11-10-bootstrap-project-guidance/audit.md`

## Change-Commit Binding

- Workstream branches SHALL use `feature/<workstream>`; hotfix workstreams SHALL use `feature/hotfix-<workstream>`. A branch MAY sequentially deliver multiple changes, and its name SHALL NOT be used as the change ID.
- At Apply time, the current worktree SHALL select exactly one active primary change. A branch MAY already contain completed, archived changes and their delivery commits.
- Each change SHALL complete its own implementation, tests, evidence and independent acceptance, then archive only after acceptance passes.
- Each change SHALL have exactly one delivery commit created after its archive is complete. The commit subject SHALL contain `[<change-id>]`.
- The delivery commit body SHALL contain exactly one `OpenSpec-Change:` trailer plus `OpenSpec-Archive:`, `Verification: passed` and `Tested-Tree:` trailers.
- One delivery commit SHALL contain the change implementation, archived change, canonical specs, verification plan and verification report.
- The delivery commit SHALL be the only commit that binds the change ID; a change ID MUST NOT appear in the `OpenSpec-Change:` trailer of another delivery commit.
- A feature-to-`dev` PR MAY contain multiple complete delivery commits. The PR SHALL list every included change ID and delivery commit SHA.
- `dev`, `test` and `main` SHALL contain zero active OpenSpec changes.
- Promotion between protected branches SHALL not modify OpenSpec change contents.
- `main` SHALL be PR-only and squash-only.
- A normal release PR SHALL come only from `test`.
- An emergency release PR SHALL come only from an archived `feature/hotfix-<workstream>` branch.
- One release PR SHALL produce exactly one aggregate commit.
- The `main` aggregate commit SHALL use `Included-OpenSpec-Changes:` to record every included change ID and its delivery commit SHA, and MUST NOT use `OpenSpec-Change:`.
- After a hotfix release, open separate PRs from the same hotfix branch to synchronize `test` and `dev`.
- `main` MUST NOT be used as a backport source.
- Current binding status: the current worktree contains zero active OpenSpec changes. `shenlan-ui-migration-v1` passed independent acceptance and is archived at `openspec/changes/archive/2026-11-12-shenlan-ui-migration-v1`; the current delivery commit is the only commit that binds this change ID. `main`, `dev` and `test` each contained zero active OpenSpec changes at the latest local audit. Historical branches remain topology for prior migrations and do not impose the retired exact-branch rule.
- Agent execution covers delivery-commit review and traversal. Commit trailer validation, change-ID uniqueness, archive inclusion, release aggregation, branch protection and repository merge rules remain platform unverified.

## Frontend Surfaces

| Surface ID | Entry | Target platform | Viewports | Orientation | Input | Transitions |
| --- | --- | --- | --- | --- | --- | --- |
| `web-workbench` | `apps/web/src/main.tsx`, `apps/web/src/host/RemoteOutlet.tsx` | Desktop browser Web application | 1280x720, 1440x900, 1920x1080 | Landscape | Mouse and keyboard | Desktop shell; the side rail may collapse. Existing narrow-viewport code/tests are retained as compatibility coverage and do not create a mobile or touch support promise. |

## Frontend Design Contract

- Path: `openspec/context/frontend-design.contract.yaml`
- Version: `4`
- Status: `ready`
- Preset/system: existing `SolutionBench` monochrome workbench
- Components: local `@shenlan/ui@0.1.0-alpha.0` for shared tables, drawers, select, inputs, checkboxes and forms; Motion for shared motion primitives; Lucide icons.
- Density: compact-to-standard operational density.
- Motion: `signature`, restrained workbench choreography with `prefers-reduced-motion` parity.
- Focus: mouse, pen and touch pointer activation MUST NOT add an outline, focus ring, halo or duplicate focus border; keyboard navigation MUST retain one visible focus indicator. Input modality is tracked before focus moves because text inputs may match `:focus-visible` after a pointer click.
- Verification: semantic status text passes 4.5:1 contrast checks; pointer focus and keyboard focus are separately exercised in Chromium; shared Button preserves its action name, exposes `aria-busy`, blocks duplicate activation, and recovers after success, failure, cancellation, or unmount. Evidence is recorded under `acceptance/evidence/`.

## Quality-Preserving Efficiency

- Read the smallest sufficient set of sources for the current decision: use `AGENTS.md`, the selected change, current behavior specs, accepted evidence and directly affected code. Reuse facts already recorded in the change and stop exploring when additional context cannot change the decision.
- Prefer the smallest coherent change that satisfies the approved behavior. Reuse existing abstractions, shared components and established repository patterns; avoid speculative refactors, unrelated cleanup and duplicate implementations.
- Scale verification to risk. Start with focused checks, then broaden only when the affected surface, prior failures, dependency interactions or acceptance criteria justify it.
- Independent read-only inspection MAY run in parallel. Mutations, approvals, dependent commands and evidence writes SHALL remain sequential.
- Do not repeat checks whose inputs have not changed, and remove temporary artifacts that are not required evidence.
- Completion requires the requested behavior, OpenSpec artifacts, applicable tests, independent acceptance, documentation and evidence. Unverified limitations SHALL be reported explicitly.
- These efficiency rules SHALL NOT skip or weaken Baseline, OpenSpec, Change-Commit Binding, security, CI, evidence, risk confirmation or independent acceptance requirements.

## Baseline Sources

- Product, architecture and release constraints: user-authored rules below this block, `README.md`, `go.mod`, `pyproject.toml`, `apps/web/package.json`.
- Current behavior: `openspec/specs/`.
- Git and release configuration: `.github/workflows/ci.yml`, `.github/workflows/release.yml`, `CONTRIBUTING.md`.
- Frontend implementation: `design.md`, `apps/web/src/`, `docs/development/web-workbench.md`, Chromium runtime inspection recorded in the bootstrap audit.
- Platform branch protection and repository merge rules: platform unverified.

<!-- dev-skill:end id=core -->

# SolutionBench Engineering Instructions

## Project

SolutionBench is an open-source, self-hosted benchmarking and selection platform for evaluating business solutions across local models, cloud services, and custom execution paths. It must support reproducible datasets, declarative tasks and solutions, automated metrics, human review, and comparative reports.

The foundation and extension changes are archived under `openspec/changes/archive/`. Current behavior lives in `openspec/specs/`; create a new approved OpenSpec change before the next behavior change.

Current migration state: the Go control plane, Go development CLI, Go CLI/MCP, Go and Python SDKs, local Runner protocol, Web workspace, Compose deployment, multimodal metrics, collaborative review, and explicit Solution input/output mapping are implemented. The pre-Go Python development scaffold has been removed. Archived changes are historical; current behavior lives in `openspec/specs/`.

## Sources of Truth

### 桌面端支持与前端交付

- Web 仅提供桌面浏览器支持，不要求手机端适配。新增或优化界面只承诺桌面端体验；旧文档中的手机、移动视口和触屏要求属于历史额外覆盖，不再作为新增工作的必需验收范围。本条优先于历史响应式要求；现有适配代码、测试和 CI 门禁不因此删除或放宽。
- 桌面回归检查窗口尺寸变化、长文本、键盘与焦点，代表视口可使用 1280/1440/1920px；不据此新增强制最小窗口宽度。
- 前端改造按用户本次授权范围连续完成，不要求逐项人工审核、逐项选择保留/回退，也不以历史 UI/UX 台账阻塞当前授权工作。仍须先创建/更新 OpenSpec，完成适用测试与真实浏览器验收，并在交付时提供相关截图或动态证据及未验证限制。
- 历史台账只用于追溯，不再是当前实施队列或审批门禁。不得使用整仓 reset/clean 回退工作；若需要恢复，按具体变更范围精确处理。

### 前端字体、排版与布局规范

- 字体角色固定为：英文、拉丁字符与常规数字使用 `Outfit Variable`；中文与中文标点使用项目自托管的 `MiSans VF`；代码、JSON、快捷键和确需等宽对齐的技术值使用 `IBM Plex Mono`。全局 UI 栈为 `"Outfit Variable", "MiSans VF", "MiSans", "PingFang SC", "Microsoft YaHei UI", sans-serif`，等宽栈为 `"IBM Plex Mono", "Cascadia Code", Consolas, "MiSans VF", "MiSans", monospace`。
- 字号按语义 token 消费，不以局部随机 `rem` 值表达层级。当前基础 token 为：页标题 32px（窄视口 24px）、主要区块标题 20px、子区块标题 18px、正文/表格主文字 14px、字段标签/导航 13px、辅助说明 12px、代码 13px；行高依次保持约 1.18、1.30、1.35、1.50、1.45、1.50、1.55。父标题必须大于子标题，结构文字高于辅助文字，中文和英文均禁止负字距。
- 布局采用“页头 → 主动作/筛选 → 业务区块 → 内容”的单一左对齐阅读轴。桌面壳层直接使用 `SlSidebar` 原生的 224px 展开宽度与 56px 收起宽度，保留 52–64px 工具栏和 24–40px 工作区内边距；正文宽度优先 `min(100%, 1200px)`，详情 Drawer 使用独立滚动正文。
- 一级区块间距 24–32px，组内 12–16px，同一行控件间距约 8px；用留白、表面、单层轻分隔和字重表达层级，不使用重复卡片边框、装饰性渐变或通过缩小正文解决拥挤。
- 表格、搜索、选择器、Drawer 和表单控件必须复用 `@shenlan/ui` 共享封装。长文案应换行或在所属容器内部滚动；不得隐藏、截断关键业务内容。
- 字体变更必须在真实浏览器中核验中文、英文和代码样本的实际 Rendered Fonts/CDP 结果，并检查标题层级、长文案换行、键盘焦点、对比度和页面无横向溢出。专业依据记录在 `openspec/changes/workbench-typography-layout-v1/`，包括 Material Design 3 Typography 与 WCAG 2.2 对比度准则。

### 前端指针与键盘焦点规范

- 鼠标、触控笔或触摸点击任何可聚焦组件后，组件及其 `:focus-within` 组合外壳不得新增 outline、focus ring、halo、内嵌焦点框或第二层边框。该规则覆盖按钮、图标按钮、链接、导航、Tabs、Checkbox、Input、Textarea、Select、Search、表格行操作及 Drawer/Dialog 自动聚焦。
- 键盘 Tab、Shift+Tab 及等价键盘导航必须保留一个清楚的可见焦点指示。禁止以全局 `outline: none`、删除全部 `:focus-visible` 样式或移除键盘焦点对比度来消除鼠标点击边框。
- 输入模态必须在焦点发生前按最新 `pointerdown` / `keydown` 记录；不得仅用 `:focus-visible` 判断 pointer 与 keyboard，因为 Chromium 可能在文本输入被鼠标点击后仍匹配 `:focus-visible`。
- 抑制指针焦点只移除焦点装饰，不得覆盖 hover、selected、checked、pressed、disabled、pending 等业务状态，也不得造成控件尺寸、位置或布局跳变。
- 共享主题与共享组件负责模态策略；页面级样式不得重新加入未区分输入方式的焦点 outline、ring、halo 或重复边框。

Use these files in this order:

1. `openspec/specs/` defines the current externally visible behavior.
2. `openspec/changes/` defines proposed behavior and the implementation plan.
3. `acceptance/registry.yaml` defines the active, proposed, and superseded acceptance criteria.
4. `acceptance/traceability.yaml` links criteria to specs, code, tests, and evidence.
5. `docs/decisions/technical-decision-register.md` records confirmed architectural decisions.
6. `AGENTS.md` and `docs/development/` describe engineering constraints and workflow.
7. `docs/development/web-workbench.md` records the current frontend regression checklist.

Confirmed decisions must not be silently changed. If a decision is wrong or inconsistent, create an OpenSpec change or a new decision entry and get explicit confirmation before implementation.

## Non-Negotiable Decisions

- Product, Go module, Python package, CLI, and MCP namespace: `SolutionBench` and `solutionbench`.
- Control plane: Go. Execution runtime: Python. Web: TypeScript, React, and Vite.
- Backend: Gin, GORM, Swagger/OpenAPI, PostgreSQL, and `golang-migrate`.
- Frontend: pnpm, TanStack, Tailwind, `@shenlan/ui`, Motion, Vitest, and Playwright.
- Storage: PostgreSQL for metadata; MinIO for artifacts.
- Scheduling: Redis with asynq, transactional Outbox, and idempotent Go workers.
- External protocol: REST/OpenAPI under `/api/v1`; SSE for live events; gRPC/HTTP2 for Runner control.
- Entry points: Go CLI and MCP binaries, a Go client SDK, and a Python user SDK.
- Go and Python SDKs are generated or validated from the same OpenAPI contract and contain no platform business rules.
- Configuration: project files, user configuration, environment variables, then CLI arguments in increasing precedence. Secrets are references only.
- Configuration in Git: tasks, solutions, mappings, metrics, and templates. Never commit secrets, artifacts, caches, or run results.
- Security: isolated runner containers, Secret references, network allowlists, Plan/Apply for mutations, audit events, and export redaction.
- First release excludes authentication, multi-tenancy, GPU scheduling, direct model loading, and Jev integration.
- Local inference is connected through existing HTTP APIs such as vLLM, Ollama, or llama.cpp using OpenAI-compatible or generic HTTP providers.
- Production schema changes use explicit SQL migrations. GORM must never call `AutoMigrate`.
- Complex transactions, Outbox publication, state transitions, and batch writes must use explicit, reviewable SQL.

## Repository Layout

```text
apps/api/             Go Gin Platform API and SSE server
apps/web/             TypeScript React and Vite Web UI
apps/mcp/             Go host-first MCP server
packages/core/        Go domain models and platform services
packages/contracts/   OpenAPI, JSON Schema, Protobuf, and generated contracts
packages/sdk-go/      Go Platform API client
packages/sdk-python/  Python user SDK
packages/cli/         Go solutionbench CLI
packages/dev/         Go repository development CLI target
runners/local/        Go Runner controller
runners/http/         Go generic HTTP provider
runners/code/         Python isolated code Runner
openspec/specs/       Current behavior contracts
openspec/changes/     Active proposed changes
openspec/changes/archive/ Archived changes
acceptance/           Registry, traceability, and evidence
docs/                 Product, architecture, development, and decision docs
infra/                Docker Compose and deployment configuration
tests/                Cross-package integration and end-to-end tests
```

Use one root `go.mod` for all Go packages. Keep Python build files scoped to `packages/sdk-python`, `runners/code`, and Python plugins. Keep pnpm scoped to `apps/web`.

Keep dependency direction explicit. Applications and runners depend on packages; packages must not depend on applications. Do not create user, Workspace, tenant, or permission fields in the first-version data model.

## Required Workflow

For every user-requested implementation, configuration, UI, copy, style, or documentation change:

1. Create or update an OpenSpec change before changing implementation.
2. Define externally visible requirements and testable scenarios in delta specs.
3. Record implementation decisions in `design.md`.
4. Break work into verifiable tasks in `tasks.md`.
5. Implement only within the approved change scope.
6. Add tests and evidence that directly support acceptance criteria.
7. Run `go run ./packages/dev/cmd/solutionbench-dev verify`.
8. Update `acceptance/registry.yaml` and `acceptance/traceability.yaml` when criteria change.

Green changes such as test mapping and evidence links may be updated directly. Yellow changes such as acceptance criteria and public interface changes require explicit user confirmation. Red changes such as security, authentication, deletion semantics, and CI gate rules require explicit approval.

Frontend layout, visual style, component choice, responsive behavior, language rendering, and interaction changes are behavior changes even when the API and data model do not change. Before editing them, read `openspec/specs/frontend-regression-guardrails/spec.md` and `docs/development/web-workbench.md`, and preserve the component-library, table/drawer, typography, line-hierarchy, bilingual, and responsive baselines.

## Development Commands

Run repository tasks through the development CLI.

```powershell
go run ./packages/dev/cmd/solutionbench-dev doctor
go run ./packages/dev/cmd/solutionbench-dev validate
go run ./packages/dev/cmd/solutionbench-dev test
go run ./packages/dev/cmd/solutionbench-dev lint
go run ./packages/dev/cmd/solutionbench-dev typecheck
go run ./packages/dev/cmd/solutionbench-dev verify
```

`solutionbench-dev verify` is the local release gate. CI must invoke the same commands rather than duplicate their logic.

## Development Tool Layout

On Windows, install each development tool under `D:\Devtools\<tool>`:

```text
D:\Devtools\go\bin\go.exe
D:\Devtools\mingw\mingw64\bin\gcc.exe
D:\Devtools\golangci-lint\golangci-lint.exe
D:\Devtools\govulncheck\govulncheck.exe
D:\Devtools\uv\uv.exe
D:\Devtools\pnpm\pnpm.cmd
D:\Devtools\openspec\openspec.cmd
D:\Devtools\node\node.exe
D:\Devtools\python\python.exe
D:\Devtools\git\cmd\git.exe
```

Repository tooling must resolve these canonical locations when a tool is not on `PATH`. Do not install project CLI tools into an unrelated global package directory.

## Coding Rules

- Use Go for the control plane and keep Python only in isolated execution and Python client boundaries.
- Use `gofmt`, `go vet`, `golangci-lint`, `staticcheck`, `go test -race`, and `govulncheck` for Go changes.
- Use Python 3.12 or newer with `uv`, Ruff, and pytest only for the Python Runner, Python SDK, and plugins.
- Use `PascalCase` for exported Go identifiers, `camelCase` for unexported Go identifiers, `snake_case` for Python, and kebab-case for capability paths.
- Use OpenAPI-generated or Swagger-defined Go types at HTTP boundaries and JSON Schema for cross-language task contracts.
- Use GORM for routine CRUD and explicit transactions/SQL for state machines, Outbox, and complex writes.
- Never parse structured configuration with ad hoc string operations when a parser is available.
- Keep business logic out of HTTP handlers, CLI wrappers, MCP tools, and React components.
- Use `@shenlan/ui` for Table, Drawer, Checkbox, Select, Input and other shared controls. Compose missing compound controls through shared adapters built from its public primitives. Do not add visible native select/search controls or page-specific table/drawer implementations.
- Flexible configuration uses conventional fields and independent collapsible bubbles: one parameter, metric, object, array item or mapping item per bubble. Configuration surfaces MUST NOT use a table as their layout, MUST NOT wrap the complete form in a table, and MUST NOT contain nested tables. Resource catalogs, Cases, import previews, reviews, run results and evidence remain business data collections rendered through `SlTable`.
- Frontend visual fixes MUST preserve existing regression tests and add focused evidence when new behavior is introduced.
- Make mutations idempotent where retries are possible.
- Preserve raw provider output separately from normalized results.
- Record latency, cost, token usage, status, and environment hash when available.
- Write concise comments only where intent is not obvious. Do not narrate code.
- Add a dependency only when it removes meaningful complexity or follows a confirmed technology decision.

## Documentation Maintenance

For every code change, identify documentation impact before implementation and update affected usage guides, tutorials, examples, API/CLI references, deployment instructions, and development guides in the same change. If no documentation update is needed, record a concrete reason in the PR or delivery summary. Do not defer required documentation to an unspecified future task.

Maintain user entry points in `README.md` and `docs/README.md`. Follow `docs/development/documentation.md` and `CONTRIBUTING.md`; verify local links and examples against current behavior. Mark historical workflows explicitly and link their current replacements. Never describe proposed capabilities or unexecuted checks as implemented or passed. This rule does not add or change CI gates.

## Documentation Language

Use Chinese for product, architecture, specification, and acceptance documents. Keep code identifiers, protocol names, file paths, and OpenSpec structural keywords such as `SHALL`, `MUST`, `WHEN`, and `THEN` in English.
