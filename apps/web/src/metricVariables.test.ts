import { describe, expect, it } from "vitest";
import { formulaVariables, mappedCalculation, planVariableMappings, renameFormulaVariable, templateCalculation, variablePreview } from "./metricVariables";
import { fullMetricFormula, singleMetricCalculation } from "./singleMetricFormula";
import type { MetricCalculation } from "./types";

describe("template-owned formula variables", () => {
  const calculation: MetricCalculation = { engine: "metric-formula/v3", variables: [{ name: "expected", description: "Reference label" }, { name: "actual" }], expression: "rate(equal([expected], [actual]))", missing: "skip" };
  it("keeps independent variable declarations while mapping and previewing", () => {
    expect(fullMetricFormula(calculation)).toBe(calculation.expression);
    expect(variablePreview(calculation).bindings).toEqual({ expected: "input.expected", actual: "input.actual" });
    expect(mappedCalculation(calculation, { actual: "output.category", expected: "answer.label" })).toMatchObject({ expression: calculation.expression, bindings: { actual: "output.category", expected: "answer.label" } });
    expect(calculation.bindings).toBeUndefined();
    expect(planVariableMappings(calculation, {})).toEqual({});
    expect(singleMetricCalculation(calculation, "count()").engine).toBe("metric-formula/v3");
  });
  it("renames references without changing quoted strings or other names", () => {
    const next = renameFormulaVariable({ ...calculation, expression: `mean(equal([actual], '[actual]')) + mean([actual_other])` }, "actual", "prediction");
    expect(next.expression).toBe(`mean(equal([prediction], '[actual]')) + mean([actual_other])`);
    expect(next.variables?.[1].name).toBe("prediction");
    expect(calculation.variables?.[1].name).toBe("actual");
  });
  it("converts legacy formulas only into an independent template draft", () => {
    const legacy: MetricCalculation = { engine: "metric-formula/v1", expression: "equal(a, b)", bindings: { a: "output.a_b", b: "output.a.b" }, aggregation: "rate", missing: "error" };
    const converted = templateCalculation(legacy);
    expect(converted.expression).toBe("rate(equal([output_a_b], [output_a_b_2]))");
    expect(converted.variables).toEqual([{ name: "output_a_b" }, { name: "output_a_b_2" }]);
    expect(converted.bindings).toBeUndefined();
    expect(formulaVariables(legacy).map(variable => variable.name)).toEqual(["output.a_b", "output.a.b"]);
    expect(planVariableMappings(legacy, {})).toEqual({ "output.a_b": "output.a_b", "output.a.b": "output.a.b" });
    expect(mappedCalculation(legacy, { "output.a_b": "output.category" }).expression).toBe("rate(equal([output.category], [output.a.b]))");
    expect(legacy.bindings?.a).toBe("output.a_b");
  });
});
