# 可配置指标公式验收记录

日期：2026-10-19。变更：`configurable-metric-formulas-v1`。用户已授权按方案实现并重建现有计划引用。

## 交付范围

- Task 声明完整多字段输出，答案结构独立；系统公式字段只公开耗时、状态、错误与超时。
- 模板提供计算默认值，计划逐项选择、绑定字段并冻结公式、参数、聚合与缺失策略。自动公式模式不混入旧任务算法。
- 共用可视化编辑器、字段下拉、预设、可折叠指标、样例预览和 JSON 编辑；缺失可选输出不补零。
- 新版通用方案模板支持完整输出映射。JSON/HTML 报告保留有效公式、Hash 和参与/跳过/错误覆盖；公式统计区间暂标 unavailable。
- 文档入口、用户指南、教程、Agent skill、SDK/MCP 说明及部署代理说明同步维护。

## 验证结果

| 检查 | 结果与范围 |
| --- | --- |
| OpenSpec 独立 strict | 当前变更通过 |
| 开发 CLI test | Go 全包 `-race`、Python 16 项、Web Vitest 31 项通过；显式设置 `SOLUTIONBENCH_SKIP_E2E=true` 后单独执行下列 Playwright |
| Playwright 定向回归 | 13 项通过：计划启停并保留计算；中英文模板字段选择、预览、修改后隐藏旧预览、Tab 焦点、JSON 错误保留；中英文任务结构标签；1440/375/320px 无页面横向溢出 |
| 开发 CLI lint | gofmt、go vet、golangci-lint（含 staticcheck）、Ruff、ESLint 通过 |
| 开发 CLI typecheck | Go 编译、Pyright 0 errors、TypeScript 通过 |
| OpenAPI Web 契约 | openapi-typescript `--check` 通过，Go/Python SDK 与 MCP 相关测试通过 |
| 开发 CLI build | Go 与 Web 生产构建通过；Vite 提示现有大 chunk 警告 |
| govulncheck | 可达漏洞 0；另有 1 项只存在于依赖模块且未被代码调用。新表达式依赖使用修复 GO-2025-4245 的 v1.17.8 |
| 文档本地链接 | 对 18 个相关入口/指南/参考检查 138 条本地文件链接，无断链；不代表已检查所有外部 URL |
| 开发 CLI verify | doctor 通过，validate 因已有 `cloud-service-templates-v1` 缺少 delta spec 失败（57 passed / 1 failed）；不能宣称完整发布门禁通过 |

完整 Playwright 全站矩阵本轮未全量执行；以上只代表明确列出的 13 项。外部数据库/MinIO 集成环境变量未设置的用例按仓库逻辑跳过，不用单元测试冒充 Compose 全量集成验收。临时日志在本机 Temp，交付范围以本记录和下述结构化证据为准。

## 真实资源重建

所有写入通过项目 MCP 的 `plan_change` 审阅请求、Hash、引用与预期操作后，再 `apply_change`。创建 2 个任务身份、2 个方案、分类模板 @3 和 3 个新计划；内置 OCR @2 与 field-metrics @1 复用，通用 OpenAI/Python 均使用 @3，未增加厂商专用执行模板。

| 原计划 | 新计划 | 版本 |
| --- | --- | --- |
| plan_4dabad26-62b7-484e-919b-d31c3994271c | plan_4dabad26-62b7-484e-919b-d31c3994271c-formulas | v3 |
| plan_8d74cc0d-7fef-48f2-b4a7-2fb0e10fcc60 | plan_8d74cc0d-7fef-48f2-b4a7-2fb0e10fcc60-formulas | v2 |
| plan_15c9bb89-f4e3-49b7-bb61-6315824a2168 | plan_15c9bb89-f4e3-49b7-bb61-6315824a2168-formulas | v2 |

分类方案输出 label 与五种可选 Token 用量，Token 指标按 sum 聚合并记录缺失覆盖。OCR 输出 text 与 request_id，使用 OCR 质量公式和通用耗时/状态公式。原随机种子、重复次数、切片、并发/超时/题数限制、决策策略保持一致，复用两个原 DatasetVersion。

[资源身份映射](metric-formulas/resource-rebuild.json)记录任务/方案/计划与新 Hash。重建后逐项确认新计划 availability.executable=true；原三个计划 Hash 不变，原四个 Run ID 集合不变。没有触发新 Run 或付费推理，没有复制数据库、数据集、产物卷或创建备份。修复版镜像启动后再次通过[部署检查](metric-formulas/deployed-check.json)，API、Worker、Runner、数据库、Redis 与 MinIO 均 healthy；源码 Vite 在 5173 提供最新前端。

## 计算与浏览器证据

- 构造 Token 样例 10、20、缺失：总和 30，参与 2，跳过 1，错误 1；缺失没有解释为零。
- [历史 OCR 预览](metric-formulas/historical-preview.json)：读取已有两题成功结果与标准答案，五项公式覆盖 2/2；CER=0/13，WER=0/2。预览没有调用供应商，不能当成新 Run 报告。
- 内置浏览器打开真实新分类计划并编辑：两题构造分类样例预览准确率 0.5；`[{}]` 显示 value=null、参与0、跳过1、missing field output.label。未保存临时编辑。
- [真实计划编辑截图](metric-formulas/live-plan-editor.png)；[中文 320px](metric-formulas/zh-CN-320.png)、[中文 1440px](metric-formulas/zh-CN-1440.png)、[英文 320px](metric-formulas/en-320.png)、[英文 1440px](metric-formulas/en-1440.png)。窄屏截图来自固定 E2E 夹具，真实计划截图来自本地平台，不混淆数据来源。

## 已知限制

- 复杂数组统计继续使用现有隔离插件；字段选择/静态校验以直接 properties、items 与显式数组下标为主，不自动展开 JSON Schema 的 $ref / 条件分支。
- 公式指标不沿用按名称猜测的置信区间或配对显著性；用定义指纹隔离不同算法。
- 可选 Token 的响应路径取决于服务实际返回；缺失会省略并计入覆盖，不推算费用或伪造缓存/推理用量。
