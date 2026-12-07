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
    await rows.first().waitFor({ timeout: 30_000 });
    const initialRows = await rows.count();
    const initialDraftRows = await list.locator(".field-list-draft").count();

    await list.getByRole("button", { name: "添加指标", exact: true }).click();
    await page.waitForTimeout(400);
    const rowsAfterAdd = await rows.count();
    const draftsAfterAdd = await list.locator(".field-list-draft").count();
    const addedRow = rows.last();
    const addedRowKey = await addedRow.getAttribute("data-key");
    const addedRowText = (await addedRow.innerText()).trim();
    await page.screenshot({
      path: path.join(
        evidenceDir,
        `independent-structured-draft-before-search-${viewport.width}x${viewport.height}.png`
      ),
      fullPage: true
    });

    await list.getByRole("button", { name: "搜索", exact: true }).click();
    const search = page.getByRole("searchbox", { name: "搜索", exact: true });
    await search.fill("zzzz-no-saved-metric");
    await search.press("Enter");
    await page.waitForTimeout(700);
    const rowsAfterSearch = await rows.count();
    const draftsAfterSearch = await list.locator(".field-list-draft").count();
    const addedRowMountedAfterSearch =
      (await list.locator(`tbody tr[data-key="${addedRowKey}"]`).count()) > 0;
    const noResultsText = (await list.innerText()).trim();
    await page.screenshot({
      path: path.join(
        evidenceDir,
        `independent-structured-draft-after-search-${viewport.width}x${viewport.height}.png`
      ),
      fullPage: true
    });

    observations.push({
      viewport,
      initialRows,
      initialDraftRows,
      rowsAfterAdd,
      draftsAfterAdd,
      addedRowKey,
      addedRowText,
      rowsAfterSearch,
      draftsAfterSearch,
      addedRowMountedAfterSearch,
      noResultsText
    });
    await context.close();
  }
} finally {
  await browser.close();
}

const output = path.join(evidenceDir, "independent-structured-draft-probe.json");
await fs.writeFile(output, JSON.stringify(observations, null, 2));
console.log(JSON.stringify({ output, observations }, null, 2));
