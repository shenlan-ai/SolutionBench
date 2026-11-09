import { t } from "./i18n";
import type { TemplateParameter } from "./types";

export const parameterTypes: TemplateParameter["type"][] = ["string", "string-list", "boolean", "object", "integer", "number"];
export type ParameterDraft = {
  key: string;
  original: TemplateParameter;
  name: string;
  referenceName: string;
  description: string;
  type: TemplateParameter["type"];
  required: boolean;
  advanced: boolean;
  hasDefault: boolean;
  defaultText: string;
  optionsText: string;
  minimum: string;
  maximum: string;
  minItems: string;
};
export type ParameterEditorState = { rows: ParameterDraft[]; json: string; jsonMode: boolean };

export function parameterDraft(parameter: TemplateParameter): ParameterDraft {
  return {
    key: crypto.randomUUID(), original: parameter, name: parameter.name, referenceName: parameter.name, description: parameter.description,
    type: parameter.type, required: parameter.required, advanced: parameter.advanced ?? false,
    hasDefault: parameter.default !== undefined && parameter.default !== null,
    defaultText: parameter.default == null ? ({ string: "", boolean: "false", object: "{}", "string-list": "[]", integer: "0", number: "0" }[parameter.type]) : typeof parameter.default === "string" ? parameter.default : JSON.stringify(parameter.default, null, 2),
    optionsText: (parameter.options ?? []).join("\n"),
    minimum: parameter.minimum?.toString() ?? "", maximum: parameter.maximum?.toString() ?? "", minItems: parameter.min_items?.toString() ?? ""
  };
}

export function parameterEditorState(parameters: TemplateParameter[] = []): ParameterEditorState {
  const ordinary = parameters.filter(parameter => parameter.name !== "name");
  return { rows: ordinary.map(parameterDraft), json: JSON.stringify(ordinary, null, 2), jsonMode: false };
}

function optionalNumber(text: string, name: string): number | undefined {
  if (!text.trim()) return undefined;
  const value = Number(text);
  if (!Number.isFinite(value)) throw new Error(t("参数 {name} 的数值约束必须是有限数字", { name }));
  return value;
}

export function parameterEditorValues(state: ParameterEditorState): TemplateParameter[] {
  let values: unknown;
  if (state.jsonMode) values = JSON.parse(state.json);
  else values = state.rows.map(row => {
    const value = { ...row.original, name: row.name, type: row.type, description: row.description, required: row.required, advanced: row.advanced };
    delete value.default;
    if (row.hasDefault) {
      try { value.default = row.type === "string" ? row.defaultText : JSON.parse(row.defaultText); }
      catch { throw new Error(t("参数 {name} 的默认值不是有效 JSON", { name: row.name })); }
    }
    delete value.options;
    if (row.optionsText !== "") value.options = row.optionsText.split("\n");
    value.minimum = optionalNumber(row.minimum, row.name);
    value.maximum = optionalNumber(row.maximum, row.name);
    value.min_items = optionalNumber(row.minItems, row.name);
    return value;
  });
  validateParameterDefinitions(values);
  return values;
}

export function validateParameterDefinitions(values: unknown): asserts values is TemplateParameter[] {
  if (!Array.isArray(values)) throw new Error(t("参数 Schema 必须是 JSON Array"));
  const names = new Set<string>(["name"]);
  for (const raw of values) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error(t("模板 parameters 中的每项需要 name 和 type"));
    const p = raw as TemplateParameter;
    if (p.name === "name") throw new Error(t("name 是不可编辑的系统参数，请只编辑其他参数。"));
    if (typeof p.name !== "string" || !p.name.trim() || typeof p.description !== "string" || !p.description.trim()) throw new Error(t("每个参数都需要名称和说明"));
    if (names.has(p.name)) throw new Error(t("模板参数重复：{name}", { name: p.name }));
    names.add(p.name);
    if (!parameterTypes.includes(p.type)) throw new Error(t("参数 {name} 的类型不受支持", { name: p.name }));
    if ((p.required !== undefined && typeof p.required !== "boolean") || (p.advanced !== undefined && typeof p.advanced !== "boolean")) throw new Error(t("参数 {name} 的必填和高级标记必须是布尔值", { name: p.name }));
    const numeric = p.type === "integer" || p.type === "number";
    for (const bound of [p.minimum, p.maximum]) {
      if (bound !== undefined && (!numeric || typeof bound !== "number" || !Number.isFinite(bound))) throw new Error(t("参数 {name} 的上下限仅适用于数值类型", { name: p.name }));
    }
    if (p.minimum !== undefined && p.maximum !== undefined && p.minimum > p.maximum) throw new Error(t("参数 {name} 的最小值不能大于最大值", { name: p.name }));
    if (p.min_items !== undefined && (p.type !== "string-list" || !Number.isSafeInteger(p.min_items) || p.min_items < 0)) throw new Error(t("参数 {name} 的最小项数仅适用于字符串列表且必须为非负整数", { name: p.name }));
    if (p.options !== undefined && (p.type !== "string" || !Array.isArray(p.options) || p.options.some(option => typeof option !== "string"))) throw new Error(t("参数 {name} 的枚举仅适用于字符串类型", { name: p.name }));
    if (p.default === undefined || p.default === null) continue;
    const d = p.default;
    const valid = p.type === "string" ? typeof d === "string" && (!p.required || !!d.trim()) && (!p.options?.length || p.options.includes(d))
      : p.type === "boolean" ? typeof d === "boolean"
      : p.type === "object" ? typeof d === "object" && !Array.isArray(d)
      : p.type === "string-list" ? Array.isArray(d) && d.every(item => typeof item === "string") && d.length >= (p.min_items ?? 0)
      : typeof d === "number" && Number.isFinite(d) && (p.type !== "integer" || Number.isSafeInteger(d)) && (p.minimum === undefined || d >= p.minimum) && (p.maximum === undefined || d <= p.maximum);
    if (!valid) throw new Error(t("参数 {name} 的默认值不符合类型或约束", { name: p.name }));
  }
}

export function toggleParameterMode(state: ParameterEditorState): ParameterEditorState {
  const values = parameterEditorValues(state);
  return state.jsonMode ? { ...parameterEditorState(values), jsonMode: false } : { ...state, json: JSON.stringify(values, null, 2), jsonMode: true };
}

export function moveParameter(state: ParameterEditorState, index: number, offset: number): ParameterEditorState {
  const rows = [...state.rows];
  const destination = index + offset;
  if (destination < 0 || destination >= rows.length) return state;
  [rows[index], rows[destination]] = [rows[destination], rows[index]];
  return { ...state, rows };
}

function mapManifest(value: unknown, map: (text: string) => string): unknown {
  if (typeof value === "string") return map(value);
  if (Array.isArray(value)) return value.map(item => mapManifest(item, map));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mapManifest(item, map)]));
  return value;
}

export function renameManifestParameter(json: string, from: string, to: string): string {
  if (!from || !to.trim() || from === to) return json;
  const value = JSON.parse(json);
  return JSON.stringify(mapManifest(value, text => text.replace(/\{\{([^{}]+)\}\}/g, (token, name: string) => name.trim() === from ? `{{${to}}}` : token)), null, 2);
}

export function validateManifestParameters(manifest: unknown, parameters: TemplateParameter[]) {
  const names = new Set(["name", ...parameters.map(parameter => parameter.name)]);
  mapManifest(manifest, text => {
    for (const match of text.matchAll(/\{\{([^{}]+)\}\}/g)) {
      const name = match[1].trim();
      if (!name.includes(".") && !names.has(name)) throw new Error(t("Manifest 引用了未定义参数：{name}", { name }));
    }
    return text;
  });
}

export function nextSolutionTemplateVersion(version: string, occupied: string[]): string {
  const parts = version.split(".");
  const numeric = parts.every(part => /^\d+$/.test(part));
  const prefix = numeric ? parts.slice(0, -1).join(".") : version;
  let number = numeric ? BigInt(parts.at(-1)!) + 1n : 1n;
  let next = `${prefix ? `${prefix}.` : ""}${number}`;
  while (occupied.includes(next)) next = `${prefix ? `${prefix}.` : ""}${++number}`;
  return next;
}
