# 评测要素删除验收记录

日期：2026-10-16。变更：`evaluation-resource-deletion-v1`。用户明确要求六类评测要素增加删除与受影响计划确认，沿用 D041 的历史保留决策，不新增物理清除或恢复入口。

用户已在异步答复中明确选择“保留计划和历史结果，提示受影响计划，并阻止这些计划再次执行”，与本实现边界一致。

## 功能边界

数据集、任务、方案、评测计划、方案模板、评测模板均在详情抽屉提供删除入口。HeroUI AlertDialog 显示精确目标、受影响的未删除计划及原因、历史运行和未结束运行数量。模板按 ID/version，数据集沿 DatasetVersion 覆盖全部版本；任务、候选方案、方案模板和评测 binding 同时检查公开引用与冻结快照。

删除前必须显式确认且指纹有效。Apply 与新引用提交共享生命周期锁，重新计算影响；新增引用或配置变化返回 `deletion_preview_stale`，弹窗清除旧清单，必须重新检查再确认。成功软删除与领域审计原子提交，同指纹重试返回原结果。HTTP 请求审计仍记录每次请求，与唯一的成功领域删除审计分开。

目录与分页计数先过滤标记，内置模板重启后保持隐藏。根详情返回 410；历史仓储读取不隐藏，配置、Case、版本、Run、结果、报告和 Artifact 保留。受影响计划保留阅读但禁止新执行；直接 Run、计划执行、方案、导入、派生版本和启用的自动回归均检查活动引用。已排队/运行工作继续读取原配置。

## 专项验证

- Core 六类影响预览、精确模板版本隔离、无引用、冻结快照独有引用、历史配置/Run/Case 不变、直接 Run 与自动回归阻止、新引用与删除并发顺序、缺少确认与过期指纹均有测试。
- API 六类 Plan/Apply、请求重试、根详情 410、目录隐藏、计划不可用、执行返回 409、Run 回读一致、重新创建 Router 后 builtin 仍隐藏；错误种类、空 ID 和缺少模板版本返回 400。
- Go/Python SDK 保留明确 confirmed 与指纹，并提供计划可用性方法。OpenAPI 与 Go/Python/Web 生成契约已同步；Web 新类型直接引用生成契约。
- 独立数据库 `solutionbench_delete_test` 实际应用迁移 000015。通过无效 UTF-8 审计写入注入提交失败，确认 marker 随事务回滚；再验证幂等审计、分页 total、原配置保留、更新拒绝、builtin 重新打开仓储仍隐藏。持有生命周期锁时并发删除等待锁，目标变化后拒绝旧预览。测试日志包含预期注入错误，不代表功能失败。
- 浏览器专项：六类 × 中英文 × 1440/375/320px，真实键盘取消/循环/归还、长清单及长 ID、hover 文本对比、过期预览重新确认、提交锁、预览失败、空影响、取消加载、提交错误恢复与迟到响应路由隔离；另测受影响计划的解释和执行禁用。

专项日志位于忽略目录 `.codex-artifacts/evaluation-resource-deletion/`。`postgres-final.log` 为数据库两项通过证据；`web-tests2.log` 的中文 18 项、`web-en.log` 的英文 18 项与 `web-edge-cases.log` 三项共同覆盖专项路径，后续完整门禁再统一执行。

## 修复记录

1. 原生 autoFocus 会被模态焦点管理覆盖，改用 React Aria Focusable，并用 Pressable 连接共享按钮与触发上下文。
2. HeroUI 默认 overlay 层级为 100000，弹窗需位于 Drawer 上方；共享主题会将未明确覆盖的背景置透明，因此为弹窗设置局部白色背景。
3. HeroUI 正文默认负边距造成 3px 溢出，局部清零并设置可收缩网格；不删除溢出断言。320px 长列表截图已检查正文换行和固定操作区。
4. PostgreSQL 微秒存储精度曾导致首次返回与重试时间不完全相同，统一时间精度后数据库幂等测试通过。
5. 自动回归旧测试曾只创建快照而未创建其源方案；补齐 Task/Dataset/Solution 夹具，保留“缺少数据版本失败、恢复后并发只派发一次”的原始断言，专项 race 测试通过。
6. 真实 320px 快速取消时，React Aria 父 Drawer 的 500ms 延迟聚焦偶尔与子弹窗退出重叠，焦点停在父容器。调用栈复现后，在退出卸载帧增加局部补偿；仅在 body/父容器仍持焦点时归还触发按钮，离开路由或重新打开不抢焦点。新增确定性的父容器抢焦点回归，分别验证 Escape 和取消按钮。

## 部署与完整门禁

完整门禁通过：`.codex-artifacts/evaluation-resource-deletion/verify-focus-final.log`。Vitest 23 项、Playwright 167 项通过；Go、Python、契约、构建、lint、typecheck 全部通过，govulncheck 的调用路径为 0 vulnerabilities。保留既有 bundle size 和 PressResponder 警告。

部署使用 `.codex-artifacts/evaluation-resource-deletion/deploy-web-focus.log`，Web 容器重建后 healthy；真实 Microsoft Edge 浏览器针对六类评测要素分别完成预览、确认、删除、目录隐藏和影响计划验证，日志为 `.codex-artifacts/evaluation-resource-deletion/live-ui-final.log`，桌面和移动截图保存在 `acceptance/evidence/evaluation-resource-deletion/`。所有目标均为本次创建的隔离临时资源。

部署后 SolutionBench 的 8 个服务均为 healthy，PostgreSQL `schema_migrations` 为版本 15、dirty=false。最终 `go run ./packages/dev/cmd/solutionbench-dev validate` 通过：615 个翻译键完整、设计系统检查通过、48 项 OpenSpec 全部通过；新增验收标准 `ACC-EVALUATION-RESOURCE-DELETION-001@1` 与实现、测试及本证据完成映射。

删除后的数据库复核见 `.codex-artifacts/evaluation-resource-deletion/live-after.json`：31 张既有表的原始行未变、原三题 benchmark run `run_d2be85a0624a01e3517583b1e0026c9a` 未变、报告除动态 `generated_at` 外未变，且没有新增 Run。删除前数据库备份 SHA256 为 `5b1572e823b44eda720144ca418c74d08629d08e694c160a038053a5d92c40e5`。
