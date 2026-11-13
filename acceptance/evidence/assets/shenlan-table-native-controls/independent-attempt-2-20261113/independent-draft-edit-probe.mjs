import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const evidenceDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(evidenceDir, "../../../../../");
const require = createRequire(path.join(root, "apps/web/package.json"));
const { chromium } = require("@playwright/test");

const baseURL = "http://127.0.0.1:4188";
const viewports = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
];
const observations = [];

const browser = await chromium.launch({ headless: true });
try {
  for (const viewport of viewports) {
    const context = await browser.newContext({
      viewport,
      locale: "zh-CN",
      timezoneId: "Asia/Shanghai"
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      window.localStorage.setItem("solutionbench.language", "zh-CN");
    });
    page.on("console", message => {
      if (message.type() === "error") observations.push({
        viewport,
        type: "console-error",
        text: message.text()
      });
    });
    page.on("pageerror", error => observations.push({
      viewport,
      type: "page-error",
      text: error.message
    }));

    await page.goto(`${baseURL}/evaluation-templates/classification-evaluation%403`, {
      waitUntil: "domcontentloaded"
    });
    const drawer = page.getByRole("dialog").filter({
      has: page.getByRole("heading", { name: "编辑评测模板", exact: true })
    });
    await drawer.waitFor({ timeout: 30_000 });
    await drawer.locator('[data-editor-target="metrics"] button').click();

    const list = drawer.locator(".template-metric-list");
    const rows = list.locator("tbody tr");
    const dataRows = list.locator("tbody tr[data-key]");
    const nameInputs = list.locator(".field-list-name input");
    await rows.first().waitFor({ timeout: 30_000 });
    await page.waitForTimeout(900);
    const initialRows = await rows.count();
    const initialDrafts = await list.locator(".field-list-draft").count();

    const beforeAddSearch = await openTableSearch(page, list, "搜索");
    await beforeAddSearch.fill("no-match-before-add");
    await beforeAddSearch.press("Enter");
    await page.waitForTimeout(450);
    const rowsAfterBeforeAddSearch = await dataRows.count();
    const noResultsBeforeAdd = await list.getByText("没有匹配的字段", { exact: true }).isVisible().catch(() => false);
    const clearBeforeAdd = list.getByRole("button", { name: "清除", exact: true });
    if (await clearBeforeAdd.isVisible().catch(() => false)) await clearBeforeAdd.click();
    await page.waitForTimeout(350);
    const rowsAfterBeforeAddClear = await dataRows.count();

    await list.getByRole("button", { name: "添加指标", exact: true }).click();
    await page.waitForTimeout(450);
    const rowsAfterAdd = await dataRows.count();
    const draftsAfterAdd = await list.locator(".field-list-draft").count();
    const addedRow = rows.last();
    const addedRowKey = await addedRow.getAttribute("data-key");
    const addedName = nameInputs.last();
    const addedInputHandle = await addedName.elementHandle();
    await addedName.fill("zzzz-unsaved-local-name");
    const valueBeforeSearch = await addedName.inputValue();

    const afterAddSearch = await openTableSearch(page, list, "搜索");
    await afterAddSearch.fill("zzzz-no-saved-metric");
    await afterAddSearch.press("Enter");
    await page.waitForTimeout(650);
    const rowsAfterSearch = await dataRows.count();
    const draftsAfterSearch = await list.locator(".field-list-draft").count();
    const addedRowMountedAfterSearch =
      (await list.locator(`tbody tr[data-key="${addedRowKey}"]`).count()) > 0;
    const addedInputMountedAfterSearch =
      addedInputHandle ? await addedInputHandle.evaluate(element => element.isConnected).catch(() => false) : false;
    const valueAfterSearch = await addedName.inputValue().catch(() => "");
    const noResultsAfterSearch = await list.getByText("没有匹配的字段", { exact: true }).isVisible().catch(() => false);
    const filteredBeforeDraftProbe = await list.getByText("筛选条件", { exact: true }).count();

    const filterTrigger = list.getByRole("button", { name: /^筛选条件/ }).first();
    let filterResult = { attempted: false };
    try {
      await filterTrigger.click();
      const dialog = page.locator('[role="dialog"]:has([data-slot="table-filter-draft"])');
      await dialog.waitFor({ state: "visible", timeout: 10_000 });
      const fieldTrigger = dialog.locator('[data-slot="filter-field"] [data-slot="select-trigger"]').first();
      await fieldTrigger.click();
      await page.getByRole("option", { name: "字段状态", exact: true }).click();
      const valueTrigger = dialog.locator('[data-slot="filter-value"] [data-slot="select-trigger"]').first();
      await valueTrigger.click();
      await page.getByRole("option", { name: "草稿", exact: true }).click();
      await dialog.locator('[data-slot="filter-add"]').click();
      await dialog.locator('[data-slot="table-filter-apply"]').click();
      await dialog.waitFor({ state: "hidden" });
      await page.waitForTimeout(550);
      filterResult = {
        attempted: true,
        rowsAfterFilter: await dataRows.count(),
        draftsAfterFilter: await list.locator(".field-list-draft").count()
      };
    } catch (error) {
      filterResult = { attempted: true, error: String(error) };
    }

    const pageMetrics = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      noPageOverflow: document.documentElement.scrollWidth <= document.documentElement.clientWidth
    }));
    const screenshot = path.join(
      evidenceDir,
      `independent-draft-edit-after-search-${viewport.width}x${viewport.height}.png`
    );
    await page.screenshot({ path: screenshot, fullPage: true });

    observations.push({
      viewport,
      initialRows,
      initialDrafts,
      beforeAddSearch: {
        rowsAfterSearch: rowsAfterBeforeAddSearch,
        noResults: noResultsBeforeAdd,
        rowsAfterClear: rowsAfterBeforeAddClear
      },
      add: {
        rowsAfterAdd,
        draftsAfterAdd,
        addedRowKey,
        valueBeforeSearch
      },
      afterSearch: {
        rowsAfterSearch,
        draftsAfterSearch,
        addedRowMountedAfterSearch,
        addedInputMountedAfterSearch,
        valueAfterSearch,
        noResults: noResultsAfterSearch,
        filteredBeforeDraftProbe
      },
      filterResult,
      pageMetrics,
      screenshot
    });
    await context.close();
  }
} finally {
  await browser.close();
}

const output = path.join(evidenceDir, "independent-draft-edit-probe.json");
await fs.writeFile(output, JSON.stringify(observations, null, 2));
console.log(JSON.stringify({ output, observations }, null, 2));

async function openTableSearch(page, list, label) {
  const trigger = list.getByRole("button", { name: label, exact: true });
  await trigger.click();
  const input = page.getByRole("searchbox", { name: label, exact: true });
  await input.waitFor({ timeout: 10_000 });
  return input;
}
