# 前端设计合同收敛与圆形优先

## Why

SolutionBench Web 工作台已经具备完整业务闭环，但共享主题同时保存了多轮历史覆盖：同类按钮、搜索框、选择器、Tabs、导航项和状态标签在不同页面仍可能得到方角或局部圆角；交互反馈、长文本、焦点和窄视口兼容状态也缺少一条面向整站的可执行圆形回归基线。

用户明确要求在继续符合 `frontend-design` 与 `frontend-acceptance` 的前提下优化整个前端，并优先采用圆形。当前是唯一受支持端面 `web-workbench`，所以共享控件、全局 token 和页面局部样式必须一起收敛，不能只调整首屏。

## What Changes

- 将按钮、仅图标动作、搜索、Select/Input、Tabs、分段控制、导航项、紧凑筛选和状态标签统一为圆形优先的胶囊或正圆几何。
- 保留 Checkbox 等具有固定方形语义的控件；表格、面板、编辑器、Drawer、Dialog 和代码/数据表面继续使用合同规定的紧凑内容圆角。
- 将圆角、交互态前景/背景、焦点、pending 和紧凑内容边界统一收敛到共享 token 与共享组件，清理页面级方角覆盖。
- 区分指针与键盘输入模态：鼠标或触控点击后不新增 outline、ring、halo 或第二层聚焦边框；键盘导航仍保留一个清楚的可见焦点。
- 对所有主路由、六类资源编辑器、运行结果、评审、决策证据、空/错/加载状态和主要 Dialog/Drawer 重新执行设计合同与视觉完整性检查。
- 增加真实浏览器回归：主控件几何、状态色对、标签可见性、页面无横向溢出、指针/键盘焦点与 reduced-motion，并保存目标桌面尺寸和中英双语证据。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-visual-system`：新增圆形优先交互控件、紧凑内容表面和全站共享几何收敛要求。
- `frontend-regression-guardrails`：新增跨路由、跨 Drawer/Dialog 的圆形几何、状态、标签、溢出和回归保护。

## Impact

- Frontend surface：`web-workbench`。
- OpenSpec change ID：`frontend-design-conformance-v1`。
- Planned delivery commit subject：`feat(web): enforce circular-first design [frontend-design-conformance-v1]`。
- UI source：`apps/web/src/theme.css`、`apps/web/src/styles.css`、共享 UI 封装及必要的页面级局部覆盖。
- Tests：Web 单元测试、typecheck、lint、build、Playwright 全站设计规则与新增圆形合同回归。
- Evidence：`acceptance/evidence/frontend-design-conformance-v1/`。
- Public API、数据模型、依赖、权限和业务语义：无变化。

## Non-Goals

- 不改变 Graphite Ledger 的视觉方向、字体、页面原型、组件库或图标库。
- 不新增移动端、触屏或跨端支持承诺；现有窄视口行为仅作为兼容覆盖保留。
- 不增加装饰性渐变、插图、卡片 Dashboard 或第二轮视觉品牌。
- 不修改资源保存、运行、评审、发布、删除或权限业务流程。
