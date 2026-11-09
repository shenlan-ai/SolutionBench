# 系统执行统计验收

变更：`run-system-statistics-v1`。标准：`ACC-RUN-SYSTEM-STATISTICS-001@1`。日期：2026-10-23。

## 范围与口径

运行目录及摘要展示系统执行成功率、成功/失败数、平均/P95调用耗时、运行耗时与进度；API 列表、详情、计划执行详情通过批量只读 SQL 获取实际结果，不依赖评测指标，也不改写历史快照。未执行外部模型调用。

成功率分母仅实际完成个案，重试最终成功计成功；空统计为 null。调用耗时含失败且排除排队，P95 线性插值；运行耗时取开始/结束差。不同 Run 不合并。前端复用 HeroUI ResourceTable、共享 HelpTooltip 与 Drawer，既有字体/动画，未新增依赖。

## 验证记录

- 定向 Go race：`TestRunExecutionStatistics` 的内存与真实本地 PostgreSQL 均通过。Postgres 使用事务临时表验证，无持久业务数据写入。覆盖混合结果、全失败、空结果、真实零耗时、最终重试状态、Run 隔离及线性 P95。
- API `TestRunStatisticsDoNotUseMetricsOrRunStatus` race 通过，验证用户同名 success_rate=1 不覆盖系统 0、Run succeeded 不等于个案成功、分页一致且不修改持久快照。
- `runStatistics.test.ts` 2 项通过，验证未知/真实零/单位及运行耗时不含排队。
- 同源契约生成完成；Python 生成器仅保留既有 `/openapi.yaml` YAML响应解析警告。
- 开发 CLI `lint` 通过：全仓 Go vet、golangci-lint（含 staticcheck，0 issues）、Python Ruff 和 Web ESLint；开发 CLI `build` 通过，包括全仓 Go 编译和 Web 类型检查/生产构建。
- Web 全量 Vitest 16 个文件、58 项通过。Playwright 新增系统统计 6 项（中英 × 1440/960/320px）及既有个案结果 2 项通过；手机布局修复后重新执行新增 6 项全部通过。验证 0%/未知/真实零、用户同名指标隔离、口径问号、键盘、抽屉关闭及 reduced motion。
- 修正实际截图发现的表头白字，以及真实长渠道名导致手机内部表格超宽、统计被裁切的问题；320px 主列完整呈现两项系统统计，表格行不折叠。
- 验收 YAML 解析及三个受影响文档的本地链接检查通过；Web OpenAPI 生成契约一致性检查通过；本变更 `openspec validate run-system-statistics-v1 --strict` 通过。

## 本地真实数据验收

只替换本地 API 容器，未重启 worker、未执行计划或调用模型；API 健康检查为 healthy，前端 Vite 5173 使用当前源码。标准 Docker 构建在模块代理下载阶段长时间无进展，改用本机缓存依赖交叉编译 Linux API，并覆盖到既有 API 运行镜像后部署；此方式仅用于本地验收，不替代正式构建流程。

实际运行列表 15 条均含统计；现有 GPT 计划执行详情 10 个 Run 均含统计。列表/详情结果一致：

| 既有运行 | 成功/失败 | 执行成功率 | 平均 / P95 调用耗时 | 运行耗时 |
| --- | --- | --- | --- | --- |
| GPT 渠道 190 | 1 / 0 | 100% | 4.56 s / 4.56 s | 5.67 s |
| GPT 渠道 2462 | 0 / 1 | 0% | 1.01 s / 1.01 s | 2.14 s |

真实浏览器完成中文 1440/960/320px、英文 1440px 四组检查，均通过：15 行数据、搜索/无匹配/清空、鼠标悬停与点击问号、Escape、打开/关闭详情、页面无横向溢出；无页面运行异常。截图人工复查通过。

- [真实目录 1440px](assets/run-system-statistics/live-list-zh-CN-1440.png)
- [真实目录 320px](assets/run-system-statistics/live-list-zh-CN-320.png)
- [真实详情 960px](assets/run-system-statistics/live-detail-zh-CN-960.png)
- [同名用户指标与系统统计隔离 320px](assets/run-system-statistics/detail-zh-CN-320.png)

## 限制

整包 API 测试发现既有 `TestTypedTemplateLibrary` 仍预期 OpenAI 模板 3 个修订/最新版 v3，而当前实现含 v4；本次不改历史模板行为或放宽检查。

开发 CLI `verify` 已执行，但在 validate 阶段因另一个既有变更 `cloud-service-templates-v1` 缺少必需文件而停止（94 项通过，1 项失败），不能标记全仓验收通过。定向测试及上面的独立 lint/build/浏览器验证不受该缺失文件影响。

独立执行 `govulncheck ./...` 发现现有 Go 1.26.9 标准库 `crypto/x509` 的 `GO-2026-6809`（修复版本 1.26.10），因此安全扫描未通过；本次未变更全仓工具链和发布镜像版本。
