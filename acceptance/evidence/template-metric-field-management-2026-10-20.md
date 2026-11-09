# 模板指标字段管理检查

日期：2026-10-20。变更：template-metric-field-management-v1。

范围：模板指标半行布局、公式整行、全指标及嵌套字段默认展开，管理弹窗的增删改、内置字段保护、取消、旧公式与扩展值、JSON往返及键盘/响应式。

组件：沿用Animate UI Button/Input、HeroUI Select/Modal与现有Accordion，未新增组件库。布局参考本地真实模板编辑与公式试算弹窗，未引入外部素材。

## 结果

- 本次新增11项Playwright回归通过：中英文 × 1440/960/620/375/320px的10项矩阵，以及1项字段类型/空名/数值无效草稿/弹窗内试算隔离。覆盖等宽几何、全指标展开、嵌套0与false保留、四字段不可删除、增删改、重复名、取消、关闭、Escape与焦点归还。
- 旧OCR公式保持到编辑后转换、未知公式JSON往返和字段/函数光标联想3项既有回归通过。联想测试原选择器同时匹配任务下拉与帮助按钮，本轮仅将其改为精确可访问名称，保留全部原有断言。
- `solutionbench-dev typecheck`与`lint`通过，包含Go编译/静态检查、Python pyright/Ruff及Web TypeScript/ESLint。
- `solutionbench-dev build`通过，包含Go构建与Web生产构建；Vite保留现有大于500kB的bundle提示，未调整门槛。
- `openspec validate template-metric-field-management-v1 --strict`通过。
- 本地真实模板11项指标全部展开；实际操作标准字段选择/添加、取消、嵌套试算及关闭。已按shenlan-frontend-qa复查1280/1440/960/320px，手机Tab与Shift+Tab可见连续焦点，无横向溢出，取消后无单位字段残留。局部Modal与Accordion沿用现有动效，实际观察打开/关闭与稳定画面，未录屏或测量帧率。

## 仓库门禁未通过项

- 已运行完整`go run ./packages/dev/cmd/solutionbench-dev verify`。doctor通过，validate中76项通过、1项失败：既有`cloud-service-templates-v1`没有delta specs，完整门禁停止在validate。本次变更通过该轮规格校验，不放宽或跳过此门禁。
- 另行运行`solutionbench-dev test`：Go race测试通过，Python 16项通过；Web单测37通过、1失败。失败位于`apps/web/src/App.test.tsx:240`，断言直接查找已改为帮助内容的任务说明文案，与本轮指标字段无关。全量E2E因该失败未启动；本次定向E2E另行完成。
- 外部数据库/MinIO/API集成环境变量未设置，开发CLI报告跳过，不能据此宣称真实提交/持久化端到端验收。本轮未保存或创建真实模板新版本，扩展字段保持既有契约边界，不自动获得执行含义。
- 响应式证据来自Chromium视口检查，未使用真实手机，也未专项验证系统中文输入法组合或200%缩放。

## 可追溯证据

- [字段矩阵日志](template-metric-fields-e2e.log)、[类型及兼容回归](template-metric-fields-regression.log)、[联想复查](template-metric-fields-completion.log)
- [完整verify](template-metric-fields-verify.log)、[全仓test](template-metric-fields-test.log)、[类型检查](template-metric-fields-typecheck.log)、[lint](template-metric-fields-lint.log)
- [生产构建](template-metric-fields-build.log)
- [桌面编辑](template-metric-fields/editor-1440.jpg)、[桌面弹窗](template-metric-fields/dialog-desktop.jpg)、[紧凑桌面弹窗](template-metric-fields/dialog-960.jpg)
- [手机鼠标焦点](template-metric-fields/dialog-320-mouse-focus.jpg)、[手机键盘焦点](template-metric-fields/dialog-320-keyboard-focus.jpg)

文档已同步指标使用指南和开发基线；用户入口、API、SDK和部署没有变化，无需修改其README及命令示例。整仓门禁未通过，不能作为可发布版本声明。
