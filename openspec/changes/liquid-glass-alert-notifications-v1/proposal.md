# Proposal

## Why

Workbench 当前的全局提示分散在页面内联告警、Plan 执行成功条和定时任务操作反馈中，位置、生命周期和视觉材质不一致。用户需要所有提示消息统一使用右上角浮层 Alert，以液态玻璃材质模仿 Apple 原生消息通知，并通过有界队列避免页面被大量消息淹没。

## What Changes

- Web 应用 SHALL 提供单一全局 Alert 通知入口，所有非字段级操作反馈通过右上角浮层显示。
- 每条 Alert 默认显示 5000ms；鼠标悬停、键盘聚焦或消息栈展开时暂停计时。
- 多条消息 SHALL 由 `@shenlan/ui` `SlAlertStack` 从新到旧堆叠；普通状态保持折叠，悬停、聚焦或触控展开全部消息。
- 队列 SHALL 最多保留 5 条；第 6 条到达时自动移除最早消息。
- Alert SHALL 使用 `liquid-glass` 材质、语义 tone 和可读文本，模仿 Apple 原生消息通知的紧凑层级与圆角表面。
- 平台 API 不可用、Plan 执行接受/失败、定时任务启停/手动触发及其操作失败 SHALL 迁移到统一 Alert。
- 字段级校验、内容加载失败、详情缺失和不可执行阻塞 SHALL 保留在原因附近，不改为自动消失的全局消息。

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `web-evaluation-workbench`: 全局提示 SHALL 以右上角、默认 5 秒、最多 5 条且可展开的液态玻璃 Alert 队列呈现。

## Impact

- Web application shell and provider: `apps/web/src/App.tsx`, `apps/web/src/AppShell.tsx`
- Shared notification behavior: new application alert provider and focused unit tests
- Existing global feedback call sites: Overview, Plans and Schedules pages
- Styling and browser evidence: notification viewport, semantic state colors, motion and reduced-motion checks
- Documentation: Web workbench regression guidance and OpenSpec acceptance traceability
- No backend API, data model, scheduler, runner, authentication or persistence changes
- No new mobile support promise; existing narrow compatibility tests remain in place
