# 三列字段列表验收

变更：[inline-field-list-editing-v1](../../openspec/changes/inline-field-list-editing-v1/proposal.md)。用户2026-10-21明确要求替代字段管理弹窗与添加按钮。

## 实现与入口

共享 `EditableFieldList` 使用HeroUI Table，名称、值、删除三列。对象/指标/参数尾行输入名称并Enter或失焦新增，数组尾行直接填写，输出映射尾行选择任务字段。复杂值在所属行下方全宽默认展开，公式在所有字段及异常处理之后独占整行。

| 入口 | 接入路径 |
| --- | --- |
| Task四类数据契约、JSON Schema嵌套 | ConfigurationEditor → ObjectFieldList / ArrayFields |
| 模板Manifest、插件、人工评审、评测参数 | ConfigurationEditor → 共享列表 |
| 模板指标及其扩展 | TemplateMetricFields → 共享指标列表 / ObjectFieldList |
| 模板参数定义及默认对象/数组 | TemplateParameterEditor → 共享列表 / StructuredValueEditor |
| 方案嵌套/扩展参数、完整输出映射 | ParameterFields → StructuredValueEditor / SolutionOutputMapping |
| Plan切片、方法参数、执行/决策策略扩展 | PlanConfigurationFields → StructuredValueEditor |

代码搜索显示剩余添加入口均用于创建资源、参评方案或评测方法等业务对象；不属于字段结构编辑。未使用的旧SchemaFieldEditor/MetricEditor已清除。固定资源表单继续使用共享Field，不增加结构增删入口。API、数据模型和资源删除语义不变。

## 检查记录

- 已修复嵌套表格抢焦点、错误聚焦和试算弹窗焦点返回问题；表单控件拥有文本键与焦点行为，Enter新增恢复至对应行。
- 折叠保留已挂载草稿与试算样例，折叠前验证错误草稿；关闭内容不进入焦点顺序。
- 英文参数列表在960px表头换行、320px删除列裁切：共享删除列修为56px，表头不换行；真实页面同路径复查及文字边界断言通过。
- 公式在Table collection中更新时，本地联想先更新而父属性延迟到达，旧值覆盖输入并将中部光标移至末尾。公式保留同步本地草稿，候选同步提交后恢复光标；原失败用例连续3次通过，实际页面检查`sum()`括号内输入`[record.lat`并选择候选，公式及光标正确。
- 浏览器实操覆盖中文1440/320px指标、英文960/320px参数、尾行新增/改名/删除/错误、Tab/Shift+Tab、公式与默认展开。仅取消草稿，没有保存业务数据。结束后恢复中文及原视口，关闭临时标签，保留用户原标签。

## 执行结果

| 检查 | 结果与日志 |
| --- | --- |
| 全量Playwright首轮274项 | 272通过、2失败；[日志](inline-field-list-e2e.log)。失败分别为旧优化方向定位、公式中部输入光标，均已修正并包含在最终专项。未重复运行整个全量套件。 |
| 最终Playwright专项 | **36通过**；[日志](inline-field-list-final-focused.log)。覆盖三列指标列表中英1440/960/620/375/320px、深度参数中英1440/960/375/320px、数组/映射中英1440/320px、名称Enter/失焦新增、保护与校验、数值错误阻止折叠/步骤/JSON、展开保留草稿、取消零写入、公式及窄屏控件。 |
| 原公式失败用例重复运行 | **3通过**；[日志](inline-field-list-formula-repeat-final.log)。检查函数插入光标位置与立即连续键入。 |
| `solutionbench-dev typecheck` | 通过；[日志](inline-field-list-typecheck.log)。 |
| `solutionbench-dev lint` | 通过；[日志](inline-field-list-lint.log)。 |
| `solutionbench-dev test` | 通过；Go/Python检查及Web **10文件41项**；设置`SOLUTIONBENCH_SKIP_E2E=true`，E2E结果单列；[日志](inline-field-list-test.log)。 |
| `solutionbench-dev build` | 通过；[日志](inline-field-list-build.log)。 |
| `openspec validate inline-field-list-editing-v1 --strict` | 通过；[日志](inline-field-list-openspec.log)。 |
| `solutionbench-dev verify` | **未通过**：validate共80通过、1失败，既有`cloud-service-templates-v1`没有delta spec；[日志](inline-field-list-verify.log)。没有调整无关变更或放宽门禁。 |
| 文档链接 | 六份改动文档的本地链接全部可解析。 |

专项使用`pnpm exec playwright test --fully-parallel --workers=3 --grep 'inline template metric field list|deep solution template parameter editing|inline nested array and output mapping|metric field types reject|formula|keeps narrow authoring controls readable'`，输出目录为`apps/web/test-results-inline-field-final-3`。统一开发CLI的结果均在最终源码上重新执行。

## 真实截图与范围

- [最终中文桌面指标列表](inline-field-list-final-desktop.png)：名称、值、删除，内置锁、尾行、公式置底及按钮分步。
- [英文960px参数列表修复后](inline-field-list-parameters.png) / [修复前](inline-field-list-parameters-before.png)。
- [英文320px参数列表修复后](inline-field-list-parameters-mobile.png)：Delete完整单行。
- [中文320px指标编辑](inline-field-list-mobile.png)、[公式中部输入复查](inline-field-list-formula-caret.png)。
- [自动化双语宽度矩阵](inline-field-list/)：1440/960/620/375/320px指标列表截图。

已检查范围内未发现未解决的可复现布局或输入缺陷。浏览器证据限当前IAB及Playwright Chromium；未验证其他浏览器内核、真实手机软键盘或系统中文输入法。响应式模拟不等同真实移动设备验收；没有新增动画，也不据静态截图宣称全部动效或所有未来内容均无缺陷。统一verify仍保留上述既有阻塞。

## 文档影响

根[design.md](../../design.md)、[工作台回归清单](../../docs/development/web-workbench.md)、[编辑评测要素](../../docs/user-guide/editing-resources.md)、[指标公式](../../docs/user-guide/metric-formulas.md)已同步。README与docs/README入口未变，无需添加新导航。
