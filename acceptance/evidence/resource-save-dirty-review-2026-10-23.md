# 第 02 项：资源无修改禁用保存（已通过）

变更：`desktop-only-reviewed-ui-improvements-v1`。第 01 项已满足用户“保存并离开”条件通过；第 02 项交付独立前后截图与验证后，2026-10-23 用户明确回复“通过”，本项已保留，可开始第 03 项。

## 行为与范围

已有 Task、Dataset、SolutionTemplate、EvaluationTemplate、Solution、BenchmarkPlan 编辑器按初始草稿语义比较保存状态：未修改禁用，修改后启用，恢复原值再次禁用；JSON 对象键顺序/缩进不算修改。自动生成的修订默认值属于初始草稿，不触发 dirty。共享表单拒绝无修改的 requestSubmit，步骤与新建流程沿用原有规则。数据集成功保存重置基准，失败不重置。

不修改服务端/API、版本、删除或执行语义；不扩大草稿离开保护范围。数据集只更新元数据，其余原有不可变新修订行为保持。评测模板已有相同规则，本次保留并加入六类资源回归。

## 真实截图

- 本地真实前后端：`http://127.0.0.1:5173`，Chromium 1440×1000。
- 目录：`.codex-artifacts/uiux-review-20261023/02-resource-save-dirty/`。
- 同一任务和数据集未修改：`before-tasks-unchanged.png` / `after-tasks-unchanged.png`，`before-datasets-unchanged.png` / `after-datasets-unchanged.png`。
- 修改与还原：`after-tasks-changed.png`、`after-tasks-restored.png`、`after-datasets-changed.png`、`after-datasets-restored.png`。
- `comparison.png` 为真实完整截图底部操作栏的并排裁切，仅加外部说明，不改变产品渲染。
- `before-state.json` 两项 initialDisabled=false；`after-state.json` 两项 initialDisabled=true、restoredDisabled=true；控制台错误均为空。
- 截图脚本拦截所有 API 写入；没有修改真实资源、数据集用例或发起付费评测。保存失败、成功与重试使用 mock API。

## 验证

- 浏览器首轮：`resource-save-dirty.spec.ts` 加 `direct-editors.spec.ts --grep 'six resource|JSON formatting|new task creation|saving locks'`，8 passed，1 failed。六类资源×中英文×1280/1440/1920px 的 6 项循环、JSON 等价、数据集保存失败/成功均通过；新建用例使用未本地化的定位名而失败，按真实“新建任务/创建任务”修正测试定位，不修改产品文案。日志 `playwright.log`。
- 补跑：`resource-save-dirty.spec.ts task-draft-guard.spec.ts --grep 'new task creation|save and leave|save failure keeps|history and internal'`，8 passed。包括修正的新建用例与第 01 项目录/站内/历史保存并离开、单次写入、保存中锁定、失败重试、校验及普通保存回归，日志 `playwright-regression.log`。两次覆盖的 16 个独立场景最终均通过，未重复扩大无关 E2E。
- 1280px 使用 reduced motion；循环中实际鼠标编辑、Tab/Shift+Tab 焦点返回、步骤、隐藏阶段配置、原生表单 requestSubmit 绕过及页面宽度检查通过。真实任务/数据集前后截图检查未发现本项新增的裁切、覆盖或布局变化。
- `go run ./packages/dev/cmd/solutionbench-dev typecheck` 通过，含 Go 包编译检查、前端 TypeScript，日志 `typecheck.log`；ESLint 通过，`lint.log`。
- Vitest：16 文件 58 测试通过，`vitest.log`。生产构建通过，保留已有大 chunk 警告，`build.log`。
- 本变更 OpenSpec strict validation 通过。
- `go run ./packages/dev/cmd/solutionbench-dev verify` 未通过：validate 中 95 passed、1 failed，已有 `cloud-service-templates-v1` 缺少 delta specs，日志 `verify.log`。没有更改门禁或无关 change，不能宣称整仓通过；该命令未继续后续完整 Go/集成检查。
- 实测 Chromium；其他浏览器、手机端和完整动效播放未验证。手机端不属于支持范围，本项仅调整保存状态，不新增动效。未执行真实写入或外部渠道评测。

## 用户审核与恢复

状态：用户明确通过，已保留。本项备份 `baseline/`、`manifest.json` 在第 01 项最终批准基线上建立，`candidate.json` 为通过时的文件哈希。历史 `restore.mjs` 不执行；第 03 项须从包含本项的批准基线单独备份。文档与证据保留审核轨迹，不用 git reset/clean。
