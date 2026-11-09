# Proposal

## Why

v4 已修复目录路由、状态一致性、无障碍动作名称和部分详情层级，但逐页视觉与滚动交互审计仍发现以下问题：

- 移动端抽屉滚动后，浮动关闭按钮会覆盖正在编辑的输入控件。
- 资源表仍带 15px 外层圆角和 12px 单元格圆角，超出当前 4-8px 几何基线。
- 工作台区块仍残留装饰性盒阴影，与无阴影、结构线优先的视觉基线冲突。
- Dataset 目录直接展示内部 UUID 列，普通用户视图暴露技术标识。
- EvaluationTemplate 创建表单在 375px 下把“越高越好”等指标方向压成两行。
- JSON、Manifest 和参数编辑器软换行，破坏 JSON 行结构并降低可读性。
- 资源主字段的详情箭头被推到整列最右侧，与名称失去视觉关联。

## What Changes

- 抽屉关闭控件改为不参与滚动内容叠放的固定顶端操作区；滚动后不得覆盖表单控件。
- 统一资源表、面板和结构化编辑器圆角到 4-8px，并移除装饰性盒阴影。
- 移除 Dataset 目录中的内部 UUID 列，保留名称、说明和创建时间等用户信息。
- 指标编辑器在窄屏改为“名称整行 + 两个选择器并排 + 删除按钮”布局，禁止标签竖排或换行。
- JSON 和结构化配置编辑器禁止软换行，使用编辑器内部横向滚动。
- 资源主字段的详情箭头紧邻名称，同时保留整行可点击行为。
- 增加桌面和 375/320px 视觉回归、滚动重叠检查和结构编辑器检查。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-regression-guardrails`: 增加几何、阴影、抽屉滚动、数据隐私、响应式表单和结构化编辑器约束。

## Impact

- `apps/web/src/components/ui/sheet.tsx`
- `apps/web/src/pages/DatasetsPage.tsx`
- `apps/web/src/workbench.tsx`
- `apps/web/src/styles.css`
- `apps/web/e2e/workspace.spec.ts`
- 视觉证据与开发检查清单。

不修改 API、数据模型、路由参数或持久化行为。

## Non-Goals

- 不更换 HeroUI、Animate UI 或当前黑白工作台视觉体系。
- 不改变表格列的业务数据，只移除不应出现在普通目录视图的内部标识。
- 不增加新的页面或表单流程。
