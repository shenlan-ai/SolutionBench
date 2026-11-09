# Tasks

## 1. Hover State Fix

- [x] 1.1 增加 `surface-hover` token，并重写表格行 hover/selected 状态，禁止子元素继承深色背景。
- [x] 1.2 保持主字段、次要字段、名称按钮、复选框和详情箭头在 hover、focus 和 selected 下可读。
- [x] 1.3 更新前端文档中的表格交互说明。

## 2. Verification

- [x] 2.1 增加 Playwright 悬停回归，断言行内文字与背景对比、名称按钮背景和 selected 状态。
- [x] 2.2 保存 hover/selected 截图，并运行 i18n、unit、typecheck、lint、build、E2E 和 OpenSpec 校验。
