# Tasks

## 1. Domain And Persistence

- [x] 1.1 删除 `SolutionTemplate.kind` 和 `SolutionTemplateKind`，使用 `manifest.provider` 校验执行类型；运行 Go model 测试。
- [x] 1.2 删除内置模板的 `Kind` 赋值，并把 Repository/Service 列表过滤改为 Provider；运行 process/store 测试。
- [x] 1.3 添加 `000012_remove_solution_template_kind` up/down migration，删除字段和索引并用 Manifest Provider 建立 expression index；运行 migration 测试。

## 2. API And SDK

- [x] 2.1 API SolutionTemplate list 使用 `provider` 参数并过滤 user/builtin 两类结果，创建请求和响应不再包含 `kind`；运行 API 测试。
- [x] 2.2 更新 OpenAPI，删除 SolutionTemplate `kind`、把 list 参数改为 `provider`，并重新生成 Go/Python 客户端；运行 contracts/SDK 测试。

## 3. Web And Template Exchange

- [x] 3.1 Web SolutionTemplate 类型、目录筛选、详情徽标和创建表单改用 `manifest.provider`；运行 Vitest/typecheck。
- [x] 3.2 模板 JSON 导出不再包含 `kind`，导入、API 创建与 CLI apply 拒绝顶层 `kind` 并要求改用 Manifest Provider；运行文件解析、API/CLI 和 Playwright 测试。

## 4. Verification

- [x] 4.1 更新文档、验收路径和测试夹具，证明规范响应、导出和数据库不再包含 `kind`。
- [x] 4.2 运行设计系统、i18n、Go/Python/Web 测试、类型检查、lint、OpenSpec strict、生成一致性、Playwright、build 和 `solutionbench-dev verify`，记录证据。历史安全阻断保留在原证据；2026-10-13 生产就绪优化复验完整通过，21 项 Vitest、51 项 Playwright 与 govulncheck 通过。参见本轮 production-readiness-hardening-v1 验收记录。
