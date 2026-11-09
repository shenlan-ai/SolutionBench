import type { SolutionProvider, SolutionTemplate, TemplateParameter } from "./types";
import { t } from "./i18n";
import { solutionTemplateParameters } from "./solutionInstanceName";

export type SolutionTemplateDefinition = Pick<
  SolutionTemplate,
  "id" | "version" | "name" | "description" | "parameters" | "manifest"
>;

const providers: SolutionProvider[] = ["http", "openai-compatible", "python-code"];

export function solutionTemplateDefinition(template: SolutionTemplate): SolutionTemplateDefinition {
  return {
    id: template.id,
    version: template.version,
    name: template.name,
    description: template.description ?? "",
    parameters: solutionTemplateParameters(template.parameters),
    manifest: { ...template.manifest, name: "{{name}}" }
  };
}

export function parseSolutionTemplateFile(contents: string): SolutionTemplateDefinition {
  const definitions = parseSolutionTemplateFiles(contents);
  if (definitions.length !== 1) {
    throw new Error(t("模板文件必须包含单个 JSON 对象"));
  }
  return definitions[0];
}

export function parseSolutionTemplateFiles(contents: string): SolutionTemplateDefinition[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(contents);
  } catch {
    throw new Error(t("文件不是有效的 JSON"));
  }
  const values = Array.isArray(parsed) ? parsed : [parsed];
  if (values.length === 0) throw new Error(t("模板文件至少需要一个 JSON 对象"));
  return values.map((value, index) => parseSolutionTemplate(value, index));
}

function parseSolutionTemplate(
  parsed: unknown,
  index: number
): SolutionTemplateDefinition {
  const prefix = `#${index + 1} `;
  if (!isObject(parsed)) throw new Error(`${prefix}${t("模板项必须是 JSON 对象")}`);
  for (const field of ["id", "version", "name"] as const) {
    if (typeof parsed[field] !== "string" || !parsed[field].trim()) {
      throw new Error(`${prefix}${t("模板 {field} 不能为空", { field })}`);
    }
  }
  if (parsed.description !== undefined && typeof parsed.description !== "string") {
    throw new Error(`${prefix}${t("模板 description 必须是字符串")}`);
  }
  if (!isObject(parsed.manifest)) {
    throw new Error(`${prefix}${t("模板 manifest 必须是 JSON 对象")}`);
  }
  const provider = parsed.manifest.provider;
  if (!providers.includes(provider as SolutionProvider)) {
    throw new Error(
      `${prefix}${t("模板 manifest.provider 必须是 http、openai-compatible 或 python-code")}`
    );
  }
  if ("kind" in parsed) {
    throw new Error(
      `${prefix}${t("模板不支持顶层 kind；请使用 manifest.provider 表示执行方式")}`
    );
  }
  if (parsed.parameters !== undefined && !Array.isArray(parsed.parameters)) {
    throw new Error(`${prefix}${t("模板 parameters 必须是 JSON 数组")}`);
  }
  const parameters = parsed.parameters ?? [];
  if (
    !parameters.every(
      (parameter: unknown) =>
        isObject(parameter) &&
        typeof parameter.name === "string" &&
        parameter.name.trim() !== "" &&
        typeof parameter.type === "string"
    )
  ) {
    throw new Error(`${prefix}${t("模板 parameters 中的每项需要 name 和 type")}`);
  }
  return {
    id: parsed.id as string,
    version: parsed.version as string,
    name: parsed.name as string,
    description: (parsed.description as string | undefined) ?? "",
    parameters: solutionTemplateParameters(parameters as TemplateParameter[]),
    manifest: { ...parsed.manifest, provider: provider as SolutionProvider, name: "{{name}}" }
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
