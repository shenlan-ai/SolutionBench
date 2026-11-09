# Agent skill 与 MCP 实现记录

日期：2026-10-19。变更：`agent-evaluation-skill-mcp-v1`。用户已确认按 proposal 实现。

## 范围

- 提供单个用户 skill、工作流及模板复用参考；MCP resources 内嵌同源文件，返回版本、Hash 和参考 URI。
- SDK 增加资源详情、保留游标的分页方法，以及已有 Artifact/Upload 的导入引用。
- MCP 增加统一 plan_change/apply_change、创建与导入确认、执行/评审/结果读取，旧直接写入口改为预览。
- 预览固定请求及资源引用；成功结果在有效期内重放返回原值，未知结果要求查询核对；内存 Plan 到期清理。
- OpenAPI 区分模板/计划创建请求与响应，补齐既有导入产物引用；重新生成 Go/Python/Web 契约。
- 原生发布配置携带 skill，公开教程优先复用通用 OpenAI 模板；未创建新专用模板。

## 检查记录

- 相关 Go 包构建已通过：`go build ./apps/mcp/... ./packages/sdk-go/... ./packages/agent/...`。
- 契约生成已完成。首次默认下载源超时，使用临时 GOPROXY 重试成功；未修改依赖版本或持久配置。
- Python 生成器提示无法生成 `/openapi.yaml` 的 application/yaml 响应包装；其他契约生成完成，此提示不代表所有运行接口已经验收。
- skill-creator 的 `quick_validate.py packages/agent/skills/solutionbench` 通过，使用 UTF-8 模式读取中文正文。
- `openspec validate agent-evaluation-skill-mcp-v1 --strict --no-interactive` 通过。
- `go run ./packages/dev/cmd/solutionbench-dev validate` 通过：660 个翻译键、Web 设计系统检查和 54 项 OpenSpec 变更/规范校验通过。
- `go run ./packages/dev/cmd/solutionbench-dev typecheck` 通过：Go 编译检查、Pyright（0 errors / 0 warnings）和 Web TypeScript 检查通过。该入口内部使用 `go test -run ^$ ./...` 编译测试包，输出为 `no tests to run`，不作为测试行为通过证据。
- `go run ./packages/dev/cmd/solutionbench-dev lint` 首次发现 3 项 Go 静态问题（未使用 helper、slice 容量和 error 返回位置）；修复后重跑通过：gofmt、go vet、golangci-lint（0 issues）、Ruff 和 Web ESLint。
- `go run ./packages/dev/cmd/solutionbench-dev build` 通过：Go 全仓库构建与 Web TypeScript/Vite 生产构建成功。Vite 提示已有大于 500 kB 的产物分块，构建未失败；本变更未修改页面或打包分块策略。

## 现有测试映射与限制

`apps/mcp/internal/mcp/server_test.go` 现有两项覆盖 Run Plan 必需与经 API Apply；SDK 现有测试覆盖版本路径、来源头与错误解码。这些是已有测试映射，不代表本轮新增行为已被完整覆盖或执行。

本轮用户授权实现，未要求测试或端到端验证；未新增测试或执行测试用例，未运行 MCP 协议回放、外部模型试跑、完整 verify 或发布打包。上述静态检查及构建不替代这些行为验证。四项验收标准保留 proposed，等待完整行为证据，不标 active。

没有创建业务示例数据、调用用户模型、重建 Docker 服务、增加业务数据库表或制作备份；skill/MCP 不为操作 Plan 新增磁盘持久化。
