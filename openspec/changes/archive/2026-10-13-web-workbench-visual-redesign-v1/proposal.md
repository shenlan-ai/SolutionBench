# Proposal

## Why

SolutionBench 的 Web 工作台已经具备完整的资源目录、详情抽屉和评测流程，但多轮页面补丁让侧边栏、页面区块和右侧 Drawer 的视觉节奏不一致，结构线与表面层级过多，长时间使用时扫读负担较高。现在需要以共享视觉源头重构所有主页面，让工作台自然、简约、可读，同时保留现有表格优先、右侧抽屉、双语和响应式基线。

## What Changes

- 将壳层收敛为“安静的实验台账”方向：冷纸色背景、白色内容表面、清晰黑字、单一钴蓝行动色和少量语义状态色。
- 重设计桌面侧边栏和移动导航 Drawer 的品牌区、分组导航、激活态、间距和状态表达，移除重复的装饰性内容。
- 统一 Overview、Tasks、Solution Templates、Evaluation Templates、Datasets、Solutions、Plans 和 Runs 的页面标题、筛选、区块、表格和空态节奏。
- 统一所有详情与创建右侧 Drawer 的顶部关闭区、标题身份层、正文留白、表单操作区和滚动边界；保留直接详情路由与关闭返回目录行为。
- 降低重复边框、强阴影和嵌套卡片，使用共享 token、对齐、留白、字重和轻量分隔建立层级。
- 保持 HeroUI Table、Drawer、Select、SearchField 和 Animate UI 控件归属，不改变 API、数据模型、路由和业务语义。
- 增加桌面、窄屏、悬停、选中、打开 Drawer 和移动导航的视觉证据与回归检查。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-visual-system`: 更新工作台壳层、页面、目录、表面、Drawer 和响应式视觉规则。
- `frontend-regression-guardrails`: 增加全站视觉层级、右侧 Drawer chrome、移动侧栏和无溢出的保护场景。
- `web-evaluation-workbench`: 明确所有主页面共享页面骨架与 Drawer 视觉入口，同时保持现有资源流程。

## Impact

主要影响 `apps/web/src/theme.css`、`apps/web/src/styles.css`、`apps/web/src/AppShell.tsx`、共享 Workbench/ResourceTable/Sheet 组件、主页面局部 class 以及前端 E2E/视觉证据。不会新增依赖，不修改 Go API、数据库、OpenAPI 契约或资源持久化语义。
