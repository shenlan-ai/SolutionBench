# 参与贡献

欢迎提交可复现的问题、文档改进与代码修复。项目使用 [MIT 许可证](LICENSE)，贡献前请阅读 [AGENTS.md](AGENTS.md) 的技术约束与 [开发环境](docs/development/setup.md)。

## 报告问题或提出需求

先搜索已有 Issues 和 Pull Requests。新问题应包含版本/tag、操作系统、启动方式、复现步骤、预期和实际结果、脱敏日志。UI 问题补充截图与浏览器宽度。功能建议说明使用场景和验收方式；不要只描述实现手段。

不要上传密钥、真实业务数据、运行产物、数据库备份或含凭证的配置。需要样本时优先使用最小合成数据。

## 开发流程

1. 从相应版本创建工作分支，保持修改范围清晰。
2. 先创建或更新 OpenSpec change，包含 proposal、delta specs、design 和可验证的 tasks。当前行为先读 `openspec/specs/`，历史归档仅作背景。
3. 范围确认后实施。公共接口、验收标准等变更按 AGENTS.md 获取确认；安全、删除语义和 CI 门禁变更需要明确批准。
4. **在同一变更中同步文档和示例。** 按 [文档维护规范](docs/development/documentation.md) 更新相关使用说明、教程、参数、部署和接口参考；无需更新时在 PR 写出具体理由。
5. 使用统一开发 CLI 验证，保存相关验收证据。验证失败或环境未配置时如实记录，不把跳过写为通过。
6. 提交 PR，填写变更目的、OpenSpec、用户影响、文档影响和验证结果。修复审查意见后重新核对受影响文档。

Go 使用根 `go.mod`，Python 限定在 Runner/SDK/plugin，pnpm 限定在 `apps/web`；架构及组件规则见 AGENTS.md。前端变更还须先读 [前端防回归规格](openspec/specs/frontend-regression-guardrails/spec.md) 和 [工作台检查清单](docs/development/web-workbench.md)。

## 验证命令

从仓库根目录执行，所需工具见 [开发环境](docs/development/setup.md)：

```shell
go run ./packages/dev/cmd/solutionbench-dev doctor
go run ./packages/dev/cmd/solutionbench-dev validate
go run ./packages/dev/cmd/solutionbench-dev lint
go run ./packages/dev/cmd/solutionbench-dev typecheck
go run ./packages/dev/cmd/solutionbench-dev test
go run ./packages/dev/cmd/solutionbench-dev verify
```

`verify` 是提交前的完整本地门禁；单个命令用于排查。外部数据库、对象存储等检查受环境配置影响，按实际输出记录执行或跳过。不要为让修改通过而放宽已有检查、超时或验收标准。

## 文档贡献

文档修复同样先建立 OpenSpec change。中文用于用户、架构、规格与验收说明；代码标识、协议和 OpenSpec 关键字保持原文。验证相对链接、示例文件、参数与当前源码一致。不要手工修改生成客户端来代替契约更新，也不要把历史验收记录改成当前教程。

## Pull Request 完成条件

- 修改与确认的 OpenSpec 范围一致，关联 Issue（如有）。
- 用户行为变更有对应场景与验收关联。
- 受影响的使用说明、教程和示例已同步，或解释无影响原因。
- 记录实际执行的命令、结果与未完成项。
- Diff 不包含 Secret、缓存、运行结果或无关格式化。
