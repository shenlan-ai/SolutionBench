# 通用服务适配与阿里云 OCR 功能试跑

日期：2026-10-19。对应变更：[generic-service-adapter-v1](../../openspec/changes/generic-service-adapter-v1/)。验收项 `ACC-SERVICE-ADAPTER-001@1` 保持 proposed，完整发布门禁尚未执行。

## 范围与实现

用户授权设计通用适配能力并完成已有五题 OCR 任务。独立模板 `service-adapter@1` 复用 Python Provider，保留 `python-code@1`。通过每次执行独立 Unix 能力代理提供 Secret、公开 HTTPS、精确域名和调用预算，Runner 保持 `network_mode: none` 与只读根文件系统。标准结果、原始响应和请求 ID 分别保留；费用缺失不解释为免费。

Secret 从用户指定项目的配置源以只读事务读取，直接写入 `C:/Docker/solutionbench/secrets`，未写入源项目或聊天。仅 Worker 只读挂载凭证子目录，保留既有分类 Secret。未建立备份或复制 Docker 数据盘。能力 socket 在执行结束后清理；真实评测后残留 `a-*.sock` 数量为 0。

最后一轮 Worker 修正进一步拒绝 CGNAT、保留地址和特殊 IPv6，在安全 HTTP 错误中标识目标主机，并显式限定不复用连接的 HTTP/1.1，以避免 HTTP/2 透明重发。该修正未再次调用 OCR，不能将先前运行视为该修正全部分支的运行验证。

## 实际运行

通过仓库 stdio MCP 发现资源、读取模板、Plan/Apply 实例化、校验方案、创建计划及执行；未直接写平台数据库。

| 资源 | 固定标识 |
| --- | --- |
| Task | `ocr-text-recognition@1` |
| DatasetVersion | `dsv_b5214178-9e67-4e2f-9850-e7a0b6bdb1a5` |
| Solution | `solution_d32c76fc-27d7-4764-b2db-5dbbf826febf@1` |
| BenchmarkPlan | `plan_8eac8c3d-0beb-4bf4-bcf8-1195aa40403e@1` |
| PlanExecution | `planexec_11c07817ad97af3328f89297743d73b1` |
| Run | `run_02569e023e5daa2f574db53430170e06` |

并发 1、重复 1、重试 0；五题均仅尝试一次。完成时间为 `2026-10-19T04:50:54Z`。允许逐题失败的 Run 状态为 succeeded，但实际 **4 成功、1 失败，成功率 80%**。

| 公开切片 | 参考文字 | 结果 | 记录延迟 |
| --- | --- | --- | --- |
| paddleocr-ch-1 | 韩国小馆 | HTTP 请求失败，未重试 | 19,739 ms |
| paddleocr-ch-2 | 汉阳鹦鹉家居建材市场E区25-26号 | 匹配 | 15,069 ms |
| paddleocr-ch-3 | 电话：15952301928 | 匹配 | 10,101 ms |
| paddleocr-en-1 | JOINT | 匹配 | 13,037 ms |
| paddleocr-en-2 | yourself | 匹配 | 7,031 ms |

成功题的原始文字含尾部空格，默认归一化后字符准确率 45/45、词准确率 6/6、完全匹配 4/4，CER/WER 为 0。这些质量指标只覆盖成功的四题。延迟包含图片下载和适配开销，不是厂商纯推理耗时。

失败记录为 `python_execution_error` / `adapter HTTP request failed`，旧证据不足以区分下载失败与 OCR 请求失败，不归因于阿里云。已确认四次成功厂商调用并保留请求 ID；总厂商请求次数未知。用量与费用均未报告，历史数值 0 不能视作免费。

样本来自 PaddleOCR 固定 commit `8cce9b6fd7ccb50226d0c38f94054d81c29b8184` 的中英文切片，参考由 Agent 独立视觉转录，不是官方人工标签。五题仅为功能试跑，不能据此判断生产质量或选型优劣。

原始报告、图片、来源与许可证保留在本机 `C:/Docker/solutionbench/evaluations/aliyun-ocr-public-5-20261019`，不提交 Git。

## 检查记录

此前已观察到开发 CLI `validate`、`lint`、`typecheck`、`build` 通过，以及 Compose 配置渲染通过。`typecheck` 中 Go 使用 `go test -run ^$` 仅编译测试包，没有运行测试函数。

最后修正后 `lint` 通过（Go vet、golangci-lint、Ruff、ESLint），Linux Worker 镜像构建成功。`validate`、`typecheck`、全项目 `build` 已于本次收尾通过；后两项在 HTTP/1.1 小修正前执行，小修正后 Go 编译由 Worker 镜像构建再次确认。Vite 与 API 的 HTTP 响应、Vite 的 API 代理均为 200，MCP 再次读取 Run 确认完成 5 题、失败 1 题。

13 份受影响文档中的 114 个本地链接与锚点检查通过。评测目录 17 份 JSON/JSONL/Markdown 文件经内存比对未包含两项 OCR Secret 明文。之后删除 10 份冗余临时 payload、preview 和重复结果文件，共 36,015 字节，保留完整报告、实际计划/执行状态、原始样本、来源、许可证和可读摘要。未新增备份。

最终 Worker 镜像 `sha256:a81ccfa718ee27a7b47de42f5e73236167d2b21af313e216e03a94f77761f22d` 已部署，Compose 全部运行服务健康；前端、API 和前端 API 代理均再次返回 200。Runner 仍为 network=none、readonly=true，能力 socket 残留为 0。清理后剩余 7 份文本证据再次通过 Secret 明文检查。

未新增测试；未运行测试、`verify`、race 或 govulncheck，不宣称完整验收通过，不归档变更。

收尾时遇到 Docker 重启后的 Redis AOF 格式错误：RDB 校验完整，官方检查定位为增量文件最后 368 字节损坏。依据此前用户授权原地修复，未新增备份；恢复后 Redis/API 健康。该运行环境恢复不构成对所有异常断电损坏的永久修复承诺。

## 文档影响

同步根 README、文档导航、安装、部署、开发指南、Agent 接入与教程、Runner 说明、skill 复用指南和适配示例。无 REST 路径、MCP 工具、Provider 枚举、OpenAPI 或 CLI 参数变更：复用既有 Manifest 配置与模板实例化操作，因此不需要改动生成客户端或命令参考。
