import { describe, expect, it } from "vitest";
import { detectMetricPreset, metricPresets, metricSample, metricGoal, metricExampleFields, selectMetricPreset } from "./metricCalculation";
import type { MetricCalculation } from "./types";
const base: MetricCalculation = { engine: "metric-formula/v1", expression: "value", bindings: { value: "output.tokens" }, aggregation: "sum", missing: "skip" };
describe("guided calculations", () => {
 it("recognizes published OCR and classification algorithms without rewriting", () => {
  for (const [key, preset] of Object.entries(metricPresets)) {
   const calculation = { ...base, expression: preset.expression, denominator: preset.denominator, aggregation: preset.aggregation, bindings: Object.fromEntries(preset.aliases.map(name => [name, name === "expected" ? "answer.text" : "output.text"])) };
   const before = JSON.stringify(calculation);
   expect(detectMetricPreset(calculation)).toBe(key);
   expect(JSON.stringify(calculation)).toBe(before);
  }
  expect(detectMetricPreset(base)).toBe("value");
 });
 it("keeps custom denominators and aggregations custom", () => {
  expect(detectMetricPreset({ ...base, expression: "value * 2" })).toBe("custom");
  expect(detectMetricPreset({ ...base, denominator: "value", aggregation: "ratio-of-sums" })).toBe("custom");
  expect(detectMetricPreset({ ...base, expression: "equal(normalize(expected), actual)" })).toBe("custom");
 });
 it("changes a method only explicitly and preserves extensions and relevant bindings", () => {
  const original = { ...base, extension: { future: true }, bindings: { ...base.bindings, price: "params.price" } };
  const next = selectMetricPreset(original, "cer", ["answer.text", "output.text"]);
  expect(next).toMatchObject({ extension: original.extension, bindings: { expected: "answer.text", actual: "output.text" }, aggregation: "ratio-of-sums" });
  expect(selectMetricPreset(original, "custom", [])).toBe(original);
  expect(original).toEqual({ ...base, extension: { future: true }, bindings: { ...base.bindings, price: "params.price" } });
 });
 it("builds typed nested samples without replacing missing values with zero", () => {
  expect(metricSample({ a: "output.usage.tokens", b: "record.timeout", c: "answer.text", d: "output.missing", e: "output.usage.tokens" }, {
   "output.usage.tokens": { text: "0", type: "number" }, "record.timeout": { text: "false", type: "boolean" }, "answer.text": { text: "001", type: "text" }, "output.missing": { text: "", type: "number" }
  })).toEqual({ output: { usage: { tokens: 0 } }, record: { timeout: false }, answer: { text: "001" } });
  expect(() => metricSample({ a: "output.n" }, { "output.n": { text: "NaN", type: "number" } })).toThrow();
  expect(() => metricSample({ a: "output.__proto__.x" }, { "output.__proto__.x": { text: "x", type: "text" } })).toThrow();
 });
});

it("derives goals and builds isolated, typed demonstrations", () => {
 expect(metricGoal("characterAccuracy")).toBe("compare");
 expect(metricGoal("value")).toBe("measure");
 expect(metricGoal("multiply")).toBe("calculate");
 expect(metricGoal("success")).toBe("execution");
 expect(metricGoal("unknown")).toBe("custom");
 expect(detectMetricPreset({ ...base, bindings: {} })).toBe("custom");
 expect(detectMetricPreset({ ...base, bindings: {} }, true)).toBe("value");
 const original = JSON.stringify(base);
 const bindings = { expected: "answer.text", actual: "output.text", value: "output.tokens", flag: "record.timeout", status: "record.status", duplicate: "output.tokens", blank: "" };
 const fields = metricExampleFields(bindings, { "output.tokens": "number", "record.timeout": "boolean" }, "characterAccuracy");
 expect(metricSample(bindings, fields)).toEqual({ answer: { text: "AB" }, output: { text: "AC", tokens: 120 }, record: { timeout: true, status: "succeeded" } });
 expect(metricExampleFields({ expected: "answer.n", actual: "output.n" }, { "answer.n": "number", "output.n": "number" }, "absolute")).toEqual({ "answer.n": { type: "number", text: "100" }, "output.n": { type: "number", text: "90" } });
 expect(JSON.stringify(base)).toBe(original);
});
