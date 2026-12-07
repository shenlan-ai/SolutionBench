import type { Page } from "@playwright/test";

export const configurationRootSelector = [
  "[data-configuration-editor]",
  ".parameter-form-list",
  ".template-metric-list",
  ".metric-variable-mappings",
  ".task-contract-editor",
  '[data-configuration-object-fields="bubble"]',
  '[data-configuration-array-fields="bubble"]',
  ".editable-field-list"
].join(",");

export const forbiddenConfigurationTableSelector = [
  "table",
  "thead",
  "tbody",
  "th",
  "td",
  '[role="table"]',
  '[role="grid"]',
  '[data-slot="table"]',
  '[data-slot^="table-"]',
  '[data-slot="search-field"]',
  '[data-slot="search-field-trigger"]',
  '[data-slot="filter-add"]',
  '[data-slot="filter-reset"]',
  '[data-slot="filter-apply"]',
  'input[type="search"]'
].join(",");

export type ConfigurationRootAudit = {
  classes: string;
  kinds: string[];
  label: string;
  bubbleCount: number;
  directBubbleCount: number;
  expectedItemCount: number | null;
  requiresItemCount: boolean;
  violations: Array<{
    tag: string;
    slot: string | null;
    className: string;
  }>;
};

export type ConfigurationSurfaceAudit = {
  rootCount: number;
  bubbleCount: number;
  roots: ConfigurationRootAudit[];
  mismatches: Array<{ root: string; expected: number; actual: number }>;
  missingCounts: string[];
  violations: Array<{
    root: string;
    tag: string;
    slot: string | null;
    className: string;
  }>;
};

export async function inspectConfigurationSurfaces(
  page: Page,
  options: { visibleOnly?: boolean } = {}
): Promise<ConfigurationSurfaceAudit> {
  return page.locator(configurationRootSelector).evaluateAll(
    (elements, auditOptions) => {
      const isVisible = (element: Element) => {
        if (element.hasAttribute("hidden")) return false;
        const rect = element.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return false;
        const style = getComputedStyle(element);
        return style.display !== "none" && style.visibility !== "hidden";
      };
      const parseItemCount = (value: string | null) => {
        if (value === null || value.trim() === "") return null;
        const count = Number(value);
        return Number.isSafeInteger(count) && count >= 0 ? count : null;
      };

      const roots = elements
        .filter(element => !auditOptions.visibleOnly || isVisible(element))
        .map((element): ConfigurationRootAudit => {
          const kinds: string[] = [];
          if (element.matches("[data-configuration-editor]")) kinds.push("configuration-editor");
          if (element.matches(".parameter-form-list")) kinds.push("parameter-form-list");
          if (element.matches(".template-metric-list")) kinds.push("template-metric-list");
          if (element.matches(".metric-variable-mappings")) kinds.push("metric-variable-mappings");
          if (element.matches(".task-contract-editor")) kinds.push("task-contract");
          if (element.matches('[data-configuration-object-fields="bubble"]')) kinds.push("object-fields");
          if (element.matches('[data-configuration-array-fields="bubble"]')) kinds.push("array-fields");
          if (element.matches(".editable-field-list")) kinds.push("editable-field-list");

          const allBubbles = element.querySelectorAll(
            ".field-list-bubble, .parameter-bubble, .template-metric-bubble, .task-contract-bubble"
          );
          const directFieldBubbles = element.querySelectorAll(
            ":scope > .field-list-bubbles > .field-list-bubble"
          );
          const directParameterBubbles = element.querySelectorAll(
            ":scope > .parameter-bubble"
          );
          const directMetricBubbles = element.querySelectorAll(
            ":scope > .template-metric-bubble"
          );
          const directContractBubbles = element.querySelectorAll(
            ":scope > .task-contract-bubble"
          );
          const directBubbleCount =
            directParameterBubbles.length +
            directMetricBubbles.length +
            directContractBubbles.length +
            directFieldBubbles.length;
          const expectedItemCount = parseItemCount(
            element.getAttribute("data-configuration-item-count")
          );
          const requiresItemCount = element.matches(
            ".parameter-form-list, .template-metric-list, .task-contract-editor, .editable-field-list"
          );
          const violations = Array.from(
            element.querySelectorAll(auditOptions.forbiddenSelector)
          ).map(node => ({
            tag: node.tagName.toLowerCase(),
            slot: node.getAttribute("data-slot"),
            className: node.getAttribute("class") ?? ""
          }));

          return {
            classes: element.getAttribute("class") ?? "",
            kinds,
            label:
              element.getAttribute("data-field-list-label") ??
              element.getAttribute("aria-label") ??
              kinds.join(" + "),
            bubbleCount: allBubbles.length,
            directBubbleCount,
            expectedItemCount,
            requiresItemCount,
            violations
          };
        });

      const mismatches: Array<{ root: string; expected: number; actual: number }> = [];
      const missingCounts = roots
        .filter(root =>
          root.requiresItemCount && root.expectedItemCount === null
        )
        .map(root => root.label);
      for (const root of roots) {
        if (root.expectedItemCount !== null && root.directBubbleCount !== root.expectedItemCount) {
          mismatches.push({
            root: root.label,
            expected: root.expectedItemCount,
            actual: root.directBubbleCount
          });
        }
      }

      return {
        rootCount: roots.length,
        bubbleCount: roots.reduce((total, root) => total + root.bubbleCount, 0),
        roots,
        mismatches,
        missingCounts,
        violations: roots.flatMap(root =>
          root.violations.map(violation => ({ root: root.label, ...violation }))
        )
      };
    },
    {
      forbiddenSelector: forbiddenConfigurationTableSelector,
      visibleOnly: options.visibleOnly ?? true
    }
  );
}
