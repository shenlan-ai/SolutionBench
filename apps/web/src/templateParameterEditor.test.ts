import { describe, expect, it } from "vitest";
import { moveParameter, nextSolutionTemplateVersion, parameterEditorState, parameterEditorValues, renameManifestParameter, toggleParameterMode, validateManifestParameters, validateParameterDefinitions } from "./templateParameterEditor";
import type { TemplateParameter } from "./types";

const parameter: TemplateParameter = { name: "value", description: "Description", type: "string", required: false };

describe("solution template parameter authoring", () => {
  it("preserves all fields, extension values, order and falsy defaults across modes", () => {
    const values: TemplateParameter[] = [
      { ...parameter, default: "", options: ["", "other"], extension: { nested: false } } as TemplateParameter,
      { ...parameter, name: "number", type: "number", default: 0, minimum: 0, maximum: 2 },
      { ...parameter, name: "flag", type: "boolean", default: false },
      { ...parameter, name: "list", type: "string-list", default: [], min_items: 0 },
      { ...parameter, name: "object", type: "object", default: {} }
    ];
    const state = parameterEditorState(values);
    expect(parameterEditorValues(toggleParameterMode(toggleParameterMode(state)))).toEqual(values.map(value => ({ ...value, advanced: false })));
    expect(moveParameter(state, 0, 1).rows.map(row => row.name)).toEqual(["number", "value", "flag", "list", "object"]);
    expect(state.rows[0].name).toBe("value");
  });

  it("distinguishes disabled defaults and keeps invalid drafts until corrected", () => {
    const state = parameterEditorState([{ ...parameter, type: "number", default: 0 }]);
    state.rows[0].defaultText = "-";
    expect(() => parameterEditorValues(state)).toThrow();
    expect(() => toggleParameterMode(state)).toThrow();
    expect(state.rows[0].defaultText).toBe("-");
    state.rows[0].hasDefault = false;
    expect(parameterEditorValues(state)[0]).not.toHaveProperty("default");
    const json = { ...state, jsonMode: true, json: "{" };
    expect(() => toggleParameterMode(json)).toThrow();
    expect(json.json).toBe("{");
  });

  it("rejects system edits, duplicates, unsupported types, defaults and constraints", () => {
    for (const values of [
      [{ ...parameter, name: "name" }], [parameter, parameter], [{ ...parameter, type: "other" }],
      [{ ...parameter, type: "integer", default: 0.5 }], [{ ...parameter, type: "number", minimum: 2, maximum: 1 }],
      [{ ...parameter, type: "string-list", min_items: -1 }], [{ ...parameter, type: "string-list", min_items: 1, default: [] }],
      [{ ...parameter, type: "boolean", default: "false" }], [{ ...parameter, options: ["a"], default: "b" }],
      [{ ...parameter, minimum: 0 }], [{ ...parameter, required: "yes" }]
    ]) expect(() => validateParameterDefinitions(values)).toThrow();
    const draft = parameterEditorState([{ ...parameter, type: "number" }]);
    draft.rows[0].minimum = "no";
    expect(() => parameterEditorValues(draft)).toThrow();
  });

  it("updates only matching Manifest placeholders and checks removed references", () => {
    const raw = JSON.stringify({ name: "{{name}}", config: { value: "{{ value }}", untouched: "value", list: ["prefix-{{value}}", "{{input.text}}"] } });
    const updated = renameManifestParameter(raw, "value", "endpoint");
    expect(JSON.parse(updated).config).toEqual({ value: "{{endpoint}}", untouched: "value", list: ["prefix-{{endpoint}}", "{{input.text}}"] });
    expect(() => validateManifestParameters(JSON.parse(updated), [{ ...parameter, name: "endpoint" }])).not.toThrow();
    expect(() => validateManifestParameters(JSON.parse(updated), [])).toThrow();
    expect(() => renameManifestParameter("{", "value", "endpoint")).toThrow();
  });

  it("increments versions and skips occupied revisions without numeric precision loss", () => {
    expect(nextSolutionTemplateVersion("2", ["1", "2"])).toBe("3");
    expect(nextSolutionTemplateVersion("2", ["3", "4"])).toBe("5");
    expect(nextSolutionTemplateVersion("1.2.9", [])).toBe("1.2.10");
    expect(nextSolutionTemplateVersion("legacy-revision", [])).toBe("legacy-revision.1");
    expect(nextSolutionTemplateVersion("9007199254740992", [])).toBe("9007199254740993");
  });
});
