## Why

用户否定现有设计，明确要求删除当前设计稿和设计过程产物，使用 shenlan-frontend-skill 直接修改前端代码。本次请求已授权该视觉重设计与对应产物清理。

## What Changes

- 清理 web-saas-design-refresh-v1 产生的设计图、预览、截图、提示词、评审和日志，并更新失效证据引用。
- 统一真实应用的灰阶、字体、布局、导航、目录、详情和表单；增加可主动收起的桌面侧栏。
- 为已就绪内容增加有界入场编排，支持 reduced motion。
- 保留路由、数据、共享组件、双语和响应式基线。不生成新的设计稿或预览页面。

## Impact

影响 frontend-visual-system 与 frontend-regression-guardrails 的实现层；不改变 API、数据模型、安全边界或业务删除语义。沿用既有验收标准，证据更新属于 Green 变更。
