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
const kinds = ["ocr", "tts", "asr", "text-classification"];
const tasks = Array.from({ length: 26 }, (_, index) => ({
  id: `filter-task-${index + 1}`,
  name: `Filter task ${String(index + 1).padStart(2, "0")}`,
  version: String((index % 3) + 1),
  kind: kinds[index % kinds.length],
  labels: ["filter-probe"],
  input_schema: { type: "object", properties: { text: { type: "string" } } },
  output_schema: { type: "object", properties: { label: { type: "string" } } },
  reference_schema: { type: "object", properties: { label: { type: "string" } } },
  asset_schema: {},
  created_at: "2026-11-13T00:00:00Z"
}));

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
    await page.route("**/api/v1/tasks", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: tasks })
      })
    );

    await page.goto(`${baseURL}/tasks`, { waitUntil: "domcontentloaded" });
    const table = page.locator(".resource-data-table").first();
    await table.waitFor({ timeout: 30_000 });
    await table.locator("tbody tr").first().waitFor({ timeout: 30_000 });

    await table.getByRole("button", { name: /^筛选条件/ }).click();
    const dialog = page.locator('[role="dialog"]:has([data-slot="table-filter-draft"])');
    await dialog.waitFor();
    const fieldTrigger = dialog.locator('[data-slot="filter-field"] [data-slot="select-trigger"]');
    await fieldTrigger.click();
    await page.getByRole("option", { name: "任务类型", exact: true }).click();
    const operatorTrigger = dialog.locator('[data-slot="filter-operator"] [data-slot="select-trigger"]');
    if (await operatorTrigger.isVisible().catch(() => false)) {
      await operatorTrigger.click();
      await page.getByRole("option", { name: "等于", exact: true }).click();
    }
    const valueTrigger = dialog.locator('[data-slot="filter-value"] [data-slot="select-trigger"]');
    await valueTrigger.click();
    await page.getByRole("option", { name: "OCR", exact: true }).click();
    await dialog.locator('[data-slot="filter-add"]').click();
    await dialog.locator('[data-slot="table-filter-apply"]').click();
    await dialog.waitFor({ state: "hidden" });
    await page.waitForTimeout(900);

    const filteredRows = await table.locator("tbody tr").evaluateAll((rows) =>
      rows
        .map((row) => ({
          key: row.getAttribute("data-key"),
          text: (row.textContent ?? "").trim()
        }))
        .filter((row) => !row.text.includes("没有匹配"))
    );
    const filterText = (await table.innerText()).trim();
    const clear = page.getByRole("button", { name: "清除全部条件", exact: true });
    if (await clear.isVisible().catch(() => false)) {
      await clear.click();
    } else {
      await table.getByRole("button", { name: /^筛选条件/ }).click();
      await dialog.waitFor();
      await dialog.locator('[data-slot="table-filter-clear"]').click();
    }
    await page.waitForTimeout(500);
    const rowsAfterClear = await table.locator("tbody tr").count();

    const nameHeader = table.getByRole("columnheader", { name: "名称", exact: true });
    await nameHeader.locator('[data-slot="table-sort"]').click();
    await page.waitForTimeout(250);
    const firstSort = await nameHeader.getAttribute("aria-sort");
    await nameHeader.locator('[data-slot="table-sort"]').click();
    await page.waitForTimeout(250);
    const secondSort = await nameHeader.getAttribute("aria-sort");
    await page.screenshot({
      path: path.join(evidenceDir, `independent-tasks-filter-sort-${viewport.width}x${viewport.height}.png`),
      fullPage: true
    });

    observations.push({
      viewport,
      filteredRows,
      filterText,
      rowsAfterClear,
      sorts: [firstSort, secondSort]
    });
    await context.close();
  }
} finally {
  await browser.close();
}

const output = path.join(evidenceDir, "independent-tasks-filter-probe.json");
await fs.writeFile(output, JSON.stringify(observations, null, 2));
console.log(JSON.stringify({ output, observations }, null, 2));
