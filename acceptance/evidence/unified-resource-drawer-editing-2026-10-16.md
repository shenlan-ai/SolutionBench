# 六类资源统一抽屉编辑与闲置分类验证资源清理

- 日期：2026-10-16。
- OpenSpec：`unified-resource-drawer-editing-v1`。
- 对应既有标准：`ACC-PUBLIC-PROCESS-001@2`、`ACC-WEB-PUBLIC-WORKFLOW-001@2`、`ACC-WEB-VISUAL-SYSTEM-001@2`、`ACC-API-001@1`。不改变验收标准或门禁。

## 编辑行为

沿用当前 HeroUI Drawer、共享表单和字体。Dataset、Task、Solution、BenchmarkPlan、SolutionTemplate、EvaluationTemplate 在原详情抽屉内进入预填编辑；取消不写入，失败保留草稿，保存中锁定输入、重复保存、取消和抽屉关闭。异步响应不得劫持已经切换的路由。

Dataset 新增幂等 `PUT /api/v1/datasets/{datasetId}`，仅更新 name/description；拒绝空名称、未知字段、不存在资源和多个 JSON 文档。DatasetVersion、Case 与内容 Hash 保持不变。Go/Python SDK 与同源 OpenAPI 生成契约已同步。真实 PostgreSQL 独立测试数据库验证更新、重试时间不变、缺失资源和版本/Case 保留。

方案使用来源模板和完整参数再实例化，支持基础/高级参数表单与完整 JSON 切换；无效 JSON 不丢失，旧实例缺少快照时明确提示重建。方案模板保存新 version，完整保留参数定义和 Manifest；计划保存新 ID，完整保留精确方案版本、评测 binding、切片与执行策略，旧计划保留候选 ID 与旧策略。保存修订不会替换已有计划或自动执行运行。Task 与评测模板沿用此前已验证的不可变编辑。

## 聚焦验证

新增四类编辑的中英文 × 1440/375/320px 回归，覆盖预填、取消、无效输入、API 冲突、失败草稿、保存锁定、复杂字段保留、保存成功和刷新；另覆盖四类保存期间后退、旧响应不劫持路由及前进恢复。截图在 `unified-resource-drawer-editing/`。

## 限定清理

删除两项确认由此前抽屉验证创建的闲置对象：

- Task `text-classification-drawer-edit-20261016@1`，名称“文本分类 · 抽屉修订验证”。
- EvaluationTemplate `classification-evaluation@drawer-edit-20261016`，名称“分类评测 · 抽屉修订验证”。

先备份至忽略目录，再在显式事务中锁表并扫描精确标识的反向引用，无引用后各删除一行；事务前后对 31 张业务表的其他行计算并比较 Hash，全部相等。机器记录为 `unified-resource-drawer-editing/cleanup-verification.json`。历史 audit 记录保留，无通用删除 API 或删除语义变更。

成功三题 benchmark 的 Dataset、版本、Task、方案、两类模板、Plan、Run、Case 和指标保留；旧失败配置因为仍有运行历史而保留。10 月 10 日创建的通用方案来源尚未确认，保留。此前证据 `web-resource-drawer-editing-2026-10-16.md` 中所述“验证资源保留”是当时状态，本次限定清理已删除这两项。

## 最终门禁与部署

`go run ./packages/dev/cmd/solutionbench-dev verify` 完整结束，exit code 0。45 项 OpenSpec、599 个翻译键、设计系统检查、Go vet/golangci-lint、Ruff、ESLint、Go/Python/TypeScript 类型检查、Go race tests、pytest 15 项、Vitest 23 项、Playwright 127 项、契约检查、Go/Web 构建和 govulncheck 均通过。四类新增编辑器另有 24 项聚焦 E2E 通过。机器记录为 `unified-resource-drawer-editing/verification.json`，完整日志与 SHA256 关联保留在忽略目录。扫描未发现调用路径中的漏洞，仍提示 1 项未被调用的模块漏洞；构建保留已有 chunk 大小提示，未降低门禁。

完整门禁使用默认外部集成环境，没有将未配置的数据库、MinIO 和 API 外部集成套件计为全部通过；Dataset 元数据另在独立 PostgreSQL 测试数据库通过仓储验证，部署验证使用真实 UI/API，覆盖范围分别记录。

保留既有 LLM Secret override 重新构建并部署 API/Web，8 个 Compose 服务最终全部 running/healthy。本机 Playwright Microsoft Edge 对真实 `http://127.0.0.1:5173` 操作，未拦截请求：幂等保存原 Dataset；保存方案模板新版本、方案新实例和评测计划新快照，逐字段回读验证完整参数、Manifest、bindings 和 execution policy。原 DatasetVersion、Solution、Template、Plan 和全部 Run 返回不变，未新增 Run 或模型调用。Task 和 EvaluationTemplate 的真实保存沿用此前证据，本轮继续检查六类编辑入口与取消。

六类抽屉在 1440/1024/375/320px 共 24 组进入编辑、滚动、固定关闭与取消检查全部通过，无水平溢出或页面脚本错误。截图为 `unified-resource-drawer-editing/deployed-{width}-{resource}.png`；已检查桌面方案和 320px 计划截图。当前工具不能控制 Codex 内置浏览器，因此真实交互证据明确标记为同机 Playwright Edge。

真实验证生成的方案模板 `sentiment-classification-chat@unified-live-20261016`、方案 `solution_92752575-0176-414a-a78b-66ed14486a60@1` 和计划 `plan_4c2a1474-fadc-4ddf-a181-6f6440933686@unified-live-20261016` 已先备份至忽略目录，再按精确 allowlist、反向引用扫描和事务清理；各删除一行，31 张表的其余行 Hash 不变。清理后再次与本次最初保留的 31 张业务表 Hash 比较，全部相等。成功 Run `run_01d7af92ece88bfd8ae14b4e7ab19675` 仍为 succeeded，accuracy=1、sample_count=3。机器记录为 `unified-resource-drawer-editing/live-verification.json`。

环境处置：此前 Playwright 写 trace 因 D 盘空间不足中断，最终完整回归已重新通过；部署构建再次耗尽空间导致 Docker 存储只读，迁移生成缓存并通过 Junction 保留原路径后恢复服务。Docker 重启遇到遗留 Unix socket，将仅含运行时 socket 的目录保留为备份后重建，未删除数据库卷或重置 Docker。迁移与运行时目录备份见 `unified-resource-drawer-editing/storage-relocation.json`。恢复后上述真实保存、事务清理、Hash 比较和健康检查均重新执行通过。

交付前补充：另行检查六类抽屉的保存、取消、关闭按钮完整处于视口内，24 组均通过，记录为 `unified-resource-drawer-editing/responsive-actions.json`。随后 D 盘再次下降到约 8 MB，Docker snapshotter 出现 I/O 错误，在线 FITRIM 也失败。以上功能验证与清理完成的事实不变，但不能据此保证当前部署环境稳定。已请求用户确认是否将约 88 GB 的共享 Docker 虚拟磁盘迁移至 C 盘，保留原路径和全部数据；该操作会短暂停止其他 Docker 项目，因此尚未执行。任务 2.2 保持待完成，恢复后需再核对服务、原 benchmark 和编辑入口。

迁移后补充（2026-10-16）：用户随后授权迁移并指定 `C:\Docker\wsl`，当前活动虚拟磁盘已切换到 C 盘，八个服务恢复健康。31 张业务表 Hash、原成功 Run 和三个 CaseResult 与迁移前完全一致，18 个 MinIO 文件均通过实际读取与 SHA256 核对。迁移后完整 verify exit code 0，含 127 项 E2E；实际部署六类资源抽屉在 1440/375/320px 共 18 组编辑入口、操作可达、取消及无横向溢出检查通过，无写入 API 或 pageerror。使用同机 Playwright Edge；内置浏览器交互能力限制不变。任务 2.2 的环境复验已完成。详见 `docker-storage-relocation-2026-10-16.md`；D 盘旧副本清理受到自动审批拦截，属于迁移变更的保留项，不影响 C 盘活动存储和此次编辑功能核验。

通用模板切换后的补充清理：用户随后明确授权删除两条旧运行历史、两个旧方案及专用模板，现已连同未使用的数据 v1 完成限定清理。当前保留运行改为通用方案的 `run_d2be85a0624a01e3517583b1e0026c9a`，三题全对；本页此前记录的旧成功 Run 已在此授权后删除。本轮还修复了短编辑表单重复内边距/按钮栏遮挡和非连续数据版本导入编号问题。完整清理边界、备份恢复、实际抽屉复验见 `classification-resource-cleanup-2026-10-16.md`。
