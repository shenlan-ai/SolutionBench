# 字段、公式与指标

[文档首页](../README.md) · [编辑评测要素](editing-resources.md) · [配置教程](../tutorials/configure-metric-formulas.md)

Task 定义完整输出结构；Solution 把服务响应映射为该结构；EvaluationTemplate 定义指标公式及公式变量；Plan 选择指标，将变量映射到实际运行字段，并固定模板公式与映射。改指标名称不会改变算法。

运行详情的“摘要”展示计划已配置指标。需要统计 Token 或费用时，在模板定义相应指标，并在计划映射到 `output.total_tokens`、`output.cost_usd` 等实际输出；未配置时不额外显示用量统计。运行详情不提供固定的“用量与成本”和“事件”页签。

模板和计划编辑统一使用“指标配置”。评测方法可选择确定性指标、大模型评审、人工评审与指标插件；性能、用量和成本可作为随评测计算的指标，不再提供独立“性能与成本”方法选项。已有该类型模板仍可查看、修改指标并保存新版本；显式切换到其他方法后不能重新选择该旧类型。“指标插件”仍使用原有隔离 Python 运行时。

模板指标配置使用“指标名称、编辑、删除”列表，底部加号新增，左侧六点手柄拖动排序。点击编辑打开单指标弹窗：普通字段、异常处理和公式变量默认展开；变量列表定义唯一名称，第二列“说明”填写变量用途和绑定指引，不填写变量值，使用模板的计划可在变量旁问号查看说明。变量支持底部加号新增、删除及拖动排序，重命名同步更新公式引用。公式始终在所有字段和变量之后，独占整行。完成只合入模板草稿，最终“保存新版本”才写入修订。取消、关闭和 Escape 放弃本次弹窗修改。指标名称、范围、公式和异常处理固定保留，扩展字段不会自动获得执行含义。

计划中的指标默认展开，只配置变量映射，不再编辑公式或异常处理。勾选控制启用；禁用指标无需映射。每个变量选择当前任务的输入、答案、输出、模板参数或执行记录字段。未完成映射不能保存；切换模板会清空原参数和指标映射。计划指标不支持阈值、权重、必须达标或方向覆盖；方向由模板定义。新建 API 请求携带这些旧绑定字段会返回校验错误，历史计划读取和另存不会再输出这些字段。

## 模板公式与计划变量映射

模板使用 `metric-formula/v3` 定义独立变量，不包含实际运行路径：

```json
{
  "engine": "metric-formula/v3",
  "variables": [{"name": "prediction", "description": "预测标签"}, {"name": "expected", "description": "标准标签"}],
  "expression": "rate(equal([prediction], [expected]))",
  "missing": "skip"
}
```

Plan 的 `evaluation_bindings[].metrics[]` 指定：

```json
{
  "name": "accuracy",
  "variable_bindings": {"prediction": "output.label", "expected": "answer.label"}
}
```

另一任务可以将 `prediction` 映射为 `output.category`，无需复制或修改公式。变量最多32个，名称为字母或下划线开头的标识符，最长64字符；名称不得重复，引用必须声明，所有声明变量均须映射。计划不能覆盖 v3 模板公式。解析后的不可变快照保存变量定义、公式、实际映射及模板版本，后续改模板不影响历史运行。

历史 v1/v2 模板和计划继续执行。计划界面把原字段路径作为变量键，默认映射原路径；旧计划已有的公式覆盖仍保留。编辑旧模板指标时生成独立 v3 草稿，变量名由原路径转换；完成并保存新修订才生效，旧模板与历史快照不迁移。

## 输出不止包含答案

同一 Task 可以声明 `label`、`input_tokens`、`output_tokens`、`total_tokens`、`cached_tokens`、`reasoning_tokens`、`cost_usd` 等多个字段。这些都是普通输出字段，按服务实际能力定义，不是平台自动记录字段。字段可设置 `title`、`description`、`x-unit`、类型及必填性；标准答案只需包含要核对的内容。

例如输出包含答案与用量，参考答案只包含标签：

```json
{
  "type": "object",
  "required": ["label"],
  "properties": {
    "label": {"type": "string", "title": "分类标签"},
    "total_tokens": {"type": "integer", "title": "总 Token", "x-unit": "token"},
    "cost_usd": {"type": "number", "title": "调用费用", "x-unit": "USD"}
  }
}
```

通用 HTTP JSON `@2`、OpenAI Compatible Chat `@3` 和隔离 Python Code `@3` 增加 `output_mapping`，继续使用原来的执行机制。编辑方案的高级设置可按任务字段选择目标并填写响应路径。配置为空时继续使用 `output_field` 与 `response_path`；配置非空时完整替换输出映射。

```json
{
  "label": "$.response.choices[0].message.content | json | $.label",
  "total_tokens": "$.response.usage.total_tokens | optional"
}
```

`| optional` 必须位于末尾：缺失或 null 时省略属性，类型转换失败仍报错。不要用 `default(0)` 伪造没有报告的用量。Task 将字段设为必填时，省略它仍会导致输出契约校验失败。

## 可用数据源

| 来源 | 路径示例 | 含义 |
| --- | --- | --- |
| 输入字段 | `input.text` | 数据集中的样例输入 |
| 答案字段 | `answer.label` | 数据集的参考答案，来自 `reference_output` |
| 输出字段 | `output.total_tokens` | 映射后的完整方案输出 |
| 模板参数 | `params.price` | 当前评测绑定解析后的参数 |
| 执行记录 | `record.latency_ms` | 单题执行耗时，毫秒 |
| 执行记录 | `record.queue_latency_ms` / `record.total_latency_ms` | 排队、总耗时，毫秒 |
| 执行记录 | `record.status` | 单题执行状态，例如 `succeeded` |
| 执行记录 | `record.error_type` / `record.error_message` / `record.timeout` | 错误类别、消息和是否超时 |

系统记录目录**不含 Token、费用、供应商请求 ID 或硬件资源用量**。历史 Run 的 `usage`、`cost` 字段继续保留，不能据此认定缺失费用是零。新公式通过 Task 输出计算用量与费用。

字段路径支持嵌套对象和显式数组下标，如 `output.items.0.price`。公式绑定标量字段；数组统计或其他复杂算法可使用已有隔离 Python 评测插件。计划保存时校验任务声明路径；真实数据缺失时按该指标的策略处理。

## 可视化配置（单公式）

1. 在模板指标弹窗定义变量和说明，例如 `prediction`、`expected`，编写 `rate(equal([prediction], [expected]))`，选择异常处理。输入变量名或 `[` 选择变量，函数与运算沿用单公式编辑器；方向键和 Enter 插入候选，Escape 关闭候选。
2. 计划指标先显示只读“模板公式”，点击公式框内最右侧的播放图标按变量填样例或输入 JSON；模板试算的变量临时位于 `input.<变量名>`。留空表示缺失，0/false 必须显式填写。样例不保存、不执行方案。实际任务字段只在公式后的变量映射表中配置。
3. 保存模板新修订，在计划中选择此修订，逐项启用指标并完成变量映射。公式只读，仍可用真实字段样例试算；多个方法可复制后配置不同映射。
4. 保存计划后显式执行。历史计划、模板和报告不变。公式规则、限制和缺失策略仍由模板确定。

编辑函数时，公式框下方会显示该函数的用途，并强调光标所在的参数；移动光标、切换参数时提示随之变化。选择函数后可直接在括号中填写字段；修改公式中部的函数名会保留已有参数。字段与函数均通过输入联想选择，不再提供独立插入按钮。

输入框右下角的圆圈随输入自动校验：绿色勾表示“公式语法有效”，红色叉表示“公式语法无效”，悬停、键盘聚焦或点击可查看提示。修改后短暂显示中性圆圈等待校验；服务不可用时也为中性状态，避免误报语法错误。具体错误仍在框下显示。语法有效只表示计算定义通过编译，实际数据缺失、除零或业务结果是否合理仍需通过试算检查。

自动公式模式要求每个启用的自动指标都有有效计算，不能与旧的按任务类型计算混用；人工评审、LLM Judge、隔离插件继续使用各自执行器。同一计划的指标名必须唯一。

## 公式和函数

新建模板公式使用 `metric-formula/v3`，引用声明变量（如 `mean([value])`），计划映射变量到运行路径。v2/v3 共享聚合和单题运算规则；历史 `metric-formula/v2` 直接引用路径，例如 `mean(equal([answer.label], [output.label]))`、`sum([output.total_tokens])`、`mean([record.latency_ms]) / 1000`、`sum([output.total_tokens] * [params.unit_price])`。`count()` 返回有效题数，`sum([cost]) / count()` 可在 v3 中表示每个有效调用的平均费用，其中 `cost` 是声明的变量。比较、布尔运算和三元条件延续原标量表达式限制。引用必须位于聚合函数参数内；聚合函数不可嵌套，但可以组合多个聚合结果。多个聚合共享有效题集合：其中任何字段缺失则按该指标的缺失策略处理整题，覆盖只计一次。

旧 `metric-formula/v1` 仍使用 `bindings`、`aggregation` 和可选 `denominator`、`percentile`，历史快照与结果不变。v2 不使用这些字段；v3 使用 `variables`，仅解析快照和预览请求包含 `bindings`。三个版本都不支持主机代码、网络、文件、对象属性访问、循环或任意函数调用。

| 函数 | 含义 |
| --- | --- |
| `equal(a, b)` | 数值或相同类型标量相等；布尔或比较结果可作为 0/1 聚合 |
| `contains(text, fragment)` | 文本包含 |
| `lower(text)` / `trim(text)` | 转小写、移除首尾空白 |
| `normalize(text)` | Unicode NFC、小写、连续空白合并为一个空格；保留标点 |
| `char_length(text)` / `word_length(text)` | Unicode 字符数、按空白切词的词数 |
| `char_errors(a, b)` / `word_errors(a, b)` | 字符或词的编辑距离 |
| `abs(n)` / `min(a, b)` / `max(a, b)` | 数值计算 |

例如 `rate(contains([answer_text], "2024"))` 按完整文本任意位置包含片段计算比例。使用 `skip` 时缺失输出不进入答案分母，应另外配置状态失败率并查看覆盖；[逐渠道评测方案](../tutorials/gpt-channel-cutoff-evaluation.md)提供完整例子。`contains()` 在三个公式版本均为函数调用，字符串字面量中的同名文本保持原样。

v2 聚合函数包括 `mean(value)`、`sum(value)`、`count()` 或 `count(value)`、`rate(value)`、`percentile(value, p)`、`ratio_of_sums(numerator, denominator)`、`macro_precision(actual, expected)`、`macro_recall(actual, expected)`、`macro_f1(actual, expected)`。`p` 为 (0,100] 的常量。v2 最多 16 个聚合调用；表达式最多 4096 字节、256 个语法节点、32 个字段引用。单个文本字段最多 65536 字节；编辑距离最多 400 万次字符/词比较。预览最多 100 题、请求体最多 1 MiB。超限报错。

## 历史 v1 的单题计算与整体聚合

| 聚合 | 规则 |
| --- | --- |
| `mean` | 有效单题值的平均数 |
| `sum` | 有效单题值总和，如总费用 |
| `count` | 有效计算样本数；统计成功数可用 `status == 'succeeded'` 配合 `sum` |
| `rate` | 0/1 或 [0,1] 值的均值 |
| `percentile` | 将数值排序，按 `(p/100)*(n-1)` 位置线性插值；p 在 (0,100] |
| `ratio-of-sums` | 单题分子总和 / 单题分母总和；整体分母为零时无数值并记录错误 |
| `macro-precision` / `macro-recall` / `macro-f1` | 表达式返回预测标签，分母表达式返回参考标签；按出现过的预测与参考标签并集计算，无正例的精确率/召回率为零 |

v2 的 CER 直接写 `ratio_of_sums(char_errors([answer.text], [output.text]), char_length([answer.text]))`。两题分别错误 1/2、2/10，整体是 3/12 = 0.25，不能平均为 0.35。旧 v1 的分子和分母分别填写，并选择 `ratio-of-sums`；内置 OCR/ASR `@2` 的旧默认公式显式调用 `normalize`。

## 缺失、失败和报告

- `error`：字段缺失、错误类型、非有限数字或计算异常使评测失败。
- `skip`：不计入聚合，报告记录跳过与错误；无有效样本时不生成数值，不能伪装为零。
- `zero`：明确把失败的单题分子/分母记为零，仍记录错误。宏指标不支持该策略。

质量指标使用输出字段时，执行失败的题不使用其未通过校验的输出；通过状态指标同时观察执行失败。报告中的“有效计算与覆盖”和 JSON 导出保存最终公式、定义 Hash、总题数、参与数、跳过数及错误原因。HTML 导出也展示定义与覆盖；CSV 继续用于逐题原始结果。

最终公式、参数、单位、方向和版本共同参与指标版本指纹；不同定义不会作为相同指标直接比较。公式指标暂不生成置信区间和配对显著性，报告 `formula_statistic_unavailable`；历史指标仍使用原有支持的统计方法，不能将单题均值的显著性套用到总和比或宏指标。

旧评测模板 `@1` 和旧 Plan 继续采用原有算法。迁移时新建 Task 身份、模板修订、Solution 与 Plan，复用 DatasetVersion；详见[配置教程](../tutorials/configure-metric-formulas.md)。
