import { formulaFieldBindings, fullMetricFormula, metricVariableName, normalizeV3Calculation, replaceFormulaReferences } from "./singleMetricFormula";
import type { MetricCalculation } from "./types";

export { metricVariableName };

export function formulaVariables(calculation: MetricCalculation) {
  return calculation.engine === "metric-formula/v3" ? calculation.variables ?? []
    : Object.values(formulaFieldBindings(fullMetricFormula(calculation))).map(name => ({ name, description: "" }));
}

export function templateCalculation(calculation: MetricCalculation): MetricCalculation {
  if (calculation.engine === "metric-formula/v3") return normalizeV3Calculation(calculation);
  const source = fullMetricFormula(calculation), paths = Object.values(formulaFieldBindings(source));
  const used = new Set<string>(), names: Record<string, string> = {};
  for (const path of paths) {
    names[path] = metricVariableName(path, used);
  }
  const next = { ...calculation };
  delete next.bindings; delete next.aggregation; delete next.denominator; delete next.percentile;
  const descriptions = new Map((calculation.variables ?? []).map(variable => [variable.name, variable.description]));
  const variables = paths.map(path => ({
    name: names[path],
    ...(descriptions.get(path) ? { description: descriptions.get(path) } : {})
  }));
  return normalizeV3Calculation({
    ...next,
    engine: "metric-formula/v3",
    expression: replaceFormulaReferences(source, names),
    variables
  });
}

export function variablePreview(calculation: MetricCalculation): MetricCalculation {
  return calculation.engine === "metric-formula/v3" ? { ...calculation, bindings: Object.fromEntries((calculation.variables ?? []).map(variable => [variable.name, `input.${variable.name}`])) } : calculation;
}

export function planVariableMappings(calculation: MetricCalculation, value: Record<string, unknown>): Record<string, string> {
  return { ...(calculation.engine === "metric-formula/v3" ? {} : Object.fromEntries(formulaVariables(calculation).map(variable => [variable.name, variable.name]))), ...value } as Record<string, string>;
}

export function mappedCalculation(calculation: MetricCalculation, mappings: Record<string, string>): MetricCalculation {
  if (calculation.engine === "metric-formula/v3") return { ...calculation, bindings: mappings };
  return { engine: "metric-formula/v2", expression: replaceFormulaReferences(fullMetricFormula(calculation), mappings), missing: calculation.missing };
}

export function renameFormulaVariable(calculation: MetricCalculation, oldName: string, name: string): MetricCalculation {
  return { ...calculation, variables: calculation.variables?.map(variable => variable.name === oldName ? { ...variable, name } : variable), expression: replaceFormulaReferences(calculation.expression, { [oldName]: name }) };
}
