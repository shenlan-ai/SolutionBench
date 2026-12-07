import { t } from "../i18n";
import { Field } from "../ui";
import { objectValue } from "../planEditing";
import { executionPolicyDefinition } from "../resourceConfiguration";
import { StructuredValueEditor } from "./configuration-editor";

const policyDefaults: Record<string, unknown> = {
  version: "production-realism/v1", concurrency: 4, retry_limit: 0, request_timeout_ms: 0,
  rate_limit_per_second: 0, warmup_count: 0, case_limit: 0, cold_start: false, graceful_failure: false
};

export function PlanExecutionFields({ value, onChange }: {
  value: Record<string, unknown>; onChange: (value: Record<string, unknown>) => void;
}) {
  const policy = objectValue(value.execution_policy);
  const fields = executionPolicyDefinition.fields as Record<string, import("../configurationEditing").ConfigurationField>;
  return <div className="form-grid" data-plan-execution-fields>
    {[{ key: "repetitions", label: "重复次数", fallback: 1 }, { key: "random_seed", label: "随机种子", fallback: 0 }].map(field =>
      <Field key={field.key} label={t(field.label)}><StructuredValueEditor value={value[field.key] ?? field.fallback} path={t(field.label)} definition={{ type: "number", fixed: true }} onChange={next => onChange({ ...value, [field.key]: next })} /></Field>)}
    {Object.entries(fields).map(([key, field]) => <Field key={key} label={t(field.label!)} hint={field.hint ? t(field.hint) : undefined}>
      <StructuredValueEditor value={policy[key] ?? policyDefaults[key]} definition={field} path={t(field.label!)} onChange={next => onChange({ ...value, execution_policy: { ...policy, [key]: next } })} />
    </Field>)}
  </div>;
}
