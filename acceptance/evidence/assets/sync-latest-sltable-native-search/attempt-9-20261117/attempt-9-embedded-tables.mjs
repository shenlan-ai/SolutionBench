import { createRequire } from "node:module";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(
  "file:///D:/MyProject/shenlan-ai/SolutionBench/apps/web/package.json"
);
const { chromium } = require("@playwright/test");

const evidenceDirectory = path.dirname(fileURLToPath(import.meta.url));
const webBaseURL = "http://127.0.0.1:5173";
const apiBaseURL = "http://127.0.0.1:8080/api/v1";
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  locale: "zh-CN",
  colorScheme: "light"
});
await context.addInitScript(() => {
  localStorage.setItem("solutionbench.language", "zh-CN");
});

const page = await context.newPage();
const report = {};
try {
  const tasks = await fetchJSON(`${apiBaseURL}/tasks?page=1&page_size=1`);
  const taskID = tasks.items?.[0]?.id;
  if (taskID) {
    await page.goto(`${webBaseURL}/tasks/${encodeURIComponent(taskID)}`, {
      waitUntil: "domcontentloaded"
    });
    const dialog = page.locator("[role=dialog]");
    await dialog.waitFor({ state: "visible" });
    await dialog.locator('[data-editor-target="contract"] button').click();
    await page.waitForTimeout(500);
    await settleAnimations(page);
    report.taskContract = await inspectVisibleTables(page, dialog);
    await page.screenshot({
      path: path.join(evidenceDirectory, "task-editor-data-contract-1440x900.png"),
      fullPage: true
    });

    const inlineEdit = dialog.locator(".field-list-name [data-slot=inline-edit] button").first();
    if (await inlineEdit.isVisible().catch(() => false)) {
      await inlineEdit.click();
      await page.waitForTimeout(180);
      report.taskContract.inlineEdit = await dialog
        .locator("[data-slot=inline-edit]")
        .first()
        .evaluate(element => ({
          inputCount: element.querySelectorAll("input").length,
          moduleName: element.getAttribute("data-module-name"),
          state: element.getAttribute("data-state")
        }));
      await page.screenshot({
        path: path.join(evidenceDirectory, "task-editor-inline-edit-1440x900.png"),
        fullPage: true
      });
    }
  }

  const datasets = await fetchJSON(`${apiBaseURL}/datasets?page=1&page_size=1`);
  const datasetID = datasets.items?.[0]?.id;
  if (datasetID) {
    await page.goto(`${webBaseURL}/datasets/${encodeURIComponent(datasetID)}`, {
      waitUntil: "domcontentloaded"
    });
    const dialog = page.locator("[role=dialog]");
    await dialog.waitFor({ state: "visible" });
    const versionsTab = dialog.getByRole("tab", {
      name: /\u6570\u636e\u7248\u672c/
    });
    if (await versionsTab.isVisible().catch(() => false)) {
      await versionsTab.click();
      await page.waitForTimeout(500);
      await settleAnimations(page);
      report.datasetVersions = await inspectVisibleTables(page, dialog);
      await page.screenshot({
        path: path.join(evidenceDirectory, "dataset-editor-data-versions-1440x900.png"),
        fullPage: true
      });
    }
  }
} finally {
  await fs.writeFile(
    path.join(evidenceDirectory, "attempt-9-embedded-tables.json"),
    `${JSON.stringify(report, null, 2)}\n`,
    "utf8"
  );
  await context.close();
  await browser.close();
}

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

async function settleAnimations(page) {
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .map(animation => animation.finished.catch(() => undefined))
    );
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function inspectVisibleTables(page, dialog) {
  return dialog.evaluate(element => {
    const visible = target => {
      const box = target.getBoundingClientRect();
      const style = getComputedStyle(target);
      return box.width > 1 && box.height > 1 && style.visibility !== "hidden";
    };
    const tables = Array.from(element.querySelectorAll(".resource-data-table")).filter(
      visible
    );
    return {
      documentGeometry: {
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth
      },
      tableCount: tables.length,
      tables: tables.map(table => {
        const owned = selector =>
          Array.from(table.querySelectorAll(selector)).filter(
            node => node.closest(".resource-data-table") === table
          );
        const scroller = owned(
          '[data-slot="table-scroller"], [data-slot="table-scroll-container"]'
        )[0];
        return {
          checkboxIndicatorCount: owned('[data-slot="checkbox-indicator"]').length,
          filterTriggerCount: owned('[data-slot="table-filter-trigger"]').length,
          height: table.getBoundingClientRect().height,
          legacySearchSlotCount: owned(
            '[data-slot="table-search-form"], [data-slot="table-search-trigger"]'
          ).length,
          searchRootCount: owned('[data-slot="table-search"]').length,
          sortCount: owned('[data-slot="table-sort"]').length,
          toolbarCount: owned('[data-slot="table-toolbar"]').length,
          width: table.getBoundingClientRect().width,
          scroller: scroller
            ? {
                clientWidth: scroller.clientWidth,
                scrollWidth: scroller.scrollWidth
              }
            : null
        };
      })
    };
  });
}
