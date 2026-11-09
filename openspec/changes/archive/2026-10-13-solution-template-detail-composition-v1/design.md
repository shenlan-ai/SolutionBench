# Design

## Context

见 `proposal.md`。模板详情是只读抽屉，信息密度高，不需要卡片化装饰。

## Decisions

- 用一条工具栏承载身份：来源徽标、类型徽标、`id · vN`、参数数量，右侧放导出动作。删掉与之重复的 `detail-ledger` 四项栅格。
- 参数列表改为“术语 / 说明”两列行式布局，行高由右侧说明决定；左侧参数名使用等宽字，避免多列卡片参差。
- 基础与高级参数使用小标题分组，与创建表单的“高级设置”分层对齐。
- 行分隔沿用 `metric-ledger` 的 `border-bottom: 1px solid var(--line)`，同一位置只保留一级线。
- 620px 及以下断点把参数行折叠为单列，术语在上、说明在下。

## Risks / Trade-offs

- [共享 `.parameter-reference-list` 影响评测模板抽屉] → 同步调整该抽屉的标记与文案，使两处一致，而不是只改一处。
- [移除 Solution 模板的 `detail-ledger`] → 模板类型、ID、版本与参数数量仍在工具栏中呈现，没有信息丢失。

## Migration Plan

无数据迁移。
