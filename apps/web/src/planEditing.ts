import { formulaVariables, planVariableMappings } from "./metricVariables";
import type { MetricCalculation } from "./types";
import { t } from "./i18n";
import type { Dataset, DatasetVersion, EvaluationTemplate, Solution, Task } from "./types";

export type PlanEditorCatalog = {
  tasks: Task[]; datasets: Dataset[]; solutions: Solution[]; evaluations: EvaluationTemplate[];
  datasetID: string; datasetVersion?: DatasetVersion; versions: DatasetVersion[];
  loading: boolean; error: unknown;
};

export function objectValue(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

export function objectItems(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.map(objectValue) : [];
}

const metricBindingKeys = new Set(["name", "enabled", "calculation", "variable_bindings"]);

export function supportedMetricBinding(value: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(value).filter(([key]) => metricBindingKeys.has(key)));
}

export function validateMetricBindings(value: unknown) {
  objectItems(value).forEach((binding, bindingIndex) => {
    objectItems(binding.metrics).forEach((metric, metricIndex) => {
      for (const key of Object.keys(metric)) {
        if (!metricBindingKeys.has(key)) throw new Error(t("不支持的指标绑定字段：{path}", { path: `evaluation_bindings[${bindingIndex}].metrics[${metricIndex}].${key}` }));
      }
    });
  });
}

export function copyEvaluationBinding(binding: Record<string, unknown>, bindings: Record<string, unknown>[], fallbackName: string): Record<string, unknown> {
  const sourceName = String(binding.name || fallbackName);
  const names = new Set(bindings.map(item => item.name));
  let name = t("{name}（副本）", { name: sourceName });
  for (let index = 2; names.has(name); index++) name = t("{name}（副本 {index}）", { name: sourceName, index });
  return { ...structuredClone(binding), name };
}

export function planReferenceErrors(config: Record<string, unknown>, catalog: PlanEditorCatalog): string[] {
  return planReferenceIssues(config, catalog).map(issue => issue.message);
}

export function planReferenceIssues(config: Record<string, unknown>, catalog: PlanEditorCatalog): { section: string; message: string }[] {
  if (catalog.loading) return [{ section: "plan-data", message: t("正在加载关联资源，请稍候。") }];
  if (catalog.error) return [{ section: "plan-data", message: t("关联资源加载失败，请重试。") }];
  const errors: { section: string; message: string }[] = [];
  const task = catalog.tasks.find(item => item.id === config.task_id && item.version === config.task_version);
  if (!task) errors.push({ section: "plan-data", message: t("请选择可用的任务版本。") });
  if (!catalog.datasetVersion || catalog.datasetVersion.id !== config.dataset_version_id || !catalog.datasets.some(item => item.id === catalog.datasetVersion?.dataset_id)) errors.push({ section: "plan-data", message: t("请选择可用的数据集版本。") });
  const refs = Array.isArray(config.solution_revisions) ? objectItems(config.solution_revisions)
    : Array.isArray(config.candidate_solution_ids) ? config.candidate_solution_ids.map(solution_id => ({ solution_id })) : [];
  if (!refs.length || refs.some(ref => !catalog.solutions.some(item => item.id === ref.solution_id && (!("version" in ref) || item.version === ref.version) && item.task_id === config.task_id && (!item.task_version || item.task_version === config.task_version)))) errors.push({ section: "plan-solutions", message: t("方案不可用或与任务不兼容，请重新选择。") });
  if (Array.isArray(config.solution_revisions) && !objectItems(config.evaluation_bindings).length) errors.push({ section: "plan-evaluations", message: t("至少选择一个评测方法。") });
  if (objectItems(config.evaluation_bindings).some(binding => !catalog.evaluations.some(item => item.id === binding.template_id && item.version === binding.template_version))) errors.push({ section: "plan-evaluations", message: t("评测模板不可用，请重新选择版本。") });
  for (const binding of objectItems(config.evaluation_bindings)) {
    const template = catalog.evaluations.find(item => item.id === binding.template_id && item.version === binding.template_version);
    for (const metric of template?.metrics ?? []) {
      const selected = objectItems(binding.metrics).find(item => item.name === metric.name);
      if (selected?.enabled === false) continue;
      const calculation = (selected?.calculation ?? metric.calculation) as MetricCalculation | undefined;
      if (!calculation) continue;
      const mappings = planVariableMappings(calculation, objectValue(selected?.variable_bindings));
      if (formulaVariables(calculation).some(variable => !mappings[variable.name])) errors.push({ section: "plan-evaluations", message: t("请完成指标 {name} 的变量映射。", { name: metric.name }) });
    }
  }
  return errors;
}
