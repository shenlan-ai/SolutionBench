# Tasks

## 1. Shared Workbench Visual System

- [x] 1.1 收敛共享页面标题、区块标题、筛选行、空态、状态和目录视觉层级，保持纯黑白与 4-8px 活动控件圆角。
- [x] 1.2 移除资源表格表头列分隔线和数据行重复分隔线，确保名称、次要信息与数字列在桌面和窄屏稳定。
- [x] 1.3 将抽屉关闭控件放入对话框固定顶部区域，验证长表单滚动时不重叠。

## 2. Frontend Correctness

- [x] 2.1 移除语言切换导致的 RouterProvider 重挂载，保留当前路由和页面内搜索、筛选与编辑草稿。
- [x] 2.2 仅本地化内置模板元数据，用户模板名称、说明和参数文本保持原文。
- [x] 2.3 修正搜索清除控件的可访问状态并更新路由级浏览器标题。

## 3. Verification

- [x] 3.1 增加 Vitest/Playwright 覆盖表头无分隔线、抽屉关闭位置、语言切换草稿、用户数据保真和搜索清除按钮。
- [x] 3.2 检查 1440px、1100px、960px、375px 和 320px 视口，保存前后截图和交互证据。
- [x] 3.3 运行 Web 单元测试、typecheck、lint、E2E、build、i18n 检查和 `go run ./packages/dev/cmd/solutionbench-dev verify`。Web 命令全部通过；仓库级 verify 在 govulncheck 被既有 `GO-2026-6505` 阻断。
- [x] 3.4 更新 `acceptance/registry.yaml`、`acceptance/traceability.yaml` 与前端回归文档中的必要证据。
