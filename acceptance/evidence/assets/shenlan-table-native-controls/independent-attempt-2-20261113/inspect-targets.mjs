import { createRequire } from "node:module";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const evidenceDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(evidenceDir, "../../../../../");
const require = createRequire(path.join(root, "apps/web/package.json"));
const { chromium } = require("@playwright/test");

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  locale: "zh-CN",
  timezoneId: "Asia/Shanghai"
});
const page = await context.newPage();
await page.addInitScript(() => localStorage.setItem("solutionbench.language", "zh-CN"));
await page.route("**/api/v1/**", proxyAPI);

const output = {};

try {
  await page.goto("http://127.0.0.1:4188/tasks", { waitUntil: "domcontentloaded" });
  await page.locator(".resource-data-table tbody tr").first().waitFor({ timeout: 30_000 });
  const taskTable = page.locator(".resource-data-table").first();
  await taskTable.getByRole("button", { name: /^筛选条件/ }).click();
  const filterDialog = page.locator('[role="dialog"]:has([data-slot="table-filter-draft"])');
  await filterDialog.waitFor();
  output.taskFilterBefore = {
    text: await filterDialog.innerText(),
    buttonTexts: await filterDialog.getByRole("button").allTextContents(),
    selectTriggers: await filterDialog.locator('[data-slot="select-trigger"]').count(),
    inputs: await filterDialog.locator("input").count(),
    options: await page.getByRole("option").allTextContents()
  };
  await filterDialog.locator('[data-slot="filter-field"] [data-slot="select-trigger"]').click();
  await page.waitForTimeout(500);
  output.taskFilterAfterFieldClick = {
    visibleOptions: await page.getByRole("option").evaluateAll((nodes) =>
      nodes
        .filter((node) => node.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))
        .map((node) => ({
          text: node.textContent?.trim(),
          html: node.outerHTML.slice(0, 400)
        }))
    ),
    dialogs: await page.getByRole("dialog").count(),
    bodyTextTail: (await page.locator("body").innerText()).slice(-2000)
  };
  await page.screenshot({ path: path.join(evidenceDir, "independent-inspect-task-filter.png"), fullPage: true });
  await page.keyboard.press("Escape");

  await page.goto("http://127.0.0.1:4188/runs/run_95620f13395424539bfea00ff7dcd65a", {
    waitUntil: "domcontentloaded"
  });
  await page.locator(".detail-drawer").first().waitFor({ timeout: 30_000 });
  await page.getByRole("tab", { name: "个案结果", exact: true }).click();
  const resultsTable = page.locator(".case-results-table .resource-data-table");
  await resultsTable.locator("tbody tr").first().waitFor({ timeout: 30_000 });
  output.runResultsBeforeOpen = {
    rows: await resultsTable.locator("tbody tr").count(),
    openerCount: await resultsTable.locator(".resource-name-button").count(),
    openerHtml: await resultsTable.locator(".resource-name-button").first().evaluate((node) => node.outerHTML),
    buttons: await resultsTable.locator("tbody tr").first().getByRole("button").evaluateAll((nodes) =>
      nodes.map((node) => ({
        text: node.textContent?.trim(),
        label: node.getAttribute("aria-label"),
        slot: node.getAttribute("data-slot"),
        className: node.className
      }))
    )
  };
  await resultsTable.locator(".resource-name-button").first().click();
  await page.waitForTimeout(1500);
  output.runResultsAfterOpen = {
    dialogs: await page.locator('[role="dialog"]').evaluateAll((nodes) =>
      nodes.map((node) => ({
        className: node.className,
        text: node.textContent?.trim().slice(0, 1000)
      }))
    ),
    caseDrawerCount: await page.locator(".case-detail-drawer").count(),
    bodyTextTail: (await page.locator("body").innerText()).slice(-2500)
  };
  await page.screenshot({ path: path.join(evidenceDir, "independent-inspect-run-result-detail.png"), fullPage: true });

  await page.goto("http://127.0.0.1:4188/plans/gpt-channel-cutoff-date-20261022-single-question", {
    waitUntil: "domcontentloaded"
  });
  await page.waitForTimeout(8000);
  output.planPage = {
    url: page.url(),
    headings: await page.getByRole("heading").allTextContents(),
    tableCount: await page.locator(".resource-data-table").count(),
    rowCounts: await page.locator(".resource-data-table tbody").evaluateAll((nodes) =>
      nodes.map((node) => node.querySelectorAll("tr").length)
    ),
    decisionTextCount: await page.getByText("决策证据", { exact: true }).count(),
    bodyText: (await page.locator("body").innerText()).slice(-5000)
  };
  await page.screenshot({ path: path.join(evidenceDir, "independent-inspect-decision.png"), fullPage: true });

  await page.goto("http://127.0.0.1:4188/evaluation-templates/classification-evaluation%403", {
    waitUntil: "domcontentloaded"
  });
  const drawer = page.getByRole("dialog").filter({
    has: page.getByRole("heading", { name: "编辑评测模板", exact: true })
  });
  await drawer.waitFor({ timeout: 30_000 });
  await drawer.locator('[data-editor-target="metrics"] button').click();
  const list = drawer.locator(".template-metric-list");
  await list.locator("tbody tr").first().waitFor({ timeout: 20_000 });
  const before = await list.locator("tbody tr").evaluateAll((nodes) =>
    nodes.map((node) => ({
      className: node.className,
      key: node.getAttribute("data-key"),
      text: node.textContent?.trim().slice(0, 200)
    }))
  );
  await list.getByRole("button", { name: "添加指标", exact: true }).click();
  await page.waitForTimeout(500);
  const after = await list.locator("tbody tr").evaluateAll((nodes) =>
    nodes.map((node) => ({
      className: node.className,
      key: node.getAttribute("data-key"),
      text: node.textContent?.trim().slice(0, 200)
    }))
  );
  output.structuredBefore = before;
  output.structuredAfter = after;
  output.structuredDraft = await list.locator(".field-list-draft").evaluateAll((nodes) =>
    nodes.map((node) => ({
      tag: node.tagName,
      className: node.className,
      text: node.textContent?.trim().slice(0, 200)
    }))
  );
} catch (error) {
  output.error = String(error?.stack ?? error);
} finally {
  await fs.writeFile(
    path.join(evidenceDir, "independent-inspect-dom.json"),
    `${JSON.stringify(output, null, 2)}\n`
  );
  await browser.close();
}

console.log(JSON.stringify(output, null, 2));

async function proxyAPI(route) {
  const request = route.request();
  const url = new URL(request.url());
  if (url.pathname.endsWith("/events")) {
    return route.fulfill({ status: 200, contentType: "text/event-stream", body: "" });
  }
  const headers = {};
  for (const [key, value] of Object.entries(request.headers())) {
    if (!["host", "content-length", "connection", "accept-encoding"].includes(key)) headers[key] = value;
  }
  const response = await fetch(`http://127.0.0.1:8080${url.pathname}${url.search}`, {
    method: request.method(),
    headers,
    body: ["GET", "HEAD"].includes(request.method()) ? undefined : request.postDataBuffer()
  });
  const responseHeaders = {};
  response.headers.forEach((value, key) => {
    if (!["content-encoding", "content-length", "transfer-encoding", "connection"].includes(key)) {
      responseHeaders[key] = value;
    }
  });
  await route.fulfill({
    status: response.status,
    headers: responseHeaders,
    body: Buffer.from(await response.arrayBuffer())
  });
}
