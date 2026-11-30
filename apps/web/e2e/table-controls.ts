import { expect, type Locator } from "@playwright/test";

type TableLabels = {
  search: string;
  clearSearch: string;
  filters: string;
  field: string;
  operator: string;
  value: string;
  applyFilter: string;
  applyFilters: string;
  clearFilters: string;
  clearFilter: string;
  clearConditions: string;
};

export const tableLabels = {
  "zh-CN": {
    search: "搜索",
    clearSearch: "清除",
    filters: "筛选条件",
    field: "字段",
    operator: "操作符",
    value: "值",
    applyFilter: "应用筛选",
    applyFilters: "应用筛选",
    clearFilters: "清除筛选条件",
    clearFilter: "清除筛选",
    clearConditions: "清除全部条件"
  },
  en: {
    search: "Search",
    clearSearch: "Clear",
    filters: "Filters",
    field: "Field",
    operator: "Operator",
    value: "Value",
    applyFilter: "Apply filter",
    applyFilters: "Apply filters",
    clearFilters: "Clear filters",
    clearFilter: "Clear filters",
    clearConditions: "Clear all conditions"
  }
} as const satisfies Record<"zh-CN" | "en", TableLabels>;

export async function openTableSearch(table: Locator, labels: TableLabels) {
  const input = table.getByRole("searchbox", { name: labels.search, exact: true });
  if (!(await input.isVisible().catch(() => false))) {
    await table.getByRole("button", { name: labels.search, exact: true }).click();
  }
  await expect(input).toBeVisible();
  return input;
}

export async function searchTable(table: Locator, labels: TableLabels, query: string) {
  const input = await openTableSearch(table, labels);
  await input.fill(query);
  await input.press("Enter");
  return input;
}

export async function clearTableSearch(table: Locator, labels: TableLabels) {
  const clear = table.getByRole("button", { name: labels.clearSearch, exact: true });
  if (await clear.isVisible().catch(() => false)) {
    await clear.click();
    return;
  }
  const input = await openTableSearch(table, labels);
  await input.fill("");
  await input.press("Enter");
}

export async function applyTableFilter(
  table: Locator,
  labels: TableLabels,
  options: {
    field?: string;
    value?: string;
    beforeApply?: () => Promise<void>;
  } = {}
) {
  await table
    .getByRole("button", { name: new RegExp(`^${escapeRegExp(labels.filters)}`) })
    .click();
  const dialog = table.page().locator('[role="dialog"]:has([data-slot="table-filter-draft"])');
  await expect(dialog).toBeVisible();

  const fieldTrigger = dialog.locator('[data-slot="filter-field"] [data-slot="select-trigger"]');
  await fieldTrigger.click();
  if (options.field) {
    await table.page().getByRole("option", { name: options.field, exact: true }).click();
  } else {
    await table.page().getByRole("option").first().click();
  }
  if (options.value) {
    const selectTrigger = dialog.locator(
      '[data-slot="filter-value"] [data-slot="select-trigger"]'
    );
    if (await selectTrigger.isVisible().catch(() => false)) {
      await selectTrigger.click();
      await table.page().getByRole("option", { name: options.value, exact: true }).click();
    } else {
      await dialog.locator('[data-slot="filter-value"] input').fill(options.value);
    }
  }

  await options.beforeApply?.();
  if ((await dialog.locator('[data-slot="filter-condition-row"]').count()) === 0) {
    await dialog.locator('[data-slot="filter-add"]').click();
  }
  await dialog.getByRole('button', { name: labels.applyFilters, exact: true }).click();
  await expect(dialog).toBeHidden();
}

export async function clearTableConditions(table: Locator, labels: TableLabels) {
  const clear = table.getByRole("button", { name: labels.clearConditions, exact: true });
  if (await clear.isVisible().catch(() => false)) {
    await clear.click();
    return;
  }
  await table
    .getByRole("button", { name: new RegExp(`^${escapeRegExp(labels.filters)}`) })
    .click();
  const dialog = table.page().locator('[role="dialog"]:has([data-slot="table-filter-draft"])');
  await dialog.getByRole('button', { name: labels.clearFilter, exact: true }).click();
  await dialog.getByRole('button', { name: labels.applyFilters, exact: true }).click();
  await expect(dialog).toBeHidden();
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
