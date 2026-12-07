# Proposal

## Why

`SlTable` 原生排序与搜索控件已经接入，但当前主题把排序按钮和折叠搜索外壳错误地渲染成可见的矩形边框，导致表头出现多余方框，搜索圆钮后方出现错位矩形。该问题直接破坏表格的静默边界层级和控件几何，需要在继续 UI 对比前修复。

## What Changes

- 恢复可排序表头按钮的 ghost 默认外观：默认无可见边框和背景，仅在 hover、pressed、selected 或键盘 focus 时使用批准的状态样式。
- 让折叠态搜索外壳与 `SlTable` 原生圆形搜索按钮保持一致，使用透明背景、无可见边框和稳定尺寸；展开后再显示共享输入边界与键盘焦点。
- 将本地 `@shenlan/ui` 消费者依赖刷新到 `shenlan-UI-library` 最新源码提交 `ccc3dba`，并以构建产物哈希确认 Web 实际使用的样式和表格实现已经更新。
- 适配最新 `FilterBar` 的原生条件行、`filter-add`、`filter-reset` 与 `filter-apply` 交互，不修改组件库源码，也不恢复旧版表格自有过滤按钮。
- 增加真实浏览器可执行检查，锁定排序按钮默认无框、折叠搜索外壳与触发按钮几何一致，以及指针和键盘焦点规则。
- 保留原生搜索、筛选、排序、分页、选择、无结果、可编辑草稿和无页面横向溢出行为。

非目标：不修改 `SlTable` 查询协议、后端接口、表格数据逻辑、组件库 API、组件库远端发布流程或其他页面视觉方向。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-regression-guardrails`: 明确原生 `SlTable` 排序按钮和折叠搜索外壳不得出现额外可见框或几何错位，并补充可执行视觉回归。

## Impact

- 前端主题：`apps/web/src/theme.css`
- 前端回归：`apps/web/e2e/frontend-design-conformance.spec.ts` 或现有表格原生控件证据测试
- 本地依赖：`apps/web/package.json` 的 `file:` 依赖及刷新后的 `apps/web/node_modules/@shenlan/ui`
- 验收证据：`acceptance/evidence/assets/`
- 不涉及 API、数据库、npm 版本号或后端行为；本次依赖更新由源码提交和 dist 哈希标识
