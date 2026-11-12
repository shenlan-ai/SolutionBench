# 前端设计与回归检查清单

> 当前范围（2026-10-23）：仅支持桌面端，不要求手机端适配。下文手机与触屏检查为历史额外覆盖，新增工作按桌面窗口尺寸、长文本、键盘及焦点验收；保留既有测试和 CI 门禁。UI/UX 整改按[审核台账](../design/uiux-review-log.md)逐项保存前后截图，等待用户通过或回退。

本清单是所有 Web 视觉、布局、文案和交互修改的强制检查入口。设计意图见 `docs/design/frontend-visual-system.md`，行为规范见 `openspec/specs/frontend-visual-system` 与 `openspec/specs/frontend-regression-guardrails`。

## 修改前

- 先创建或更新 OpenSpec change，确认影响的是视觉系统、行为回归还是业务流程。
- 阅读 `theme.css`、相关页面和共享组件，不从零创建等价组件。
- 记录修改前的 1440px、375px、320px 截图；涉及 Drawer 或表格时同时记录详情和交互状态。

## 视觉系统

- 颜色只使用 `theme.css` 中的 token，不在 TSX 或页面 CSS 中写十六进制、`rgb` 或 `oklch`。
- 英文继续使用 Outfit，结构化数据继续使用 IBM Plex Mono，中文使用共享 CJK 字体栈。
- 间距使用 4、8、12、16、24、32、48 的尺度；标题、说明、边界、正文之间必须稳定分开。
- 线条只分强结构线、普通边界线和轻量辅助线，同一位置不得叠加重复线。
- 控件圆角 6px，面板和容器圆角最多 8px；阴影只用于 Drawer、Popover 和必要的轻层级。

## 文案密度

- 标题、表头、字段标签、状态和空态已经能表达含义时，不追加固定解释小字。
- 目录页不得重复显示“点击名称查看详情”“当前显示 x/y”等结构性说明。
- 只有影响版本不可变性、兼容性、风险、校验、成本或下一步操作的内容才保留说明。
- 删除文案后仍必须保留可执行动作、错误原因、当前状态和用户下一步。

## 组件和交互

- 搜索、选择、表格、Drawer、Dialog、Tabs、Tooltip 与表单控件继续使用 `@shenlan/ui` 共享封装；不得加入可见的原生 select、search 或页面级等价皮肤。
- Table 资源行 hover 只改变行表面；子元素必须透明，名称、说明、图标保持可读。
- 导航、选择卡片和参数卡片 hover 必须同时检查标题、说明和图标颜色；交互容器与子元素状态不能分叉。
- 已显示文字的导航项不得再生成同文案 Tooltip；Tooltip 只用于图标主导或需要补充说明的控件。
- 侧边栏不得重复工具栏和页面头的状态、计数或运行摘要；新增侧边栏内容前先确认它是否已有更合适的位置。
- 品牌区保持品牌图标和名称，不添加可推断的子标题或宣传性小字。
- 新浏览器默认英文；只有本地保存的明确语言选择可以覆盖默认值。
- 行内状态徽标、来源徽标和计数徽标必须检查行 hover、selected 和 focus 状态下的背景与文字颜色。
- selected 状态必须与 hover 区分，使用 accent-soft、边界或左侧强调线。
- Drawer 关闭控件仍在对话框固定顶部区域，长表单滚动不得重叠。
- 路由、历史记录、语言切换和用户输入保真逻辑不得因视觉修改改变。

## 响应式和状态

- 检查 1440、1280、1100、1024、960、860、768、620、480、375、320 宽度和 200% 文字缩放。
- 检查 loading、empty、error、disabled、success、warning、failed、selected 和 focus-visible。
- 页面不得出现横向滚动条、控件裁切、文字重叠或按钮文字换行。
- 移动端 Table 只保留必要列，Drawer 占满视口；主操作必须仍可触达。

## 自动门禁

以下命令必须通过：

```powershell
node scripts/check-web-design-system.mjs
node scripts/check-web-i18n.mjs
pnpm --dir apps/web test -- --run
pnpm --dir apps/web typecheck
pnpm --dir apps/web lint
pnpm --dir apps/web test:e2e
pnpm --dir apps/web build
go run ./packages/dev/cmd/solutionbench-dev validate
```

发布前还必须运行：

```powershell
go run ./packages/dev/cmd/solutionbench-dev verify
```

## 页面审计矩阵

| 页面 | 目录 | 详情 | 创建/编辑 | 空态/错误 | 1440 | 375/320 |
| --- | --- | --- | --- | --- | --- | --- |
| Overview | 必查 | 不适用 | 不适用 | 必查 | 必查 | 必查 |
| Tasks | 必查 | 必查 | 必查 | 必查 | 必查 | 必查 |
| SolutionTemplates | 必查 | 必查 | 必查 | 必查 | 必查 | 必查 |
| EvaluationTemplates | 必查 | 必查 | 必查 | 必查 | 必查 | 必查 |
| Datasets | 必查 | 必查 | 必查 | 必查 | 必查 | 必查 |
| Solutions | 必查 | 必查 | 必查 | 必查 | 必查 | 必查 |
| Plans | 必查 | 必查 | 必查 | 必查 | 必查 | 必查 |
| Runs | 必查 | 必查 | 不适用 | 必查 | 必查 | 必查 |

## 交付证据

- OpenSpec change 和更新后的 spec。
- 设计说明变化，尤其是新增 token、例外或交互模式。
- 设计系统检查、i18n、unit、typecheck、lint、E2E 和 build 输出。
- 至少包含桌面和移动端截图；`acceptance/evidence/` 中保留可审计文件。
