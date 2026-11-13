import fs from "node:fs/promises";
import path from "node:path";

import { expect, test, type Page } from "@playwright/test";

import { mockWorkspace, task } from "./fixtures";
import {
  applyTableFilter,
  clearTableConditions,
  clearTableSearch,
  openTableSearch,
  searchTable,
  tableLabels
} from "./table-controls";

const evidenceDirectory = path.resolve(
  process.cwd(),
  "../../acceptance/evidence/assets/shenlan-table-native-controls"
);

test.skip(
  !process.env.TABLE_NATIVE_CONTROLS_EVIDENCE,
  "Set TABLE_NATIVE_CONTROLS_EVIDENCE=1 to capture table migration evidence."
);

test("capture native SlTable data controls across desktop viewports", async ({ page }) => {
  test.setTimeout(180_000);
  await fs.mkdir(evidenceDirectory, { recursive: true });
  const observations: Array<Record<string, unknown>> = [];
  const labels = tableLabels["zh-CN"];
  const taskKinds = ["ocr", "tts", "asr", "text-classification"] as const;
  const items = Array.from({ length: 26 }, (_, index) => ({
    ...task,
    id: `table-task-${String(index + 1).padStart(2, "0")}`,
    name:
      index === 0
        ? "Long business task name with a deliberately repeated unbroken-token-"
            .repeat(6)
        : `Table task ${String(index + 1).padStart(2, "0")}`,
    kind: taskKinds[index % taskKinds.length]
  }));

  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.route("**/api/v1/tasks**", route =>
    route.fulfill({ json: { items } })
  );

  for (const viewport of [
    { width: 1280, height: 720 },
    { width: 1440, height: 900 },
    { width: 1920, height: 1080 }
  ]) {
    await page.setViewportSize(viewport);
    await page.emulateMedia({
      reducedMotion: viewport.width === 1280 ? "reduce" : "no-preference"
    });
    await page.goto("/tasks");

    const table = page.locator(".resource-data-table");
    const rows = table.locator("tbody tr");
    const tableRoot = table;
    const searchTrigger = table.getByRole("button", { name: labels.search, exact: true });
    await expect(rows).toHaveCount(10);
    const initialRows = await rows.count();
    await expect(tableRoot).toHaveAttribute("data-page", "1");
    const firstRowLayout = await rows.first().evaluate(row => {
      const cells = Array.from(row.querySelectorAll<HTMLElement>("td")).slice(0, 2);
      return cells.map(cell => {
        const rect = cell.getBoundingClientRect();
        const label = cell.querySelector<HTMLElement>(".resource-name-button-label");
        const control = cell.querySelector<HTMLElement>(
          '[data-slot="motion-content"] [data-slot="button-control"]'
        );
        return {
          clientWidth: cell.clientWidth,
          clientHeight: cell.clientHeight,
          left: rect.left,
          labelClientHeight: label?.clientHeight,
          labelClientWidth: label?.clientWidth,
          labelOverflow: label ? getComputedStyle(label).overflow : undefined,
          labelScrollHeight: label?.scrollHeight,
          labelWhiteSpace: label ? getComputedStyle(label).whiteSpace : undefined,
          overflowWrap: getComputedStyle(cell).overflowWrap,
          right: rect.right,
          rowHeight: row.getBoundingClientRect().height,
          scrollHeight: cell.scrollHeight,
          scrollWidth: cell.scrollWidth,
          width: rect.width,
          controlHeight: control?.getBoundingClientRect().height,
          controlOverflow: control ? getComputedStyle(control).overflow : undefined
        };
      });
    });
    await capture(page, `tasks-initial-${viewport.width}x${viewport.height}.png`);

    const search = await searchTable(table, labels, "long business task name");
    await expect(rows).toHaveCount(1);
    await capture(page, `tasks-search-${viewport.width}x${viewport.height}.png`);
    await clearTableSearch(table, labels);
    await expect(rows).toHaveCount(10);

    await applyTableFilter(table, labels, {
      value: "OCR",
      beforeApply: () => capture(page, `tasks-filter-open-${viewport.width}x${viewport.height}.png`)
    });
    await expect(rows).toHaveCount(7);
    const filteredRows = await rows.count();
    await capture(page, `tasks-filter-${viewport.width}x${viewport.height}.png`);
    await clearTableConditions(table, labels);
    await expect(rows).toHaveCount(10);

    const nameHeader = table.getByRole("columnheader", { name: "名称", exact: true });
    const nameSort = nameHeader.locator('[data-slot="table-sort"]');
    await nameSort.click();
    if ((await nameHeader.getAttribute("aria-sort")) === "ascending") {
      await capture(page, `tasks-sort-ascending-${viewport.width}x${viewport.height}.png`);
      await nameSort.click();
      await expect(nameHeader).toHaveAttribute("aria-sort", "descending");
      await capture(page, `tasks-sort-descending-${viewport.width}x${viewport.height}.png`);
    } else {
      await expect(nameHeader).toHaveAttribute("aria-sort", "descending");
      await capture(page, `tasks-sort-descending-${viewport.width}x${viewport.height}.png`);
      await nameSort.click();
      await expect(nameHeader).toHaveAttribute("aria-sort", "ascending");
      await capture(page, `tasks-sort-ascending-${viewport.width}x${viewport.height}.png`);
    }

    await page.getByRole("button", { name: "下一页", exact: true }).click();
    await expect(tableRoot).toHaveAttribute("data-page", "2");
    await capture(page, `tasks-pagination-${viewport.width}x${viewport.height}.png`);
    await page.getByRole("button", { name: "下一页", exact: true }).click();
    await expect(tableRoot).toHaveAttribute("data-page", "3");
    await searchTable(table, labels, "Table task 03");
    await expect(tableRoot).toHaveAttribute("data-page", "1");
    const pageAfterClamp = await tableRoot.getAttribute("data-page");

    await clearTableSearch(table, labels);
    const firstRow = table.locator("tbody tr").first();
    await firstRow.locator('input[type="checkbox"]').focus();
    await page.keyboard.press("Space");
    await expect(firstRow).toHaveAttribute("data-selected", "true");
    await expect(page.getByText("已选择 1 项", { exact: true })).toBeVisible();
    await searchTable(table, labels, "no matching table task");
    await expect(page.getByText("没有匹配的任务", { exact: true })).toBeVisible();
    await expect(page.getByText("已选择 1 项", { exact: true })).toBeVisible();
    const selectionPersists = await page.getByText("已选择 1 项", { exact: true }).isVisible();
    await capture(page, `tasks-selection-no-results-${viewport.width}x${viewport.height}.png`);

    await clearTableConditions(table, labels);
    await searchTrigger.click();
    const pointerInput = await openTableSearch(table, labels);
    await pointerInput.click();
    const searchForm = table.locator('[data-slot="table-search-form"]');
    const pointerFocus = await searchForm.evaluate(element => {
      const style = getComputedStyle(element);
      return {
        boxShadow: style.boxShadow,
        outline: style.outlineStyle,
        modality: document.documentElement.dataset.inputModality
      };
    });
    await capture(page, `tasks-pointer-focus-${viewport.width}x${viewport.height}.png`);
    await page.keyboard.press("Escape");

    await page.reload();
    const keyboardTrigger = page
      .locator(".resource-data-table")
      .getByRole("button", { name: labels.search, exact: true });
    await keyboardTrigger.focus();
    await page.keyboard.press("Enter");
    const keyboardInput = page.getByRole("searchbox", { name: labels.search, exact: true });
    await expect(keyboardInput).toBeFocused();
    const keyboardFocus = await page
      .locator(".resource-data-table")
      .locator('[data-slot="table-search-form"]')
      .evaluate(element => {
        const style = getComputedStyle(element);
        return {
          boxShadow: style.boxShadow,
          outline: style.outlineStyle,
          modality: document.documentElement.dataset.inputModality
        };
      });
    await capture(page, `tasks-keyboard-focus-${viewport.width}x${viewport.height}.png`);

    if (viewport.width === 1280) {
      await page.goto("/tasks");
      const reducedRow = page.locator(".resource-data-table tbody tr").first();
      await expect(reducedRow).toBeVisible();
      const reducedMotion = await reducedRow.evaluate(element => ({
        animationDuration: getComputedStyle(element).animationDuration,
        transitionDuration: getComputedStyle(element).transitionDuration,
        transform: getComputedStyle(element).transform
      }));
      await capture(page, `tasks-reduced-motion-${viewport.width}x${viewport.height}.png`);
      observations.push({
        reducedMotion,
        viewport
      });
    }

    observations.push({
      viewport,
      pageOverflow:
        (await page.evaluate(() => document.documentElement.scrollWidth)) >
        viewport.width,
      initialRows,
      filteredRows,
      pageAfterClamp,
      selectionPersists,
      ascending: "ascending",
      descending: "descending",
      pointerFocus,
      keyboardFocus,
      firstRowLayout,
      firstRowColumnsDoNotOverlap:
        firstRowLayout.length < 2 ||
        firstRowLayout[0].right <= firstRowLayout[1].left + 1,
      tableScroll:
        await table.locator('[data-slot="table-scroller"]').evaluate(element => ({
          clientWidth: element.clientWidth,
          scrollWidth: element.scrollWidth
        }))
    });
  }

  await fs.writeFile(
    path.join(evidenceDirectory, "observations.json"),
    `${JSON.stringify(observations, null, 2)}\n`
  );
});

async function capture(page: Page, name: string) {
  await page.waitForTimeout(1_100);
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .map(animation => animation.finished.catch(() => undefined))
    );
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    )
  ).toBe(true);
  await page.screenshot({
    path: path.join(evidenceDirectory, name),
    fullPage: true
  });
}
