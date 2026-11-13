import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const evidenceDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(evidenceDir, "../../../../../");
const require = createRequire(path.join(root, "apps/web/package.json"));
const { chromium } = require("@playwright/test");

const baseURL = "http://127.0.0.1:4188";
const selectedRunID = "run_95620f13395424539bfea00ff7dcd65a";
const decisionPlanID = "gpt-channel-cutoff-date-20261022-single-question";
const viewport = { width: 1280, height: 720 };
const observations = [];
let page;

const nativeAuditDataset = {
  id: "data-long",
  name: "Native semantics dataset",
  description: "Native table semantic audit",
  created_at: "2026-11-13T00:00:00Z"
};
const nativeAuditDatasetVersion = {
  id: "version-native-audit",
  dataset_id: nativeAuditDataset.id,
  version: 2,
  case_count: 3,
  status: "confirmed",
  content_hash: "sha256:native-audit",
  created_at: "2026-11-13T00:00:00Z",
  confirmed_at: "2026-11-13T00:00:00Z"
};
const nativeAuditCases = Array.from({ length: 3 }, (_, index) => ({
  id: `native-audit-case-${index + 1}`,
  external_id: `Native audit case ${index + 1}`,
  input: { text: `Native audit input ${index + 1}`, city: "Shanghai" },
  reference_output: { label: index % 2 ? "negative" : "positive" },
  slices: { category: "semantic-audit" }
}));
const nativeAuditReviewSession = {
  id: "review-native-audit",
  run_id: selectedRunID,
  name: "Native table review audit",
  status: "open",
  blind: false,
  hide_metrics: false,
  evaluation_template_id: "native-audit-template",
  evaluation_template_version: "1",
  evaluation_binding_name: "Native table review audit",
  review_config: {
    review_mode: "rubric-score",
    reviewers_per_case: 1,
    require_adjudication: false,
    visibility: "full-context",
    output_schema: { type: "object", properties: {} },
    publish_mapping: {}
  },
  summary: {
    total: 2,
    reviewed: 0,
    pending: 2,
    passed: 0,
    failed: 0,
    uncertain: 0,
    completion_rate: 0,
    pass_rate: 0,
    uncertain_rate: 0,
    mean_score: null,
    independent_reviews: 0,
    multi_reviewer_items: 0,
    consistent_items: 0,
    conflicted_items: 0,
    unresolved_conflicts: 0
  },
  created_at: "2026-11-13T00:00:00Z"
};
const nativeAuditReviewItems = Array.from({ length: 2 }, (_, index) => ({
  id: `native-audit-review-item-${index + 1}`,
  session_id: nativeAuditReviewSession.id,
  case_result_id: `native-audit-result-${index + 1}`,
  case_id: `native-audit-case-${index + 1}`,
  external_id: `Native audit review ${index + 1}`,
  input: { text: `Native audit review input ${index + 1}` },
  reference_output: { label: "positive" },
  review_output: { score: index + 3 },
  decisions: [],
  solution_id: "native-audit-solution",
  solution_name: "Native audit solution",
  ordinal: index + 1,
  created_at: "2026-11-13T00:00:00Z"
}));

const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({
    viewport,
    locale: "zh-CN",
    timezoneId: "Asia/Shanghai"
  });
  page = await context.newPage();
  await page.route("**/api/v1/**", async (route) => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname === "/api/v1/regression-schedules") {
      return respondJSON(route, {
        items: Array.from({ length: 4 }, (_, index) => ({
          id: `native-table-schedule-${index + 1}`,
          plan_id: `native-table-plan-${index + 1}`,
          name: `Native table schedule ${index + 1}`,
          enabled: index % 2 === 0,
          cadence: "daily",
          timezone: "Asia/Shanghai",
          next_run_at: "2026-11-14T01:30:00Z",
          notification_policy: "failures",
          idempotency_window_seconds: 3600,
          created_at: "2026-11-13T00:00:00Z",
          updated_at: "2026-11-13T00:00:00Z"
        }))
      });
    }
    if (pathname === `/api/v1/datasets/${nativeAuditDataset.id}`) {
      return respondJSON(route, nativeAuditDataset);
    }
    if (pathname === `/api/v1/datasets/${nativeAuditDataset.id}/versions`) {
      return respondJSON(route, { items: [nativeAuditDatasetVersion] });
    }
    if (
      pathname ===
      `/api/v1/dataset-versions/${nativeAuditDatasetVersion.id}/cases`
    ) {
      return respondJSON(route, { items: nativeAuditCases });
    }
    if (pathname === `/api/v1/runs/${selectedRunID}/reviews`) {
      return respondJSON(route, { items: [nativeAuditReviewSession] });
    }
    if (
      pathname ===
      `/api/v1/runs/${selectedRunID}/reviews/${nativeAuditReviewSession.id}/items`
    ) {
      return respondJSON(route, { items: nativeAuditReviewItems });
    }
    return route.continue();
  });
  await page.addInitScript(() => {
    window.localStorage.setItem("solutionbench.language", "zh-CN");
  });

  for (const route of [
    ["tasks-catalog", "/tasks"],
    ["solution-templates-catalog", "/solution-templates"],
    ["evaluation-templates-catalog", "/evaluation-templates"],
    ["datasets-catalog", "/datasets"],
    ["solutions-catalog", "/solutions"],
    ["plans-catalog", "/plans"],
    ["schedules-catalog", "/schedules"],
    ["runs-catalog", "/runs"]
  ]) {
    await safeAudit(route[0], route[1], () => auditRoute(...route));
  }

  await safeAudit("dataset-cases", "/datasets/data-long", auditDatasetCases);
  await safeAudit("run-tables", `/runs/${selectedRunID}`, auditRunTables);
  await safeAudit("decision-evidence", `/plans/${decisionPlanID}`, auditDecisionEvidence);
  await safeAudit(
    "structured-metric-editor",
    "/evaluation-templates/classification-evaluation%403",
    auditStructuredEditor
  );
  await context.close();
} finally {
  await browser.close();
}

const output = path.join(evidenceDir, "independent-native-table-dom-audit.json");
const summary = {
  scenarios: observations.length,
  tableSurfaces: observations.reduce((sum, item) => sum + (item.tables?.length ?? 0), 0),
  allNative: observations.every(item =>
    !item.tables || item.tables.every(table => table.nativeTableTag === "TABLE")
  ),
  allRowEntranceNone: observations.every(item =>
    !item.tables || item.tables.every(table => table.rowEntrance === "none")
  ),
  allSemanticHeaders: observations.every(item =>
    !item.tables ||
    item.tables.every(
      table =>
        table.headerCellCount > 0 &&
        table.headerCellCount === table.scopeColumnCount
    )
  ),
  pageErrors: observations.filter(item => item.error).length
};
await fs.writeFile(output, JSON.stringify({ summary, observations }, null, 2));
console.log(JSON.stringify({ output, summary, observations }, null, 2));

async function auditRoute(name, routePath) {
  await page.goto(`${baseURL}${routePath}`, { waitUntil: "domcontentloaded" });
  await waitForWorkspace();
  await page.locator(".resource-data-table").first().waitFor({ timeout: 30_000 });
  await page.waitForTimeout(700);
  await captureAudit(name, routePath);
}

async function safeAudit(name, routePath, audit) {
  try {
    await audit();
  } catch (error) {
    const screenshot = `independent-native-table-dom-audit-error-${name}.png`;
    await page.screenshot({
      path: path.join(evidenceDir, screenshot),
      fullPage: true
    }).catch(() => undefined);
    observations.push({
      name,
      routePath,
      error: error instanceof Error ? `${error.message}\n${error.stack ?? ""}` : String(error),
      screenshot
    });
  }
}

async function auditDatasetCases() {
  await page.goto(`${baseURL}/datasets/data-long`, { waitUntil: "domcontentloaded" });
  await waitForWorkspace();
  const drawer = page.getByRole("dialog").filter({
    has: page.getByRole("heading", { name: "编辑数据集", exact: true })
  });
  await drawer.waitFor({ timeout: 30_000 });
  await drawer.getByRole("tab", { name: "数据版本", exact: true }).click();
  await drawer.locator(".dataset-cases-table .resource-data-table").waitFor({ timeout: 30_000 });
  await page.waitForTimeout(500);
  await captureAudit("dataset-cases", "/datasets/data-long");
}

async function auditRunTables() {
  await page.goto(`${baseURL}/runs/${selectedRunID}`, { waitUntil: "domcontentloaded" });
  await waitForWorkspace();
  const drawer = page.locator(".detail-drawer").first();
  await drawer.waitFor({ timeout: 30_000 });
  await drawer.getByRole("tab", { name: "个案结果", exact: true }).click();
  await drawer.locator(".case-results-table .resource-data-table").waitFor({ timeout: 30_000 });
  await page.waitForTimeout(500);
  await captureAudit("run-results", `/runs/${selectedRunID}`);

  await drawer.getByRole("tab", { name: /评审/ }).click();
  await drawer.locator(".review-table .resource-data-table").waitFor({ timeout: 30_000 });
  await page.waitForTimeout(500);
  await captureAudit("run-review", `/runs/${selectedRunID}`);
}

async function auditDecisionEvidence() {
  await page.goto(`${baseURL}/plans/${decisionPlanID}`, { waitUntil: "domcontentloaded" });
  await waitForWorkspace();
  await page.getByRole("tab", { name: "执行与结果", exact: true }).click();
  await page.getByText("决策证据", { exact: true }).first().waitFor({ timeout: 30_000 });
  await page.locator(".resource-data-table").last().waitFor({ timeout: 30_000 });
  await page.waitForTimeout(500);
  await captureAudit("decision-evidence", `/plans/${decisionPlanID}`);
}

async function auditStructuredEditor() {
  await page.goto(`${baseURL}/evaluation-templates/classification-evaluation%403`, {
    waitUntil: "domcontentloaded"
  });
  await waitForWorkspace();
  const drawer = page.getByRole("dialog").filter({
    has: page.getByRole("heading", { name: "编辑评测模板", exact: true })
  });
  await drawer.waitFor({ timeout: 30_000 });
  await drawer.locator('[data-editor-target="metrics"] button').click();
  await drawer.locator(".template-metric-list .resource-data-table").waitFor({ timeout: 30_000 });
  await page.waitForTimeout(500);
  await captureAudit(
    "structured-metric-editor",
    "/evaluation-templates/classification-evaluation%403"
  );
}

async function captureAudit(name, routePath) {
  try {
    const tableCount = await page.locator(".resource-data-table:visible").count();
    const semanticTableCount = await page.getByRole("table").count();
    const columnHeaderCount = await page.getByRole("columnheader").count();
    const tables = await page.locator(".resource-data-table:visible").evaluateAll((roots) =>
      roots.map((root) => {
        const table = root.matches("table") ? root : root.querySelector("table");
        const headerCells = Array.from(table?.querySelectorAll("thead th") ?? []);
        const rows = Array.from(table?.querySelectorAll("tbody tr") ?? []);
        const rowAnimations = Array.from(table?.querySelectorAll("tbody tr") ?? [])
          .map((row) => getComputedStyle(row).animationName)
          .filter((value) => value && value !== "none");
        return {
          rootTag: root.tagName,
          rootSlot: root.getAttribute("data-slot") ?? "",
          nativeTableTag: table?.tagName ?? "",
          nativeTableRole: table?.getAttribute("role") ?? "",
          nativeTableLabel:
            table?.getAttribute("aria-label") ?? root.getAttribute("aria-label") ?? "",
          rowEntrance:
            table?.getAttribute("data-row-entrance") ??
            root.getAttribute("data-row-entrance") ??
            "",
          caption: table?.querySelector("caption")?.textContent?.trim() ?? "",
          theadCount: table?.querySelectorAll("thead").length ?? 0,
          tbodyCount: table?.querySelectorAll("tbody").length ?? 0,
          headerCellCount: headerCells.length,
          scopeColumnCount: headerCells.filter(
            (cell) => cell.getAttribute("scope") === "col"
          ).length,
          rowCount: rows.length,
          dataRowCount: rows.filter((row) => row.hasAttribute("data-key")).length,
          cellCount: table?.querySelectorAll("tbody td").length ?? 0,
          searchFormCount: root.querySelectorAll('[data-slot="table-search-form"]').length,
          searchTriggerCount: root.querySelectorAll('[data-slot="table-search"]').length,
          filterTriggerCount: root.querySelectorAll('[data-slot="table-filter-trigger"]').length,
          paginationCount: root.querySelectorAll('[data-slot="table-pagination"]').length,
          rowAnimations,
          parentOverflowX: getComputedStyle(root.parentElement ?? root).overflowX
        };
      })
    );
    observations.push({
      name,
      routePath,
      tableCount,
      semanticTableCount,
      columnHeaderCount,
      noPageOverflow:
        await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1
        ),
      tables
    });
  } catch (error) {
    observations.push({
      name,
      routePath,
      error: error instanceof Error ? `${error.message}\n${error.stack ?? ""}` : String(error)
    });
  }
}

async function waitForWorkspace() {
  await page.locator("#root .page-stack, #root main").first().waitFor({ timeout: 30_000 });
  await page.waitForTimeout(900);
}

function respondJSON(route, body) {
  return route.fulfill({
    status: 200,
    contentType: "application/json",
    headers: { "cache-control": "no-store" },
    body: JSON.stringify(body)
  });
}
