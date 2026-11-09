import { describe, expect, it } from "vitest";
import { displayMetricFormula, formulaCompletion, fullMetricFormula, singleMetricCalculation, storeMetricFormula } from "./singleMetricFormula";

describe("single metric formula editing", () => {
  const fields = [{ value: "answer.label", label: "答案字段 · 分类标签" }, { value: "output.label", label: "输出字段 · 分类标签" }];
  it("renders legacy calculation without modifying it until edited", () => {
    const legacy = { engine: "metric-formula/v1" as const, expression: "equal(expected, actual)", bindings: { expected: "answer.label", actual: "output.label" }, aggregation: "rate" as const, missing: "skip" as const };
    const formula = fullMetricFormula(legacy);
    expect(formula).toBe("rate(equal([answer.label], [output.label]))");
    expect(storeMetricFormula(displayMetricFormula(formula, fields), fields)).toBe(formula);
    expect(legacy.engine).toBe("metric-formula/v1");
    expect(singleMetricCalculation(legacy, formula)).toMatchObject({ engine: "metric-formula/v2", expression: formula, missing: "skip" });
  });
  it("completes at caret and excludes closed references", () => {
    expect(formulaCompletion("mean([分类", 8)).toMatchObject({ start: 5, query: "分类", fieldOnly: true });
    expect(formulaCompletion("mean([answer.label])", 20)).toBeUndefined();
  });
});
