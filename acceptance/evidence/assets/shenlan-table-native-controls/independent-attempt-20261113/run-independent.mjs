import { createRequire } from "node:module";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const evidenceDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(evidenceDir, "../../../../../");
const require = createRequire(path.join(root, "apps/web/package.json"));
const { chromium } = require("@playwright/test");

const webBaseURL = "http://127.0.0.1:4188";
const apiBaseURL = "http://127.0.0.1:8080";
const viewports = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
];
const selectedRunID = "run_95620f13395424539bfea00ff7dcd65a";
const decisionPlanID = "gpt-channel-cutoff-date-20261022-single-question";
const createdAt = "2026-11-13T00:00:00Z";

const taskKinds = ["ocr", "tts", "asr", "text-classification"];
const taskRows = Array.from({ length: 26 }, (_, index) => ({
  id: index === 0 ? "text-classification-formulas" : `table-task-${String(index + 1).padStart(2, "0")}`,
  name:
    index === 0
      ? `Long independent task ${"token-without-breaks-".repeat(18)}`
      : `Table task ${String(index + 1).padStart(2, "0")}`,
  version: String((index % 3) + 1),
  kind: taskKinds[index % taskKinds.length],
  labels: ["independent", index % 2 ? "regression" : "production"],
  input_schema: {
    type: "object",
    properties: {
      text: { type: "string" },
      document: { type: "string" }
    }
  },
  output_schema: {
    type: "object",
    properties: {
      label: { type: "string" },
      explanation: { type: "string" }
    }
  },
  reference_schema: {
    type: "object",
    properties: { label: { type: "string" } }
  },
  asset_schema: {},
  created_at: createdAt
}));

const scheduleRows = Array.from({ length: 16 }, (_, index) => ({
  id: `schedule-independent-${index + 1}`,
  plan_id:
    index % 3 === 0
      ? "plan_4dabad26-62b7-484e-919b-d31c3994271c-formulas"
      : index % 3 === 1
        ? decisionPlanID
        : "plan-unavailable-independent",
  name:
    index === 0
      ? `Daily independent regression ${"long-unbroken-schedule-".repeat(9)}`
      : `Independent schedule ${String(index + 1).padStart(2, "0")}`,
  enabled: index % 4 !== 0,
  cadence: ["daily", "weekly", "hourly"][index % 3],
  timezone: index % 2 ? "Asia/Shanghai" : "UTC",
  next_run_at: `2026-11-${String(14 + (index % 10)).padStart(2, "0")}T0${index % 8}:30:00Z`,
  notification_policy: ["never", "failures", "regressions", "always"][index % 4],
  idempotency_window_seconds: 3600,
  created_at: createdAt,
  updated_at: createdAt
}));

const datasetRows = [
  {
    id: "data-long",
    name: `Independent OCR dataset ${"long-name-segment-".repeat(12)}`,
    description: "Dynamic columns, import preview and long local scrolling.",
    created_at: createdAt
  },
  {
    id: "data-secondary",
    name: "Independent secondary dataset",
    description: "Secondary route fixture",
    created_at: createdAt
  }
];

const datasetVersion = {
  id: "version-long-2",
  dataset_id: "data-long",
  version: 2,
  case_count: 12,
  status: "confirmed",
  content_hash: "sha256:independent",
  created_at: createdAt,
  confirmed_at: createdAt
};

const dynamicInput = (index) => ({
  text: `Independent case ${index + 1} input with ${"long-unbroken-value-".repeat(7)}`,
  receipt_no: `invoice-${String(index + 1).padStart(4, "0")}-${"segment".repeat(10)}`,
  customer_note: index === 0 ? "long-text-".repeat(80) : `Customer note ${index + 1}`,
  amount: 1000 + index,
  city: index % 2 ? "Shanghai" : "Hangzhou"
});

const caseRows = Array.from({ length: 12 }, (_, index) => ({
  id: `case-independent-${index + 1}`,
  external_id: `Independent case ${String(index + 1).padStart(2, "0")}`,
  input: dynamicInput(index),
  reference_output: {
    label: index % 2 ? "negative" : "positive",
    note: index === 0 ? "reference-".repeat(80) : `reference ${index + 1}`
  },
  slices: { category: index % 2 ? "invoice" : "receipt" }
}));

const importSession = {
  id: "import-independent",
  dataset_id: "data-long",
  status: "preview",
  format: "csv",
  filename: "independent-import.csv",
  artifact_id: "artifact-independent",
  schema: {
    id_field: "id",
    fields: [
      { name: "id", type: "string", nullable: false, distinct: 12 },
      { name: "text", type: "string", nullable: false, distinct: 12 },
      { name: "receipt_no", type: "string", nullable: false, distinct: 12 },
      { name: "customer_note", type: "string", nullable: true, distinct: 10 },
      { name: "amount", type: "integer", nullable: false, distinct: 12 },
      { name: "city", type: "string", nullable: false, distinct: 2 },
      { name: "label", type: "string", nullable: false, distinct: 2 },
      { name: "transcript", type: "string", nullable: true, distinct: 12 }
    ],
    confirmed: false
  },
  case_count: 12,
  errors: [],
  preview: Array.from({ length: 12 }, (_, index) => ({
    id: `preview-${index + 1}`,
    text: `Preview long text ${"segment-".repeat(18)}`,
    receipt_no: `receipt-${index + 1}-${"segment".repeat(12)}`,
    customer_note: `Preview note ${index + 1}`,
    amount: 50 + index,
    city: index % 2 ? "Shanghai" : "Hangzhou",
    label: index % 2 ? "negative" : "positive",
    transcript: `Transcript ${"word ".repeat(40)}`
  })),
  created_at: createdAt
};

const runResults = Array.from({ length: 12 }, (_, index) => ({
  id: `result-independent-${index + 1}`,
  run_id: selectedRunID,
  case_id: `case-result-${index + 1}`,
  status: index % 4 === 0 ? "failed" : "succeeded",
  raw_output: {
    text: `Raw independent output ${"long-token-".repeat(35)}`,
    usage: { input_tokens: 100 + index, output_tokens: 40 + index }
  },
  normalized_output: {
    text:
      index === 0
        ? `Normalized independent output ${"without-break-".repeat(50)}`
        : `Normalized output ${index + 1}`,
    sample_rate: 24000,
    mime_type: "audio/wav"
  },
  error:
    index % 4 === 0
      ? {
          class: "provider",
          code: "timeout",
          message: `Independent timeout ${"detail-".repeat(30)}`
        }
      : undefined,
  latency_ms: index * 137,
  cost_usd: index * 0.0001,
  created_at: createdAt
}));

const reviewSession = {
  id: "review-independent",
  run_id: selectedRunID,
  name: "Independent human review",
  status: "open",
  blind: false,
  hide_metrics: false,
  evaluation_template_id: "independent-review-template",
  evaluation_template_version: "1",
  evaluation_binding_name: "Independent human review",
  review_config: {
    review_mode: "rubric-score",
    reviewers_per_case: 1,
    require_adjudication: true,
    visibility: "full-context",
    output_schema: {
      type: "object",
      properties: {
        confidence: { type: "number" },
        accepted: { type: "boolean" }
      }
    },
    publish_mapping: {}
  },
  summary: {
    total: 12,
    reviewed: 3,
    pending: 9,
    passed: 2,
    failed: 1,
    uncertain: 0,
    completion_rate: 0.25,
    pass_rate: 0.667,
    uncertain_rate: 0,
    mean_score: 4.1,
    independent_reviews: 12,
    multi_reviewer_items: 0,
    consistent_items: 3,
    conflicted_items: 0,
    unresolved_conflicts: 0
  },
  created_at: createdAt
};

const reviewItems = Array.from({ length: 12 }, (_, index) => ({
  id: `review-item-${index + 1}`,
  session_id: reviewSession.id,
  case_result_id: runResults[index % runResults.length].id,
  case_id: `review-case-${index + 1}`,
  external_id: `Review case ${String(index + 1).padStart(2, "0")}`,
  input: {
    text: `Review input ${index + 1} ${"long-input-".repeat(22)}`
  },
  reference_output: { label: index % 2 ? "negative" : "positive" },
  normalized_output: {
    label: index % 3 ? "positive" : "negative",
    explanation: `Review output ${index + 1} ${"long-output-".repeat(26)}`
  },
  latency_ms: 200 + index,
  automatic_metrics: { accuracy: index % 2 },
  verdict: index % 2 ? "pass" : "pending",
  score: index % 2 ? 4 : undefined,
  notes: index === 0 ? "" : `Independent note ${index + 1}`,
  reviewer: index % 2 ? "Independent reviewer" : "",
  review_output: { confidence: 0.75, accepted: index % 2 === 0 },
  decisions: [],
  solution_id: "solution-independent",
  solution_name: "Independent review solution",
  ordinal: index + 1,
  created_at: createdAt
}));

const observations = {
  attempt: "independent-attempt-20261113",
  startedAt: new Date().toISOString(),
  environment: {
    webBaseURL,
    apiBaseURL,
    browserVersion: "",
    locale: "zh-CN",
    timezone: "Asia/Shanghai",
    viewports
  },
  routes: [],
  tasks: [],
  dataset: [],
  runs: [],
  review: [],
  decision: [],
  structuredEditor: [],
  reducedMotion: [],
  checks: [],
  console: [],
  pageErrors: []
};

const browser = await chromium.launch({ headless: true });
observations.environment.browserVersion = browser.version();

try {
  for (const viewport of viewports) {
    for (const route of [
      { name: "tasks", path: "/tasks", modes: { tasks: "mock" } },
      { name: "solution-templates", path: "/solution-templates", modes: {} },
      { name: "evaluation-templates", path: "/evaluation-templates", modes: {} },
      { name: "datasets", path: "/datasets", modes: {} },
      { name: "solutions", path: "/solutions", modes: {} },
      { name: "plans", path: "/plans", modes: {} },
      { name: "schedules", path: "/schedules", modes: { schedules: "mock" } },
      { name: "runs", path: "/runs", modes: {} }
    ]) {
      await runRouteCapture(route, viewport);
    }

    await runTasksAcceptance(viewport);
    await runDatasetAcceptance(viewport);
    await runResultsAndReviewAcceptance(viewport);
    await runDecisionAcceptance(viewport);
    await runStructuredEditorAcceptance(viewport);
  }

  await runReducedMotionAcceptance();
} finally {
  await browser.close();
}

observations.finishedAt = new Date().toISOString();
await fs.writeFile(
  path.join(evidenceDir, "independent-observations.json"),
  `${JSON.stringify(observations, null, 2)}\n`
);
await fs.writeFile(
  path.join(evidenceDir, "independent-console.log"),
  observations.console.map((entry) => JSON.stringify(entry)).join("\n") + "\n"
);

const failedChecks = observations.checks.filter((check) => !check.pass);
console.log(
  JSON.stringify(
    {
      screenshots: observations.routes.length +
        observations.tasks.length +
        observations.dataset.length +
        observations.runs.length +
        observations.review.length +
        observations.decision.length +
        observations.structuredEditor.length +
        observations.reducedMotion.length,
      checks: observations.checks.length,
      failedChecks,
      pageErrors: observations.pageErrors.length,
      consoleErrors: observations.console.filter((entry) => entry.type === "error").length
    },
    null,
    2
  )
);

async function runRouteCapture(route, viewport) {
  const { browserPage: page, close } = await openPage(viewport, route.modes);
  try {
    await page.goto(`${webBaseURL}${route.path}`, { waitUntil: "domcontentloaded" });
    await waitForWorkspace(page);
    if (route.name === "schedules") {
      await page.locator(".resource-data-table tbody tr").first().waitFor({ timeout: 30_000 });
    }
    await page.waitForTimeout(900);
    const table = page.locator(".resource-data-table").first();
    const tableVisible = await table.isVisible().catch(() => false);
    const pageMetrics = await pageMetricsSnapshot(page);
    const duplicateSearch = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('input[type="search"], [role="searchbox"]')).filter(
        (element) => {
          const html = element;
          return html.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
            !html.closest(".resource-data-table");
        }
      ).length;
    });
    const contrast = await page.evaluate(scanContrast);
    const screenshot = await capture(page, `independent-${route.name}-${viewport.width}x${viewport.height}.png`);
    observations.routes.push({
      name: route.name,
      path: route.path,
      viewport,
      tableVisible,
      rowCount: tableVisible ? await table.locator("tbody tr").count() : 0,
      pageMetrics,
      duplicateSearch,
      contrast,
      screenshot
    });
    recordCheck(`${route.name} ${viewport.width} table visible`, tableVisible);
    recordCheck(`${route.name} ${viewport.width} no page overflow`, pageMetrics.noPageOverflow);
    recordCheck(`${route.name} ${viewport.width} no duplicate page search`, duplicateSearch === 0);
    recordCheck(`${route.name} ${viewport.width} text contrast`, contrast.failures.length === 0);
  } catch (error) {
    observations.pageErrors.push({
      phase: `${route.name}-${viewport.width}`,
      error: errorMessage(error)
    });
    recordCheck(`${route.name} ${viewport.width} capture`, false, errorMessage(error));
  } finally {
    await close();
  }
}

async function runTasksAcceptance(viewport) {
  const { browserPage: page, close } = await openPage(viewport, { tasks: "mock" });
  try {
    await page.goto(`${webBaseURL}/tasks`, { waitUntil: "domcontentloaded" });
    await waitForWorkspace(page);
    const table = page.locator(".resource-data-table").first();
    await table.locator("tbody tr").first().waitFor({ timeout: 30_000 });
    const rows = table.locator("tbody tr");
    const initialRows = await rows.count();
    const pageCount = await table.getAttribute("data-page-count");
    const initialMetrics = await pageMetricsSnapshot(page);
    const initialContrast = await page.evaluate(scanContrast);

    const search = await openTableSearch(page, table, "搜索");
    await search.fill("Table task 03");
    await search.press("Enter");
    await waitForRows(page, table, 1);
    const searchRows = await rows.count();
    await page.getByRole("button", { name: "清除", exact: true }).click();
    await waitForRows(page, table, 10);

    await table.getByRole("button", { name: /^筛选条件/ }).click();
    const filterDialog = page.locator('[role="dialog"]:has([data-slot="table-filter-draft"])');
    await filterDialog.waitFor({ state: "visible" });
    const fieldTrigger = filterDialog.locator('[data-slot="filter-field"] [data-slot="select-trigger"]');
    await fieldTrigger.click();
    await page.getByRole("option", { name: "任务类型", exact: true }).click();
    const operatorTrigger = filterDialog.locator('[data-slot="filter-operator"] [data-slot="select-trigger"]');
    let operator = "default";
    if (await operatorTrigger.isVisible().catch(() => false)) {
      await operatorTrigger.click();
      const equals = page.getByRole("option", { name: "等于", exact: true });
      if (await equals.isVisible().catch(() => false)) {
        await equals.click();
        operator = "等于";
      }
    }
    const valueTrigger = filterDialog.locator('[data-slot="filter-value"] [data-slot="select-trigger"]');
    await valueTrigger.click();
    await page.getByRole("option", { name: "OCR", exact: true }).click();
    const filterContrast = await page.evaluate(scanContrast);
    await capture(page, `independent-tasks-filter-open-${viewport.width}x${viewport.height}.png`);
    const filterTrigger = table.getByRole("button", { name: /^筛选条件/ });
    await page.keyboard.press("Escape");
    await filterDialog.waitFor({ state: "hidden" });
    await page.waitForTimeout(250);
    const filterEscapeFocus = await activeElementSnapshot(page);
    await filterTrigger.click();
    await fieldTrigger.click();
    await page.getByRole("option", { name: "任务类型", exact: true }).click();
    if (await operatorTrigger.isVisible().catch(() => false)) {
      await operatorTrigger.click();
      const equals = page.getByRole("option", { name: "等于", exact: true });
      if (await equals.isVisible().catch(() => false)) await equals.click();
    }
    await valueTrigger.click();
    await page.getByRole("option", { name: "OCR", exact: true }).click();
    await filterDialog.locator('[data-slot="filter-add"]').click();
    await filterDialog.locator('[data-slot="table-filter-apply"]').click();
    await filterDialog.waitFor({ state: "hidden" });
    await waitForRows(page, table, 7);
    const filteredRows = await rows.count();

    await table.getByRole("columnheader", { name: "名称", exact: true }).locator('[data-slot="table-sort"]').click();
    await page.waitForTimeout(200);
    const firstSort = await table.getByRole("columnheader", { name: "名称", exact: true }).getAttribute("aria-sort");
    await table.getByRole("columnheader", { name: "名称", exact: true }).locator('[data-slot="table-sort"]').click();
    await page.waitForTimeout(200);
    const secondSort = await table.getByRole("columnheader", { name: "名称", exact: true }).getAttribute("aria-sort");

    const clearConditions = page.getByRole("button", { name: "清除全部条件", exact: true });
    if (await clearConditions.isVisible().catch(() => false)) await clearConditions.click();
    else {
      await table.getByRole("button", { name: /^筛选条件/ }).click();
      await filterDialog.locator('[data-slot="table-filter-clear"]').click();
    }
    await waitForRows(page, table, 10);

    await page.getByRole("button", { name: "下一页", exact: true }).click();
    await page.waitForFunction(() => document.querySelector(".resource-data-table")?.getAttribute("data-page") === "2");
    const pageTwo = await table.getAttribute("data-page");
    await page.getByRole("button", { name: "下一页", exact: true }).click();
    await page.waitForFunction(() => document.querySelector(".resource-data-table")?.getAttribute("data-page") === "3");
    const pageThree = await table.getAttribute("data-page");
    await openTableSearch(page, table, "搜索");
    await page.getByRole("searchbox", { name: "搜索", exact: true }).fill("Table task 03");
    await page.getByRole("searchbox", { name: "搜索", exact: true }).press("Enter");
    await waitForRows(page, table, 1);
    const clampedPage = await table.getAttribute("data-page");
    await page.getByRole("button", { name: "清除", exact: true }).click();
    await waitForRows(page, table, 10);

    const noResultsSearch = await openTableSearch(page, table, "搜索");
    await noResultsSearch.fill("zzzz-unselected-no-results");
    await noResultsSearch.press("Enter");
    await page.waitForTimeout(600);
    const unselectedNoResultsRows = await table.locator("tbody tr").evaluateAll((rows) =>
      rows.map((row) => ({
        key: row.getAttribute("data-key"),
        selected: row.getAttribute("data-selected"),
        text: row.textContent?.trim() ?? ""
      }))
    );
    const unselectedNoResultsVisible = await table
      .getByText("没有匹配的结果", { exact: true })
      .isVisible()
      .catch(() => false);
    await capture(page, `independent-tasks-no-results-${viewport.width}x${viewport.height}.png`);
    const unselectedNoResultsText = (await table.innerText()).trim();
    await table.getByRole("button", { name: "清除", exact: true }).click();
    await waitForRows(page, table, 10);

    const firstRow = table.locator("tbody tr").first();
    const selectedKey = await firstRow.getAttribute("data-key");
    await firstRow.locator('input[type="checkbox"]').focus();
    await page.keyboard.press("Space");
    await firstRow.waitFor({ state: "visible" });
    const selected = await firstRow.getAttribute("data-selected");
    const selectionCount = await page.getByText(/^已选择 1 项$/).count();
    const selectionSearch = await openTableSearch(page, table, "搜索");
    await selectionSearch.fill("no matching independent task");
    await selectionSearch.press("Enter");
    await page.waitForTimeout(500);
    const selectionSearchRows = await table.locator("tbody tr").evaluateAll((rows) =>
      rows.map((row) => ({
        key: row.getAttribute("data-key"),
        selected: row.getAttribute("data-selected"),
        text: row.textContent?.trim() ?? ""
      }))
    );
    const noResultsText = (await table.innerText()).trim();
    const selectionAfterNoResults = await page.getByText(/^已选择 1 项$/).count();
    await capture(page, `independent-tasks-selection-no-results-${viewport.width}x${viewport.height}.png`);

    await page.getByRole("button", { name: "清除", exact: true }).click();
    await page.waitForTimeout(250);
    const pointerTrigger = table.getByRole("button", { name: "搜索", exact: true });
    await pointerTrigger.click();
    const pointerInput = page.getByRole("searchbox", { name: "搜索", exact: true });
    await pointerInput.click();
    const pointerFocus = await focusDecoration(page, pointerInput);
    await capture(page, `independent-tasks-pointer-focus-${viewport.width}x${viewport.height}.png`);

    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForWorkspace(page);
    const keyboardTable = page.locator(".resource-data-table").first();
    await keyboardTable.locator("tbody tr").first().waitFor();
    const keyboardTrigger = keyboardTable.getByRole("button", { name: "搜索", exact: true });
    await keyboardTrigger.focus();
    await page.keyboard.press("Enter");
    const keyboardInput = page.getByRole("searchbox", { name: "搜索", exact: true });
    await keyboardInput.waitFor();
    const keyboardFocus = await focusDecoration(page, keyboardInput);
    await capture(page, `independent-tasks-keyboard-focus-${viewport.width}x${viewport.height}.png`);

    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);
    const opener = keyboardTable.getByRole("button", { name: /^编辑 / }).first();
    await opener.focus();
    await page.keyboard.press("Enter");
    const drawer = page.getByRole("dialog").filter({ has: page.getByRole("heading", { name: "编辑 Task", exact: true }) });
    await drawer.waitFor({ timeout: 20_000 });
    await capture(page, `independent-tasks-drawer-${viewport.width}x${viewport.height}.png`);
    await page.keyboard.press("Escape");
    await drawer.waitFor({ state: "hidden", timeout: 10_000 });
    await page.waitForTimeout(500);
    const drawerReturn = await activeElementSnapshot(page);

    await page.getByRole("button", { name: "清除选择", exact: true }).click().catch(() => undefined);
    const stateColors = await interactiveStateColors(page, keyboardTable);
    const finalMetrics = await pageMetricsSnapshot(page);
    const performance = await performanceSnapshot(page);
    const screenshot = await capture(page, `independent-tasks-final-${viewport.width}x${viewport.height}.png`);
    const result = {
      viewport,
      initialRows,
      pageCount,
      initialMetrics,
      initialContrast,
      searchRows,
      filteredRows,
      filter: { field: "任务类型", operator, value: "OCR", contrast: filterContrast },
      filterEscapeFocus,
      sorts: [firstSort, secondSort],
      pages: { pageTwo, pageThree, clampedPage },
      noResults: {
        unselectedNoResultsText,
        unselectedNoResultsVisible,
        unselectedNoResultsRows
      },
      selection: {
        selected,
        selectedKey,
        selectionCount,
        selectionAfterNoResults,
        noResultsText,
        rows: selectionSearchRows
      },
      pointerFocus,
      keyboardFocus,
      drawerReturn,
      expectedDrawerReturn: "resource name opener",
      stateColors,
      finalMetrics,
      performance,
      screenshot
    };
    observations.tasks.push(result);
    recordCheck(`tasks ${viewport.width} native search`, searchRows === 1, `rows=${searchRows}`);
    recordCheck(`tasks ${viewport.width} native filtered result`, filteredRows === 7, `rows=${filteredRows}`);
    recordCheck(`tasks ${viewport.width} native sort`, firstSort !== null && secondSort !== null && firstSort !== secondSort);
    recordCheck(`tasks ${viewport.width} pagination`, pageTwo === "2" && pageThree === "3" && clampedPage === "1");
    recordCheck(
      `tasks ${viewport.width} unselected no-results`,
      (unselectedNoResultsRows.length === 0 && unselectedNoResultsVisible) ||
        (unselectedNoResultsRows.length > 0 &&
          unselectedNoResultsRows.every((row) => row.selected === "true")),
      {
        unselectedNoResultsVisible,
        unselectedNoResultsRows
      }
    );
    recordCheck(
      `tasks ${viewport.width} selection survives no-results`,
      selected === "true" &&
        selectionAfterNoResults === 1 &&
        (selectionSearchRows.length === 0 ||
          selectionSearchRows.every((row) => row.selected === "true" && row.key === selectedKey)),
      {
        selectedKey,
        selectionAfterNoResults,
        rows: selectionSearchRows
      }
    );
    recordCheck(`tasks ${viewport.width} pointer focus no ring`, pointerFocus.indicatorCount === 0, pointerFocus);
    recordCheck(`tasks ${viewport.width} keyboard one ring`, keyboardFocus.indicatorCount === 1, keyboardFocus);
    recordCheck(`tasks ${viewport.width} filter escape returns focus`, filterEscapeFocus.tag === "BUTTON" && /筛选条件/.test(filterEscapeFocus.label));
    recordCheck(`tasks ${viewport.width} drawer escape returns focus`, drawerReturn.tag === "BUTTON" && /编辑|Long independent Task/.test(drawerReturn.label));
    recordCheck(`tasks ${viewport.width} final no overflow`, finalMetrics.noPageOverflow);
  } catch (error) {
    observations.pageErrors.push({ phase: `tasks-${viewport.width}`, error: errorMessage(error) });
    recordCheck(`tasks ${viewport.width} acceptance`, false, errorMessage(error));
  } finally {
    await close();
  }
}

async function runDatasetAcceptance(viewport) {
  const { browserPage: page, close } = await openPage(viewport, { datasets: "mock" });
  try {
    await page.goto(`${webBaseURL}/datasets/data-long`, { waitUntil: "domcontentloaded" });
    await waitForWorkspace(page);
    const drawer = page.getByRole("dialog").filter({ has: page.getByRole("heading", { name: "编辑数据集", exact: true }) });
    await drawer.waitFor({ timeout: 30_000 });
    await drawer.getByRole("tab", { name: "数据版本", exact: true }).click();
    const casesTable = drawer.locator(".dataset-cases-table .resource-data-table");
    await casesTable.locator("tbody tr").first().waitFor({ timeout: 30_000 });
    const headers = await casesTable.getByRole("columnheader").allTextContents();
    const scroller = await scrollerMetrics(casesTable);
    const initialRows = await casesTable.locator("tbody tr").count();
    await capture(page, `independent-dataset-cases-${viewport.width}x${viewport.height}.png`);

    const search = await openTableSearch(page, casesTable, "搜索");
    await search.fill("Independent case 12");
    await search.press("Enter");
    await waitForRows(page, casesTable, 1);
    const filteredRows = await casesTable.locator("tbody tr").count();
    await casesTable.getByRole("button", { name: "清除", exact: true }).click();
    await waitForRows(page, casesTable, 10);
    await casesTable.getByRole("columnheader", { name: "text", exact: true }).locator('[data-slot="table-sort"]').click();
    const sort = await casesTable.getByRole("columnheader", { name: "text", exact: true }).getAttribute("aria-sort");

    const fileInput = drawer.locator('input[type="file"]').first();
    await fileInput.setInputFiles({
      name: "independent-import.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("id,text\npreview-1,hello\n")
    });
    await drawer.getByRole("button", { name: "上传并预览", exact: true }).click();
    const previewTable = drawer.locator(".dataset-preview-table .resource-data-table");
    await previewTable.locator("tbody tr").first().waitFor({ timeout: 30_000 });
    await page.waitForTimeout(800);
    const previewHeaders = await previewTable.getByRole("columnheader").allTextContents();
    const previewRows = await previewTable.locator("tbody tr").count();
    const previewScroller = await scrollerMetrics(previewTable);
    const previewSearch = await openTableSearch(page, previewTable, "搜索");
    await previewSearch.fill("no matching preview");
    await previewSearch.press("Enter");
    await drawer.getByText("没有匹配的预览行", { exact: true }).waitFor();
    await capture(page, `independent-dataset-import-no-results-${viewport.width}x${viewport.height}.png`);
    const metrics = await pageMetricsSnapshot(page);
    const contrast = await page.evaluate(scanContrast);
    const result = {
      viewport,
      headers,
      previewHeaders,
      initialRows,
      filteredRows,
      sort,
      scroller,
      previewRows,
      previewScroller,
      metrics,
      contrast,
      screenshots: [
        `independent-dataset-cases-${viewport.width}x${viewport.height}.png`,
        `independent-dataset-import-no-results-${viewport.width}x${viewport.height}.png`
      ]
    };
    observations.dataset.push(result);
    recordCheck(`dataset ${viewport.width} dynamic columns`, headers.includes("receipt_no") && headers.includes("customer_note"));
    recordCheck(`dataset ${viewport.width} native case search`, filteredRows === 1);
    recordCheck(`dataset ${viewport.width} native case sort`, sort !== null);
    recordCheck(`dataset ${viewport.width} import preview rows`, previewRows === 8, `rows=${previewRows}`);
    recordCheck(`dataset ${viewport.width} import preview capacity`, previewHeaders.length >= 8);
    recordCheck(`dataset ${viewport.width} no page overflow`, metrics.noPageOverflow);
    recordCheck(`dataset ${viewport.width} text contrast`, contrast.failures.length === 0);
    recordCheck(
      `dataset ${viewport.width} local table scroll available`,
      scroller.scrollWidth >= scroller.clientWidth,
      scroller
    );
  } catch (error) {
    observations.pageErrors.push({ phase: `dataset-${viewport.width}`, error: errorMessage(error) });
    recordCheck(`dataset ${viewport.width} acceptance`, false, errorMessage(error));
  } finally {
    await close();
  }
}

async function runResultsAndReviewAcceptance(viewport) {
  const { browserPage: page, close } = await openPage(viewport, {
    results: "mock",
    reviews: "mock"
  });
  try {
    await page.goto(`${webBaseURL}/runs/${selectedRunID}`, { waitUntil: "domcontentloaded" });
    await waitForWorkspace(page);
    const runDrawer = page.locator(".detail-drawer").first();
    await runDrawer.waitFor({ timeout: 30_000 });
    await runDrawer.getByRole("tab", { name: "个案结果", exact: true }).click();
    const resultsTable = runDrawer.locator(".case-results-table .resource-data-table");
    await resultsTable.locator("tbody tr").first().waitFor({ timeout: 30_000 });
    const resultRows = await resultsTable.locator("tbody tr").count();
    const resultsScroller = await scrollerMetrics(resultsTable);
    await openTableSearch(page, resultsTable, "搜索");
    await page.getByRole("searchbox", { name: "搜索", exact: true }).fill("timeout");
    await page.getByRole("searchbox", { name: "搜索", exact: true }).press("Enter");
    await waitForRows(page, resultsTable, 3);
    const timeoutRows = await resultsTable.locator("tbody tr").count();
    await resultsTable.getByRole("button", { name: "清除", exact: true }).click();
    await waitForRows(page, resultsTable, 10);
    await resultsTable.getByRole("button", { name: "下一页", exact: true }).click();
    await page.waitForFunction(() => document.querySelector(".case-results-table .resource-data-table")?.getAttribute("data-page") === "2");
    const resultsPage = await resultsTable.getAttribute("data-page");
    await page.getByRole("button", { name: "上一页", exact: true }).click().catch(() => undefined);
    if ((await resultsTable.getAttribute("data-page")) !== "1") {
      await openTableSearch(page, resultsTable, "搜索");
      await page.getByRole("searchbox", { name: "搜索", exact: true }).fill("Normalized output");
      await page.getByRole("searchbox", { name: "搜索", exact: true }).press("Enter");
    }
    const resultOpener = resultsTable.getByRole("button", { name: /^用例详情 / }).first();
    await resultOpener.focus();
    await page.keyboard.press("Enter");
    const caseDrawer = page.locator(".case-detail-drawer");
    await caseDrawer.waitFor({ timeout: 20_000 });
    const caseScroll = await caseDrawer.evaluate((root) =>
      Array.from(root.querySelectorAll("*"))
        .map((node) => {
          const style = getComputedStyle(node);
          return {
            tag: node.tagName,
            className: typeof node.className === "string" ? node.className : "",
            clientWidth: node.clientWidth,
            scrollWidth: node.scrollWidth,
            overflowX: style.overflowX,
            overflowY: style.overflowY
          };
        })
        .filter(
          (node) =>
            node.scrollWidth > node.clientWidth + 1 &&
            (node.overflowX === "auto" || node.overflowX === "scroll")
        )
    );
    await capture(page, `independent-run-results-detail-${viewport.width}x${viewport.height}.png`);
    await page.keyboard.press("Escape");
    await caseDrawer.waitFor({ state: "hidden", timeout: 10_000 });
    await page.waitForTimeout(500);
    const resultReturn = await activeElementSnapshot(page);
    await capture(page, `independent-run-results-${viewport.width}x${viewport.height}.png`);

    await runDrawer.getByRole("tab", { name: /评审/ }).click();
    const reviewTable = runDrawer.locator(".review-table .resource-data-table");
    await reviewTable.locator("tbody tr").first().waitFor({ timeout: 30_000 });
    const reviewRows = await reviewTable.locator("tbody tr").count();
    const reviewScroller = await scrollerMetrics(reviewTable);

    const reviewSearch = await openTableSearch(page, reviewTable, "搜索");
    await reviewSearch.fill("no matching review item");
    await reviewSearch.press("Enter");
    await runDrawer.getByText("没有匹配的评审项", { exact: true }).waitFor();
    await reviewTable.getByRole("button", { name: "清除", exact: true }).click();
    await waitForRows(page, reviewTable, 10);

    const reviewer = reviewTable.getByRole("textbox", { name: "评审员", exact: true }).first();
    await reviewer.fill("Independent draft reviewer");
    await page.waitForTimeout(300);
    const draftKey = await reviewer.evaluate((element) => element.closest("tbody tr")?.getAttribute("data-key"));
    const reviewerValueBeforeSearch = await reviewer.inputValue();
    await openTableSearch(page, reviewTable, "搜索");
    await page.getByRole("searchbox", { name: "搜索", exact: true }).fill("zzzz-no-saved-row");
    await page.getByRole("searchbox", { name: "搜索", exact: true }).press("Enter");
    await page.waitForTimeout(600);
    const reviewRowsAfterSearch = await reviewTable.locator("tbody tr").evaluateAll((rows) =>
      rows.map((row) => ({
        key: row.getAttribute("data-key"),
        selected: row.getAttribute("data-selected"),
        text: row.textContent?.trim() ?? ""
      }))
    );
    const draftRowAfterSearch = reviewRowsAfterSearch.find((row) => row.key === draftKey);
    const draftMountedAfterSearch = Boolean(draftRowAfterSearch);
    const draftValueAfterSearch =
      (await reviewTable
        .getByRole("textbox", { name: "评审员", exact: true })
        .first()
        .inputValue()
        .catch(() => "")) || "";
    const draftVisibleAfterSearch =
      draftMountedAfterSearch && draftValueAfterSearch === reviewerValueBeforeSearch;
    const saveButton = reviewTable.getByRole("button", { name: "保存", exact: true }).first();
    const saveRequest = page.waitForRequest(
      (request) =>
        request.method() === "PATCH" &&
        request.url().includes(`/runs/${selectedRunID}/reviews/${reviewSession.id}/items/`),
      { timeout: 10_000 }
    );
    await saveButton.click();
    const savedRequest = await saveRequest;
    await page.waitForTimeout(300);
    await capture(page, `independent-run-review-draft-${viewport.width}x${viewport.height}.png`);
    const reviewMetrics = await pageMetricsSnapshot(page);
    const contrast = await page.evaluate(scanContrast);
    const result = {
      viewport,
      resultRows,
      resultsScroller,
      timeoutRows,
      resultsPage,
      resultReturn,
      caseScroll,
      reviewRows,
      reviewScroller,
      reviewerValueBeforeSearch,
      reviewRowsAfterSearch,
      draftVisibleAfterSearch,
      draftMountedAfterSearch,
      draftValueAfterSearch,
      saveMethod: savedRequest.method(),
      reviewMetrics,
      contrast,
      screenshots: [
        `independent-run-results-detail-${viewport.width}x${viewport.height}.png`,
        `independent-run-results-${viewport.width}x${viewport.height}.png`,
        `independent-run-review-draft-${viewport.width}x${viewport.height}.png`
      ]
    };
    observations.runs.push(result);
    observations.review.push(result);
    recordCheck(`run results ${viewport.width} native search`, timeoutRows === 3, `rows=${timeoutRows}`);
    recordCheck(`run results ${viewport.width} pagination`, resultsPage === "2");
    recordCheck(`run results ${viewport.width} focus return`, resultReturn.tag === "BUTTON");
    recordCheck(`run results ${viewport.width} local code scrolling`, caseScroll.some((item) => item.scrollWidth >= item.clientWidth));
    recordCheck(
      `run review ${viewport.width} table page size`,
      reviewRows > 0 && reviewRows <= 10,
      `rows=${reviewRows}`
    );
    recordCheck(
      `run review ${viewport.width} dirty draft survives filter`,
      draftVisibleAfterSearch,
      {
        draftKey,
        reviewerValueBeforeSearch,
        draftValueAfterSearch,
        reviewRowsAfterSearch
      }
    );
    recordCheck(`run review ${viewport.width} save mutation operable`, savedRequest.method() === "PATCH");
    recordCheck(`run review ${viewport.width} no page overflow`, reviewMetrics.noPageOverflow);
    recordCheck(`run review ${viewport.width} text contrast`, contrast.failures.length === 0);
  } catch (error) {
    observations.pageErrors.push({ phase: `runs-review-${viewport.width}`, error: errorMessage(error) });
    recordCheck(`runs-review ${viewport.width} acceptance`, false, errorMessage(error));
  } finally {
    await close();
  }
}

async function runDecisionAcceptance(viewport) {
  const { browserPage: page, close } = await openPage(viewport, {});
  try {
    await page.goto(`${webBaseURL}/plans/${decisionPlanID}`, { waitUntil: "domcontentloaded" });
    await waitForWorkspace(page);
    await page.getByRole("tab", { name: "执行与结果", exact: true }).click();
    await page.getByText("决策证据", { exact: true }).first().waitFor({ timeout: 30_000 });
    const planDrawer = page.getByRole("dialog").filter({
      has: page.getByRole("heading", { name: "编辑评测计划", exact: true })
    });
    const tables = planDrawer.locator(".resource-data-table");
    await page.waitForFunction(() => document.querySelectorAll(".resource-data-table tbody tr").length > 0, null, {
      timeout: 30_000
    });
    const table = tables.last();
    await table.locator("tbody tr").first().waitFor();
    const rows = await table.locator("tbody tr").count();
    const scroller = await scrollerMetrics(table);
    const search = await openTableSearch(page, table, "搜索");
    await search.fill("run_a1330eea81f677def8075683e1f68cf8");
    await search.press("Enter");
    await waitForRows(page, table, 1);
    const searchRows = await table.locator("tbody tr").count();
    await table.getByRole("button", { name: "清除", exact: true }).click();
    await waitForRows(page, table, 10);

    await table.getByRole("button", { name: /^筛选条件/ }).click();
    const filterDialog = page.locator('[role="dialog"]:has([data-slot="table-filter-draft"])');
    await filterDialog.waitFor();
    const fieldTrigger = filterDialog.locator('[data-slot="filter-field"] [data-slot="select-trigger"]');
    await fieldTrigger.click();
    await page.getByRole("option", { name: "Pareto", exact: true }).click();
    const valueTrigger = filterDialog.locator('[data-slot="filter-value"] [data-slot="select-trigger"]');
    await valueTrigger.click();
    await page.getByRole("option", { name: "否", exact: true }).click();
    await filterDialog.locator('[data-slot="filter-add"]').click();
    await filterDialog.locator('[data-slot="table-filter-apply"]').click();
    await filterDialog.waitFor({ state: "hidden" });
    await waitForRows(page, table, 1);
    const filterRows = await table.locator("tbody tr").count();
    const contrast = await page.evaluate(scanContrast);
    const metrics = await pageMetricsSnapshot(page);
    await capture(page, `independent-decision-evidence-${viewport.width}x${viewport.height}.png`);
    observations.decision.push({
      viewport,
      rows,
      searchRows,
      filterRows,
      scroller,
      contrast,
      metrics,
      screenshot: `independent-decision-evidence-${viewport.width}x${viewport.height}.png`
    });
    recordCheck(`decision ${viewport.width} initial rows`, rows > 0 && rows <= 10, `rows=${rows}`);
    recordCheck(`decision ${viewport.width} native search`, searchRows === 1);
    recordCheck(`decision ${viewport.width} native filter`, filterRows === 1);
    recordCheck(`decision ${viewport.width} no page overflow`, metrics.noPageOverflow);
    recordCheck(`decision ${viewport.width} text contrast`, contrast.failures.length === 0);
  } catch (error) {
    observations.pageErrors.push({ phase: `decision-${viewport.width}`, error: errorMessage(error) });
    recordCheck(`decision ${viewport.width} acceptance`, false, errorMessage(error));
  } finally {
    await close();
  }
}

async function runStructuredEditorAcceptance(viewport) {
  const { browserPage: page, close } = await openPage(viewport, {});
  try {
    await page.goto(`${webBaseURL}/evaluation-templates/classification-evaluation%403`, {
      waitUntil: "domcontentloaded"
    });
    await waitForWorkspace(page);
    const drawer = page.getByRole("dialog").filter({ has: page.getByRole("heading", { name: "编辑评测模板", exact: true }) });
    await drawer.waitFor({ timeout: 30_000 });
    await drawer.locator('[data-editor-target="metrics"] button').click();
    const list = drawer.locator(".template-metric-list");
    await list.locator("tbody tr").first().waitFor({ timeout: 20_000 });
    const initialRows = await list.locator("tbody tr").count();
    const initialInputs = await list.locator("input, textarea, [data-slot=select-trigger]").count();
    await list.getByRole("button", { name: "添加指标", exact: true }).click();
    await page.waitForTimeout(300);
    const rowsAfterAdd = await list.locator("tbody tr").count();
    const drafts = await list.locator(".field-list-draft").count();
    const search = await openTableSearch(page, list.locator(".resource-data-table"), "搜索");
    await search.fill("zzzz-no-saved-metric");
    await search.press("Enter");
    await page.waitForTimeout(350);
    const rowsAfterSearch = await list.locator("tbody tr").count();
    const draftsAfterSearch = await list.locator(".field-list-draft").count();
    const mountedInputsAfterSearch = await list.locator("input, textarea, [data-slot=select-trigger]").count();
    const metrics = await pageMetricsSnapshot(page);
    const contrast = await page.evaluate(scanContrast);
    await capture(page, `independent-structured-editor-${viewport.width}x${viewport.height}.png`);
    observations.structuredEditor.push({
      viewport,
      initialRows,
      initialInputs,
      rowsAfterAdd,
      drafts,
      rowsAfterSearch,
      draftsAfterSearch,
      mountedInputsAfterSearch,
      metrics,
      contrast,
      screenshot: `independent-structured-editor-${viewport.width}x${viewport.height}.png`
    });
    recordCheck(`structured editor ${viewport.width} initial rows`, initialRows >= 10, `rows=${initialRows}`);
    recordCheck(`structured editor ${viewport.width} add draft`, rowsAfterAdd === initialRows + 1 && drafts >= 1);
    recordCheck(
      `structured editor ${viewport.width} draft survives search`,
      rowsAfterSearch >= 1 && draftsAfterSearch >= 1,
      { rowsAfterSearch, draftsAfterSearch }
    );
    recordCheck(
      `structured editor ${viewport.width} controls remain mounted`,
      mountedInputsAfterSearch >= draftsAfterSearch,
      { mountedInputsAfterSearch, draftsAfterSearch }
    );
    recordCheck(`structured editor ${viewport.width} no page overflow`, metrics.noPageOverflow);
    recordCheck(`structured editor ${viewport.width} text contrast`, contrast.failures.length === 0);
  } catch (error) {
    observations.pageErrors.push({ phase: `structured-${viewport.width}`, error: errorMessage(error) });
    recordCheck(`structured editor ${viewport.width} acceptance`, false, errorMessage(error));
  } finally {
    await close();
  }
}

async function runReducedMotionAcceptance() {
  const viewport = viewports[0];
  let initialMotion = null;
  let runtimeMotion = null;
  const initial = await openPage(viewport, { tasks: "mock" }, "reduce");
  try {
    await initial.browserPage.goto(`${webBaseURL}/tasks`, { waitUntil: "domcontentloaded" });
    await waitForWorkspace(initial.browserPage);
    const table = initial.browserPage.locator(".resource-data-table").first();
    await table.locator("tbody tr").first().waitFor({ timeout: 30_000 });
    await initial.browserPage.waitForTimeout(700);
    initialMotion = await motionSnapshot(initial.browserPage, table);
    await capture(initial.browserPage, "independent-reduced-motion-initial-1280x720.png");
    observations.reducedMotion.push({ phase: "initial", initialMotion });
  } finally {
    await initial.close();
  }

  const runtime = await openPage(viewport, { tasks: "mock" }, "no-preference");
  try {
    const page = runtime.browserPage;
    await page.goto(`${webBaseURL}/tasks`, { waitUntil: "domcontentloaded" });
    await waitForWorkspace(page);
    const table = page.locator(".resource-data-table").first();
    await table.locator("tbody tr").first().waitFor();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await table.getByRole("button", { name: "下一页", exact: true }).click();
    await page.waitForTimeout(700);
    runtimeMotion = await motionSnapshot(page, table);
    const frameTiming = await sampleFrames(page, 500);
    const performance = await performanceSnapshot(page);
    await capture(page, "independent-reduced-motion-runtime-1280x720.png");
    observations.reducedMotion.push({ phase: "runtime", runtimeMotion, frameTiming, performance });
    recordCheck(
      "reduced motion initial",
      initialMotion?.runningFiniteAnimations === 0,
      initialMotion
    );
    recordCheck(
      "reduced motion runtime",
      runtimeMotion?.runningFiniteAnimations === 0,
      runtimeMotion
    );
  } catch (error) {
    observations.pageErrors.push({ phase: "reduced-motion", error: errorMessage(error) });
    recordCheck("reduced motion acceptance", false, errorMessage(error));
  } finally {
    await runtime.close();
  }
}

async function openPage(viewport, modes, reducedMotion = "no-preference") {
  const context = await browser.newContext({
    viewport,
    locale: "zh-CN",
    timezoneId: "Asia/Shanghai",
    reducedMotion,
    acceptDownloads: true
  });
  const page = await context.newPage();
  page.on("console", (message) => {
    observations.console.push({
      type: message.type(),
      text: message.text(),
      location: message.location()
    });
  });
  page.on("pageerror", (error) => {
    observations.pageErrors.push({ phase: "browser-pageerror", error: error.message });
  });
  await page.addInitScript(() => {
    window.localStorage.setItem("solutionbench.language", "zh-CN");
    window.__independentAcceptance = {
      longTasks: [],
      layoutShifts: [],
      fpsFrames: []
    };
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          window.__independentAcceptance.longTasks.push({
            startTime: entry.startTime,
            duration: entry.duration
          });
        }
      }).observe({ type: "longtask", buffered: true });
    } catch {}
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            window.__independentAcceptance.layoutShifts.push({
              startTime: entry.startTime,
              value: entry.value
            });
          }
        }
      }).observe({ type: "layout-shift", buffered: true });
    } catch {}
  });
  await page.route("**/api/v1/**", (route) => fulfillAPIRoute(route, modes));
  return {
    browserPage: page,
    close: () => context.close()
  };
}

async function fulfillAPIRoute(route, modes) {
  const request = route.request();
  const url = new URL(request.url());
  const pathname = url.pathname;
  if (pathname.endsWith("/events")) {
    return fulfill(route, 200, "text/event-stream", "");
  }
  if (modes.tasks === "mock" && pathname === "/api/v1/tasks") {
    return fulfillJSON(route, { items: taskRows });
  }
  if (modes.schedules === "mock" && pathname === "/api/v1/regression-schedules") {
    return fulfillJSON(route, { items: scheduleRows });
  }
  if (modes.datasets === "mock" && pathname === "/api/v1/datasets") {
    return fulfillJSON(route, { items: datasetRows });
  }
  if (modes.datasets === "mock" && pathname === "/api/v1/datasets/data-long") {
    return fulfillJSON(route, datasetRows[0]);
  }
  if (modes.datasets === "mock" && pathname === "/api/v1/datasets/data-long/versions") {
    return fulfillJSON(route, { items: [datasetVersion] });
  }
  if (modes.datasets === "mock" && pathname === "/api/v1/dataset-versions/version-long-2/cases") {
    return fulfillJSON(route, { items: caseRows });
  }
  if (modes.datasets === "mock" && pathname === "/api/v1/datasets/data-long/imports") {
    return fulfillJSON(route, importSession);
  }
  if (modes.results === "mock" && pathname === `/api/v1/runs/${selectedRunID}/results`) {
    return fulfillJSON(route, { items: runResults });
  }
  if (modes.results === "mock" && pathname.startsWith(`/api/v1/runs/${selectedRunID}/results/`)) {
    const id = pathname.split("/").at(-1);
    const result = runResults.find((item) => item.id === id) ?? runResults[0];
    return fulfillJSON(route, {
      result,
      case: {
        id: result.case_id,
        external_id: `Independent case ${result.id}`,
        input: { text: `Case input ${"long-value-".repeat(60)}` },
        reference_output: { label: "positive" },
        slices: {}
      }
    });
  }
  if (modes.reviews === "mock" && pathname === `/api/v1/runs/${selectedRunID}/reviews`) {
    return fulfillJSON(route, { items: [reviewSession] });
  }
  if (
    modes.reviews === "mock" &&
    pathname === `/api/v1/runs/${selectedRunID}/reviews/${reviewSession.id}/items`
  ) {
    return fulfillJSON(route, { items: reviewItems });
  }
  if (
    modes.reviews === "mock" &&
    request.method() === "PATCH" &&
    pathname.startsWith(`/api/v1/runs/${selectedRunID}/reviews/${reviewSession.id}/items/`)
  ) {
    return fulfillJSON(route, { item: reviewItems[0], session: reviewSession });
  }

  const response = await fetch(`${apiBaseURL}${pathname}${url.search}`, {
    method: request.method(),
    headers: sanitizedRequestHeaders(request),
    body: ["GET", "HEAD"].includes(request.method()) ? undefined : request.postDataBuffer()
  });
  const headers = {};
  response.headers.forEach((value, key) => {
    if (!["content-encoding", "content-length", "transfer-encoding", "connection"].includes(key)) {
      headers[key] = value;
    }
  });
  return route.fulfill({
    status: response.status,
    headers,
    body: Buffer.from(await response.arrayBuffer())
  });
}

function sanitizedRequestHeaders(request) {
  const headers = {};
  for (const [key, value] of Object.entries(request.headers())) {
    if (!["host", "content-length", "connection", "accept-encoding"].includes(key)) {
      headers[key] = value;
    }
  }
  return headers;
}

function fulfillJSON(route, body, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    headers: { "cache-control": "no-store" },
    body: JSON.stringify(body)
  });
}

function fulfill(route, status, contentType, body) {
  return route.fulfill({ status, contentType, body });
}

async function waitForWorkspace(page) {
  await page.locator("#root .page-stack, #root main").first().waitFor({ timeout: 30_000 });
  await page.waitForTimeout(1000);
}

async function openTableSearch(page, table, label) {
  const input = table.getByRole("searchbox", { name: label, exact: true });
  if (!(await input.isVisible().catch(() => false))) {
    await table.getByRole("button", { name: label, exact: true }).click();
  }
  await input.waitFor({ state: "visible" });
  return input;
}

async function waitForRows(page, table, count) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if ((await table.locator("tbody tr").count()) === count) return;
    await page.waitForTimeout(100);
  }
  const actual = await table.locator("tbody tr").count();
  throw new Error(`Expected ${count} rows, found ${actual}`);
}

async function pageMetricsSnapshot(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const body = document.body;
    return {
      viewport: { width: innerWidth, height: innerHeight },
      document: {
        clientWidth: root.clientWidth,
        scrollWidth: root.scrollWidth,
        clientHeight: root.clientHeight,
        scrollHeight: root.scrollHeight
      },
      body: {
        clientWidth: body.clientWidth,
        scrollWidth: body.scrollWidth
      },
      noPageOverflow: root.scrollWidth <= root.clientWidth + 1,
      activeModality: document.documentElement.dataset.inputModality ?? "",
      renderedFonts: {
        body: getComputedStyle(body).fontFamily,
        mono: getComputedStyle(document.querySelector(".mono, code, pre") ?? body).fontFamily
      }
    };
  });
}

async function scrollerMetrics(table) {
  const scroller = table.locator('[data-slot="table-scroller"]');
  if (!(await scroller.count())) {
    return { missing: true, clientWidth: 0, scrollWidth: 0 };
  }
  return scroller.first().evaluate((element) => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
    overflowX: getComputedStyle(element).overflowX,
    overflowY: getComputedStyle(element).overflowY
  }));
}

async function capture(page, filename) {
  await page.waitForTimeout(250);
  await page.screenshot({
    path: path.join(evidenceDir, filename),
    fullPage: true,
    animations: "disabled"
  });
  return filename;
}

async function focusDecoration(page, element) {
  return element.evaluate((target) => {
    const nodes = [];
    let node = target;
    while (node) {
      nodes.push(node);
      node = node.parentElement;
    }
    const indicators = [];
    for (const item of nodes) {
      const style = getComputedStyle(item);
      const outlineVisible =
        style.outlineStyle !== "none" &&
        Number.parseFloat(style.outlineWidth || "0") > 0 &&
        style.outlineColor !== "rgba(0, 0, 0, 0)";
      const shadowVisible =
        style.boxShadow !== "none" &&
        style.boxShadow !== "rgba(0, 0, 0, 0) 0px 0px 0px 0px";
      if (outlineVisible || shadowVisible) {
        indicators.push({
          tag: item.tagName,
          slot: item.getAttribute("data-slot") ?? "",
          className: item.className,
          outline: style.outline,
          boxShadow: style.boxShadow,
          border: style.border
        });
      }
    }
    return {
      modality: document.documentElement.dataset.inputModality ?? "",
      tag: target.tagName,
      name: target.getAttribute("aria-label") ?? target.getAttribute("name") ?? "",
      indicators,
      indicatorCount: indicators.length
    };
  });
}

async function activeElementSnapshot(page) {
  return page.evaluate(() => {
    const element = document.activeElement;
    if (!(element instanceof HTMLElement)) {
      return { tag: "", label: "", className: "" };
    }
    return {
      tag: element.tagName,
      label:
        element.getAttribute("aria-label") ??
        element.getAttribute("title") ??
        element.textContent?.trim().slice(0, 120) ??
        "",
      className: element.className,
      dataSlot: element.getAttribute("data-slot") ?? ""
    };
  });
}

async function interactiveStateColors(page, table) {
  const row = table.locator("tbody tr").first();
  const trigger = table.getByRole("button", { name: /^筛选条件/ });
  const read = (locator) =>
    locator.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        color: style.color,
        backgroundColor: style.backgroundColor,
        borderColor: style.borderColor,
        boxShadow: style.boxShadow,
        outline: style.outline
      };
    });
  const defaultRow = await read(row);
  await row.hover();
  await page.waitForTimeout(220);
  const hoverRow = await read(row);
  await row.locator('input[type="checkbox"]').click();
  await page.waitForTimeout(220);
  const selectedRow = await read(row);
  const defaultFilter = await read(trigger);
  await trigger.hover();
  await page.waitForTimeout(220);
  const hoverFilter = await read(trigger);
  await page.mouse.move(1, 1);
  return { defaultRow, hoverRow, selectedRow, defaultFilter, hoverFilter };
}

async function motionSnapshot(page, table) {
  return page.evaluate((root) => {
    const animations = root.getAnimations({ subtree: true }).map((animation) => {
      const timing = animation.effect?.getComputedTiming();
      return {
        playState: animation.playState,
        duration: timing?.duration,
        iterations: timing?.iterations,
        easing: timing?.easing,
        target: animation.effect?.target?.getAttribute?.("data-slot") ?? animation.effect?.target?.tagName ?? ""
      };
    });
    const row = root.querySelector("tbody tr");
    const rowStyle = row ? getComputedStyle(row) : null;
    return {
      animations,
      runningFiniteAnimations: animations.filter(
        (animation) =>
          animation.playState === "running" &&
          animation.iterations !== Infinity &&
          Number(animation.duration) > 1
      ).length,
      row: rowStyle
        ? {
            animationName: rowStyle.animationName,
            animationDuration: rowStyle.animationDuration,
            transitionDuration: rowStyle.transitionDuration,
            transform: rowStyle.transform,
            opacity: rowStyle.opacity
          }
        : null
    };
  }, await table.elementHandle());
}

async function sampleFrames(page, durationMs) {
  return page.evaluate((duration) => new Promise((resolve) => {
    const frames = [];
    let previous = performance.now();
    const start = previous;
    const tick = (now) => {
      frames.push(now - previous);
      previous = now;
      if (now - start < duration) {
        requestAnimationFrame(tick);
      } else {
        const dropped = frames.filter((value) => value > 25).length;
        resolve({
          frameCount: frames.length,
          averageMs: frames.reduce((sum, value) => sum + value, 0) / Math.max(1, frames.length),
          maxMs: Math.max(...frames, 0),
          droppedOver25ms: dropped
        });
      }
    };
    requestAnimationFrame(tick);
  }), durationMs);
}

async function performanceSnapshot(page) {
  return page.evaluate(() => {
    const data = window.__independentAcceptance ?? { longTasks: [], layoutShifts: [] };
    return {
      longTasks: data.longTasks,
      maxLongTaskMs: Math.max(0, ...data.longTasks.map((entry) => entry.duration)),
      longTasksOver50ms: data.longTasks.filter((entry) => entry.duration > 50).length,
      cls: data.layoutShifts.reduce((sum, entry) => sum + entry.value, 0)
    };
  });
}

function recordCheck(name, pass, detail) {
  observations.checks.push({ name, pass: Boolean(pass), detail });
}

function errorMessage(error) {
  return error instanceof Error ? `${error.message}\n${error.stack ?? ""}` : String(error);
}

function scanContrast() {
  const parseColor = (raw) => {
    if (!raw || raw === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
    if (raw.startsWith("color(srgb")) {
      const match = raw.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)/);
      if (match) {
        return {
          r: Number(match[1]) * 255,
          g: Number(match[2]) * 255,
          b: Number(match[3]) * 255,
          a: match[4] === undefined ? 1 : Number(match[4])
        };
      }
    }
    const match = raw.match(/rgba?\(([^)]+)\)/);
    if (!match) return { r: 0, g: 0, b: 0, a: 0 };
    const values = match[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    return {
      r: values[0] ?? 0,
      g: values[1] ?? 0,
      b: values[2] ?? 0,
      a: values[3] === undefined ? 1 : values[3]
    };
  };
  const over = (foreground, background) => {
    const alpha = foreground.a + background.a * (1 - foreground.a);
    if (alpha <= 0) return { r: 255, g: 255, b: 255, a: 1 };
    return {
      r: (foreground.r * foreground.a + background.r * background.a * (1 - foreground.a)) / alpha,
      g: (foreground.g * foreground.a + background.g * background.a * (1 - foreground.a)) / alpha,
      b: (foreground.b * foreground.a + background.b * background.a * (1 - foreground.a)) / alpha,
      a: alpha
    };
  };
  const effectiveBackground = (element) => {
    const layers = [];
    let node = element;
    while (node) {
      const color = parseColor(getComputedStyle(node).backgroundColor);
      if (color.a > 0) {
        layers.push(color);
        if (color.a >= 0.999) break;
      }
      node = node.parentElement;
    }
    let result = { r: 255, g: 255, b: 255, a: 1 };
    for (let index = layers.length - 1; index >= 0; index--) {
      result = over(layers[index], result);
    }
    return result;
  };
  const luminance = (color) => {
    const channel = (value) => {
      const normalized = value / 255;
      return normalized <= 0.03928
        ? normalized / 12.92
        : ((normalized + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
  };
  const contrast = (left, right) => {
    const first = luminance(left);
    const second = luminance(right);
    return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
  };
  const samples = [];
  const failures = [];
  const seen = new Set();
  for (const element of document.querySelectorAll("body *")) {
    if (!(element instanceof HTMLElement)) continue;
    if (["SCRIPT", "STYLE", "NOSCRIPT", "OPTION"].includes(element.tagName)) continue;
    if (!element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const directText = Array.from(element.childNodes)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent?.trim() ?? "")
      .join(" ")
      .trim();
    if (!directText) continue;
    const rect = element.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) continue;
    const style = getComputedStyle(element);
    const foreground = parseColor(style.color);
    const background = effectiveBackground(element);
    const rendered = over(foreground, background);
    const ratio = contrast(rendered, background);
    const key = `${style.color}|${style.backgroundColor}|${Math.round(ratio * 100)}|${directText.slice(0, 30)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const sample = {
      text: directText.slice(0, 100),
      tag: element.tagName,
      className: element.className,
      color: style.color,
      backgroundColor: style.backgroundColor,
      effectiveBackground: `rgb(${Math.round(background.r)}, ${Math.round(background.g)}, ${Math.round(background.b)})`,
      fontSize: style.fontSize,
      fontWeight: style.fontWeight,
      ratio: Number(ratio.toFixed(2))
    };
    samples.push(sample);
    if (ratio < 4.5) failures.push(sample);
  }
  for (const input of document.querySelectorAll("input, textarea")) {
    if (!(input instanceof HTMLElement)) continue;
    if (!input.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const placeholder = input.getAttribute("placeholder");
    if (!placeholder) continue;
    const style = getComputedStyle(input, "::placeholder");
    const background = effectiveBackground(input);
    const foreground = parseColor(style.color);
    const ratio = contrast(over(foreground, background), background);
    const sample = {
      text: placeholder.slice(0, 100),
      tag: "PLACEHOLDER",
      color: style.color,
      effectiveBackground: `rgb(${Math.round(background.r)}, ${Math.round(background.g)}, ${Math.round(background.b)})`,
      fontSize: style.fontSize,
      fontWeight: style.fontWeight,
      ratio: Number(ratio.toFixed(2))
    };
    samples.push(sample);
    if (ratio < 4.5) failures.push(sample);
  }
  return {
    sampleCount: samples.length,
    minimumRatio: Math.min(...samples.map((sample) => sample.ratio), 99),
    failures: failures.slice(0, 50),
    samples: samples.slice(0, 250)
  };
}
