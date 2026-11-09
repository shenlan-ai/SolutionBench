# Proposal

## Why

Solution 模板详情抽屉当前的内部排版有明显问题：抽屉标题已经显示模板名，内部又重复一个“模板详情”区块标题；模板类型与版本在徽标行和明细栅格中重复出现，4 项明细放进 3 列网格后让“版本”单独换行，留下大片空白；参数区是 `auto-fit` 三列卡片，长说明与短说明混排，行高不齐、底部留白严重。同一套参数列表也被评测模板抽屉复用，问题一致。

## What Changes

- 移除 Solution 模板详情抽屉内重复的“模板详情”标题与重复的属性栅格，改为“身份徽标 + 参数数量 + 导出 JSON”的紧凑工具栏。
- 参数区从不定高多列卡片改为两列行式列表：左侧参数名与 `类型 · 必填/可选`，右侧说明与默认值，行间使用统一分隔线，长短说明不再互相撑高。
- Solution 模板参数按基础/高级分组，与创建表单的参数分层保持一致。
- 同一套行式列表同时应用到评测模板抽屉的“Plan 可配置参数”，保证同类信息排版一致。
- 620px 及以下断点把参数行折叠为单列，避免左侧术语列挤压说明。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`: 模板详情抽屉的身份区与参数区排版、参数分组。
- `frontend-regression-guardrails`: 新增参数行式列表与去重身份区的排版基线。

## Impact

主要影响 `apps/web/src/pages/SolutionTemplatesPage.tsx`、`apps/web/src/pages/EvaluationTemplatesPage.tsx`、`apps/web/src/styles.css`、`apps/web/src/i18n.tsx`、`docs/development/web-workbench.md` 和 Web 测试；不改变模板数据、API 或导出内容。
