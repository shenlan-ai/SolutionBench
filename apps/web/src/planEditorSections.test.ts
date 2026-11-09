import { describe, expect, it } from "vitest";
import { completePlanSectionDraft, createPlanSectionDraft, updatePlanSectionDraft } from "./planEditorSections";

describe("plan metric binding revisions", () => {
  it("omits historical metric settings while preserving mappings and independent decision policy", () => {
    const values = { evaluation_bindings: [{ name: "quality", metrics: [{ name: "accuracy", threshold: .8, weight: 2, required: true, direction: "lower", enabled: true, variable_bindings: { actual: "output.text" } }] }], decision_policy: { hard_constraints: [{ threshold: .9 }] } };
    const result = completePlanSectionDraft(createPlanSectionDraft(values));
    expect(result).toEqual({ ...values, evaluation_bindings: [{ name: "quality", metrics: [{ name: "accuracy", enabled: true, variable_bindings: { actual: "output.text" } }] }] });
  });

  it.each(["threshold", "weight", "required", "direction"])("rejects manually reintroduced %s in JSON", key => {
    const draft = createPlanSectionDraft({ evaluation_bindings: [] });
    const next = updatePlanSectionDraft(draft, "plan-evaluations", JSON.stringify({ evaluation_bindings: [{ metrics: [{ name: "accuracy", [key]: null }] }] }));
    expect(() => completePlanSectionDraft(next)).toThrow(`metrics[0].${key}`);
    expect(next.values).toEqual(draft.values);
  });
});
