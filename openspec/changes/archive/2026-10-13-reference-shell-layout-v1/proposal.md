# Proposal

## Why

当前工作台仍以密集表格、短间距和连续结构线为主，页面骨架没有明显借鉴现代 API 管理后台的留白、表面层级和导航节奏。用户希望参考 `best-api.huggingclaw.store` 的侧边栏、内容布局、距离和层次感，改善 SolutionBench 的整体信息架构与视觉节奏。

## What Changes

- 左侧导航改为更清晰的分组导航：品牌区、分组标题、导航项和状态区使用一致的垂直节奏，并通过轻量表面和激活态表达层级。
- 顶部工具栏改为更宽松的高度和左右内边距，减弱与内容区的割裂。
- 主内容区扩大水平与垂直留白，页面标题、说明、筛选、目录、详情按钮和区块之间使用统一层级。
- 目录、面板、抽屉和说明区减少硬边框与连续线条，优先通过白色表面、间距、字号、字重和轻量边界组织内容。
- 右侧详情 Drawer 使用与主页面一致的间距系统，头部、身份摘要、页签和滚动正文形成稳定层级。
- 移动端继续使用单列、全宽抽屉和可滚动导航，并保持无页面横向溢出。

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `frontend-visual-system`: 调整工作台壳层、导航、主内容、目录和抽屉的空间与层次规则。
- `frontend-regression-guardrails`: 保护新的侧边栏节奏、内容留白、响应式和无溢出基线。

## Impact

影响 Web 壳层、导航、页面容器、WorkbenchSection、目录表面、右侧 Drawer 以及相关的 Playwright 视觉回归检查。不改变 API、数据模型或业务逻辑。
