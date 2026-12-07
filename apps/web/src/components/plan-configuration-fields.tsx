import { ListAddButton, ListDragHandle, useListReorder } from "./editable-list-controls";
import { ContentSection } from "./content-section";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Copy, Trash2 } from "lucide-react";
import { t } from "../i18n";
import { Button, Field, InlineError } from "../ui";
import { copyEvaluationBinding, objectItems, objectValue, planReferenceIssues, type PlanEditorCatalog } from "../planEditing";
import { planDefinition } from "../resourceConfiguration";
import { type ConfigurationField } from "../configurationEditing";
import type { EvaluationTemplate, Task } from "../types";
import { localizedTemplateValue } from "../labels";
import { ParameterFields } from "../workbench";
import {
  LibraryComboBox,
  type LibrarySelectOption
} from "./library-controls";
import { StructuredValueEditor } from "./configuration-editor";
import { PlanExecutionFields } from "./plan-execution-fields";

import { PlanMetricFields } from "./metric-calculation-editor";
import { HelpTooltip } from "./help-tooltip";

function ReferenceSelect({ value, options, label, onChange, disabled, loading, className }: {
  value: string; options: LibrarySelectOption[]; label: string; onChange: (value: string) => void; disabled?: boolean; loading?: boolean; className?: string;
}) {
  return <LibraryComboBox className={className} label={label} value={value} disabled={disabled || loading} onChange={onChange} placeholder={loading ? t("加载中") : t("请选择")}
    options={value && !options.some(item => item.value === value) ? [{ value, label: loading ? t("加载中") : t("原引用不可用，请重新选择"), disabled: true }, ...options] : options} />;
}

function FormSection({ name, title, hint, children, hidden = false }: { name: string; title: string; hint?: string; children: ReactNode; hidden?: boolean }) {
  return <section className="business-form-section" data-editor-section={name} hidden={hidden}><div className="business-form-heading"><div className="help-heading"><h3 tabIndex={-1}>{title}</h3>{hint ? <HelpTooltip label={title}>{hint}</HelpTooltip> : null}</div></div>{children}</section>;
}

function AdvancedFields({ value, onChange, definition }: { value: Record<string, unknown>; onChange: (value: unknown) => void; definition?: ConfigurationField }) {
  return <ContentSection className="business-advanced" title={t("高级配置")}><StructuredValueEditor value={value} onChange={onChange} definition={definition} title={null} /></ContentSection>;
}

export function PlanConfigurationFields({ value, onChange, catalog, onDatasetChange, activeSection }: {
  value: Record<string, unknown>; onChange: (value: Record<string, unknown>) => void; catalog: PlanEditorCatalog; onDatasetChange: (value: string) => void;
  activeSection?: string;
}) {
  const update = (patch: Record<string, unknown>) => onChange({ ...value, ...patch });
  const errors = planReferenceIssues(value, catalog).filter(issue => !activeSection || issue.section === activeSection).map(issue => issue.message);
  const modern = Array.isArray(value.solution_revisions);
  const revisions = modern ? objectItems(value.solution_revisions) : Array.isArray(value.candidate_solution_ids) ? value.candidate_solution_ids.map(solution_id => ({ solution_id })) : [];
  const compatible = catalog.solutions.filter(item => item.task_id === value.task_id && (!item.task_version || item.task_version === value.task_version));
  const setRevisions = (next: Record<string, unknown>[]) => update(modern ? { solution_revisions: next } : { candidate_solution_ids: next.map(ref => ref.solution_id) });
  const bindings = objectItems(value.evaluation_bindings);
  const [bindingKeys, setBindingKeys] = useState(() => bindings.map(() => crypto.randomUUID()));
  const [newBindingKey, setNewBindingKey] = useState("");
  const keys = bindings.map((_, index) => bindingKeys[index] ?? `binding-${index}`);
  function moveBinding(index: number, to: number) {
    const next = [...bindings], nextKeys = [...keys];
    next.splice(to, 0, next.splice(index, 1)[0]);
    nextKeys.splice(to, 0, nextKeys.splice(index, 1)[0]);
    setBindingKeys(nextKeys); update({ evaluation_bindings: next });
  }
  const solutionList = useRef<HTMLDivElement>(null);
  const bindingList = useRef<HTMLDivElement>(null);
  const dropIndex = useListReorder(bindingList, modern ? moveBinding : undefined);
  const setBinding = (index: number, binding: Record<string, unknown>) => update({ evaluation_bindings: bindings.map((old, current) => current === index ? binding : old) });
  const legacyEvaluationKeys = ["metric_policy", "review_policy", "gate_policy", "judge_policy"];
  const planFields = typeof planDefinition.fields === "function" ? planDefinition.fields(value) : planDefinition.fields ?? {};
  return <div className="business-form">
    <FormSection name="plan-data" title={t("任务与数据")} hidden={!!activeSection && activeSection !== "plan-data"} hint={t("按名称选择资源，版本会一同固定到计划中。") }>
      <div className="form-grid">
      <ReferenceSelect label={t("评测任务")} loading={catalog.loading} value={value.task_id ? `${value.task_id}@${value.task_version}` : ""} options={catalog.tasks.map(item => ({ value: `${item.id}@${item.version}`, label: `${item.name} · v${item.version}`, textValue: item.name }))} onChange={key => {
        const task = catalog.tasks.find(item => `${item.id}@${item.version}` === key);
        if (task) update({ task_id: task.id, task_version: task.version });
      }} />
        <ReferenceSelect label={t("数据集")} loading={catalog.loading} value={catalog.datasetID} options={catalog.datasets.map(item => ({ value: item.id, label: item.name, textValue: item.name }))} onChange={id => { onDatasetChange(id); update({ dataset_version_id: "" }); }} />
        <ReferenceSelect className="field-size-compact" label={t("数据版本")} loading={catalog.loading} value={String(value.dataset_version_id ?? "")} disabled={!catalog.datasetID} options={catalog.versions.map(item => ({ value: item.id, label: t("v{version} · {count} 题", { version: item.version, count: item.case_count }) }))} onChange={dataset_version_id => update({ dataset_version_id })} />
      </div>
    </FormSection>
    <FormSection name="plan-solutions" title={t("参评方案")} hidden={!!activeSection && activeSection !== "plan-solutions"} hint={t("仅列出与当前任务兼容的方案修订。") }>
      <div ref={solutionList}>
      {revisions.map((ref, index) => <div className="business-selection-row" key={index}>
        <ReferenceSelect label={t("参评方案 {index}", { index: index + 1 })} loading={catalog.loading} value={ref.solution_id ? `${ref.solution_id}@${"version" in ref ? ref.version : compatible.find(item => item.id === ref.solution_id)?.version ?? ""}` : ""} options={compatible.filter(item => item.id === ref.solution_id || !revisions.some(other => other.solution_id === item.id)).map(item => ({ value: `${item.id}@${item.version}`, label: `${item.name} · v${item.version}`, textValue: item.name }))} onChange={key => {
          const solution = compatible.find(item => `${item.id}@${item.version}` === key);
          if (solution) setRevisions(revisions.map((old, current) => current === index ? { ...old, solution_id: solution.id, ...(modern ? { version: solution.version } : {}), candidate_snapshot_id: undefined } : old));
        }} />
        <Button type="button" variant="ghost" size="md" aria-label={t("移除参评方案 {index}", { index: index + 1 })} title={t("移除参评方案 {index}", { index: index + 1 })} onClick={() => setRevisions(revisions.filter((_, current) => current !== index))} iconStart={<Trash2 size={14} aria-hidden="true" />} />
      </div>)}
      {!compatible.length && !catalog.loading ? <div className="help-heading"><span>{t("当前 Task 没有 Solution")}</span><HelpTooltip label={t("Solutions")}>{t("暂无兼容方案，请先为此任务创建方案。")}</HelpTooltip></div> : null}
      <ListAddButton label={t("添加参评方案")} disabled={revisions.length >= compatible.length} onAdd={() => {
        const next = compatible.find(item => !revisions.some(ref => ref.solution_id === item.id));
        if (next) {
          setRevisions([...revisions, { solution_id: next.id, ...(modern ? { version: next.version } : {}) }]);
          requestAnimationFrame(() => requestAnimationFrame(() => Array.from(solutionList.current?.querySelectorAll<HTMLElement>('.business-selection-row [data-slot="combobox-input"]') ?? []).at(-1)?.focus()));
        }
      }} />
      </div>
    </FormSection>
    <FormSection name="plan-evaluations" title={t("评测方法")} hidden={!!activeSection && activeSection !== "plan-evaluations"} hint={modern ? t("选择模板后，编辑该方法的参数与指标要求。") : undefined}>
      {modern ? <div ref={bindingList} data-reorder-root className="business-reorder-list">
      {bindings.map((binding, index) => {
        const template = catalog.evaluations.find(item => item.id === binding.template_id && item.version === binding.template_version);
        return <EvaluationBindingFields dropTarget={dropIndex === index} dragHandle={<ListDragHandle index={index} label={t("拖动调整 {name}", { name: t("评测方法 {index}", { index: index + 1 }) })} />} task={catalog.tasks.find(task => task.id === value.task_id)} key={keys[index]} autoFocus={keys[index] === newBindingKey} binding={binding} template={template} templates={catalog.evaluations} loading={catalog.loading} index={index} onChange={next => setBinding(index, next)} onRemove={() => { setBindingKeys(keys.filter((_, current) => current !== index)); update({ evaluation_bindings: bindings.filter((_, current) => current !== index) }); }} actions={<>
          <Button type="button" variant="ghost" size="md" aria-label={t("复制评测方法 {index}", { index: index + 1 })} title={t("复制评测方法 {index}", { index: index + 1 })} onClick={() => {
            const key = crypto.randomUUID();
            setBindingKeys([...keys.slice(0, index + 1), key, ...keys.slice(index + 1)]); setNewBindingKey(key);
            update({ evaluation_bindings: [...bindings.slice(0, index + 1), copyEvaluationBinding(binding, bindings, t("评测方法 {index}", { index: index + 1 })), ...bindings.slice(index + 1)] });
          }} iconStart={<Copy size={14} aria-hidden="true" />} />
        </>} />;
      })}
      <ListAddButton label={t("添加评测方法")} disabled={!catalog.evaluations.length} onAdd={() => { const key = crypto.randomUUID(); setBindingKeys([...keys, key]); setNewBindingKey(key); update({ evaluation_bindings: [...bindings, { name: "", template_id: "", template_version: "", parameters: {}, metrics: [] }] }); }} />
      </div> : <StructuredValueEditor value={Object.fromEntries(legacyEvaluationKeys.filter(key => key in value).map(key => [key, value[key]]))} definition={{ fields: Object.fromEntries(legacyEvaluationKeys.map(key => [key, planFields[key]])), closed: true }} title={null} onChange={next => onChange({ ...Object.fromEntries(Object.entries(value).filter(([key]) => !legacyEvaluationKeys.includes(key))), ...objectValue(next) })} />}
    </FormSection>
    <FormSection name="plan-execution" title={t("执行设置")} hidden={!!activeSection && activeSection !== "plan-execution"}>
      <PlanExecutionFields value={value} onChange={onChange} />
    </FormSection>
    {catalog.loading ? <p className="form-hint" role="status">{t("正在加载关联资源，请稍候。")}</p> : errors.map(error => <InlineError key={error}>{error}</InlineError>)}
  </div>;
}

function EvaluationBindingFields({ binding, template, templates, index, onChange, onRemove, actions, loading, task, autoFocus, dragHandle, dropTarget }: {
  binding: Record<string, unknown>; template?: EvaluationTemplate; templates: EvaluationTemplate[]; index: number;
  onChange: (value: Record<string, unknown>) => void; onRemove: () => void; actions: ReactNode; loading: boolean; task?: Task;
  autoFocus: boolean; dragHandle: ReactNode; dropTarget: boolean;
}) {
  const container = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!autoFocus) return;
    container.current?.querySelector<HTMLElement>(".evaluation-method-heading")?.focus({ preventScroll: true });
    container.current?.scrollIntoView({ block: "start", behavior: "auto" });
  }, [autoFocus]);
  const metrics = objectItems(binding.metrics);
  const enabledMetrics = template?.metrics.filter(metric => metrics.find(item => item.name === metric.name)?.enabled !== false).length ?? metrics.filter(metric => metric.enabled !== false).length;
  const extras = Object.fromEntries(Object.entries(binding).filter(([key]) => !["template_id", "template_version", "name", "parameters", "metrics"].includes(key)));
  return <article ref={container} data-list-reorder-index={index} className={`business-binding evaluation-method-editor${dropTarget ? " field-list-drop-target" : ""}`} aria-label={t("评测方法 {index}", { index: index + 1 })}>
    <div className="evaluation-method-item">
    <div className="business-binding-heading">
      {dragHandle}
      <h4 className="evaluation-method-heading" tabIndex={-1} aria-label={t("评测方法 {index}：{name}", { index: index + 1, name: String(binding.name || t("未命名")) })}>
        <span className="evaluation-method-heading-text"><span className="evaluation-method-title"><span className="evaluation-method-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><span>{String(binding.name || t("评测方法 {index}", { index: index + 1 }))}</span></span><span className="evaluation-method-summary">{template ? `${localizedTemplateValue(template.name, template.source, "未提供说明")} · v${template.version}` : t("请选择评测模板")}<span>{t("已启用 {count} 项指标", { count: enabledMetrics })}</span></span></span>
      </h4>
      <div className="configuration-row-actions">{actions}<Button type="button" variant="ghost" size="md" aria-label={t("移除评测方法 {index}", { index: index + 1 })} title={t("移除评测方法 {index}", { index: index + 1 })} onClick={onRemove} iconStart={<Trash2 size={14} aria-hidden="true" />} /></div>
    </div>
    <div className="evaluation-method-body">
    <div className="form-grid">
    <ReferenceSelect label={t("评测模板 {index}", { index: index + 1 })} loading={loading} value={binding.template_id ? `${binding.template_id}@${binding.template_version}` : ""} options={templates.map(item => ({ value: `${item.id}@${item.version}`, label: `${localizedTemplateValue(item.name, item.source, "未提供说明")} · v${item.version}`, textValue: localizedTemplateValue(item.name, item.source, "未提供说明") }))} onChange={key => {
      const next = templates.find(item => `${item.id}@${item.version}` === key);
        if (next && key !== `${binding.template_id}@${binding.template_version}`) onChange({ ...binding, template_id: next.id, template_version: next.version, name: binding.name || next.name, parameters: {}, metrics: [] });
    }} />
    <Field label={t("方法名称")} hint={t("用于区分同一模板的不同评测配置。") }><StructuredValueEditor value={String(binding.name ?? "")} path={t("方法名称")} onChange={name => onChange({ ...binding, name })} /></Field>
    </div>
    {template?.parameters?.length ? <ParameterFields parameters={template.parameters} values={{ ...Object.fromEntries(template.parameters.filter(parameter => parameter.default !== undefined).map(parameter => [parameter.name, parameter.default])), ...objectValue(binding.parameters) }} onChange={parameters => onChange({ ...binding, parameters })} structured /> : null}
    {Object.keys(objectValue(binding.parameters)).some(key => !template?.parameters?.some(param => param.name === key)) ? <AdvancedFields value={objectValue(binding.parameters)} onChange={parameters => onChange({ ...binding, parameters })} /> : null}
    {template ? <PlanMetricFields allowFormula={template.method_kind === "deterministic" || template.method_kind === "performance-cost"} definitions={template.metrics} value={metrics} task={task} parameters={{ ...Object.fromEntries((template.parameters ?? []).filter(p => p.default !== undefined).map(p => [p.name, p.default])), ...objectValue(binding.parameters) }} onChange={metrics => onChange({ ...binding, metrics })} /> : null}
    {Object.keys(extras).length ? <AdvancedFields value={extras} onChange={next => {
      const known = Object.fromEntries(Object.entries(binding).filter(([key]) => !Object.hasOwn(extras, key)));
      onChange({ ...known, ...objectValue(next) });
    }} /> : null}
    </div>
    </div>
  </article>;
}
