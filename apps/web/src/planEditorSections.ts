import { parseConfiguration } from "./configurationEditing";
import { t } from "./i18n";
import { objectItems, supportedMetricBinding, validateMetricBindings } from "./planEditing";

export const planEditorSections = [
  { key: "basics", label: "基本信息" },
  { key: "plan-data", label: "任务与数据" },
  { key: "plan-solutions", label: "参评方案" },
  { key: "plan-evaluations", label: "评测方法" },
  { key: "plan-execution", label: "执行设置" }
] as const;

export type PlanEditorSection = typeof planEditorSections[number]["key"];
export type PlanSectionDraft = {
  values: Record<string, unknown>;
  text: Record<PlanEditorSection, string>;
};

const fieldSections: Record<string, PlanEditorSection> = {
  name: "basics", version: "basics",
  task_id: "plan-data", task_version: "plan-data", dataset_version_id: "plan-data",
  solution_revisions: "plan-solutions", candidate_solution_ids: "plan-solutions",
  evaluation_bindings: "plan-evaluations", metric_policy: "plan-evaluations",
  review_policy: "plan-evaluations", gate_policy: "plan-evaluations", judge_policy: "plan-evaluations"
};

function fieldSection(key: string): PlanEditorSection {
  return Object.hasOwn(fieldSections, key) ? fieldSections[key] : "plan-execution";
}

export function planSectionValues(values: Record<string, unknown>, section: PlanEditorSection): Record<string, unknown> {
  return Object.fromEntries(Object.entries(values).filter(([key]) => fieldSection(key) === section));
}

export function validatePlanSection(section: PlanEditorSection, values: Record<string, unknown>) {
  if (section === "plan-evaluations") validateMetricBindings(values.evaluation_bindings);
  for (const key of Object.keys(values)) {
    if (fieldSection(key) !== section) throw new Error(t("字段 {name} 属于其他步骤，请在对应步骤编辑。", { name: key }));
  }
  if (section === "basics" && [values.name, values.version].some(value => value !== undefined && typeof value !== "string")) {
    throw new Error(t("名称和版本必须是字符串。"));
  }
}

export function createPlanSectionDraft(values: Record<string, unknown>): PlanSectionDraft {
  if (Array.isArray(values.evaluation_bindings)) values = { ...values, evaluation_bindings: objectItems(values.evaluation_bindings).map(binding => ({ ...binding, ...(Array.isArray(binding.metrics) ? { metrics: objectItems(binding.metrics).map(supportedMetricBinding) } : {}) })) };
  return { values, text: Object.fromEntries(planEditorSections.map(({ key }) => [key, JSON.stringify(planSectionValues(values, key), null, 2)])) as PlanSectionDraft["text"] };
}

export function updatePlanSectionDraft(draft: PlanSectionDraft, section: PlanEditorSection, text: string): PlanSectionDraft {
  let values = draft.values;
  try {
    const next = parseConfiguration(text, "object") as Record<string, unknown>;
    validatePlanSection(section, next);
    values = { ...Object.fromEntries(Object.entries(values).filter(([key]) => fieldSection(key) !== section)), ...next };
  } catch { /* Keep incomplete text without replacing the last valid values. */ }
  return { values, text: { ...draft.text, [section]: text } };
}

export class PlanSectionError extends Error {
  constructor(readonly section: PlanEditorSection, reason: unknown) {
    super(reason instanceof Error ? reason.message : String(reason));
  }
}

export function completePlanSectionDraft(draft: PlanSectionDraft): Record<string, unknown> {
  let values: Record<string, unknown> = {};
  for (const { key } of planEditorSections) {
    try {
      const section = parseConfiguration(draft.text[key], "object") as Record<string, unknown>;
      validatePlanSection(key, section);
      values = { ...values, ...section };
    } catch (reason) { throw new PlanSectionError(key, reason); }
  }
  return values;
}
