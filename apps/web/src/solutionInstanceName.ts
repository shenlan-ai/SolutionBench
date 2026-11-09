import { t } from "./i18n";
import type { TemplateParameter } from "./types";

export function instanceNameParameter(): TemplateParameter {
  return { name: "name", description: "Solution instance name", type: "string", required: true };
}

export function solutionTemplateParameters(parameters: TemplateParameter[] = []): TemplateParameter[] {
  const names = new Set<string>();
  for (const parameter of parameters) {
    if (!parameter || typeof parameter.name !== "string" || !parameter.name.trim() || typeof parameter.type !== "string") {
      throw new Error(t("模板 parameters 中的每项需要 name 和 type"));
    }
    if (names.has(parameter.name)) throw new Error(t("模板参数重复：{name}", { name: parameter.name }));
    names.add(parameter.name);
    if (parameter.name === "name" && parameter.type !== "string") throw new Error(t("方案实例名称参数 name 必须是 string 类型"));
  }
  return [instanceNameParameter(), ...parameters.filter(parameter => parameter.name !== "name")];
}

export function validateInstanceName(values: Record<string, unknown>) {
  if (typeof values.name !== "string" || !values.name.trim()) {
    throw new Error(t("方案实例名称必须是非空文本"));
  }
}

export function initialSolutionParameters(values: Record<string, unknown> | undefined, name: string) {
  return { ...values, name: values && Object.hasOwn(values, "name") ? values.name : name };
}
