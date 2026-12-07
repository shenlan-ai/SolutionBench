import { HelpTooltip } from "./help-tooltip";
/* eslint-disable react-refresh/only-export-components */ import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Checkbox, Input } from "./shenlan-controls";
import { api, APIError } from "../api";
import { t } from "../i18n";
import { metricLabel } from "../labels";
import type { SampleField } from "../metricCalculation";
import {
  objectItems,
  objectValue,
  supportedMetricBinding,
} from "../planEditing";
import type {
  EvaluationMetricDefinition,
  MetricCalculation,
  Task,
} from "../types";
import { Button, Field, InlineError, formatError } from "../ui";
import {
  validateEditorFields,
  type ConfigurationField,
} from "../configurationEditing";
import { LibrarySelect, type LibrarySelectOption } from "./library-controls";
import { ObjectFieldList } from "./configuration-editor";
import {
  EditableFieldList,
  InlineFieldName,
  useFieldListKeys,
} from "./editable-field-list";
import {
  MetricFormulaInput,
  type FormulaSyntaxStatus,
} from "./metric-formula-input";
import { MetricFormulaTryout } from "./metric-formula-tryout";
import {
  displayMetricFormula,
  fullMetricFormula,
  singleMetricCalculation,
  storeMetricFormula,
} from "../singleMetricFormula";
import {
  formulaVariables,
  mappedCalculation,
  planVariableMappings,
  renameFormulaVariable,
  templateCalculation,
  variablePreview,
} from "../metricVariables";
import { ContentSection } from "./content-section";
function MetricConfigurationSection({
  children,
  label,
  hint,
  enabled = true,
  onEnabledChange,
  actions,
  headingLevel = 5,
}: {
  children: ReactNode;
  label: string;
  hint?: string;
  enabled?: boolean;
  onEnabledChange?: (enabled: boolean) => void;
  actions?: ReactNode;
  headingLevel?: 4 | 5;
}) {
  const [error, setError] = useState("");
  const container = useRef<HTMLDivElement>(null);
  function validateThen(change: () => void) {
    try {
      validateEditorFields(container.current);
      setError("");
      change();
    } catch (reason) {
      setError(formatError(reason));
    }
  }
  return (
    <div
      ref={container}
      className="metric-config-details metric-config-integrated"
      data-metric-enabled={enabled}
    >
      {" "}
      <ContentSection
        headingLevel={headingLevel}
        title={label}
        actions={
          <>
            {" "}
            {onEnabledChange ? (
              <Checkbox
                className="parameter-editor-flag metric-enabled-control"
                aria-label={label}
                checked={enabled}
                onCheckedChange={(next) =>
                  next
                    ? onEnabledChange(next)
                    : validateThen(() => onEnabledChange(next))
                }
              />
            ) : null}{" "}
            {hint ? <HelpTooltip label={label}>{hint}</HelpTooltip> : null}
            {actions}{" "}
          </>
        }
      >
        {" "}
        {error ? <InlineError>{error}</InlineError> : null}
        {children}{" "}
      </ContentSection>{" "}
    </div>
  );
}
const recordLabels: Record<string, string> = {
  latency_ms: "执行耗时（毫秒）",
  queue_latency_ms: "排队耗时（毫秒）",
  total_latency_ms: "总耗时（毫秒）",
  status: "执行状态",
  error_type: "错误类型",
  error_message: "错误消息",
  timeout: "是否超时",
};
type MetricFieldOption = LibrarySelectOption & {
  sampleType?: SampleField["type"];
};
function schemaOptions(
  schema: Record<string, unknown>,
  source: string,
  sourceLabel: string,
  prefix = "",
  depth = 0,
): MetricFieldOption[] {
  if (depth > 12) return [];
  return Object.entries(objectValue(schema.properties)).flatMap(
    ([name, raw]) => {
      const field = objectValue(raw),
        path = prefix ? `${prefix}.${name}` : name;
      if (field.type === "object")
        return schemaOptions(field, source, sourceLabel, path, depth + 1);
      if (field.type === "array") {
        const item = objectValue(field.items);
        return item.type === "object"
          ? schemaOptions(item, source, sourceLabel, `${path}.0`, depth + 1)
          : [
              {
                value: `${source}.${path}.0`,
                label: `${sourceLabel} · ${String(field.title || name)} [0]`,
              },
            ];
      }
      return [
        {
          value: `${source}.${path}`,
          label: `${sourceLabel} · ${String(field.title || name)}${field["x-unit"] ? ` (${String(field["x-unit"])})` : ""}${field.title && field.title !== path ? ` · ${path}` : ""}`,
          sampleType:
            field.type === "number" || field.type === "integer"
              ? ("number" as const)
              : field.type === "boolean"
                ? ("boolean" as const)
                : ("text" as const),
        },
      ];
    },
  );
}
export function metricFieldOptions(
  task?: Task,
  parameters?: Record<string, unknown>,
): MetricFieldOption[] {
  return [
    ...Object.entries(recordLabels).map(([field, label]) => ({
      value: `record.${field}`,
      label: `${t("执行记录")} · ${t(label)}`,
      sampleType: field.endsWith("_ms")
        ? ("number" as const)
        : field === "timeout"
          ? ("boolean" as const)
          : ("text" as const),
    })),
    ...schemaOptions(objectValue(task?.input_schema), "input", t("输入字段")),
    ...schemaOptions(
      objectValue(task?.reference_schema),
      "answer",
      t("答案字段"),
    ),
    ...schemaOptions(objectValue(task?.output_schema), "output", t("输出字段")),
    ...Object.keys(parameters ?? {}).map((name) => ({
      value: `params.${name}`,
      label: `${t("模板参数")} · ${name}`,
    })),
  ];
}
export function defaultCalculation(): MetricCalculation {
  return {
    engine: "metric-formula/v3",
    expression: "mean([value])",
    variables: [{ name: "value" }],
    missing: "skip",
  };
}
export function MetricCalculationEditor({
  value,
  onChange,
  options,
  formulaLast = false,
  includeErrorHandling = true,
}: {
  value: MetricCalculation;
  onChange: (value: MetricCalculation) => void;
  options: MetricFieldOption[];
  formulaLast?: boolean;
  includeErrorHandling?: boolean;
}) {
  const [validation, setValidation] = useState<{
    key: string;
    status: FormulaSyntaxStatus;
    error?: string;
  }>();
  const source = fullMetricFormula(value),
    text = displayMetricFormula(source, options);
  const definitionKey = JSON.stringify(value);
  const currentValidation =
    validation?.key === definitionKey ? validation : undefined;
  const setFormula = (formula: string) =>
    onChange(
      singleMetricCalculation(value, storeMetricFormula(formula, options)),
    );
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      api
        .previewMetric({
          calculation: {
            ...variablePreview(JSON.parse(definitionKey)),
            missing: "skip",
          },
          samples: [{}],
        })
        .then(() => {
          if (!cancelled)
            setValidation({ key: definitionKey, status: "valid" });
        })
        .catch((error) => {
          if (cancelled) return;
          if (error instanceof APIError && error.code === "invalid_calculation")
            setValidation({
              key: definitionKey,
              status: "invalid",
              error: formatError(error),
            });
          else if (
            error instanceof APIError &&
            error.code === "calculation_failed"
          )
            setValidation({ key: definitionKey, status: "valid" });
          else
            setValidation({
              key: definitionKey,
              status: "unavailable",
              error: formatError(error),
            });
        });
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [definitionKey]);
  const errorHandling = (
    <Field label={t("异常处理方式")}>
      <LibrarySelect
        ariaLabel={t("异常处理方式")}
        value={value.missing}
        onChange={(missing) =>
          onChange({
            ...value,
            missing: missing as MetricCalculation["missing"],
          })
        }
        options={[
          { value: "error", label: t("报错并终止") },
          { value: "skip", label: t("跳过并记录覆盖率") },
          ...(!source.includes("macro_")
            ? [{ value: "zero", label: t("按零计入（显式选择）") }]
            : []),
        ]}
      />
    </Field>
  );
  return (
    <div className="metric-calculation-form single-formula-editor">
      {" "}
      {includeErrorHandling && formulaLast ? errorHandling : null}{" "}
      <section className="metric-step">
        {" "}
        <div className="metric-step-heading">
          <div className="metric-formula-label">
            {t("计算公式")}
            <HelpTooltip label={t("计算公式")}>
              {t(
                "输入字段名或 [ 选择字段；直接输入 + - * / 运算。mean() 求平均，sum() 求总和，可组合多个汇总结果。",
              )}
              {"\n"}
              {t("↑ ↓ 选择 · Enter 插入")}
            </HelpTooltip>
          </div>
          <MetricFormulaTryout
            calculation={variablePreview(value)}
            source={source}
            text={text}
            fields={options}
          />
        </div>{" "}
        <MetricFormulaInput
          text={text}
          fields={options}
          onChange={setFormula}
          syntaxStatus={currentValidation?.status ?? "checking"}
          syntaxError={currentValidation?.error}
        />{" "}
      </section>{" "}
      {includeErrorHandling && !formulaLast ? errorHandling : null}{" "}
    </div>
  );
}
export function PlanMetricFields({
  definitions,
  value,
  onChange,
  task,
  parameters,
}: {
  definitions: EvaluationMetricDefinition[];
  value: unknown;
  onChange: (value: Record<string, unknown>[]) => void;
  task?: Task;
  parameters: Record<string, unknown>;
  allowFormula?: boolean;
}) {
  const bindings = objectItems(value).map(supportedMetricBinding),
    options = metricFieldOptions(task, parameters);
  const update = (name: string, patch: Record<string, unknown>) => {
    const old = bindings.find((item) => item.name === name) ?? { name };
    onChange([
      ...bindings.filter((item) => item.name !== name),
      { ...old, ...patch },
    ]);
  };
  return (
    <div className="metric-definitions plan-metric-definitions">
      {" "}
      {definitions.map((definition) => {
        const binding = bindings.find((item) => item.name === definition.name),
          enabled = binding?.enabled !== false;
        const calculation = (binding?.calculation ?? definition.calculation) as
          | MetricCalculation
          | undefined;
        const mappings = calculation
          ? planVariableMappings(
              calculation,
              objectValue(binding?.variable_bindings),
            )
          : {};
        const variables = calculation ? formulaVariables(calculation) : [];
        const executable = calculation
          ? mappedCalculation(calculation, mappings)
          : undefined;
        const previewSource = executable ? fullMetricFormula(executable) : "";
        return (
          <section
            className="metric-definition"
            key={definition.name}
            aria-label={metricLabel(definition.name)}
          >
            {" "}
            <MetricConfigurationSection
              enabled={enabled}
              label={metricLabel(definition.name)}
              hint={definition.description}
              onEnabledChange={(enabled) =>
                update(definition.name, { enabled })
              }
            >
              {" "}
              {calculation ? (
                <>
                  {" "}
                  <div className="help-heading">
                    <h5>{t("变量映射")}</h5>
                    <HelpTooltip label={t("变量映射")}>
                      {t(
                        "公式由模板定义。将每个公式变量映射到当前任务的运行字段。",
                      )}
                    </HelpTooltip>
                  </div>{" "}
                  {variables.length ? (
                    <EditableFieldList
                      className="metric-variable-mappings"
                      label={t("变量映射")}
                      nameLabel={t("公式变量")}
                      rows={variables.map((variable) => ({
                        id: variable.name,
                        name: (
                          <div className="help-heading">
                            <span>{variable.name}</span>
                            {variable.description ? (
                              <HelpTooltip label={variable.name}>
                                {variable.description}
                              </HelpTooltip>
                            ) : null}
                          </div>
                        ),
                        value: (
                          <LibrarySelect
                            ariaLabel={t("变量 {name} 的运行字段", {
                              name: variable.name,
                            })}
                            value={mappings[variable.name] ?? ""}
                            options={[
                              { value: "", label: t("请选择运行字段") },
                              ...options,
                              ...(!options.some(
                                (option) =>
                                  option.value === mappings[variable.name],
                              ) && mappings[variable.name]
                                ? [
                                    {
                                      value: mappings[variable.name],
                                      label: mappings[variable.name],
                                    },
                                  ]
                                : []),
                            ]}
                            onChange={(path) =>
                              update(definition.name, {
                                variable_bindings: {
                                  ...mappings,
                                  [variable.name]: path,
                                },
                              })
                            }
                          />
                        ),
                      }))}
                    />
                  ) : null}{" "}
                  <div className="metric-step-heading">
                    <div className="metric-formula-label">{t("模板公式")}</div>
                    {executable ? (
                      <MetricFormulaTryout
                        calculation={executable}
                        source={previewSource}
                        text={displayMetricFormula(previewSource, options)}
                        fields={options}
                      />
                    ) : null}
                  </div>{" "}
                  <code className="formula-tryout-expression">
                    {fullMetricFormula(calculation)}
                  </code>{" "}
                </>
              ) : (
                <div className="help-heading">
                  <span>{t("计算方式")}</span>
                  <HelpTooltip label={t("计算方式")}>
                    {t(
                      "此指标使用历史算法或外部评审执行器；自动公式模式须为所有指标配置计算方式。",
                    )}
                  </HelpTooltip>
                </div>
              )}{" "}
            </MetricConfigurationSection>{" "}
          </section>
        );
      })}{" "}
    </div>
  );
}
function TemplateVariableFields({
  value,
  onChange,
}: {
  value: MetricCalculation;
  onChange: (value: MetricCalculation) => void;
}) {
  const variables = value.variables ?? [],
    keys = useFieldListKeys(variables.length);
  const invalidName = (name: string, index: number) =>
    !/^[a-zA-Z_][a-zA-Z0-9_]{0,63}$/.test(name) ||
    variables.some(
      (variable, current) => current !== index && variable.name === name,
    )
      ? t("变量名须为字母或下划线开头的唯一标识符。")
      : "";
  return (
    <section className="metric-step">
      {" "}
      <div className="help-heading">
        <h4>{t("公式变量")}</h4>
        <HelpTooltip label={t("公式变量")}>
          {t(
            "在模板中定义变量，在计划中映射实际运行字段。重命名变量会同步更新公式引用。",
          )}
        </HelpTooltip>
      </div>{" "}
      <EditableFieldList
        label={t("公式变量")}
        nameLabel={t("变量名称")}
        valueLabel={t("说明")}
        rows={variables.map((variable, index) => ({
          id: keys.ids[index],
          summaryLabel: variable.name,
          name: (
            <InlineFieldName
              value={variable.name}
              label={t("变量名称")}
              validate={(name) => invalidName(name, index)}
              onCommit={(name) =>
                onChange(renameFormulaVariable(value, variable.name, name))
              }
            />
          ),
          value: (
            <Input
              aria-label={t("变量 {name} 的说明", { name: variable.name })}
              value={variable.description ?? ""}
              onChange={(event) =>
                onChange({
                  ...value,
                  variables: variables.map((old, current) =>
                    current === index
                      ? { ...old, description: event.target.value }
                      : old,
                  ),
                })
              }
            />
          ),
          onRemove: () => {
            keys.remove(index);
            onChange({
              ...value,
              variables: variables.filter((_, current) => current !== index),
            });
          },
          removeLabel: t("移除 {name}", { name: variable.name }),
          reorderLabel: t("拖动调整 {name}", { name: variable.name }),
        }))}
        addLabel={t("添加变量")}
        onAdd={() => {
          let name = "variable";
          for (
            let index = 2;
            variables.some((variable) => variable.name === name);
            index++
          )
            name = `variable_${index}`;
          keys.append();
          onChange({ ...value, variables: [...variables, { name }] });
        }}
        onReorder={(from, to) => {
          const next = [...variables];
          const [variable] = next.splice(from, 1);
          next.splice(to, 0, variable);
          keys.move(from, to);
          onChange({ ...value, variables: next });
        }}
      />{" "}
    </section>
  );
}
const templateMetricDescriptors: Record<string, ConfigurationField> = {
  name: { label: "指标名称", type: "string", fixed: true },
  scope: {
    label: "指标范围",
    type: "string",
    fixed: true,
    options: ["case", "aggregate", "slice"],
    optionLabels: { case: "逐题", aggregate: "整体", slice: "切片" },
  },
  version: { label: "版本", type: "string", fixed: true },
  description: { label: "说明", type: "string", fixed: true },
  direction: {
    label: "优化方向",
    type: "string",
    fixed: true,
    options: ["higher", "lower", "target"],
    optionLabels: { higher: "越高越好", lower: "越低越好", target: "接近目标" },
  },
  unit: { label: "单位", type: "string", fixed: true },
  aggregation: {
    label: "聚合方式",
    type: "string",
    fixed: true,
    options: ["mean", "sum", "count", "rate", "percentile"],
  },
  evaluator: { label: "执行器", type: "object", fixed: true },
};
const metricScopeLabels: Record<string, string> = {
  case: t("逐题"),
  aggregate: t("整体"),
  slice: t("切片"),
};
const metricDirectionLabels: Record<string, string> = {
  higher: t("越高越好"),
  lower: t("越低越好"),
  target: t("接近目标"),
};
const metricAggregationLabels: Record<string, string> = {
  mean: t("平均值"),
  sum: t("求和"),
  count: t("计数"),
  rate: t("比率"),
  percentile: t("分位数"),
};
const metricMissingLabels: Record<string, string> = {
  error: t("报错并终止"),
  skip: t("跳过并记录覆盖率"),
  zero: t("按零计入"),
};
function TemplateMetricSummary({
  metric,
}: {
  metric: Record<string, unknown>;
}) {
  const calculation = metric.calculation as MetricCalculation | undefined;
  const scope = String(metric.scope ?? "aggregate");
  const direction = String(metric.direction ?? "higher");
  const aggregation = String(metric.aggregation ?? "mean");
  const missing = calculation?.missing ?? "skip";
  return (
    <div
      className="field-list-summary-line template-metric-summary"
      aria-label={t("指标摘要")}
    >
      {" "}
      <span>
        {t("方法")} · {calculation ? t("公式计算") : t("外部执行器")}
      </span>{" "}
      <span>
        {t("范围")} · {metricScopeLabels[scope] ?? scope}
      </span>{" "}
      <span>
        {t("方向")} · {metricDirectionLabels[direction] ?? direction}
      </span>{" "}
      <span>
        {t("聚合")} · {metricAggregationLabels[aggregation] ?? aggregation}
      </span>{" "}
      <span>
        {t("单位")} · {String(metric.unit || t("未设置"))}
      </span>{" "}
      <span>
        {t("异常")} ·{" "}
        {calculation ? (metricMissingLabels[missing] ?? missing) : t("未配置")}
      </span>{" "}
    </div>
  );
}
function TemplateMetricProperties({
  metric,
  onChange,
}: {
  metric: Record<string, unknown>;
  onChange: (metric: Record<string, unknown>) => void;
}) {
  const calculation = metric.calculation as MetricCalculation | undefined;
  const editableCalculation = calculation
    ? templateCalculation(calculation)
    : undefined;
  const options = formulaVariables(
    editableCalculation ?? defaultCalculation(),
  ).map((variable) => ({ value: variable.name, label: variable.name }));
  const fields = Object.fromEntries(
    Object.entries(templateMetricDescriptors)
      .filter(([key]) => key !== "name")
      .map(([key, descriptor]) => [
        key,
        { ...descriptor, removable: !["scope"].includes(key) },
      ]),
  );
  const editableMetric = Object.fromEntries(
    Object.entries({ scope: "aggregate", ...metric }).filter(
      ([key]) => key !== "name" && key !== "calculation",
    ),
  );
  return (
    <div className="template-metric-properties">
      {" "}
      <ObjectFieldList
        value={editableMetric}
        definition={{ fields, defaultExpanded: true }}
        path={t("指标字段")}
        reservedNames={["name", "calculation", "expression", "missing"]}
        onChange={(next) =>
          onChange({
            ...objectValue(next),
            name: metric.name ?? "",
            ...(editableCalculation
              ? { calculation: editableCalculation }
              : {}),
          })
        }
        extraRows={[
          {
            id: "calculation-missing",
            name: t("异常处理方式"),
            value: (
              <LibrarySelect
                ariaLabel={t("异常处理方式")}
                value={editableCalculation?.missing ?? "skip"}
                onChange={(missing) =>
                  onChange({
                    ...metric,
                    calculation: {
                      ...(editableCalculation ?? defaultCalculation()),
                      missing,
                    },
                  })
                }
                options={[
                  { value: "error", label: t("报错并终止") },
                  { value: "skip", label: t("跳过并记录覆盖率") },
                  ...(!editableCalculation ||
                  !fullMetricFormula(editableCalculation).includes("macro_")
                    ? [{ value: "zero", label: t("按零计入（显式选择）") }]
                    : []),
                ]}
              />
            ),
          },
        ]}
      />{" "}
      {editableCalculation ? (
        <TemplateVariableFields
          value={editableCalculation}
          onChange={(calculation) => onChange({ ...metric, calculation })}
        />
      ) : null}{" "}
      {editableCalculation ? (
        <MetricCalculationEditor
          value={editableCalculation}
          options={options}
          onChange={(calculation) => onChange({ ...metric, calculation })}
          includeErrorHandling={false}
        />
      ) : (
        <Field label={t("计算公式")} wide>
          <Button
            type="button"
            variant="quiet"
            aria-label={t("配置字段公式")}
            onClick={() =>
              onChange({ ...metric, calculation: defaultCalculation() })
            }
          >
            {t("配置字段公式")}
          </Button>
        </Field>
      )}{" "}
    </div>
  );
}
export function TemplateMetricFields({
  value,
  onChange,
}: {
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const metrics = objectItems(value);
  const keys = useFieldListKeys(metrics.length);
  const list = useRef<HTMLDivElement>(null);
  const [draftIndex, setDraftIndex] = useState<number | null>(null);
  const uniqueMetricName = () => {
    const exists = (name: string) =>
      metrics.some((metric) => metric.name === name);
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
    keys.move(from, to);
    onChange(next);
  };
  return (
    <div className="metric-definitions template-metric-definitions">
      {" "}
      <EditableFieldList
        label={t("指标配置")}
        nameLabel={t("指标名称")}
        className="template-metric-list"
        valueColumn={false}
        rows={[
          ...metrics.map((metric, index) => ({
            id: keys.ids[index],
            summaryLabel: String(metric.name ?? ""),
            name: (
              <div className="field-list-name-stack">
                {" "}
                <InlineFieldName
                  value={String(metric.name ?? "")}
                  label={t("指标名称")}
                  validate={(name) =>
                    metrics.some(
                      (item, current) =>
                        current !== index && item.name === name,
                    )
                      ? t("字段名不能为空或重复。")
                      : ""
                  }
                  onCommit={(name) => {
                    if (name === String(metric.name ?? "")) return;
                    const calculation = oldMetricCalculation(metric);
                    onChange(
                      metrics.map((old, current) =>
                        current === index
                          ? {
                              ...old,
                              name,
                              ...(calculation ? { calculation } : {}),
                            }
                          : old,
                      ),
                    );
                  }}
                />{" "}
                <TemplateMetricSummary metric={metric} />{" "}
              </div>
            ),
            value: null,
            details: (
              <TemplateMetricProperties
                metric={metric}
                onChange={(next) =>
                  onChange(
                    metrics.map((old, current) =>
                      current === index ? next : old,
                    ),
                  )
                }
              />
            ),
            reorderLabel: t("拖动调整 {name}", { name: String(metric.name) }),
            removeLabel: t("移除 {name}", { name: String(metric.name) }),
            onRemove: () => {
              keys.remove(index);
              onChange(metrics.filter((_, current) => current !== index));
            },
          })),
        ]}
        addLabel={t("添加指标")}
        onAdd={() => {
          const name = uniqueMetricName();
          keys.append();
          onChange([
            ...metrics,
            {
              name,
              version: "1",
              direction: "higher",
              scope: "aggregate",
              calculation: defaultCalculation(),
            },
          ]);
        }}
        onReorder={reorder}
      />{" "}
    </div>
  );
}
function oldMetricCalculation(metric: Record<string, unknown>) {
  return metric.calculation
    ? templateCalculation(metric.calculation as MetricCalculation)
    : undefined;
}
