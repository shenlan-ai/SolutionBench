# 模板公式变量与计划映射验收

日期：2026-10-21。对应变更：`template-formula-variable-bindings-v1`，标准：`ACC-TEMPLATE-VARIABLE-BINDING-001@2`。

## 实现范围

模板使用 `metric-formula/v3` 声明有序变量及公式，计划只保存指标级 `variable_bindings`。服务端拒绝模板中的运行字段绑定、重复或未声明变量、缺失或未知映射、非法路径和 v3 计划公式覆盖；停用指标无需映射。解析快照固定公式和映射，修改草稿不污染历史配置。旧 v1/v2 保持兼容；在模板弹窗中编辑旧公式时仅转换独立草稿，最终保存新修订。

模板保留指标列表与参数弹窗，变量列表使用底部加号、行内编辑、删除与六点拖动；公式位于最后。计划指标全部默认展开，只编辑运行字段映射并显示只读模板公式，切换模板清理旧映射。修正共享字段列表表头滚动覆盖内容的问题；运行字段选择器在窄屏允许换行。

## 已执行检查

- `packages/contracts/generate.ps1`：生成 Go/Python 客户端，枚举包含 v3，契约与前端类型同步。
- `go test -race ./apps/api/server ./packages/core/formula ./packages/core/model ./packages/core/metrics ./packages/core/process ./packages/sdk-go/...`：通过。覆盖声明与映射校验、引号内引用、旧引擎兼容、快照隔离、禁用指标、任务声明字段和实际执行计算。
- 前端 Vitest：12 个文件、47 项通过。类型检查、构建、ESLint、i18n 768 项映射和设计体系检查通过。
- `solutionbench-dev lint`：通过 gofmt、go vet、golangci-lint（含 staticcheck）、Ruff 和前端 lint。
- 针对性 Playwright 回归：37 项通过，包含旧模板草稿转换、字段类型、公式候选、试算、指标列表、变量增删改/拖动、计划映射与切换模板。
- 最终重跑 12 项变量专用浏览器场景全部通过，覆盖中文/英文、1440/390/320 宽度；320 使用 reduced motion。校验真实键盘输入、错误聚焦、新增行聚焦、拖动、保存请求、只读公式、缺失映射拦截、模板切换清理、表头滚动及试算映射。初次重跑有一项因选择器退场动画产生短暂重复选项匹配；测试改为限定当前弹层并等待关闭，之后 12 项全部通过。
- 内置浏览器检查现有 `classification-evaluation@3` 的独立转换草稿，滚动至变量和公式、Tab 聚焦语法状态，复查表头不遮挡字段。未保存或改写已有模板。

- `TestRepositoryArtifactsValidate` 通过，核对验收注册表、追踪、文档链接及仓库制品；本次 OpenSpec 严格校验通过。

## 变量说明列复验

本轮将模板变量列表第二列表头修正为“说明”（英文 Description），保持原有 description 存储及计划问号帮助。共享列表新增可选表头，其他值列保持原意。

- 更新并执行变量专用 Playwright：12 项通过，覆盖中英1440/390/320px。增加表头、说明编辑后重命名与拖动、保存请求保留 description、计划问号内容及 Escape 关闭检查；刷新上述模板和计划截图。
- 前端构建（含类型检查）、ESLint、本变更 OpenSpec 严格检查及仓库制品检查通过。
- 内置浏览器现有模板弹窗已显示“变量名称 / 说明 / 删除”，未保存现有模板草稿。
- 再次执行仓库 verify：i18n、设计体系检查通过，仍停在无关 cloud-service-templates-v1 缺少 delta specs（86通过、1失败）。

## 实际 API 试算记录

已重建本地 API/Worker。`/healthz` 返回数据库及制品存储健康。调用 `/api/v1/metrics/preview`：

```json
{
  "calculation": {
    "engine": "metric-formula/v3",
    "expression": "rate(equal([prediction], [expected]))",
    "variables": [{"name": "prediction"}, {"name": "expected"}],
    "bindings": {"prediction": "output.category", "expected": "answer.label"},
    "missing": "skip"
  },
  "samples": [
    {"output": {"category": "A"}, "answer": {"label": "A"}},
    {"output": {"category": "B"}, "answer": {"label": "A"}}
  ]
}
```

结果为 `value=0.5`、`numerator=1`、`denominator=2`、`evaluated=2`、`skipped=0`、`error_count=0`。这是构造样例的真实 API 计算，没有调用收费推理服务或创建 Run。

## 视觉证据

- [模板中文桌面](template-variable-bindings/template-zh-CN-1440.png)
- [模板中文窄屏](template-variable-bindings/template-zh-CN-320.png)
- [计划中文桌面](template-variable-bindings/plan-zh-CN-1440.png)
- [计划中文窄屏](template-variable-bindings/plan-zh-CN-320.png)
- [模板英文窄屏](template-variable-bindings/template-en-320.png)
- [计划英文窄屏](template-variable-bindings/plan-en-320.png)

浏览器场景使用独立构造数据与 mock 请求验证界面行为；实际计算由上述真实 API 检查及 Go 执行测试验证。

## 限制与阻塞

`solutionbench-dev verify` 已执行；全仓验证停在已有 `cloud-service-templates-v1` 缺少 delta specs（其余 86 个 OpenSpec 检查通过），本次变更单独严格校验通过。未将全仓门禁描述为通过，也未修改无关变更以绕过门禁。

`govulncheck` 检出当前 Go 1.26.9 标准库 `crypto/x509` 的 GO-2026-6809，修复版本为 1.26.10；调用路径涉及 SDK 数据集导入。未擅自升级项目工具链。本次改动包未报告第三方依赖中的可达漏洞。

未宣称全量前端 E2E 通过：早期全量运行含旧交互断言及一项无关英文评测方法时序失败，本次完成并通过的是上述针对性回归。未执行收费推理、历史数据迁移或生产部署。
