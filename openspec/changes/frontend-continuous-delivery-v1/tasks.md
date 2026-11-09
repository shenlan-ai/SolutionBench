# Tasks

- [x] 1.1 更新 frontend-regression-guardrails 当前规范：连续实施、完成必要测试和浏览器验收，并在交付时报告证据与限制。
- [x] 1.2 更新 AGENTS.md、docs/development/web-workbench.md 与 UI/UX 台账入口，移除当前生效的逐项等待审核限制，将旧台账标记为历史档案。
- [x] 1.3 在 acceptance/registry.yaml 增加连续交付验收准则，并在 acceptance/traceability.yaml 关联本 change、规范、文档与证据。
- [x] 1.4 本 change OpenSpec strict validation 通过；已更新当前 registry 与历史台账。开发 CLI verify 已执行，但在全仓 OpenSpec validate 阶段被既有 cloud-service-templates-v1 缺少 delta 阻断（97 passed / 1 failed），详见 acceptance/evidence/frontend-continuous-delivery-2026-10-24.md。
