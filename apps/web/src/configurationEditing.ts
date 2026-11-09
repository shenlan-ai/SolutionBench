import { t } from "./i18n";

export type ValueKind = "string" | "number" | "boolean" | "object" | "array" | "null";
export type ConfigurationField = {
  label?: string;
  hint?: string;
  type?: ValueKind;
  options?: string[];
  optionLabels?: Record<string, string>;
  choices?: Array<{ value: string; label: string }>;
  fields?: Record<string, ConfigurationField> | ((value: Record<string, unknown>) => Record<string, ConfigurationField>);
  item?: ConfigurationField;
  additional?: ConfigurationField;
  initial?: unknown;
  multiline?: boolean;
  width?: "compact" | "standard" | "full";
  fixed?: boolean;
  removable?: boolean;
  closed?: boolean;
  defaultExpanded?: boolean;
  readOnly?: boolean;
  displayValue?: string;
  onValueChange?: (record: Record<string, unknown>, value: unknown) => Record<string, unknown>;
};

export function valueKind(value: unknown): ValueKind {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value as ValueKind;
}

export function emptyValue(type: ValueKind): unknown {
  return { string: "", number: 0, boolean: false, object: {}, array: [], null: null }[type];
}

export function parseConfiguration(text: string, root: "object" | "array"): Record<string, unknown> | unknown[] {
  const value: unknown = JSON.parse(text);
  if (valueKind(value) !== root) throw new Error(root === "array" ? t("必须是 JSON Array") : t("必须是 JSON 对象"));
  return value as Record<string, unknown> | unknown[];
}

export function validateEditorFields(element: HTMLElement | null) {
  const configuration = element?.querySelector<HTMLElement>("[data-editor-error]");
  if (configuration) {
    const section = configuration.closest<HTMLElement>("[data-editor-section]");
    if (section?.dataset.editorSection) configuration.dispatchEvent(new CustomEvent("editor:reveal-section", { bubbles: true, detail: section.dataset.editorSection }));
    configuration.dispatchEvent(new CustomEvent("editor:reveal-disclosure", { bubbles: true }));
    const control = configuration.matches("input, textarea") ? configuration : configuration.querySelector<HTMLElement>("textarea, [role=tab][aria-selected=true]");
    if (!configuration.closest("[hidden]")) control?.focus();
    throw new Error(configuration.dataset.editorError);
  }
  const invalid = element?.querySelector<HTMLInputElement>("input:invalid, textarea:invalid");
  if (invalid) {
    const section = invalid.closest<HTMLElement>("[data-editor-section]");
    if (section?.dataset.editorSection) invalid.dispatchEvent(new CustomEvent("editor:reveal-section", { bubbles: true, detail: section.dataset.editorSection }));
    invalid.dispatchEvent(new CustomEvent("editor:reveal-disclosure", { bubbles: true }));
    if (!invalid.closest("[hidden]")) { invalid.focus(); invalid.reportValidity(); }
    throw new Error(invalid.validity.valueMissing ? invalid.dataset.requiredMessage ?? invalid.validationMessage : invalid.validationMessage);
  }
}

export function editorFieldHasError(element: HTMLElement | null, message: string) {
  return Array.from(element?.querySelectorAll<HTMLElement>("[data-editor-error]") ?? []).some(field => field.dataset.editorError === message);
}
