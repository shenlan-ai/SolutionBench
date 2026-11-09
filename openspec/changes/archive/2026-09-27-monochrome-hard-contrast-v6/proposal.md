# Proposal

## Why

当前界面虽然以黑白为主要视觉语言，但仍大量使用浅灰背景、灰色辅助文字、灰边框、半透明遮罩和语义色。用户要求所有背景只能使用纯黑或纯白，所有字体和图标也只能使用纯黑或纯白；层级与重点必须通过字重、黑白反相、边框样式和标签表达，而不是靠灰色中间层。

## What Changes

- 将主画布、侧栏、工具栏、表格、抽屉、弹层、空态和卡片统一为纯白背景。
- 将正文、标题、辅助文字、图标、边框统一为纯黑；在黑色表面上统一为纯白。
- 移除灰色、绿色、橙色、红色和半透明视觉色值，不允许通过透明度生成灰阶。
- 主操作、选中导航、表头、关键状态使用纯黑底纯白字；普通操作为纯白底纯黑字。
- hover、focus、selected、disabled 状态只使用黑白反相、字重、边框线型和 outline 区分。
- 状态差异通过本地化标签、字重、实线/虚线边框和黑白反相表达，颜色不再承担状态含义。
- 移除装饰性阴影；焦点态改用清晰的黑白 outline。
- 增加可执行颜色扫描和桌面/移动截图，禁止非黑白 token 回退。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-regression-guardrails`: 将视觉系统从“中性灰工作台”改为“纯黑纯白硬对比工作台”。

## Impact

- `apps/web/src/styles.css`
- `apps/web/src/components/ui/badge.tsx`
- `apps/web/src/components/ui/button.tsx`
- 其他共享 UI 适配层中的颜色 token
- `apps/web/e2e/workspace.spec.ts`
- 视觉证据与开发检查清单

不修改 API、数据模型、页面结构或业务文案。

## Non-Goals

- 不取消状态含义，只取消用颜色表达状态。
- 不改变字号、间距、路由、组件库或响应式结构。
- 不把用户内容反转成白字黑底。
