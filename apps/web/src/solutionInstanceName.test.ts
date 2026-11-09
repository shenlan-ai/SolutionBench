import { describe, expect, it } from "vitest";
import { initialSolutionParameters, solutionTemplateParameters, validateInstanceName } from "./solutionInstanceName";

describe("solution instance naming", () => {
  it("inserts a required basic name first and removes legacy defaults", () => {
    const other = { name: "url", description: "URL", type: "string" as const, required: true };
    const parameters = [other, { name: "name", description: "Legacy name", type: "string" as const, required: false, advanced: true, default: "old" }];
    const original = structuredClone(parameters);
    const normalized = solutionTemplateParameters(parameters);
    expect(normalized[0]).toEqual({ name: "name", description: "Solution instance name", type: "string", required: true });
    expect(normalized[1]).toEqual(other);
    expect(parameters).toEqual(original);
    expect(solutionTemplateParameters(normalized)).toEqual(normalized);
    expect(solutionTemplateParameters([])).toHaveLength(1);
  });

  it("rejects duplicated name fields, invalid types and blank values", () => {
    const parameter = { name: "name", description: "Name", type: "string" as const, required: false };
    expect(() => solutionTemplateParameters([parameter, parameter])).toThrow();
    expect(() => solutionTemplateParameters([{ ...parameter, type: "boolean" }])).toThrow();
    for (const name of [undefined, null, "", " \t\n", 42, false, [], {}]) {
      expect(() => validateInstanceName({ name })).toThrow();
    }
    expect(() => validateInstanceName({ name: "方案 A" })).not.toThrow();
  });

  it("prefills old instances without masking explicit empty JSON names", () => {
    expect(initialSolutionParameters({ model: "model" }, "Existing")).toEqual({ model: "model", name: "Existing" });
    expect(initialSolutionParameters({ name: "" }, "Existing")).toEqual({ name: "" });
    expect(initialSolutionParameters({ name: null }, "Existing")).toEqual({ name: null });
  });
});
