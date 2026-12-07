import type { MetricCalculation } from "./types";

export type FormulaField = { value: string; label: unknown };
// Strings, field references and identifiers are distinct tokens, so replacing a
// field never changes quoted text or a longer identifier containing its name.
const tokens = /'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`[^`]*`|\[[^\]\n]*\]|[A-Za-z_][A-Za-z0-9_]*/g;

export function fullMetricFormula(value: MetricCalculation): string {
  if (value.engine !== "metric-formula/v1") return value.expression;
  const expand = (source: string) => source.replace(tokens, token => Object.hasOwn(value.bindings ?? {}, token) ? `[${value.bindings![token]}]` : token);
  const expression = expand(value.expression), denominator = expand(value.denominator ?? "");
  switch (value.aggregation) {
    case "ratio-of-sums": return `ratio_of_sums(${expression}, ${denominator})`;
    case "macro-precision": case "macro-recall": case "macro-f1": return `${value.aggregation.replaceAll("-", "_")}(${expression}, ${denominator})`;
    case "percentile": return `percentile(${expression}, ${value.percentile ?? 95})`;
    default: return `${value.aggregation ?? "mean"}(${expression})`;
  }
}

export function formulaFieldLabel(field: FormulaField, fields: FormulaField[]): string {
  const label = String(field.label).replaceAll("[", "(").replaceAll("]", ")");
  return fields.filter(other => String(other.label).replaceAll("[", "(").replaceAll("]", ")") === label).length > 1 ? `${label} · ${field.value}` : label;
}

export function displayMetricFormula(source: string, fields: FormulaField[]): string {
  const labels = new Map(fields.map(field => [field.value, formulaFieldLabel(field, fields)]));
  return source.replace(tokens, token => token.startsWith("[") && labels.has(token.slice(1, -1)) ? `[${labels.get(token.slice(1, -1))}]` : token);
}

export function storeMetricFormula(source: string, fields: FormulaField[]): string {
  const paths = new Map(fields.map(field => [formulaFieldLabel(field, fields), field.value]));
  return source.replace(tokens, token => token.startsWith("[") && paths.has(token.slice(1, -1)) ? `[${paths.get(token.slice(1, -1))}]` : token);
}

export function formulaFieldBindings(source: string): Record<string, string> {
  const paths = [...new Set((source.match(tokens) ?? []).filter(token => token.startsWith("[")).map(token => token.slice(1, -1)))];
  return Object.fromEntries(paths.map((path, index) => [`field_${index}`, path]));
}

const variableNamePattern = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;

export function metricVariableName(path: string, used = new Set<string>()): string {
  const normalized = path.trim().replace(/[^A-Za-z0-9_]+/g, "_").replace(/^_+|_+$/g, "");
  let base = normalized || "variable";
  if (!/^[A-Za-z_]/.test(base)) base = `variable_${base}`;
  base = base.slice(0, 64);
  if (!used.has(base)) {
    used.add(base);
    return base;
  }
  for (let index = 2; ; index += 1) {
    const suffix = `_${index}`;
    const candidate = `${base.slice(0, 64 - suffix.length)}${suffix}`;
    if (!used.has(candidate)) {
      used.add(candidate);
      return candidate;
    }
  }
}

export function normalizeV3Calculation(value: MetricCalculation, expression = value.expression): MetricCalculation {
  const used = new Set<string>();
  const originalNames = new Set<string>();
  const replacements: Record<string, string> = {};
  const variables = (value.variables ?? []).map(variable => {
    const isFirstOriginal = !originalNames.has(variable.name);
    originalNames.add(variable.name);
    const name = variableNamePattern.test(variable.name) && !used.has(variable.name)
      ? variable.name
      : metricVariableName(variable.name, used);
    used.add(name);
    if (isFirstOriginal && name !== variable.name) replacements[variable.name] = name;
    return name === variable.name ? variable : { ...variable, name };
  });
  const nextExpression = replaceFormulaReferences(expression, replacements);
  for (const reference of Object.values(formulaFieldBindings(nextExpression))) {
    if (used.has(reference)) continue;
    const name = metricVariableName(reference, used);
    variables.push({ name });
  }
  return { ...value, engine: "metric-formula/v3", expression: nextExpression, variables };
}

export function singleMetricCalculation(value: MetricCalculation, expression: string): MetricCalculation {
  const next = { ...value };
  delete next.bindings; delete next.aggregation; delete next.denominator; delete next.percentile;
  return value.engine === "metric-formula/v3"
    ? normalizeV3Calculation(next, expression)
    : { ...next, engine: "metric-formula/v2", expression };
}

export function replaceFormulaReferences(source: string, replacements: Record<string, string>): string {
  return source.replace(tokens, token => token.startsWith("[") && Object.hasOwn(replacements, token.slice(1, -1)) ? `[${replacements[token.slice(1, -1)]}]` : token);
}

export const formulaFunctions = [
  { name: "mean", signature: "mean(value)", help: "平均值", insert: "mean()" },
  { name: "sum", signature: "sum(value)", help: "总和", insert: "sum()" },
  { name: "count", signature: "count()", help: "有效题数", insert: "count()" },
  { name: "rate", signature: "rate(condition)", help: "条件满足的比例", insert: "rate()" },
  { name: "percentile", signature: "percentile(value, 95)", help: "指定百分位数", insert: "percentile(, 95)" },
  { name: "ratio_of_sums", signature: "ratio_of_sums(numerator, denominator)", help: "分子总和 / 分母总和", insert: "ratio_of_sums(, )" },
  { name: "macro_precision", signature: "macro_precision(actual, expected)", help: "宏平均精确率", insert: "macro_precision(, )" },
  { name: "macro_recall", signature: "macro_recall(actual, expected)", help: "宏平均召回率", insert: "macro_recall(, )" },
  { name: "macro_f1", signature: "macro_f1(actual, expected)", help: "宏平均 F1", insert: "macro_f1(, )" },
  { name: "equal", signature: "equal(a, b)", help: "比较两个值是否相等", insert: "equal(, )" },
  { name: "contains", signature: "contains(text, fragment)", help: "文本包含", insert: "contains(, )" },
  { name: "normalize", signature: "normalize(text)", help: "统一大小写、空白和 Unicode", insert: "normalize()" },
  { name: "lower", signature: "lower(text)", help: "转换为小写", insert: "lower()" },
  { name: "trim", signature: "trim(text)", help: "移除首尾空白", insert: "trim()" },
  { name: "abs", signature: "abs(number)", help: "绝对值", insert: "abs()" },
  { name: "min", signature: "min(a, b)", help: "较小值", insert: "min(, )" },
  { name: "max", signature: "max(a, b)", help: "较大值", insert: "max(, )" },
  { name: "char_errors", signature: "char_errors(expected, actual)", help: "字符编辑距离", insert: "char_errors(, )" },
  { name: "word_errors", signature: "word_errors(expected, actual)", help: "词编辑距离", insert: "word_errors(, )" },
  { name: "char_length", signature: "char_length(text)", help: "字符数量", insert: "char_length()" },
  { name: "word_length", signature: "word_length(text)", help: "按空白分词的词数", insert: "word_length()" }
];

export function formulaFunctionContext(text: string, caret: number) {
  const stack: { name: string; argument: number }[] = [];
  let name = "";
  const parts = /'(?:\\.|[^'\\])*'?|"(?:\\.|[^"\\])*"?|`[^`]*`?|\[[^\]\n]*\]?|[A-Za-z_][A-Za-z0-9_]*|[(),]|[^\s]/g;
  for (const match of text.slice(0, caret).matchAll(parts)) {
    const token = match[0];
    if (token === "(") stack.push({ name, argument: 0 });
    else if (token === ")") stack.pop();
    else if (token === "," && stack.length) stack[stack.length - 1].argument++;
    name = /^[A-Za-z_][A-Za-z0-9_]*$/.test(token) ? token : "";
  }
  const current = stack.at(-1), fn = formulaFunctions.find(item => item.name === current?.name);
  if (!current || !fn) return;
  const parameters = fn.signature.slice(fn.signature.indexOf("(") + 1, -1).split(",").map(item => item.trim()).filter(Boolean);
  return { ...fn, parameters, argument: current.argument };
}

export function formulaCompletion(text: string, caret: number): { start: number; end: number; query: string; fieldOnly: boolean } | undefined {
  const before = text.slice(0, caret);
  // Do not offer field completions within a string literal.
  const quoted = /'(?:\\.|[^'\\])*'?|"(?:\\.|[^"\\])*"?|`[^`]*`?/g;
  for (const match of before.matchAll(quoted)) {
    if (match.index! + match[0].length === caret && (match[0].length === 1 || match[0].at(-1) !== match[0][0])) return;
  }
  const match = before.match(/\[[^\]\n]*$|[\p{L}\p{N}_.]+$/u);
  if (!match) return;
  if (!match[0].startsWith("[") && /^[0-9.]+$/.test(match[0])) return;
  const start = caret - match[0].length, fieldOnly = match[0].startsWith("[");
  const rest = text.slice(caret), close = rest.indexOf("]");
  const trailing = fieldOnly && close >= 0 && !rest.slice(0, close).includes("[") && !rest.slice(0, close).includes("\n") ? close + 1 : !fieldOnly ? (rest.match(/^[\p{L}\p{N}_.]*/u)?.[0].length ?? 0) : 0;
  return { start, end: caret + trailing, query: match[0].replace(/^\[/, "").toLowerCase(), fieldOnly };
}
