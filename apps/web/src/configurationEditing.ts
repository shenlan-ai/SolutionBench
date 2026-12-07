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
  step?: number;
  formatOptions?: Intl.NumberFormatOptions;
  fixed?: boolean;
  removable?: boolean;
  closed?: boolean;
  defaultExpanded?: boolean;
  readOnly?: boolean;
  displayValue?: string;
  presentation?: "form" | "schema" | "contract";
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
    const control = configuration.matches("input, textarea")
      ? configuration
      : configuration.querySelector<HTMLElement>(
          'input, textarea, [role=tab][aria-selected="true"]'
        );
    if (!configuration.closest("[hidden]")) control?.focus();
    throw new Error(configuration.dataset.editorError);
  }
  const invalid = element?.querySelector<HTMLInputElement>(
    'input:invalid, textarea:invalid, input[aria-invalid="true"], textarea[aria-invalid="true"]'
  );
  if (invalid) {
    const section = invalid.closest<HTMLElement>("[data-editor-section]");
    if (section?.dataset.editorSection) invalid.dispatchEvent(new CustomEvent("editor:reveal-section", { bubbles: true, detail: section.dataset.editorSection }));
    invalid.dispatchEvent(new CustomEvent("editor:reveal-disclosure", { bubbles: true }));
    if (!invalid.closest("[hidden]")) { invalid.focus(); invalid.reportValidity(); }
    const usesRequiredMessage = invalid.validity.valueMissing || invalid.validity.patternMismatch;
    const describedMessage = invalid
      .getAttribute("aria-describedby")
      ?.split(/\s+/)
      .map(id => document.getElementById(id)?.textContent?.trim())
      .filter(Boolean)
      .join(" ");
    throw new Error(
      usesRequiredMessage
        ? invalid.dataset.requiredMessage ?? invalid.validationMessage
        : invalid.validationMessage || describedMessage || t("请修正标记的字段。")
    );
  }
}

export function editorFieldHasError(element: HTMLElement | null, message: string) {
  const normalized = message.trim();
  const marked = Array.from(
    element?.querySelectorAll<HTMLElement>("[data-editor-error]") ?? []
  ).some(field => field.dataset.editorError?.trim() === normalized);
  if (marked) return true;

  const invalid = element?.querySelector<HTMLInputElement>(
    'input:invalid, textarea:invalid, input[aria-invalid="true"], textarea[aria-invalid="true"]'
  );
  if (!invalid) return false;
  const field = invalid.closest<HTMLElement>(
    '[data-slot="input"], [data-slot="textarea"], [data-slot="select"]'
  );
  if (field?.querySelector('[role="alert"]')) return true;
  const describedError = invalid
    .getAttribute("aria-describedby")
    ?.split(/\s+/)
    .map(id => document.getElementById(id))
    .find(node => node && !node.closest("[hidden]") && node.textContent?.trim() === normalized);

  return Boolean(describedError);
}
