# Tasks

## 1. Machine Checks

- [x] 1.1 新增 `scripts/check-web-design-system.mjs`，检查 token、主题入口、raw color、说明白名单和资源行 hover。
- [x] 1.2 将设计系统检查接入开发 CLI 的 validate 与 verify，并补充命令测试。
- [x] 1.3 扩展 Playwright，对全部主要页面和资源行执行间距、密度、hover、selected 和错误检查。

## 2. Specification

- [x] 2.1 扩展 `frontend-visual-system`，记录设计北极星、Graphite Ledger、字体、间距、线条、文案密度和交互规则。
- [x] 2.2 新增前端设计审查清单并更新开发文档。
- [x] 2.3 更新 acceptance registry、traceability 和证据，确保后续修改必须先通过规范与自动门禁。

## 3. Verification

- [x] 3.1 运行设计系统检查、i18n、unit、typecheck、lint、build、E2E 和 OpenSpec 严格校验。
- [x] 3.2 检查全部主要页面、详情 Drawer、创建 Sheet、中英文和桌面移动视口，并保存代表性截图。
