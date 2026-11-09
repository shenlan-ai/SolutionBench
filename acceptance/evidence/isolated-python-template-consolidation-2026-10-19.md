# 隔离 Python 模板整合记录

日期：2026-10-19。用户明确要求使用「隔离 Python 代码」承载此前独立服务适配模板。本轮修订 `generic-service-adapter-v1`，决策 D095 替代 D094 的模板归属条款，安全与证据约束继续有效。

## 实施范围

- 目录提供 `python-code@2`，未指定版本的 Python 模板读取返回 @2。名称保持「隔离 Python 代码」，双语元数据同步。
- 纯计算默认 Secret 和网络列表为空。支持 `run(input)` 或 `run(input, context)`，返回 dict 或 context.result。按入口签名选择调用方式，用户代码抛出 TypeError 不会触发二次执行。
- `service-adapter@1` 不再列入目录，历史 lookup 保留原定义与 Hash；资源生命周期仍将其识别为内置资源。`python-code@1` 原定义保留。
- 既有 OCR Solution、Plan、Run 和本机报告不重写、不重跑。本轮未调用付费服务，未新增备份、数据盘或 Secret 副本。

## 文档影响

同步 README、文档导航、安装/部署、映射与 Provider 覆盖、Runner、Agent 指南与教程、Python 示例、双语模板说明和技术决策。REST、CLI、MCP 操作及协议字段不变，不需要改动 OpenAPI 或生成 SDK；实际模板参数以目录版本为准。

## 检查与限制

- `solutionbench-dev lint`：通过（Go vet、golangci-lint、Ruff、ESLint）。
- `solutionbench-dev typecheck`：通过（Go 测试包仅编译，`-run ^$` 未执行测试；Pyright、TypeScript 通过）。
- `solutionbench-dev build`：通过。Vite 保留大 chunk 提示，非构建失败。
- `openspec validate generic-service-adapter-v1 --type change --strict`：通过。
- `solutionbench-dev validate`：全库 55 项通过、1 项失败；既有 `cloud-service-templates-v1` 只有 `.openspec.yaml`、没有 delta。当前变更、Web i18n 和 design-system 校验通过；未修改该独立提案以绕过校验。
- 更新涉及的 14 份文档，检查 102 个相对链接及目标锚点，未发现断链。
- API、Worker、runner-code 镜像构建并重建容器完成；三者及 PostgreSQL、Redis、MinIO 均 healthy。沿用已有 Compose override、数据卷和 `C:/Docker/solutionbench/secrets` 挂载。
- 启动前端 Vite 于 `127.0.0.1:5173`；API `/healthz`、前端模板页面、前端 `/api/v1/solution-templates` 代理均返回 200。浏览器已打开 `python-code@2` 详情，显示中文名称、双入口说明、两项基础参数和十项高级参数，网络默认 `[]`。
- 当前 API 目录包含 HTTP JSON、OpenAI Compatible Chat @2、Python @1/@2；独立 service-adapter 不在目录。OpenAI @1 已有删除标记，因此本机目录不显示它。未指定版本读取 Python 返回 @2；@1 Hash 为 `sha256:655f05ea24579a1c24e981d1f43bac1fff5659d7cf68b1ab6876828a442144b0`。
- 本地 `service-adapter@1` 在本次部署前已于 `2026-10-19T05:44:09.73999Z` 标记删除，HTTP 读取返回 `410 resource_deleted`。原内置定义保留，遵循已有生命周期；没有恢复删除标记。已有 OCR Solution 仍可读取，其模板 Hash 为 `sha256:90714b7f9e39ab3a41ba084a7a23623da344362221f7e3ab48ceef999ddc26ad`。
- OCR Run `run_02569e023e5daa2f574db53430170e06` 及报告可读：5 题完成、1 题失败，执行结束时间仍为 `2026-10-19T04:50:54.164163Z`。该历史运行不能证明新版执行路径通过。

未新增或运行测试，未为新版创建付费运行；完整 `verify` 和执行回归保持待办，验收状态保持 proposed。实现进度为 12/13 项，剩余任务为 4.1。
