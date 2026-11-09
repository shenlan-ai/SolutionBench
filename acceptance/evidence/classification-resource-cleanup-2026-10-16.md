# 分类 benchmark 旧资源清理与编辑抽屉复验

- 日期：2026-10-16。
- OpenSpec：`unified-resource-drawer-editing-v1`。
- 既有标准：`ACC-PUBLIC-PROCESS-001@2`、`ACC-WEB-PUBLIC-WORKFLOW-001@2`、`ACC-WEB-VISUAL-SYSTEM-001@2`、`ACC-DATASET-001@1`。验收标准与门禁未变。

## 授权与清理结果

用户明确选择“删除这段旧历史及旧方案、旧专用模板”。此前证据中因历史引用而保留的对象，本次在此授权后执行限定维护清理；未新增公共删除接口，也未改变删除语义。

删除的根对象：

| 类型 | 精确标识 |
| --- | --- |
| 旧方案 | `solution_9dc2b69b-dc61-48ca-aaf7-26f28e0ee6d4`、`solution_6feae44e-09f4-4e50-9da3-fc903718e5b2` |
| 旧计划 | `plan_fdacc337-0960-4f86-b46d-5a619582b20c`、`plan_9d5bc88d-49d4-4e4a-a87a-6591cabfbab7` |
| 旧运行 | `run_e93cb7f5151485360b0409574b48d965`、`run_01d7af92ece88bfd8ae14b4e7ab19675` |
| 旧专用模板 | `sentiment-classification-chat@1` |
| 未使用数据版本 | `dsv_90c41d09-4fa0-4dc3-899b-a8398302bbaa`，v1 及其三个 Case |

共删除 106 行：两个方案、两个计划、两次运行、两个计划执行、两份候选快照、两个矩阵项、两个运行组及两个成员、四份决策报告、六条逐题结果、61 条指标、12 条运行事件、两条已发布 Outbox、一个专用模板、一个 DatasetVersion 和三个 Case。

先生成 PostgreSQL custom dump（126760 字节，SHA256 `79608eca34a7eacdf715c288daa97b3b658f253968618b166bac18a0fff49125`），再固定逐行 ID/Hash 清单，检查所有反向引用。显式事务锁表、断言数量、按依赖顺序删除并验证全部 33 张表的非目标行 Hash 不变，随后追加一条 `cleanup.classification.obsolete` 审计。历史审计、全部源导入与 Artifact 保留；没有旧运行独占的 Artifact 对象需要删除。备份在隔离临时数据库中实际恢复，逐表内容与清理前快照完全一致，临时数据库随后移除。

备份、SQL、原始数据库快照及运行结果仅保存在忽略目录 `.codex-artifacts/classification-resource-cleanup/`，未纳入 Git。机器记录包括 `cleanup-review.json`、`cleanup.log`、`after-verification.json`。已清理资源的详情返回 404。

## 保留的完整 benchmark

保留 Dataset `dataset_1497d052-2967-45a8-b038-8637f7793574`、当前 v2 `dsv_3832a1b4-53c4-4062-ae66-77058eb37cf6` 与三个 Case、Task `text-classification@1`、通用模板 `openai-compatible-chat@2`、评测模板 `classification-evaluation@1`，以及：

- 方案 `solution_a926ed77-f16a-4937-9b40-d4a22449a289`。
- 计划 `plan_4dabad26-62b7-484e-919b-d31c3994271c`。
- 运行 `run_d2be85a0624a01e3517583b1e0026c9a`，仍为 succeeded，三个 Case 全部正确，accuracy=1、macro_f1=1。

当前计划、运行、逐题结果、指标与报告内容逐行未变，报告保留通用模板血缘。来源未确认的 10 月 10 日通用方案和 builtin 模板均保留；未新增模型调用。前期清理的五个临时抽屉验证对象见 `unified-resource-drawer-editing-2026-10-16.md`，不重复计入此次 106 行。

## 发现并修复的问题

1. 数据导入曾使用版本数量加一；保留 v2、清理 v1 后会重复分配 v2。现由 dataset 领域规则取现存最大版本加一。`TestDatasetImportContinuesAfterVersionGap` 通过实际上传/确认 API 验证生成 v3，且 v2 和原 Case 完全不变。聚焦 Go/API 测试通过，API 已部署。
2. 四个共享编辑器原先嵌套在详情容器内，造成重复内边距与短表单操作栏覆盖描述文本域。改为与已有 Task/评测模板一致的直接表单布局，仅阅读态保留详情容器。回归在修复前准确失败（字段较标题多缩进 32px），修复后中英文 × 1440/375/320px 的 24 项编辑测试通过，包含标题对齐、短表单操作栏位于底部且不覆盖输入、真实键盘焦点，以及原有错误/保存/取消/不可变配置检查。

## 部署复验与最终门禁

本次实际 UI 证据通过同机 Playwright Microsoft Edge 操作真实部署，未拦截请求。当前工具不提供 Codex 内置浏览器控制，不将该证据描述为内置浏览器实操。

API 与 Web 已重新构建部署，八个 Compose 服务均 healthy。对真实通用模板 benchmark 的六类抽屉在 1440/1024/375/320px 完成 24 组检查：预填、鼠标聚焦、真实 Tab/Shift+Tab 聚焦、输入草稿、取消、保存/取消/关闭完整可达、无整体横向溢出。四个共享编辑器验证标题与字段对齐；数据集额外核对文本域与操作栏不重叠及操作栏位置。无写入 API、无 pageerror、无新模型调用。记录为忽略目录下 `drawer-verification.json`、`drawers-final.log`。

人工查看桌面/320px 数据集聚焦态和 320px 计划键盘编辑态，并补查手机方案、任务、方案模板和评测模板：字段清晰、边距一致、操作栏不遮挡、键盘焦点可见。证据：[修复前](classification-resource-cleanup/dataset-before.png)、[桌面修复后](classification-resource-cleanup/dataset-desktop.png)、[手机修复后](classification-resource-cleanup/dataset-mobile.png)、[手机计划编辑](classification-resource-cleanup/plan-mobile.png)。

最终 `go run ./packages/dev/cmd/solutionbench-dev verify` 完整通过，exit code 0：47 项 OpenSpec、双语及设计系统检查、Go vet/golangci-lint、Ruff、ESLint、Go/Python/TypeScript 类型检查、Go race tests、pytest 15 项、Vitest 23 项、Playwright 127 项、契约一致性、Go/Web 构建和 govulncheck。完整日志为忽略目录下 `verify-complete.log`；`verify-final.log` 是此次布局修复前通过的上一轮，未将它冒充修复后的检查。新增布局断言的修复前失败记录为 `layout-regression-before.log`，修复后 24 项通过记录为 `layout-regression-after.log`。

完整门禁未设置 PostgreSQL/MinIO/API 三个外部集成变量，相应外部套件跳过，不计为通过；本次真实部署 UI/API、数据库逐行保护与隔离备份恢复另有上述实际证据。保留已有 Web chunk 大小提示；govulncheck 未发现调用路径中的漏洞，仍报告一个代码未调用的依赖模块漏洞。未降低门禁或增加忽略规则。文档与追踪链接更新后，`solutionbench-dev validate` 47 项通过。
