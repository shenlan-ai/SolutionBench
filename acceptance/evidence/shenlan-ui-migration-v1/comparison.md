# Shenlan UI 新旧组件库对照

## 对照环境

| 项目 | 值 |
| --- | --- |
| Change | `shenlan-ui-migration-v1` |
| Branch | `feature/shenlan-ui-migration-v1` |
| 旧组件库入口 | `http://127.0.0.1:5173` |
| 新组件库入口 | `http://127.0.0.1:5174` |
| Legacy worktree | `D:\MyProject\shenlan-ai\SolutionBench-legacy-ui`，detached `c7a438e` |
| Design contract | `openspec/context/frontend-design.contract.yaml` version `2` |
| Target library | local `@shenlan/ui@0.1.0-alpha.0` |
| Browser | Chrome for Testing `153.0.8010.12` |
| Playwright | `1.63.0` |
| OS | Windows 11 Professional `10.0.26200`，64-bit |
| Locale | `zh-CN` |
| Fixture | `apps/web/e2e/fixtures.ts` 的 `mockSchedulesAndRunCatalog(page, "zh-CN")` |
| Routes | `/evaluation-templates` 与 `/evaluation-templates/classification-evaluation%401` |
| Viewports | `1280x720`、`1440x900`、`1920x1080` |

两组截图使用相同 fixture、语言、路由、视口和交互步骤。目标不是像素完全一致，而是观察更换组件库后实际呈现的密度、边界、圆角、浮层、状态和交互差异。

## 直接并排对照

| Legacy：当前线上组件库 | Current：`@shenlan/ui` |
| --- | --- |
| ![legacy catalog 1440](../assets/shenlan-ui-migration-v1/legacy-catalog-1440x900-zh-CN.png) | ![shenlan catalog 1440](../assets/shenlan-ui-migration-v1/shenlan-catalog-1440x900-zh-CN.png) |
| ![legacy drawer 1440](../assets/shenlan-ui-migration-v1/legacy-drawer-1440x900-zh-CN.png) | ![shenlan drawer 1440](../assets/shenlan-ui-migration-v1/shenlan-drawer-1440x900-zh-CN.png) |
| ![legacy select open 1440](../assets/shenlan-ui-migration-v1/legacy-select-open-1440x900-zh-CN.png) | ![shenlan select open 1440](../assets/shenlan-ui-migration-v1/shenlan-select-open-1440x900-zh-CN.png) |
| ![legacy search no match 1440](../assets/shenlan-ui-migration-v1/legacy-search-no-match-1440x900-zh-CN.png) | ![shenlan search no match 1440](../assets/shenlan-ui-migration-v1/shenlan-search-no-match-1440x900-zh-CN.png) |

## 视口证据

| State | Legacy | Current |
| --- | --- | --- |
| Catalog `1280x720` | [打开](../assets/shenlan-ui-migration-v1/legacy-catalog-1280x720-zh-CN.png) | [打开](../assets/shenlan-ui-migration-v1/shenlan-catalog-1280x720-zh-CN.png) |
| Catalog `1440x900` | [打开](../assets/shenlan-ui-migration-v1/legacy-catalog-1440x900-zh-CN.png) | [打开](../assets/shenlan-ui-migration-v1/shenlan-catalog-1440x900-zh-CN.png) |
| Catalog `1920x1080` | [打开](../assets/shenlan-ui-migration-v1/legacy-catalog-1920x1080-zh-CN.png) | [打开](../assets/shenlan-ui-migration-v1/shenlan-catalog-1920x1080-zh-CN.png) |
| Drawer `1280x720` | [打开](../assets/shenlan-ui-migration-v1/legacy-drawer-1280x720-zh-CN.png) | [打开](../assets/shenlan-ui-migration-v1/shenlan-drawer-1280x720-zh-CN.png) |
| Drawer `1440x900` | [打开](../assets/shenlan-ui-migration-v1/legacy-drawer-1440x900-zh-CN.png) | [打开](../assets/shenlan-ui-migration-v1/shenlan-drawer-1440x900-zh-CN.png) |
| Drawer `1920x1080` | [打开](../assets/shenlan-ui-migration-v1/legacy-drawer-1920x1080-zh-CN.png) | [打开](../assets/shenlan-ui-migration-v1/shenlan-drawer-1920x1080-zh-CN.png) |
| Select open `1440x900` | [打开](../assets/shenlan-ui-migration-v1/legacy-select-open-1440x900-zh-CN.png) | [打开](../assets/shenlan-ui-migration-v1/shenlan-select-open-1440x900-zh-CN.png) |
| No match `1440x900` | [打开](../assets/shenlan-ui-migration-v1/legacy-search-no-match-1440x900-zh-CN.png) | [打开](../assets/shenlan-ui-migration-v1/shenlan-search-no-match-1440x900-zh-CN.png) |

## 可见差异

- `@shenlan/ui` 的按钮、Input、Select、Textarea 和 Tabs 使用 `5px-8px` 的紧凑矩形边界；关闭、帮助和侧栏工具等纯图标动作保留圆形点击盒。Graphite Ledger 的主体布局和阅读轴保持不变。
- Select 展开层更紧凑，选项 hover/selected 使用独立圆角表面，并增加更明显的浮层阴影。
- 资源编辑 Drawer 的整体宽度与内部间距有调整；高级设置呈现为更明确的独立描边容器。
- 新组件库的空结果标题字重更明显，图标与标题之间的距离更紧；legacy 使用更轻的标题和带底色的图标容器。
- 表格保持相同列结构和操作位置，新版本的表头、行分隔和交互表面视觉更轻。
- 导航、页头、主操作顺序、字段分组、业务值、空态文案和 Drawer 内的保存流程保持一致。

以上差异来自目标组件库的默认外观和共享适配层，不是为了像素一致而复制旧皮肤。是否属于可接受迁移结果由独立 `frontend-acceptance` 报告确认。

## 验证范围

- 对照截图：`shenlan-ui-comparison.spec.ts`，当前 16 张 legacy/current 匹配截图重新生成，`1 passed`。
- Chromium 全量 E2E 基线：`457 passed / 7 failed / 2 skipped`，耗时约 38 分钟；失败集中在 disclosure 表单错误的重复展示和一处模板指标字段定位歧义。
- 修复后定向 Chromium 回归：`e2e/disclosure.spec.ts` 为 `8 passed`；`e2e/workspace.spec.ts --grep "inline template metric field list en 320"` 为 `1 passed`。根因是 `SlInput`/`SlTextarea` 适配层没有同步旧测试和业务状态所需的 `data-editor-error`、`data-required-message` 原生属性，业务校验判断本身未改动。
- 修复后完整 `frontend-design-conformance.spec.ts`：`18 passed`，覆盖紧凑几何、内容槽、指针/键盘焦点、pending、中英文六类编辑器、风险与非破坏性确认、reduced motion 和兼容宽度。
- 修复后 `task-draft-guard.spec.ts`：`16 passed`；Drawer 来源焦点定向回归：`1 passed`。
- 修复后 `workbench-motion.spec.ts` 源站运行：`8 passed / 3 skipped`；三个生产预览视口的 `>50ms` long-task 检查：`3 passed`。
- Web 单元测试：`20 files / 76 tests passed`。
- Web `typecheck`、production `build` 均通过；`lint` 为 `0 errors / 2 warnings`，警告来自共享控制适配器的 Fast Refresh 多导出提示。build 仅有既有的 chunk 大于 500 kB 警告。
- `node scripts/check-web-design-system.mjs` 通过，确认业务源码以 `@shenlan/ui` 为主组件来源。
- `openspec validate shenlan-ui-migration-v1 --strict --no-interactive` 通过。
- `go run ./packages/dev/cmd/solutionbench-dev validate` 通过：i18n、Web 设计系统和全部 35 个严格 OpenSpec 条目均为 `0 failed`。
- 设置 `SOLUTIONBENCH_SKIP_E2E=true` 的仓库 `verify` 已通过 OpenSpec、设计系统、Go/Python/Web 测试、typecheck、lint、契约和构建，最终仅被 `govulncheck` 阻断：`GO-2026-6859`，涉及 `net/http@go1.26.10`，修复版本为 `net/http@go1.26.11`，与本次 UI 迁移无关。
- 不带 `SOLUTIONBENCH_SKIP_E2E` 的完整 `verify` 无法完成：`packages/dev/internal/devcli/cli.go` 的外层超时为 20 分钟，而 Web 全量 E2E 实测约 38 分钟。
- 独立验收结论记录在 change 的 `verification.md`。

## 未验证限制

- 本对照只覆盖 Chrome for Testing/Chromium，不包含 Firefox、WebKit、Safari 或 Edge 的独立浏览器证据。
- 产品当前只承诺桌面浏览器体验；320/375/390/960/1024 等窄视口仅作为存量兼容回归，不形成移动端或触屏支持承诺。
- 截图使用本地 mock fixture，不覆盖真实后端大数据量、网络抖动、外部身份系统或生产部署差异。
- 静态截图只用于比较外观；焦点、pending、键盘、取消、失败恢复、动效和 reduced motion 由 Playwright 行为断言与独立验收覆盖。
- 修复后没有再次执行完整 38 分钟 E2E 套件；已执行与本次迁移直接相关的设计一致性、任务草稿、Drawer 焦点、动效和对照截图回归。
- 仓库完整 `verify` 被 Go 标准库 `govulncheck` 和 20 分钟 CLI 超时阻断，不能记为全绿。
