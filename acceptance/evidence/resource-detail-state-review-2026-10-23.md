# 第 05 项：无效资源链接的加载、不存在及失败反馈（已通过并保留）

变更：`desktop-only-reviewed-ui-improvements-v1`。前四项均已明确通过；2026-10-23 用户明确回复“通过”，本项保留，允许开始第 06 项。

## 问题与候选行为

原共享 useResourceDetail 只返回 data，丢弃加载和失败；页面只在对象存在时打开侧栏，导致无效链接静默停在目录。两类模板只查目录缓存，无法区分版本不存在和目录未加载。

候选共享查询返回 data/status/retry；七类详情的侧栏由 URL 中的 ID 控制，加载、不存在、失败与正常内容在原侧栏呈现。APIError 保留 HTTP 状态供前端区分 404 和其他错误，不改变 REST 契约或后端语义。模板通过现有详情 API 的 version 参数读取并校验标识/版本；缓存匹配与历史无版本链接保持原语义。状态解释用共享问号，内部错误不展示。加载中禁用重试，可关闭或返回目录；旧请求晚到不恢复旧选中。

## 截图与环境

`.codex-artifacts/uiux-review-20261023/05-resource-detail-state/` 保存 1440×1000 中文 Chromium 的同场景 before/after：`missing` 为本地真实 `/tasks/ui-review-missing-resource` 404；`loading` 与 `error` 为受控延迟与 503 详情响应、目录仍用真实本地 API。状态 JSON 标记真实与 mock 来源及请求记录，不冒充真实服务故障。全部截图阻断真实写请求，不创建资源或运行付费评测。

## 验证

- `playwright-final.log`：67 passed，本项新增 25 个（`resource-detail-state.spec.ts`），保留原 `direct-editors` 10、`task-draft-guard` 16、`resource-save-dirty` 8、`run-progress-outcome` 8，共 42 个既有回归，未删改旧断言。
- 七类资源 × 中英文共 14 个恢复场景：404 正确显示不存在，键盘聚焦问号及 Escape 保留侧栏/焦点；重试显示加载并禁用重复点击；503 显示失败且不泄露内部消息；再次重试恢复原编辑器或结果摘要，刷新仍打开同一资源、关闭返回目录；零写请求和页面异常。桌面宽度 1280/1440/1920px 轮换采样，1280 使用 reduced motion，均无整页横向溢出。`checked-<catalog>-<language>.png` 保存失败状态。
- 6 个错误分类场景覆盖网络中断、401、403、503、404 非 JSON 响应、200 返回错误 ID；即使非 404 错误的 body code 写为 not_found，也仍显示加载失败。各场景核对返回目录、历史重开与 Escape 关闭。
- 两类模板各 2 个场景：指定 @99 时使用 version=99，404 不回退、返回错误版本视为失败、正确版本恢复；历史无版本链接优先沿用目录匹配，不额外发起详情请求。特意延迟目录且详情 API 指向不同版本时，保持加载直到目录就绪，避免编辑对象切换。
- 竞态场景在旧 Task 详情请求延迟时返回目录，键盘打开另一任务后再释放旧响应，等待该旧响应实际完成后核对新任务仍保持且关闭后不重开。
- 首次 23 个场景为 19 passed / 4 failed：2 个英文场景缺少“重试”翻译，2 个历史模板链接在目录未就绪时提前请求默认版本。已补充翻译、在无版本模板首次加载期间等待目录，并增加 2 个明确延迟目录场景，最终 67 个场景整体重跑通过。`playwright.log` 保留首次结果。
- `vitest-final.log`：16 文件 58 测试通过；`lint-final.log`：ESLint 通过；`build-final.log`：TypeScript 和生产构建通过，已有大 chunk 警告保留。当前 OpenSpec change strict validation 通过。
- 必需开发 CLI verify 已执行，`verify.log`：validate 为 95 passed / 1 failed，仍被既有 `cloud-service-templates-v1` 缺少 delta specs 阻断，未修该 change 或放宽门禁；后续整仓检查未继续，不能声明整仓通过。
- `before/after-<scenario>-state.json` 三组均零写请求、零页面异常。真实 404 与受控延迟/503 的来源分别标记；`comparison.png` 只裁切并排显示真实 404 前后原始视口，不改变产品数值或文案。状态区与固定标题内边距已对齐。
- 组件来源：侧栏继续使用 HeroUI Drawer 的共享 Sheet；按钮使用 Animate UI Button 的 ui.tsx 封装；加载使用既有 LoadingState；解释使用共享 Radix Tooltip/Animate UI Button/Lucide CircleHelp；状态图标来自 Lucide。没有新依赖、原生替代控件或页面专用表格/侧栏。
- Chromium 桌面已验收。既有 390/320px 测试保留并通过，没有增加手机适配；其他浏览器、完整动效回放未验证，本项未新增动画。边界、重试和保存回归均用 mock API，未修改真实资源或运行评测。

## 审核与恢复

2026-10-23 用户明确审核通过并保留。以下恢复清单只作历史证据，不得再覆盖后续工作。`baseline/` 与 `manifest.json` 保存前四项批准后的原文件和哈希；`candidate.json` 标记本项交付状态；`restore.mjs` 默认只预览，明确拒绝后才按清单恢复，拒绝时另存审核记录与截图，禁止整仓 reset/clean。

文档影响为深链接阅读/恢复流程、前端回归清单和逐项审核追踪，已同步概念指南与验收文件；公开 API、SDK、CLI/MCP、部署和后端未改，无需修改这些指南。
