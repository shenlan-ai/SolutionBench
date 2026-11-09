# 任务与评测模板抽屉编辑

- 日期：2026-10-16。
- OpenSpec：`web-resource-drawer-editing-v1`。
- 对应既有标准：`ACC-WEB-PUBLIC-WORKFLOW-001@2`、`ACC-WEB-OIL-UI-001@2`、`ACC-WEB-VISUAL-SYSTEM-001@2`。不修改标准或门禁。

## 交互与不可变保存

Task 和 EvaluationTemplate 详情在原 HeroUI Drawer 内切换阅读与预填编辑。取消返回原详情，失败保留草稿；提交中锁定表单、取消、关闭、Esc 和遮罩关闭。新资源保存后刷新目录并进入其具体详情 URL。路由变化丢弃旧编辑，保存成功回调不会劫持已切换的资源。

Task 当前 ID 唯一存储，因此另存新 ID，不声称支持同 ID 多版本；默认建议未占用的派生 ID，完整契约编辑保留四个 Schema 的 enum、嵌套与限制。评测模板保留 ID，建议未占用 version，允许另选 ID；保存定义不复制来源、Hash 和时间。完整指标 JSON 保留并允许编辑 evaluator、version、unit、aggregation。

## 角色和实际生效

Task 是数据契约，定义输入、标准化输出、参考答案和资产结构；不决定模型、Prompt 或指标。Solution 选择执行模板和模型服务，将数据映射为请求并将响应标准化。Worker 按 Task 输出契约验证标准化结果。

EvaluationTemplate 是可复用评分定义，指定方法、参考要求、参数与指标。Plan 构建时检查 Task/数据/Solution 兼容性，解析精确模板版本、参数及必要字段，并保存不可变快照。Worker 从快照提取 evaluator，计算确定性/性能成本指标，其他方法进入评测执行器或人工评审流程。分类内置评测将标签与参考答案比较，输出 accuracy、宏平均指标等；更改显示名不会创建新算法。

实现边界：`metrics.Compute` 先按 Task kind 分派。分类、OCR/ASR、TTS 使用内置算法；通用 evaluator 列表在 single-stage 路径执行。完整指标 JSON 允许编辑现有定义，但不能把它解释成在所有任务类型上动态注册评分算法。LLM Judge/Python Plugin 还需要可用执行器。

只有新 Plan 显式绑定新定义才生效。新 Task 身份需要兼容的新 Solution。历史 Plan、Run、报告不被覆盖。三题分类例子：Task 定义 text 输入与 label 输出；Solution 调用模型；DatasetVersion 提供三题及参考标签；Plan 绑定分类评测版本；Run 执行并保存三题输出与评分。

## 验证记录

8 项聚焦 E2E 全部通过，覆盖中英文 × 1440/375/320px 的取消、无效 JSON、API 失败、草稿保留、提交锁定、新 URL 与刷新回读；复杂模板用例覆盖 Python Plugin 和人工评审完整配置、指标高级 JSON 及返回历史版本。基础截图使用固定夹具，不代表真实 benchmark 结果。

## 真实部署验证

保留原 LLM Secret override 重建 Web，8 个 Compose 服务全部 running/healthy。本机 Playwright Edge 对 `http://127.0.0.1:5173` 操作真实 UI/API，未拦截请求：从原分类任务另存 `text-classification-drawer-edit-20261016@1`（名称“文本分类 · 抽屉修订验证”），从内置分类评测另存 `classification-evaluation@drawer-edit-20261016`（名称“分类评测 · 抽屉修订验证”，来源 user）。逐字段回读验证四个 Task 契约与完整指标保留，原 Task/模板不变，2 个 Plan 和 2 个 Run 的 API 返回不变，无页面脚本错误。验证资源保留在目录，未触发新的模型调用。

截图为 `web-resource-drawer-editing-v1/deployed-task-edit.png`、`deployed-template-edit.png`，机器记录为 `live-verification.json`。当前工具只支持打开 Codex 内置浏览器，不能自动控制其交互；实际交互和截图由同机 Playwright 完成。

另对两类真实资源在 1440/1024/375/320px 逐一进入编辑、滚动到保存、检查固定关闭按钮、取消并回到详情。8 组全部通过，抽屉无水平溢出，保存与关闭均在视口内；截图为 `deployed-{width}-{task|template}-edit.png`。已视觉检查真实桌面与 320px Task，以及双语桌面/320px 模板截图，布局沿用黑白主题和共享字体。

## 完整项目门禁

`go run ./packages/dev/cmd/solutionbench-dev verify` 完整结束，exit code 0：doctor、44 项 OpenSpec validate、Go vet/golangci-lint、Ruff、前端 ESLint、中英文 576 个键、设计系统检查、Go/Python/TypeScript 类型检查、Go race tests、pytest 15 项、Vitest 23 项、Playwright 99 项、OpenAPI 合同检查、Go/Web 构建及 govulncheck 全部通过。扫描未发现调用路径中的漏洞；依赖模块存在 1 项未被代码调用的漏洞提示。

本次未设置外部集成测试的数据库、MinIO、API 环境变量，该三类套件明确跳过；真实部署检查另行完成，不能将其等同于全部基础设施集成覆盖。构建保留现有较大 chunk 提示，Vitest 保留现有 PressResponder 警告。原始日志位于忽略目录 `.codex-artifacts/drawer-edit/`；机器记录为 `web-resource-drawer-editing-v1/verification.json`。最后仅更新验收记录、映射和完成状态后再次执行 validate。
