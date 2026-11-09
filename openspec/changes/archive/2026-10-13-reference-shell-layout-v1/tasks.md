# Tasks

## 1. Shell Layout

- [x] 1.1 调整左栏宽度、导航分组、导航项高度、激活态和品牌区间距，参考 API 管理后台的侧边栏节奏。
- [x] 1.2 调整顶部工具栏高度、内边距和内容区最大宽度，建立稳定的页面外框。

## 2. Content Rhythm

- [x] 2.1 统一 PageHeader、WorkbenchSection、筛选区、目录表面和详情抽屉的间距、圆角和边界。
- [x] 2.2 保持表格紧凑，同时增加表头、行内容、空态和操作区留白。
- [x] 2.3 调整 Solution 详情抽屉的摘要、页签、参数网格和配置页签，使其符合新的壳层层级。

## 3. Responsive

- [x] 3.1 更新桌面、移动端导航和抽屉的响应式间距，确保 1440、1024、620、375 和 320px 无横向溢出。

## 4. Verification

- [x] 4.1 更新 Playwright 几何与视觉断言，覆盖侧边栏、主内容宽度、页头间距和抽屉布局。
- [x] 4.2 运行 Web i18n、设计系统、Vitest、typecheck、lint、Playwright、build、OpenSpec strict 和 `solutionbench-dev verify`，记录证据与既有 `govulncheck` 阻塞。
