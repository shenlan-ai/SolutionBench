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

function rowSnapshot(rows) {
  return rows.map((row) => ({
    key: row.getAttribute("data-key"),
    selected: row.getAttribute("data-selected"),
    text: (row.textContent ?? "").trim()
  }));
}

async function setTableSearch(table, page, value) {
  const trigger = table.getByRole("button", { name: /^(搜索|Search)$/ });
  const input = page.getByRole("searchbox", { name: /^(搜索|Search)$/ });
  if (!(await input.isVisible().catch(() => false))) {
    await trigger.click();
  }
  await input.fill(value);
  await input.press("Enter");
  await page.waitForTimeout(900);
}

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
    const consoleErrors = [];
    const pageErrors = [];
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await page.goto(`${baseURL}/tasks`, { waitUntil: "domcontentloaded" });
    const table = page.locator(".resource-data-table").first();
    await table.waitFor({ timeout: 30_000 });
    await table.locator("tbody tr").first().waitFor({ timeout: 30_000 });

    await setTableSearch(table, page, "zzzz-no-task-row");
    const noResultsRows = await table.locator("tbody tr").evaluateAll(rowSnapshot);
    const noResultsVisible = await table
      .getByText(/^(没有匹配的任务|没有匹配的结果|No matching tasks|No matching results)$/)
      .isVisible()
      .catch(() => false);
    const noResultsText = (await table.innerText()).trim();
    await page.screenshot({
      path: path.join(evidenceDir, `independent-tasks-probe-no-results-${viewport.width}x${viewport.height}.png`),
      fullPage: true
    });

    const clear = table.getByRole("button", { name: /^(清除|Clear)$/ });
    if (await clear.isVisible().catch(() => false)) {
      await clear.click();
    } else {
      await table.getByRole("button", { name: /^(清除全部条件|Clear all conditions)$/ }).click();
    }
    await table.locator("tbody tr").first().waitFor();

    const firstRow = table.locator("tbody tr").first();
    const selectedKey = await firstRow.getAttribute("data-key");
    await firstRow.locator("input[type=checkbox]").focus();
    await page.keyboard.press("Space");
    await page.waitForFunction(
      () => document.querySelector(".resource-data-table tbody tr")?.getAttribute("data-selected") === "true"
    );

    await setTableSearch(table, page, "zzzz-no-selected-task-row");
    const selectedNoResultsRows = await table.locator("tbody tr").evaluateAll(rowSnapshot);
    const selectedNoResultsVisible = await table
      .getByText(/^(没有匹配的任务|没有匹配的结果|No matching tasks|No matching results)$/)
      .isVisible()
      .catch(() => false);
    const selectionText = await page.getByText(/^(已选择 1 项|1 selected)$/).count();
    await page.screenshot({
      path: path.join(
        evidenceDir,
        `independent-tasks-probe-selection-no-results-${viewport.width}x${viewport.height}.png`
      ),
      fullPage: true
    });

    observations.push({
      viewport,
      noResultsVisible,
      noResultsRows,
      noResultsText,
      selectedKey,
      selectedNoResultsVisible,
      selectedNoResultsRows,
      selectionText,
      consoleErrors,
      pageErrors
    });
    await context.close();
  }
} finally {
  await browser.close();
}

const output = path.join(evidenceDir, "independent-tasks-probe.json");
await fs.writeFile(output, JSON.stringify(observations, null, 2));
console.log(JSON.stringify({ output, observations }, null, 2));
