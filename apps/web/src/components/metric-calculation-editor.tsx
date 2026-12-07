import { HelpTooltip } from "./help-tooltip";
/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Checkbox, Input, Textarea } from "./shenlan-controls";
import { Trash2 } from "lucide-react";

import { api, APIError } from "../api";
import { t } from "../i18n";
import { metricLabel } from "../labels";
import type { SampleField } from "../metricCalculation";
import { objectItems, objectValue, supportedMetricBinding } from "../planEditing";
import type { EvaluationMetricDefinition, MetricCalculation, Task } from "../types";
import { Button, Field, InlineError, formatError } from "../ui";
import { validateEditorFields } from "../configurationEditing";
import { LibrarySelect, type LibrarySelectOption } from "./library-controls";
import { EditableFieldList, InlineFieldName, useFieldListKeys, type EditableFieldRow } from "./editable-field-list";
import { ListAddButton, ListDragHandle, useListReorder } from "./editable-list-controls";
import { MetricFormulaInput, type FormulaSyntaxStatus } from "./metric-formula-input";
import { MetricFormulaTryout } from "./metric-formula-tryout";
import { displayMetricFormula, fullMetricFormula, singleMetricCalculation, storeMetricFormula } from "../singleMetricFormula";
import { formulaVariables, mappedCalculation, metricVariableName, planVariableMappings, renameFormulaVariable, variablePreview } from "../metricVariables";
import { ContentDisclosure } from "./content-disclosure";

function MetricConfigurationSection({ children, label, hint, enabled = true, onEnabledChange, actions, headingLevel = 5 }: {
  children: ReactNode; label: string; hint?: string; enabled?: boolean;
  onEnabledChange?: (enabled: boolean) => void; actions?: ReactNode; headingLevel?: 4 | 5;
}) {
  const [error, setError] = useState("");
  const container = useRef<HTMLDivElement>(null);
  function validateThen(change: () => void) {
    try { validateEditorFields(container.current); setError(""); change(); }
    catch (reason) { setError(formatError(reason)); }
  }
  return <div ref={container} className="metric-config-details metric-config-integrated" data-metric-enabled={enabled}>
    <ContentDisclosure
      className="metric-config-disclosure"
      headingLevel={headingLevel}
      defaultOpen
      validate={false}
      title={label}
      triggerMode="icon"
      expandLabel={t("展开 {name}", { name: label })}
      collapseLabel={t("收起 {name}", { name: label })}
      leadingActions={onEnabledChange ? <Checkbox className="parameter-editor-flag metric-enabled-control" aria-label={label} checked={enabled} onCheckedChange={next => next ? onEnabledChange(next) : validateThen(() => onEnabledChange(next))} /> : null}
      actions={<>
        {hint ? <span className="metric-config-hint"><HelpTooltip label={label}>{hint}</HelpTooltip></span> : null}{actions}
      </>}
    >
      {error ? <InlineError>{error}</InlineError> : null}{children}
    </ContentDisclosure>
  </div>;
}

const recordLabels: Record<string, string> = { latency_ms: "执行耗时（毫秒）", queue_latency_ms: "排队耗时（毫秒）", total_latency_ms: "总耗时（毫秒）", status: "执行状态", error_type: "错误类型", error_message: "错误消息", timeout: "是否超时" };

type MetricFieldOption = LibrarySelectOption & { sampleType?: SampleField["type"] };

function schemaOptions(schema: Record<string, unknown>, source: string, sourceLabel: string, prefix = "", depth = 0): MetricFieldOption[] {
  if (depth > 12) return [];
  return Object.entries(objectValue(schema.properties)).flatMap(([name, raw]) => {
    const field = objectValue(raw), path = prefix ? `${prefix}.${name}` : name;
    if (field.type === "object") return schemaOptions(field, source, sourceLabel, path, depth + 1);
    if (field.type === "array") {
      const item = objectValue(field.items);
      return item.type === "object" ? schemaOptions(item, source, sourceLabel, `${path}.0`, depth + 1) : [{ value: `${source}.${path}.0`, label: `${sourceLabel} · ${String(field.title || name)} [0]` }];
    }
    return [{ value: `${source}.${path}`, label: `${sourceLabel} · ${String(field.title || name)}${field["x-unit"] ? ` (${String(field["x-unit"])})` : ""}${field.title && field.title !== path ? ` · ${path}` : ""}`, sampleType: field.type === "number" || field.type === "integer" ? "number" as const : field.type === "boolean" ? "boolean" as const : "text" as const }];
  });
}

export function metricFieldOptions(task?: Task, parameters?: Record<string, unknown>): MetricFieldOption[] {
  return [
    ...Object.entries(recordLabels).map(([field, label]) => ({ value: `record.${field}`, label: `${t("执行记录")} · ${t(label)}`, sampleType: field.endsWith("_ms") ? "number" as const : field === "timeout" ? "boolean" as const : "text" as const })),
    ...schemaOptions(objectValue(task?.input_schema), "input", t("输入字段")),
    ...schemaOptions(objectValue(task?.reference_schema), "answer", t("答案字段")),
    ...schemaOptions(objectValue(task?.output_schema), "output", t("输出字段")),
    ...Object.keys(parameters ?? {}).map(name => ({ value: `params.${name}`, label: `${t("模板参数")} · ${name}` }))
  ];
}

export function defaultCalculation(): MetricCalculation {
  return { engine: "metric-formula/v3", expression: "mean([value])", variables: [{ name: "value" }], missing: "skip" };
}

export function MetricCalculationEditor({ value, onChange, options, formulaLast = false, includeErrorHandling = true }: { value: MetricCalculation; onChange: (value: MetricCalculation) => void; options: MetricFieldOption[]; formulaLast?: boolean; includeErrorHandling?: boolean }) {
  const [validation, setValidation] = useState<{ key: string; status: FormulaSyntaxStatus; error?: string }>();
  const stableOptions = useRef(options);
  useEffect(() => {
    if (options.length) stableOptions.current = options;
  }, [options]);
  // Editing a formula can temporarily remove every field reference. Keep the
  // last known field catalog so users can still complete and store field paths.
  const fieldOptions = options.length ? options : stableOptions.current;
  const source = fullMetricFormula(value), text = displayMetricFormula(source, fieldOptions);
  const definitionKey = JSON.stringify(value);
  const currentValidation = validation?.key === definitionKey ? validation : undefined;
  const setFormula = (formula: string) => onChange(singleMetricCalculation(value, storeMetricFormula(formula, fieldOptions)));
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      api.previewMetric({ calculation: { ...variablePreview(JSON.parse(definitionKey)), missing: "skip" }, samples: [{}] })
        .then(() => { if (!cancelled) setValidation({ key: definitionKey, status: "valid" }); })
        .catch(error => {
          if (cancelled) return;
          if (error instanceof APIError && error.code === "invalid_calculation") setValidation({ key: definitionKey, status: "invalid", error: formatError(error) });
          else if (error instanceof APIError && error.code === "calculation_failed") setValidation({ key: definitionKey, status: "valid" });
          else setValidation({ key: definitionKey, status: "unavailable", error: formatError(error) });
        });
    }, 300);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [definitionKey]);
  const errorHandling = <Field label={t("异常处理方式")}><LibrarySelect ariaLabel={t("异常处理方式")} value={value.missing} onChange={missing => onChange({ ...value, missing: missing as MetricCalculation["missing"] })} options={[{ value: "error", label: t("报错并终止") }, { value: "skip", label: t("跳过并记录覆盖率") }, ...(!source.includes("macro_") ? [{ value: "zero", label: t("按零计入（显式选择）") }] : [])]} /></Field>;
  return <div className="metric-calculation-form single-formula-editor">
    {includeErrorHandling && formulaLast ? errorHandling : null}
    <section className="metric-step">
      <div className="metric-step-heading"><div className="metric-formula-label">{t("计算公式")}<HelpTooltip label={t("计算公式")}>{t("输入字段名或 [ 选择字段；直接输入 + - * / 运算。mean() 求平均，sum() 求总和，可组合多个汇总结果。")}{"\n"}{t("↑ ↓ 选择 · Enter 插入")}</HelpTooltip></div><MetricFormulaTryout calculation={variablePreview(value)} source={source} text={text} fields={fieldOptions} /></div>
      <MetricFormulaInput text={text} fields={fieldOptions} onChange={setFormula} syntaxStatus={currentValidation?.status ?? "checking"} syntaxError={currentValidation?.error} />
    </section>
    {includeErrorHandling && !formulaLast ? errorHandling : null}
  </div>;
}

export function PlanMetricFields({ definitions, value, onChange, task, parameters }: { definitions: EvaluationMetricDefinition[]; value: unknown; onChange: (value: Record<string, unknown>[]) => void; task?: Task; parameters: Record<string, unknown>; allowFormula?: boolean }) {
  const bindings = objectItems(value).map(supportedMetricBinding), options = metricFieldOptions(task, parameters);
  const update = (name: string, patch: Record<string, unknown>) => { const old = bindings.find(item => item.name === name) ?? { name }; onChange([...bindings.filter(item => item.name !== name), { ...old, ...patch }]); };
  return <div className="metric-definitions plan-metric-definitions">
    {definitions.map(definition => {
      const binding = bindings.find(item => item.name === definition.name), enabled = binding?.enabled !== false;
      const calculation = (binding?.calculation ?? definition.calculation) as MetricCalculation | undefined;
      const mappings = calculation ? planVariableMappings(calculation, objectValue(binding?.variable_bindings)) : {};
      const variables = calculation ? formulaVariables(calculation) : [];
      const executable = calculation ? mappedCalculation(calculation, mappings) : undefined;
      const previewSource = executable ? fullMetricFormula(executable) : "";
      return <section className="metric-definition" data-metric-surface="bubble" key={definition.name} aria-label={metricLabel(definition.name)}>
        <MetricConfigurationSection enabled={enabled} label={metricLabel(definition.name)} hint={definition.description} onEnabledChange={enabled => update(definition.name, { enabled })}>
          {calculation ? <>
            <div className="metric-step-heading"><div className="metric-formula-label">{t("模板公式")}</div></div>
            <div className="metric-formula-surface">
              <code className="formula-tryout-expression">{fullMetricFormula(calculation)}</code>
              {executable ? <MetricFormulaTryout calculation={executable} source={previewSource} text={displayMetricFormula(previewSource, options)} fields={options} /> : null}
            </div>
            {variables.length ? <EditableFieldList className="metric-variable-mappings" label={t("变量映射")} nameLabel={t("公式变量")} valueLabel={t("真实变量")} actionColumn={false} rows={variables.map(variable => ({
              id: variable.name,
              name: <div className="help-heading"><span>{variable.name}</span>{variable.description ? <HelpTooltip label={variable.name}>{variable.description}</HelpTooltip> : null}</div>,
              value: <LibrarySelect ariaLabel={t("变量 {name} 的运行字段", { name: variable.name })} value={mappings[variable.name] ?? ""} options={[{ value: "", label: t("请选择运行字段") }, ...options, ...(!options.some(option => option.value === mappings[variable.name]) && mappings[variable.name] ? [{ value: mappings[variable.name], label: mappings[variable.name] }] : [])]} onChange={path => update(definition.name, { variable_bindings: { ...mappings, [variable.name]: path } })} />
            }))} /> : null}
          </> : <div className="help-heading"><span>{t("计算方式")}</span><HelpTooltip label={t("计算方式")}>{t("此指标使用历史算法或外部评审执行器；自动公式模式须为所有指标配置计算方式。")}</HelpTooltip></div>}
        </MetricConfigurationSection>
      </section>;
    })}
  </div>;
}

function TemplateVariableFields({ value, onChange }: { value: MetricCalculation; onChange: (value: MetricCalculation) => void }) {
  const variables = value.variables ?? [];
  const keys = useFieldListKeys(variables.length);
  const [draftIndex, setDraftIndex] = useState<number | null>(null);
  const invalidName = (name: string, index: number) => !/^[a-zA-Z_][a-zA-Z0-9_]{0,63}$/.test(name) || variables.some((variable, current) => current !== index && variable.name === name) ? t("变量名须为字母或下划线开头的唯一标识符。") : "";
  function reorder(from: number, to: number) {
    const next = [...variables];
    const [variable] = next.splice(from, 1);
    next.splice(to, 0, variable);
    keys.move(from, to);
    onChange({ ...value, variables: next });
  }
  const rows: EditableFieldRow[] = variables.map((variable, index) => ({
    id: keys.ids[index],
    nameText: variable.name,
    name: <InlineFieldName
      value={variable.name}
      label={t("变量名称")}
      hideLabel
      draft={draftIndex === index}
      validate={name => invalidName(name, index)}
      onCommit={name => {
        setDraftIndex(current => current === index ? null : current);
        onChange(renameFormulaVariable(value, variable.name, name));
      }}
    />,
    value: <Input
      aria-label={t("变量 {name} 的说明", { name: variable.name })}
      value={variable.description ?? ""}
      onChange={event => onChange({ ...value, variables: variables.map((old, current) => current === index ? { ...old, description: event.target.value } : old) })}
    />,
    draft: draftIndex === index,
    removeLabel: t("移除 {name}", { name: variable.name }),
    onRemove: () => {
      keys.remove(index);
      onChange({ ...value, variables: variables.filter((_, current) => current !== index) });
    },
    reorderLabel: t("拖动调整 {name}", { name: variable.name })
  }));
  return <section className="metric-step">
    <div className="metric-step-heading"><div className="metric-formula-label">{t("公式变量")}</div></div>
    <EditableFieldList
      label={t("公式变量")}
      title={null}
      nameLabel={t("变量名称")}
      valueLabel={t("说明")}
      rows={rows}
      addLabel={t("添加变量")}
      onReorder={reorder}
      onAdd={() => {
        let name = "variable";
        for (let index = 2; variables.some(variable => variable.name === name); index += 1) name = `variable_${index}`;
        setDraftIndex(variables.length);
        keys.append();
        onChange({ ...value, variables: [...variables, { name }] });
      }}
    />
  </section>;
}

const metricScopeOptions = [{ value: "case", label: t("逐题") }, { value: "aggregate", label: t("整体") }, { value: "slice", label: t("切片") }];
const metricDirectionOptions = [{ value: "higher", label: t("越高越好") }, { value: "lower", label: t("越低越好") }, { value: "target", label: t("接近目标") }];
const metricAggregationOptions = ["mean", "sum", "count", "rate", "percentile"].map(value => ({ value, label: t({ mean: "平均值", sum: "总和", count: "计数", rate: "比率", percentile: "百分位" }[value]!) }));

const templateMetricKnownKeys = new Set(["name", "scope", "version", "description", "direction", "unit", "aggregation", "evaluator", "calculation"]);

function TemplateMetricProperties({ metric, onChange, tasks, parameters }: {
  metric: Record<string, unknown>;
  onChange: (metric: Record<string, unknown>) => void;
  tasks: Task[];
  parameters: Record<string, unknown>;
}) {
  const calculation = metric.calculation as MetricCalculation | undefined;
  const catalog = [...metricFieldOptions(undefined, parameters), ...tasks.flatMap(task => metricFieldOptions(task, parameters))];
  const uniqueCatalog = [...new Map(catalog.map(option => [option.value, option])).values()];
  const used = new Set<string>();
  const options: MetricFieldOption[] = uniqueCatalog.map(option => ({
    ...option,
    value: metricVariableName(option.value, used),
    label: option.value
  }));
  for (const variable of formulaVariables(calculation ?? defaultCalculation())) {
    if (options.some(option => option.value === variable.name)) continue;
    options.push({ value: variable.name, label: variable.name });
  }
  const update = (patch: Record<string, unknown>) => onChange({ ...metric, ...patch });
  const hasEvaluator = metric.evaluator !== undefined && metric.evaluator !== null;
  const extra = Object.fromEntries(Object.entries(metric).filter(([key]) => !templateMetricKnownKeys.has(key)));
  const [extraText, setExtraText] = useState(() => JSON.stringify(extra, null, 2));
  const [extraError, setExtraError] = useState("");
  const patchExtra = (text: string) => {
    setExtraText(text);
    let parsed: unknown;
    try { parsed = JSON.parse(text); }
    catch { setExtraError(t("请输入有效的 JSON 对象。")); return; }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) { setExtraError(t("请输入有效的 JSON 对象。")); return; }
    setExtraError("");
    const reserved = Object.fromEntries(Object.entries(metric).filter(([key]) => templateMetricKnownKeys.has(key)));
    const extras = Object.fromEntries(Object.entries(parsed as Record<string, unknown>).filter(([key]) => !templateMetricKnownKeys.has(key)));
    onChange({ ...reserved, ...extras });
  };
  return <div className="template-metric-properties">
    <div className="form-grid template-metric-form">
      <Field label={t("指标范围")} width="compact"><LibrarySelect ariaLabel={t("指标范围")} value={String(metric.scope ?? "aggregate")} onChange={scope => update({ scope })} options={metricScopeOptions} /></Field>
      <Field label={t("版本")} width="compact"><Input aria-label={t("版本")} value={String(metric.version ?? "1")} onChange={event => update({ version: event.target.value })} /></Field>
      <Field label={t("优化方向")} width="compact"><LibrarySelect ariaLabel={t("优化方向")} value={String(metric.direction ?? "higher")} onChange={direction => update({ direction })} options={metricDirectionOptions} /></Field>
      <Field label={t("单位")} width="compact"><Input aria-label={t("单位")} value={String(metric.unit ?? "")} onChange={event => update({ unit: event.target.value })} /></Field>
      <Field label={t("聚合方式")} width="compact"><LibrarySelect ariaLabel={t("聚合方式")} value={String(metric.aggregation ?? "")} onChange={aggregation => update({ aggregation })} options={[{ value: "", label: t("未设置") }, ...metricAggregationOptions]} /></Field>
      <Field label={t("说明")} width="long"><Textarea value={String(metric.description ?? "")} onChange={event => update({ description: event.target.value })} /></Field>
    </div>
    {calculation ? <div className="template-metric-form">
      <Field label={t("异常处理方式")} width="compact"><LibrarySelect ariaLabel={t("异常处理方式")} value={calculation.missing} onChange={missing => update({ calculation: { ...calculation, missing: missing as MetricCalculation["missing"] } })} options={[{ value: "error", label: t("报错并终止") }, { value: "skip", label: t("跳过并记录覆盖率") }, ...(!fullMetricFormula(calculation).includes("macro_") ? [{ value: "zero", label: t("按零计入（显式选择）") }] : [])]} /></Field>
    </div> : null}
    {calculation ? <MetricCalculationEditor value={calculation} options={options} onChange={next => update({ calculation: next })} includeErrorHandling={false} /> : <Field label={t("计算公式")} wide><Button type="button" variant="quiet" aria-label={t("配置字段公式")} onClick={() => update({ calculation: defaultCalculation() })}>{t("配置字段公式")}</Button></Field>}
    {calculation ? <TemplateVariableFields value={calculation} onChange={next => update({ calculation: next })} /> : null}
    {hasEvaluator ? <TemplateEvaluatorFields value={metric.evaluator} onChange={evaluator => update({ evaluator })} onRemove={() => update({ evaluator: undefined })} /> : <Field label={t("评分算法")} wide><Button type="button" variant="quiet" aria-label={t("添加评分算法")} onClick={() => update({ evaluator: { type: "exact-match", output_path: "output" } })}>{t("添加评分算法")}</Button></Field>}
    <ContentDisclosure className="parameter-constraints" headingLevel={6} title={<>{t("其他指标字段")}</>}>
      <Textarea className="code-editor" spellCheck={false} wrap="off" aria-label={t("其他指标字段")} aria-invalid={!!extraError} value={extraText} onChange={event => patchExtra(event.target.value)} />
      {extraError ? <InlineError>{extraError}</InlineError> : null}
    </ContentDisclosure>
  </div>;
}

const evaluatorTypes = [
  { value: "exact-match", label: t("完全匹配") },
  { value: "contains", label: t("包含文本") },
  { value: "regex", label: t("正则匹配") },
  { value: "numeric-tolerance", label: t("数值容差") },
  { value: "json-path-equals", label: t("字段值相等") },
  { value: "weighted-fields", label: t("多字段加权") }
];
const evaluatorKnownKeys = new Set(["type", "kind", "output_path", "reference_path", "expected", "pattern", "tolerance", "target", "weight", "direction", "case_sensitive", "normalize", "trim_space", "fields", "name"]);

function TemplateEvaluatorFields({ value, onChange, onRemove }: { value: unknown; onChange: (value: Record<string, unknown>) => void; onRemove: () => void }) {
  const evaluator = objectValue(value);
  const type = String(evaluator.type ?? evaluator.kind ?? "exact-match");
  const fields = Array.isArray(evaluator.fields) ? evaluator.fields.map(objectValue) : [];
  const extra = Object.fromEntries(Object.entries(evaluator).filter(([key]) => !evaluatorKnownKeys.has(key)));
  const [expectedText, setExpectedText] = useState(() => evaluator.expected === undefined ? "" : typeof evaluator.expected === "string" ? evaluator.expected : JSON.stringify(evaluator.expected, null, 2));
  const [extraText, setExtraText] = useState(() => JSON.stringify(extra, null, 2));
  const [extraError, setExtraError] = useState("");
  const update = (patch: Record<string, unknown>) => onChange({ ...evaluator, ...patch });
  const patchType = (next: string) => update({ type: next, ...(Object.hasOwn(evaluator, "kind") ? { kind: next } : {}) });
  const patchExpected = (text: string) => {
    setExpectedText(text);
    const trimmed = text.trim();
    if (!trimmed) {
      const rest = { ...evaluator };
      delete rest.expected;
      onChange(rest);
      return;
    }
    try { update({ expected: JSON.parse(trimmed) }); }
    catch { update({ expected: text }); }
  };
  const patchExtra = (text: string) => {
    setExtraText(text);
    let parsed: unknown;
    try { parsed = JSON.parse(text); }
    catch { setExtraError(t("请输入有效的 JSON 对象。")); return; }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) { setExtraError(t("请输入有效的 JSON 对象。")); return; }
    setExtraError("");
    onChange({ ...Object.fromEntries(Object.entries(evaluator).filter(([key]) => evaluatorKnownKeys.has(key))), ...(parsed as Record<string, unknown>) });
  };
  return <section className="template-evaluator-editor">
    <div className="metric-step-heading"><div className="metric-formula-label">{t("评分算法")}</div><Button type="button" variant="ghost" className="field-list-remove" aria-label={t("移除评分算法")} title={t("移除评分算法")} onClick={onRemove} iconStart={<Trash2 size={14} aria-hidden="true" />} /></div>
    <div className="form-grid template-metric-form">
      <Field label={t("算法类型")} width="compact"><LibrarySelect ariaLabel={t("算法类型")} value={type} onChange={patchType} options={evaluatorTypes} /></Field>
      <Field label={t("输出路径")} width="compact"><Input aria-label={t("输出路径")} value={String(evaluator.output_path ?? "")} onChange={event => update({ output_path: event.target.value })} /></Field>
      <Field label={t("参考路径")} width="compact"><Input aria-label={t("参考路径")} value={String(evaluator.reference_path ?? "")} onChange={event => update({ reference_path: event.target.value })} /></Field>
      <Field label={t("方向")} width="compact"><LibrarySelect ariaLabel={t("方向")} value={String(evaluator.direction ?? "")} onChange={direction => update({ direction })} options={[{ value: "", label: t("未设置") }, ...metricDirectionOptions]} /></Field>
      {type === "regex" ? <Field label={t("匹配表达式")} width="compact"><Input aria-label={t("匹配表达式")} value={String(evaluator.pattern ?? "")} onChange={event => update({ pattern: event.target.value })} /></Field> : null}
      {type === "numeric-tolerance" ? <Field label={t("容差")} width="compact"><Input aria-label={t("容差")} inputMode="decimal" value={String(evaluator.tolerance ?? "")} onChange={event => update({ tolerance: event.target.value === "" ? 0 : Number(event.target.value) })} /></Field> : null}
      {type === "numeric-tolerance" || type === "json-path-equals" ? <Field label={t("目标值")} width="compact"><Input aria-label={t("目标值")} inputMode="decimal" value={String(evaluator.target ?? "")} onChange={event => update({ target: event.target.value === "" ? undefined : Number(event.target.value) })} /></Field> : null}
      {type !== "weighted-fields" ? <Field label={t("权重")} width="compact"><Input aria-label={t("权重")} inputMode="decimal" value={String(evaluator.weight ?? "")} onChange={event => update({ weight: event.target.value === "" ? 0 : Number(event.target.value) })} /></Field> : null}
      <Field label={t("期望值")} width="long" hint={t("字符串可直接输入；数字、布尔或对象按 JSON 解析。")}><Textarea aria-label={t("期望值")} value={expectedText} onChange={event => patchExpected(event.target.value)} /></Field>
    </div>
    <div className="parameter-editor-flags">
      <Checkbox className="parameter-editor-flag" aria-label={t("区分大小写")} checked={evaluator.case_sensitive === true} onCheckedChange={case_sensitive => update({ case_sensitive })}><span>{t("区分大小写")}</span></Checkbox>
      <Checkbox className="parameter-editor-flag" aria-label={t("归一化")} checked={evaluator.normalize === true} onCheckedChange={normalize => update({ normalize })}><span>{t("归一化")}</span></Checkbox>
      <Checkbox className="parameter-editor-flag" aria-label={t("去除首尾空白")} checked={evaluator.trim_space === true} onCheckedChange={trim_space => update({ trim_space })}><span>{t("去除首尾空白")}</span></Checkbox>
    </div>
    {type === "weighted-fields" ? <TemplateWeightedFields fields={fields} onChange={next => update({ fields: next })} /> : null}
    <ContentDisclosure className="parameter-constraints" headingLevel={6} title={<>{t("其他执行器字段")}</>}>
      <Textarea className="code-editor" spellCheck={false} wrap="off" aria-label={t("其他执行器字段")} aria-invalid={!!extraError} value={extraText} onChange={event => patchExtra(event.target.value)} />
      {extraError ? <InlineError>{extraError}</InlineError> : null}
    </ContentDisclosure>
  </section>;
}

function TemplateWeightedFields({ fields, onChange }: { fields: Record<string, unknown>[]; onChange: (fields: Record<string, unknown>[]) => void }) {
  const keys = useFieldListKeys(fields.length);
  function update(index: number, patch: Record<string, unknown>) {
    onChange(fields.map((old, current) => current === index ? { ...old, ...patch } : old));
  }
  function move(from: number, to: number) {
    const next = [...fields];
    const [field] = next.splice(from, 1);
    next.splice(to, 0, field);
    keys.move(from, to);
    onChange(next);
  }
  const rows: EditableFieldRow[] = fields.map((field, index) => {
    const name = t("第 {index} 项", { index: index + 1 });
    return {
      id: keys.ids[index],
      nameText: name,
      name: <span>{name}</span>,
      value: <div className="weighted-field-form">
        <Field label={t("参考路径")} width="full"><Input aria-label={t("参考路径")} value={String(field.reference_path ?? "")} onChange={event => update(index, { reference_path: event.target.value })} /></Field>
        <Field label={t("输出路径")} width="full"><Input aria-label={t("输出路径")} value={String(field.output_path ?? "")} onChange={event => update(index, { output_path: event.target.value })} /></Field>
        <Field label={t("权重")} width="compact"><Input aria-label={t("权重")} inputMode="decimal" value={String(field.weight ?? "")} onChange={event => update(index, { weight: event.target.value === "" ? 0 : Number(event.target.value) })} /></Field>
      </div>,
      removeLabel: t("移除 {name}", { name }),
      onRemove: () => {
        keys.remove(index);
        onChange(fields.filter((_, current) => current !== index));
      },
      reorderLabel: t("拖动调整 {name}", { name })
    };
  });
  return <div className="metric-step">
    <div className="metric-step-heading"><div className="metric-formula-label">{t("加权字段")}</div></div>
    <EditableFieldList
      label={t("加权字段")}
      title={null}
      nameLabel={t("字段")}
      valueLabel={t("字段配置")}
      rows={rows}
      addLabel={t("添加字段")}
      onReorder={move}
      onAdd={() => {
        keys.append();
        onChange([...fields, { reference_path: "", output_path: "", weight: 1 }]);
      }}
    />
  </div>;
}

export function TemplateMetricFields({ value, onChange, tasks = [], parameters = {} }: {
  value: unknown;
  onChange: (value: unknown) => void;
  title?: string | null;
  tasks?: Task[];
  parameters?: Record<string, unknown>;
}) {
  const metrics = objectItems(value);
  const keys = useFieldListKeys(metrics.length);
  const list = useRef<HTMLDivElement>(null);
  const [draftIndex, setDraftIndex] = useState<number | null>(null);
  const uniqueMetricName = () => {
    const exists = (name: string) => metrics.some(metric => metric.name === name);
    if (!exists("metric")) return "metric";
    for (let index = 2; ; index += 1) {
      const name = `metric_${index}`;
      if (!exists(name)) return name;
    }
  };
  const dropIndex = useListReorder(list, (from, to) => {
    const next = [...metrics];
    const [metric] = next.splice(from, 1);
    next.splice(to, 0, metric);
    keys.move(from, to); onChange(next);
  });
  return <div ref={list} className="metric-definitions template-metric-definitions template-metric-list" data-configuration-item-count={metrics.length} data-reorder-root role="group" aria-label={t("指标配置")}>
    {metrics.map((metric, index) => {
      const name = String(metric.name ?? "");
      return <section
        key={keys.ids[index]}
        className={`metric-definition template-metric-bubble editor-config-bubble${dropIndex === index ? " field-list-drop-target" : ""}`}
        data-metric-surface="bubble"
        data-list-reorder-index={index}
      >
        <ContentDisclosure
          headingLevel={5}
          defaultOpen
          validate={false}
          triggerMode="icon"
          expandLabel={t("展开 {name}", { name })}
          collapseLabel={t("收起 {name}", { name })}
          leadingActions={<ListDragHandle index={index} label={t("拖动调整 {name}", { name })} />}
          title={<InlineFieldName value={name} label={t("指标名称")} hideLabel draft={draftIndex === index} validate={next => metrics.some((item, current) => current !== index && item.name === next) ? t("字段名不能为空或重复。") : ""} onCommit={next => { setDraftIndex(current => current === index ? null : current); onChange(metrics.map((old, current) => current === index ? { ...old, name: next } : old)); }} />}
          actions={<Button type="button" variant="ghost" className="field-list-remove" aria-label={t("移除 {name}", { name })} title={t("移除 {name}", { name })} onClick={() => { keys.remove(index); onChange(metrics.filter((_, current) => current !== index)); }} iconStart={<Trash2 size={14} aria-hidden="true" />} />}
        >
          <TemplateMetricProperties metric={metric} tasks={tasks} parameters={parameters} onChange={next => onChange(metrics.map((old, current) => current === index ? next : old))} />
        </ContentDisclosure>
      </section>;
    })}
    <ListAddButton label={t("添加指标")} onAdd={() => {
      const name = uniqueMetricName();
      const index = metrics.length;
      setDraftIndex(index);
      keys.append();
      onChange([...metrics, { name, version: "1", direction: "higher", scope: "aggregate", calculation: defaultCalculation() }]);
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
        list.current
          ?.querySelector<HTMLElement>(`[data-list-reorder-index="${index}"] .field-list-name-editor input`)
          ?.focus({ preventScroll: true });
      }));
    }} />
  </div>;
}
