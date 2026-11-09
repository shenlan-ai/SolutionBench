import { describe, expect, it } from "vitest";

import type { SolutionTemplate } from "./types";
import { parseSolutionTemplateFile, solutionTemplateDefinition } from "./solutionTemplateFile";

const template: SolutionTemplate = {
  id: "http-json",
  version: "1",
  name: "HTTP JSON",
  description: "HTTP adapter",
  parameters: [{ name: "url", type: "string", required: true, description: "Endpoint" }],
  manifest: { api_version: "solutionbench/v1", provider: "http" },
  source: "builtin",
  content_hash: "sha256:internal",
  created_at: "2026-09-26T00:00:00Z"
};

describe("SolutionTemplate JSON exchange", () => {
  it("exports a reusable definition without server metadata", () => {
    const definition = solutionTemplateDefinition(template);
    expect(Object.keys(definition)).toEqual([
      "id", "version", "name", "description", "parameters", "manifest"
    ]);
    expect(parseSolutionTemplateFile(JSON.stringify(definition))).toEqual(definition);
    expect(JSON.stringify(definition)).not.toContain("content_hash");
  });

  it("rejects invalid JSON and incomplete definitions", () => {
    expect(() => parseSolutionTemplateFile("not JSON")).toThrow("不是有效的 JSON");
    expect(() => parseSolutionTemplateFile("[]")).toThrow("至少需要一个 JSON 对象");
    expect(() => parseSolutionTemplateFile(JSON.stringify({ ...template, manifest: [] }))).toThrow(
      "模板清单"
    );
    expect(() =>
      parseSolutionTemplateFile(JSON.stringify({ ...template, parameters: [{ name: "x" }] }))
    ).toThrow("模板参数");
  });

  it("rejects a removed top-level kind", () => {
    expect(() =>
      parseSolutionTemplateFile(JSON.stringify({ ...template, kind: "http" }))
    ).toThrow("manifest.provider");
  });
});
