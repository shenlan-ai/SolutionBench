import type { MetricCalculation } from "./types";

type Preset = { label: string; expression: string; aggregation: MetricCalculation["aggregation"]; denominator?: string; aliases: string[]; description: string; normalized?: boolean; flexible?: boolean };
const pair = ["expected", "actual"];
export const metricPresets: Record<string, Preset> = {
 equal: { label: "答案与输出相等", expression: "equal(expected, actual)", aggregation: "rate", aliases: pair, description: "逐题比较答案和输出是否相等，相等记 1，否则记 0。", flexible: true },
 normalizedEqual: { label: "文本相等（规范化后）", expression: "equal(normalize(expected), normalize(actual))", aggregation: "rate", aliases: pair, description: "规范化后逐题比较文本，相等记 1，否则记 0。", normalized: true, flexible: true },
 value: { label: "直接使用字段值", expression: "value", aggregation: "mean", aliases: ["value"], description: "读取所选字段的数值，例如执行耗时、Token 数或费用。", flexible: true },
 absolute: { label: "绝对误差", expression: "abs(actual - expected)", aggregation: "mean", aliases: pair, description: "逐题计算输出与答案的差值，取绝对值。", flexible: true },
 cer: { label: "字符错误率", expression: "char_errors(normalize(expected), normalize(actual))", denominator: "char_length(normalize(expected))", aggregation: "ratio-of-sums", aliases: pair, description: "所有题的字符编辑错误数相加，再除以标准答案的总字符数。", normalized: true },
 characterAccuracy: { label: "字符准确率", expression: "max(char_length(normalize(expected)) - char_errors(normalize(expected), normalize(actual)), 0)", denominator: "char_length(normalize(expected))", aggregation: "ratio-of-sums", aliases: pair, description: "逐题用答案字符数减去编辑错误数（最低为零），相加后除以答案总字符数。", normalized: true },
 wer: { label: "词错误率", expression: "word_errors(normalize(expected), normalize(actual))", denominator: "word_length(normalize(expected))", aggregation: "ratio-of-sums", aliases: pair, description: "所有题的词编辑错误数相加，再除以标准答案的总词数；按空白分词。", normalized: true },
 wordAccuracy: { label: "词准确率", expression: "max(word_length(normalize(expected)) - word_errors(normalize(expected), normalize(actual)), 0)", denominator: "word_length(normalize(expected))", aggregation: "ratio-of-sums", aliases: pair, description: "逐题用答案词数减去编辑错误数（最低为零），相加后除以答案总词数；按空白分词。", normalized: true },
 add: { label: "两个字段相加", expression: "left + right", aggregation: "mean", aliases: ["left", "right"], description: "逐题将两个字段的数值相加。", flexible: true },
 multiply: { label: "两个字段相乘", expression: "left * right", aggregation: "sum", aliases: ["left", "right"], description: "逐题将两个字段相乘，例如 Token 用量乘以单价。", flexible: true },
 divide: { label: "两个字段相除", expression: "left / right", aggregation: "mean", aliases: ["left", "right"], description: "逐题用第一个字段除以第二个字段；除数为零时按失败策略处理。", flexible: true },
 success: { label: "执行成功率", expression: "status == 'succeeded'", aggregation: "rate", aliases: ["status"], description: "执行状态为成功记 1，否则记 0。", flexible: true },
 failure: { label: "执行失败率", expression: "status != 'succeeded'", aggregation: "rate", aliases: ["status"], description: "执行状态为非成功记 1，否则记 0。", flexible: true },
 macroPrecision: { label: "分类宏平均精确率", expression: "actual", denominator: "expected", aggregation: "macro-precision", aliases: pair, description: "分别计算各类别的精确率，再对类别取平均；无预测正例时该类别记零。" },
 macroRecall: { label: "分类宏平均召回率", expression: "actual", denominator: "expected", aggregation: "macro-recall", aliases: pair, description: "分别计算各类别的召回率，再对类别取平均；无参考正例时该类别记零。" },
 macro: { label: "分类宏平均 F1", expression: "actual", denominator: "expected", aggregation: "macro-f1", aliases: pair, description: "分别计算各类别的 F1，再对类别取平均；类别取答案和输出的并集。" }
};
export const metricRoleLabels: Record<string, string> = { expected: "标准答案字段", actual: "方案输出字段", value: "统计字段", status: "执行状态字段", left: "第一个字段", right: "第二个字段" };
const scalarAggregations = ["mean", "sum", "count", "rate", "percentile"];
export function detectMetricPreset(value: MetricCalculation, allowUnbound = false): string {
 if (value.engine !== "metric-formula/v1") return "custom";
 return Object.entries(metricPresets).find(([, preset]) => value.expression === preset.expression && (value.denominator || "") === (preset.denominator || "") && (preset.flexible ? scalarAggregations.includes(value.aggregation ?? "") : value.aggregation === preset.aggregation) && (allowUnbound || preset.aliases.every(alias => !!value.bindings?.[alias])))?.[0] ?? "custom";
}
export function selectMetricPreset(value: MetricCalculation, key: string, fields: string[]): MetricCalculation {
 const preset = metricPresets[key];
 if (!preset) return value;
 const bindings: Record<string, string> = {};
 for (const alias of preset.aliases) bindings[alias] = value.bindings?.[alias] ?? (alias === "status" ? "record.status" : fields.find(field => field.startsWith(alias === "expected" ? "answer." : "output.")) ?? "");
 return { ...value, expression: preset.expression, denominator: preset.denominator, aggregation: preset.aggregation, bindings };
}
export type SampleField = { text: string; type: "text" | "number" | "boolean" };
export const metricGoals = {
 compare: { label: "核对答案是否正确", hint: "比较数据集中的标准答案与方案实际输出。", presets: ["equal", "normalizedEqual", "characterAccuracy", "cer", "wordAccuracy", "wer", "macroPrecision", "macroRecall", "macro"] },
 measure: { label: "统计耗时、用量或费用", hint: "直接选择数值字段，例如执行耗时、输出 Token 或调用费用。", presets: ["value"] },
 calculate: { label: "计算差值或组合数值", hint: "选择两个字段计算差值、合计、乘积或比值。", presets: ["absolute", "add", "multiply", "divide"] },
 execution: { label: "统计执行成功或失败", hint: "使用系统记录的执行状态，不需要标准答案。", presets: ["success", "failure"] },
 custom: { label: "编写自定义公式", hint: "在高级公式设置中绑定字段、编辑表达式，并用下方样例试算。", presets: [] as string[] }
};
export type MetricGoal = keyof typeof metricGoals;
export function metricGoal(preset: string): MetricGoal {
 return (Object.keys(metricGoals) as MetricGoal[]).find(key => metricGoals[key].presets.includes(preset)) ?? "custom";
}
export function metricExampleFields(bindings: Record<string, string>, types: Record<string, SampleField["type"]>, preset: string): Record<string, SampleField> {
 const fields: Record<string, SampleField> = {};
 for (const [alias, path] of Object.entries(bindings)) {
  if (!path || Object.hasOwn(fields, path)) continue;
  const type = types[path] ?? (path.startsWith("params.") || ["value", "left", "right"].includes(alias) || preset === "absolute" ? "number" : "text");
  const text = type === "boolean" ? "true" : type === "number" ? ({ expected: "100", actual: "90", left: "10", right: "2" } as Record<string, string>)[alias] ?? "120" : path === "record.status" ? "succeeded" : alias === "expected" ? (["cer", "characterAccuracy"].includes(preset) ? "AB" : "hello world") : alias === "actual" ? (["cer", "characterAccuracy"].includes(preset) ? "AC" : "hello word") : "example";
  fields[path] = { type, text };
 }
 return fields;
}
export function metricSample(bindings: Record<string, string>, fields: Record<string, SampleField>): Record<string, unknown> {
 const result: Record<string, unknown> = {};
 for (const path of new Set(Object.values(bindings))) {
  const field = fields[path];
  if (!field || field.text === "") continue;
  const parts = path.split(".");
  if (!parts.length || parts.some(part => ["__proto__", "prototype", "constructor"].includes(part))) throw new Error("Invalid field path");
  let target = result;
  for (const part of parts.slice(0, -1)) { if (!target[part] || typeof target[part] !== "object") target[part] = {}; target = target[part] as Record<string, unknown>; }
  const parsed = field.type === "number" ? Number(field.text) : field.type === "boolean" ? field.text === "true" : field.text;
  if (field.type === "number" && !Number.isFinite(parsed)) throw new Error("Invalid numeric sample");
  target[parts.at(-1)!] = parsed;
 }
 return result;
}
