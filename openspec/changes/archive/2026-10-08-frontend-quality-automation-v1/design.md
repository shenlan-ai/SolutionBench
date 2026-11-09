# Design

## Context

见 `proposal.md`。当前前端已有明确方向、token、共享组件和测试，但视觉规则分散在 CSS、页面 props 和人工检查中。需要同时建立“设计说明”和“机器可执行门禁”。

## Decisions

### 设计说明的权威来源

`frontend-visual-system` OpenSpec 定义可验收行为；`docs/design/frontend-visual-system.md` 保存设计意图和 token 说明；`docs/development/web-workbench.md` 保存开发和回归步骤。页面实现不得自行定义新的颜色、字体、间距或重复说明模式。

### 自动检查范围

`check-web-design-system.mjs` 使用 Node 标准库，不增加依赖。检查 TS/TSX 中不得出现 raw color，检查 theme 必须定义核心 token 和新 hover token，检查主题入口、禁用的重复目录说明、WorkbenchSection 说明白名单以及表格 hover 子元素透明规则。

### 全站视觉审计

Playwright 继续使用真实路由和 mock API，覆盖 Overview、Tasks、SolutionTemplates、EvaluationTemplates、Datasets、Solutions、Plans、Runs、所有详情 Drawer、创建 Sheet、中英文、375/320 窄屏和 200% 字体缩放。新增断言要求区块头不挤压、目录说明不回归、所有资源行 hover 无子元素深色背景、selected 与 hover 有区别。

### 失败策略

设计系统检查在 `solutionbench-dev validate` 中执行，因此任何 CI、发布门禁和本地 verify 都会在 OpenSpec 校验前先失败。检查输出必须指出文件、规则和建议修复方向。

## Risks / Trade-offs

- [检查器可能限制合理的设计创新] → 新增 token 或新布局模式时先更新 OpenSpec 和设计说明，再更新检查器；不能直接绕过。
- [页面文案白名单过长] → 只允许风险、兼容性、校验和空态下一步说明；普通解释性文案必须删除。
- [视觉测试依赖浏览器环境] → 设计系统静态检查始终可运行，Playwright 仍是浏览器验收证据。

## Migration Plan

无数据迁移。先加入检查器和规范，再逐步把现有前端修改纳入同一门禁。
