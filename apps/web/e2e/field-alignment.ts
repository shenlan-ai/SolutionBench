import { expect, type Locator } from "@playwright/test";

export type SameRowField = {
  label: string;
  labelTop: number;
  labelBottom: number;
  controlTop: number;
  controlHeight: number;
  controlKind: string;
  multiline: boolean;
};

export type SameRowFieldGroup = {
  fields: SameRowField[];
  labelTopDelta: number;
  controlTopDelta: number;
  controlHeightDelta: number;
};

const labelSelector = [
  '[data-slot="field-label"]',
  '[data-slot="select-label"]',
  '[data-slot="combobox"] > label',
  '[data-slot="number-field"] > label',
  '[data-slot="date-picker"] > span[class*="_label_"]',
  ".field-control > span:first-child"
].join(",");

const fieldRootSelector = [
  '[data-slot="field"]',
  '[data-slot="combobox"]',
  '[data-slot="number-field"]',
  '[data-slot="date-picker"]',
  '[data-slot="select"]',
  '[data-slot="textarea"]',
  ".field-control"
].join(",");

const controlSelector = [
  '[data-slot="input-surface"]',
  '[data-slot="select-surface"]',
  '[data-slot="select-trigger"]',
  '[data-slot="combobox-surface"]',
  '[data-slot="date-picker-surface"]',
  '[data-slot="number-field-surface"]',
  '[data-slot="textarea-surface"]',
  "textarea",
  'input:not([type="checkbox"]):not([type="radio"]):not([type="file"])',
  'button[role="combobox"]'
].join(",");

export async function collectSameRowFieldAlignment(scope: Locator) {
  return scope.locator(labelSelector).evaluateAll((labels, selectors) => {
    const fields = labels.flatMap((node) => {
      const label = node as HTMLElement;
      if (!label.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return [];
      const labelRect = label.getBoundingClientRect();
      if (labelRect.width < 4 || labelRect.height < 4) return [];
      const root = label.closest<HTMLElement>(selectors.fieldRoot);
      if (!root) return [];
      const control = root.querySelector<HTMLElement>(selectors.control);
      if (!control || !control.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
        return [];
      }
      const controlRect = control.getBoundingClientRect();
      if (controlRect.width < 8 || controlRect.height < 8) return [];
      return [{
        label: (label.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 80),
        labelTop: labelRect.top,
        labelBottom: labelRect.bottom,
        controlTop: controlRect.top,
        controlHeight: controlRect.height,
        controlKind:
          control.getAttribute("data-slot") ?? control.tagName.toLowerCase(),
        multiline: control.tagName === "TEXTAREA"
      }];
    });

    fields.sort((left, right) => left.labelTop - right.labelTop || left.label.localeCompare(right.label));
    const rows: (typeof fields)[] = [];
    for (const field of fields) {
      const row = rows.find((candidate) => {
        const rowTop = Math.min(...candidate.map((item) => item.labelTop));
        const rowBottom = Math.max(...candidate.map((item) => item.labelBottom));
        return field.labelTop < rowBottom && field.labelBottom > rowTop;
      });
      if (row) row.push(field);
      else rows.push([field]);
    }

    const spread = (values: number[]) =>
      values.length > 1 ? Math.max(...values) - Math.min(...values) : 0;
    return rows
      .filter((row) => row.length > 1)
      .map((row) => ({
        fields: row,
        labelTopDelta: spread(row.map((field) => field.labelTop)),
        controlTopDelta: spread(row.map((field) => field.controlTop)),
        controlHeightDelta: spread(
          row.filter((field) => !field.multiline).map((field) => field.controlHeight)
        )
      }));
  }, { fieldRoot: fieldRootSelector, control: controlSelector });
}

export async function expectSameRowFieldAlignment(scope: Locator) {
  const rows = await collectSameRowFieldAlignment(scope);
  const violations = rows.filter(
    (row) =>
      row.labelTopDelta > 1 ||
      row.controlTopDelta > 1 ||
      row.controlHeightDelta > 1
  );
  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
}
