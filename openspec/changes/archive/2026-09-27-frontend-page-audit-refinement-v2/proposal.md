# Proposal

## Why

第二轮逐页浏览器审计在第一轮组件库替换和线条清理之后又发现了若干局部回退风险：文本操作的点击区域只有 23px，搜索清除按钮只有 20px；计划创建抽屉同时渲染两层标题；计划详情嵌入抽屉时“执行计划”动作可能越界；运行评审表格中的长 JSON 会撑高表格并把下拉框压成窄列。

## What Changes

- 将文本操作和搜索清除控件的最小可点击尺寸提升到可稳定操作的规格。
- 移除计划创建抽屉中的重复标题，保留抽屉外的唯一标题。
- 将计划详情的嵌入操作移动到抽屉正文，避免隐藏 Header 或越界。
- 为运行评审表格增加稳定列宽和长文本两行限制，保护判定、评分和操作列。
- 继续移除数据预览和资源目录中的逐行分隔线，只保留区块结构线。
- 增加 Playwright 回归，防止可见原生搜索/选择控件、表格行线和小点击区域重新出现。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-regression-guardrails`: 增加交互尺寸、嵌入标题、评审表格稳定性和行线约束。

## Impact

- `apps/web/src/components/library-controls.tsx`
- `apps/web/src/pages/PlansPage.tsx`
- `apps/web/src/ResultsWorkspace.tsx`
- `apps/web/src/styles.css`
- `apps/web/e2e/workspace.spec.ts`

不修改 API、数据模型、查询参数或持久化行为。

## Non-Goals

- 不替换普通文本输入和文本域。
- 不改变页面路由名称。
- 不保留页面级重复标题作为装饰。
