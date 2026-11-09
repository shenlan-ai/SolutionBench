# 个案结果表与右侧详情验收

日期：2026-10-22。变更：`hide-internal-metric-version-v1` 第4组任务。用户本次指令授权表格与右侧详情分离；复用 ACC-WEB-PUBLIC-WORKFLOW-001@2、ACC-WEB-VISIBLE-COPY-001@1 与既有居中表格要求，未修改验收标准，因此 `registry.yaml` 不变。

## 行为与复现

前提：本地 Web 5173 / API 8080 可访问，打开运行 `run_95620f13395424539bfea00ff7dcd65a`，进入个案结果。

1. 默认仅显示筛选与3条结果表：序号1/2/3，已完成，positive/negative/positive，1817/1221/1478 ms。无内部用例ID、空音频或固定0美元列，无默认首条详情。表格全部单元格居中，复用 HeroUI ResourceTable。
2. Enter激活序号，或点击输出单元格，在独立 HeroUI Sheet 中查看真实外部名称 sentiment-001/002、原始输入、参考数据、标准化与原始输出。四段证据使用语义标题与格式化JSON；长行在代码块内滚动，块可通过Tab聚焦。
3. Escape只关闭用例栏，保留运行侧栏及当前个案页签，焦点返回原入口。实际检查鼠标与键盘打开、独立关闭、Tab焦点约束。
4. 1440px/320px实际检查：窄屏保留完整表格，原位横向滚动到输出/延迟，页面无横向扩张；详情全宽且证据块内部滚动。桌面复用640px用例栏、900px运行栏。

截图（本地忽略产物）：`.codex-artifacts/case-results-desktop.jpg`、`case-detail-desktop.jpg`、`case-results-320.jpg`、`case-detail-320.jpg`。

## 自动检查

- `workspace.spec.ts` 分类证据中英文：显式打开后加载、四段证据、错误无旧数据、Escape关闭、返回焦点、保留运行页签、原已配置Token指标。2项通过。
- `case-results.spec.ts` 中文1440px/英文320px：不预取详情、列准确且居中、长输出、0/false、分页、条件音频列、失败证据、切换用例无旧数据、筛选空态与列表错误、reduced motion、表格内部横向滚动。2项通过。
- Vitest：14文件、51项通过。
- ESLint、TypeScript/Vite build与本变更OpenSpec严格校验通过。
- 仓库 `go run ./packages/dev/cmd/solutionbench-dev verify` 已执行：doctor通过，validate总计89通过/1失败；既有 `cloud-service-templates-v1` 缺少delta spec，门禁在此停止，不能声明仓库全量verify通过。

本次没有表单、保存或API变更。窄屏与中英文自动场景使用模拟边界数据，真实运行检查使用上述已完成分类运行；不把模拟场景描述成重新执行模型任务。沿用共享侧栏动画，未新增动效或录制专项动效视频。
