import fs from "node:fs/promises";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { expectReadableText } from "./contrast";
import {
  collectSameRowFieldAlignment,
  expectSameRowFieldAlignment
} from "./field-alignment";
import { mockSchedulesAndRunCatalog, mockWorkspace, task } from "./fixtures";
import { routedEditor } from "./routed-editor";
import { openTableSearch, tableLabels } from "./table-controls";

const evidenceDirectory =
  "../../acceptance/evidence/frontend-design-conformance-v1";

const routes = [
  "/overview",
  "/solution-templates",
  "/evaluation-templates",
  "/datasets",
  "/tasks",
  "/solutions",
  "/plans",
  "/schedules",
  "/runs",
  "/runs/run-plan-1-new"
] as const;

const editorRoutes = [
  {
    path: "/tasks/text-classification",
    heading: "编辑 Task",
    slug: "task-editor"
  },
  {
    path: "/datasets/data-1",
    heading: "编辑数据集",
    slug: "dataset-editor"
  },
  {
    path: "/solution-templates/openai-compatible-chat%401",
    heading: "编辑方案模板",
    slug: "solution-template-editor"
  },
  {
    path: "/evaluation-templates/classification-evaluation%401",
    heading: "编辑评测模板",
    slug: "evaluation-template-editor"
  },
  {
    path: "/solutions/sol-1",
    heading: "编辑方案",
    slug: "solution-editor"
  },
  {
    path: "/plans/plan-1",
    heading: "编辑评测计划",
    slug: "plan-editor"
  },
  {
    path: "/schedules/schedule-1",
    heading: "编辑定时任务",
    slug: "schedule-editor"
  },
  {
    path: "/schedules/new",
    heading: "新建定时任务",
    slug: "schedule-create"
  }
] as const;

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
]) {
  test(`compact design conformance at ${viewport.width}x${viewport.height}`, async ({
    page
  }) => {
    test.setTimeout(120000);
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockSchedulesAndRunCatalog(page, "zh-CN");

    for (const route of routes) {
      await test.step(route, async () => {
        await page.goto(route);
        await expect(page.locator("main .page-header h1, main h1").first()).toBeVisible({
          timeout: 30000
        });
        await waitForVisualSettled(page);

        await expectNoPageOverflow(page);
        await expectCompactInteractionGeometry(page);
        await expectCompactContentGeometry(page);
        await expectButtonLabelsContained(page);
        await expectReadableText(page.locator("main"));

        if (process.env.FRONTEND_CONFORMANCE_EVIDENCE === "1") {
          const slug = route.replaceAll("/", "-").replace(/^-/, "");
          await saveEvidence(page, `${viewport.width}x${viewport.height}-${slug}.png`);
        }
      });
    }
  });
}

test("representative routed editor, tabs, fields and states retain compact geometry", async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockSchedulesAndRunCatalog(page, "zh-CN");
  await page.goto("/tasks/text-classification");

  const editor = routedEditor(page);
  await expect(editor.getByRole("heading", { name: "编辑 Task", exact: true })).toBeVisible();
  await waitForVisualSettled(page);
  await expectNoPageOverflow(page);
  await expectCompactInteractionGeometry(page, editor);
  await expectCompactContentGeometry(page, editor);
  await expectButtonLabelsContained(page, editor);
  await expectReadableText(editor);

  const cancel = editor.getByRole("button", { name: "取消", exact: true });
  const initial = await circleMetrics(cancel);
  await cancel.hover();
  const hovered = await circleMetrics(cancel);
  await cancel.focus();
  const focused = await circleMetrics(cancel);
  expect(Math.abs(hovered.width - initial.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(hovered.height - initial.height)).toBeLessThanOrEqual(1);
  expect(Math.abs(focused.width - initial.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(focused.height - initial.height)).toBeLessThanOrEqual(1);
  expect(await cancel.evaluate((element) => getComputedStyle(element).outlineStyle)).not.toBe(
    "none"
  );

  const activeTab = editor.locator('[role="tab"][aria-selected="true"]:visible').first();
  if (await activeTab.count()) {
    await expectReadableText(activeTab);
  }

  if (process.env.FRONTEND_CONFORMANCE_EVIDENCE === "1") {
    await saveEvidence(page, "1440x900-task-editor.png");
  }
});

test("shared fields and actions preserve compact control heights", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockSchedulesAndRunCatalog(page, "zh-CN");
  await page.goto("/tasks/text-classification");
  const editor = routedEditor(page);
  await expect(editor.getByRole("heading", { name: "编辑 Task", exact: true })).toBeVisible();
  await waitForVisualSettled(page);

  const metrics = await editor.evaluate((root) => {
    const inspect = (selector: string) => {
      const element = root.querySelector<HTMLElement>(selector);
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      const selectSurface = element.closest<HTMLElement>(
        '[data-slot="select-surface"]'
      );
      const radiusSource = selectSurface ?? element;
      return {
        height: rect.height,
        width: rect.width,
        radius: parseFloat(getComputedStyle(radiusSource).borderTopLeftRadius),
        text: element.textContent?.trim().slice(0, 40) ?? ""
      };
    };
    return {
      selectSurface: inspect('.editor-form .library-select [data-slot="select-surface"]'),
      selectTrigger: inspect('.editor-form .library-select [data-slot="select-trigger"]'),
      inputSurface: inspect('.editor-form [data-slot="input-surface"]'),
      textareaSurface: inspect('.editor-form [data-slot="textarea-surface"]'),
      stepAction: inspect(".editor-step-navigation button"),
      panelAction: inspect("[data-editor-target] button"),
      cancelAction: inspect('[data-slot="button-control"]')
    };
  });
  expect(metrics.selectSurface).toMatchObject({ height: 36 });
  expect(metrics.selectTrigger).toMatchObject({ height: 34 });
  expect(metrics.inputSurface).toMatchObject({ height: 36 });
  expect(metrics.stepAction).toMatchObject({ height: 32 });
  expect(metrics.panelAction).toMatchObject({ height: 32 });
  for (const control of Object.values(metrics)) {
    if (!control) continue;
    const circular =
      Math.abs(control.width - control.height) <= 1 &&
      control.radius >= Math.min(control.width, control.height) / 2 - 1;
    expect(
      circular || (control.radius >= 5 && control.radius <= 12),
      JSON.stringify(control)
    ).toBe(true);
  }

  await page.goto("/datasets");
  await page.getByRole("button", { name: "新建数据集", exact: true }).click();
  const createEditor = routedEditor(page);
  const textarea = createEditor.locator("textarea:visible").first();
  await expect(textarea).toBeVisible();
  const textareaMetrics = await textarea.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const surface = element.closest<HTMLElement>('[data-slot="textarea-surface"]');
    return {
      height: rect.height,
      radius: surface ? parseFloat(getComputedStyle(surface).borderTopLeftRadius) : 0
    };
  });
  expect(textareaMetrics.height).toBeGreaterThanOrEqual(76);
  expect(textareaMetrics.radius).toBe(6);
});

test("pointer focus adds no frame while keyboard focus remains visible", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockSchedulesAndRunCatalog(page, "zh-CN");
  await page.goto("/solution-templates");
  await expect(page.locator("main h1").first()).toBeVisible();
  await waitForVisualSettled(page);

  const table = page.locator(".resource-data-table");
  const searchTrigger = table.locator('[data-slot="search-field-trigger"]');
  await searchTrigger.click();
  const searchInput = table.getByRole("searchbox", {
    name: tableLabels["zh-CN"].search,
    exact: true
  });
  const searchGroup = table.locator('[data-slot="table-search"]');
  await expect(searchInput).toBeVisible();
  await waitForVisualSettled(page);
  const searchBox = await inspectFocusState(searchInput);
  const searchGroupBox = await inspectFocusState(searchGroup);
  await searchInput.click();
  await expectNoPointerFocusDecoration(searchInput);
  const pointerSearchGroup = await inspectFocusState(searchGroup);
  expect(
    pointerSearchGroup.outlineStyle === "none" ||
      parseFloat(pointerSearchGroup.outlineWidth) === 0,
    JSON.stringify(pointerSearchGroup)
  ).toBe(true);
  expect(pointerSearchGroup.boxShadow).toBe(searchGroupBox.boxShadow);
  const pointerSearch = await inspectFocusState(searchInput);
  expect(Math.abs(pointerSearch.width - searchBox.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(pointerSearch.height - searchBox.height)).toBeLessThanOrEqual(1);
  await saveEvidence(page, "1440x900-pointer-focus-search.png");

  const filterTrigger = table.locator('[data-slot="table-filter-trigger"]');
  await filterTrigger.click();
  const filterDialog = page.getByRole("dialog");
  const filterField = filterDialog.locator(
    '[data-slot="filter-field"] [data-slot="select-trigger"]'
  );
  const filterFieldBefore = await inspectFocusState(filterField);
  const filterSelectBefore = await inspectFocusState(
    filterDialog.locator('[data-slot="filter-field"] [data-slot="select"]')
  );
  await filterField.click();
  await expect(page.getByRole("listbox")).toBeVisible();
  await expectNoPointerFocusDecoration(filterField, filterFieldBefore);
  await expectNoPointerFocusDecoration(
    filterDialog.locator('[data-slot="filter-field"] [data-slot="select"]'),
    filterSelectBefore
  );
  const pointerSelect = await inspectFocusState(filterField);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");

  const activeNavigation = page.locator(
    '[data-slot="sidebar-item"][aria-current="page"]'
  );
  const activeNavigationBefore = await inspectFocusState(activeNavigation);
  await activeNavigation.click();
  await expectNoPointerFocusDecoration(activeNavigation, activeNavigationBefore);
  const pointerNavigation = await inspectFocusState(activeNavigation);

  const railToggle = page.locator('[data-slot="sidebar-toggle"]');
  await railToggle.click();
  await waitForVisualSettled(page);
  await expectNoPointerFocusDecoration(railToggle);

  const checkbox = page.getByRole("checkbox").first();
  await checkbox.click({ force: true });
  await expectNoPointerFocusDecoration(checkbox);

  await openTableSearch(table, tableLabels["zh-CN"]);
  await restoreKeyboardModality(page);
  await searchInput.focus();
  await expectVisibleKeyboardFocus(searchGroup);
  const keyboardSearch = await elementState(searchInput);
  const keyboardSearchGroup = await inspectFocusState(searchGroup);
  await page.keyboard.press("Tab");
  const tabbedFocus = page.locator(":focus");
  await expect(tabbedFocus).toHaveCount(1);
  await expectVisibleKeyboardFocus(tabbedFocus);

  await page.locator(".resource-name-button").first().click();
  const editor = routedEditor(page);
  await expect(editor.getByRole("heading", { name: "编辑方案模板" })).toBeVisible();
  await waitForVisualSettled(page);

  const parameterStep = editor.locator('[data-editor-target="parameters"] button');
  await parameterStep.click();
  await expectNoPointerFocusDecoration(parameterStep);

  const input = editor.getByRole("textbox", {
    name: "参数说明",
    exact: true
  }).first();
  const inputBox = await inspectFocusState(input);
  await input.click();
  await expectNoPointerFocusDecoration(input);
  const pointerInput = await inspectFocusState(input);
  expect(Math.abs(pointerInput.width - inputBox.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(pointerInput.height - inputBox.height)).toBeLessThanOrEqual(1);
  const previous = editor.getByRole("button", { name: "上一步", exact: true });
  if (await previous.count()) {
    await restoreKeyboardModality(page);
    await previous.focus();
    await expectVisibleKeyboardFocus(previous);
  }

  await page.goto("/datasets");
  await page.getByRole("button", { name: "新建数据集", exact: true }).click();
  const datasetEditor = routedEditor(page);
  const textarea = datasetEditor.locator("textarea:visible").first();
  const textareaBox = await inspectFocusState(textarea);
  await textarea.click();
  await expectNoPointerFocusDecoration(textarea);
  const pointerTextarea = await inspectFocusState(textarea);
  expect(Math.abs(pointerTextarea.width - textareaBox.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(pointerTextarea.height - textareaBox.height)).toBeLessThanOrEqual(1);
  await saveEvidence(page, "1440x900-pointer-focus-textarea.png");

  await restoreKeyboardModality(page);
  await textarea.focus();
  await expectVisibleKeyboardFocus(textarea);
  const keyboardTextarea = await elementState(textarea);
  await saveEvidence(page, "1440x900-keyboard-focus-textarea.png");

  await page.goto("/tasks");
  await page.locator(".resource-name-button").first().click();
  const taskEditor = routedEditor(page);
  await expect(taskEditor.getByRole("heading", { name: "编辑 Task" })).toBeVisible();
  const contextTab = taskEditor.getByRole("tab").last();
  await contextTab.click();
  await expect(contextTab).toHaveAttribute("aria-selected", "true");
  await expectNoPointerFocusDecoration(contextTab);
  const pointerTab = await inspectFocusState(contextTab);

  await restoreKeyboardModality(page);
  await contextTab.focus();
  await expectVisibleKeyboardFocus(contextTab);
  await saveEvidence(page, "1440x900-keyboard-focus-tab.png");

  await saveJsonEvidence("pointer-keyboard-focus-results.json", {
    modality: await page.locator("html").getAttribute("data-input-modality"),
    pointer: {
      search: pointerSearch,
      select: pointerSelect,
      navigation: pointerNavigation,
      input: pointerInput,
      textarea: pointerTextarea,
      tab: pointerTab
    },
    keyboard: {
      search: keyboardSearch,
      searchGroup: keyboardSearchGroup,
      textarea: keyboardTextarea,
      tab: await elementState(contextTab)
    }
  });
});

test("icon actions remain circular and labels remain inside compact actions while pending", async ({
  page
}) => {
  test.setTimeout(45000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockSchedulesAndRunCatalog(page, "zh-CN");
  let releaseRequest!: () => void;
  const gate = new Promise<void>((resolve) => {
    releaseRequest = resolve;
  });
  let requests = 0;
  await page.route("**/api/v1/regression-schedules/schedule-1/trigger**", async (route) => {
    requests += 1;
    await gate;
    await route.fulfill({
      status: 202,
      contentType: "application/json",
      body: JSON.stringify({
        executed: true,
        reused: true,
        execution: {
          id: "execution-circular",
          plan_id: "plan-1",
          plan_version: "1",
          run_group_id: "run-group-circular",
          status: "queued",
          item_count: 1,
          created_at: "2026-11-10T00:00:00Z"
        }
      })
    });
  });

  await page.goto("/schedules");
  const run = page.getByRole("button", { name: "立即运行 每日分类回归", exact: true });
  const rail = page.getByRole("button", { name: "收起侧边栏", exact: true });
  expect(await circleMetrics(rail)).toMatchObject({ circular: true });
  expect(await compactRadiusMetrics(run)).toBe(true);

  await run.hover();
  await expectButtonLabelsContained(page);
  await expectReadableText(run);
  await run.click();
  await expectSharedPending(run);
  await expect(run).toContainText("运行");
  expect(await compactRadiusMetrics(run)).toBe(true);
  await expectButtonLabelsContained(page);

  await run.evaluate((button: HTMLButtonElement) => button.click());
  await page.waitForTimeout(100);
  expect(requests).toBe(1);
  if (process.env.FRONTEND_CONFORMANCE_EVIDENCE === "1") {
    await saveEvidence(page, "1440x900-pending-action.png");
  }

  releaseRequest();
  await expectSharedIdle(run);
  expect(await compactRadiusMetrics(run)).toBe(true);
});

test("results cancellation and report exports use the shared pending lifecycle", async ({
  page
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockWorkspace(page, true);

  const runningRun = {
    id: "run-1",
    task_id: task.id,
    dataset_version_id: "version-1",
    solution_id: "sol-1",
    status: "running",
    total_cases: 12,
    completed_cases: 4,
    failed_cases: 0,
    baseline: false,
    created_at: "2026-11-10T00:00:00Z",
    summary: {
      metrics: [],
      usage: {},
      cost: {}
    }
  };
  await page.route("**/api/v1/runs/run-1", (route) =>
    route.fulfill({ json: runningRun })
  );

  let releaseCancel!: () => void;
  const cancelGate = new Promise<void>((resolve) => {
    releaseCancel = resolve;
  });
  let cancelRequests = 0;
  await page.route("**/api/v1/runs/run-1/cancel", async (route) => {
    cancelRequests += 1;
    await cancelGate;
    await route.fulfill({ json: runningRun });
  });

  let releaseReport!: () => void;
  const reportGate = new Promise<void>((resolve) => {
    releaseReport = resolve;
  });
  let reportRequests = 0;
  await page.route("**/api/v1/runs/run-1/report?*", async (route) => {
    reportRequests += 1;
    await reportGate;
    await route.fulfill({
      status: 200,
      contentType: "text/html",
      body: "<!doctype html><title>SolutionBench report</title>"
    });
  });

  await page.goto("/runs/run-1");
  const runDialog = page.getByRole("dialog");
  const cancel = runDialog.getByRole("button", { name: "取消", exact: true });
  await cancel.click();
  await expectSharedPending(cancel);
  await cancel.evaluate((button: HTMLButtonElement) => button.click());
  await page.waitForTimeout(100);
  expect(cancelRequests).toBe(1);
  releaseCancel();
  await expectSharedIdle(cancel);

  const html = page.getByRole("button", { name: "HTML", exact: true });
  const download = page.waitForEvent("download");
  await html.click();
  await expectSharedPending(html);
  await html.evaluate((button: HTMLButtonElement) => button.click());
  await page.waitForTimeout(100);
  expect(reportRequests).toBe(1);
  releaseReport();
  await download;
  await expectSharedIdle(html);
});

test("retry, refresh and deletion recheck actions preserve pending state", async ({
  page
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockSchedulesAndRunCatalog(page, "zh-CN");

  let scheduleRequests = 0;
  let releaseSchedules!: () => void;
  const schedulesGate = new Promise<void>((resolve) => {
    releaseSchedules = resolve;
  });
  await page.route("**/api/v1/regression-schedules**", async (route) => {
    if (route.request().method() !== "GET") {
      await route.fallback();
      return;
    }
    scheduleRequests += 1;
    if (scheduleRequests <= 2) {
      await route.fulfill({
        status: 503,
        json: { error: { message: "temporarily unavailable" } }
      });
      return;
    }
    await schedulesGate;
    await route.fulfill({ json: { items: [] } });
  });

  let versionRequests = 0;
  let releaseVersions!: () => void;
  const versionsGate = new Promise<void>((resolve) => {
    releaseVersions = resolve;
  });
  await page.route("**/api/v1/datasets/data-1/versions**", async (route) => {
    versionRequests += 1;
    if (versionRequests > 1) await versionsGate;
    await route.fulfill({
      json: {
        items: [
          {
            id: "version-1",
            dataset_id: "data-1",
            version: 1,
            case_count: 12,
            status: "confirmed",
            content_hash: "sha256:data",
            created_at: "2026-11-10T00:00:00Z"
          }
        ]
      }
    });
  });

  let deletionRequests = 0;
  let releaseDeletion!: () => void;
  const deletionGate = new Promise<void>((resolve) => {
    releaseDeletion = resolve;
  });
  await page.route("**/api/v1/resource-deletions/*", async (route) => {
    deletionRequests += 1;
    if (deletionRequests === 1) {
      await route.fulfill({
        status: 503,
        json: { error: { message: "preview unavailable" } }
      });
      return;
    }
    await deletionGate;
    await route.fulfill({
      json: {
        resource: { kind: "tasks", id: task.id },
        affected_plans: [],
        affected_plan_count: 0,
        historical_run_count: 0,
        active_run_count: 0,
        fingerprint: "recheck"
      }
    });
  });
  await page.goto("/datasets/data-1");
  const datasetEditor = routedEditor(page);
  await datasetEditor.getByRole("tab", { name: "数据版本", exact: true }).click();
  const refresh = page.getByRole("button", { name: "刷新数据版本", exact: true });
  await refresh.click();
  await expect.poll(() => versionRequests).toBe(2);
  await expectSharedPending(refresh);
  await refresh.evaluate((button: HTMLButtonElement) => button.click());
  await page.waitForTimeout(100);
  expect(versionRequests).toBe(2);
  releaseVersions();
  await expectSharedIdle(refresh);

  await page.goto("/schedules");
  await expect(page.getByText("定时任务加载失败")).toBeVisible();
  const retry = page.getByRole("button", { name: "重试", exact: true });
  await retry.click();
  await expectSharedPending(retry);
  await retry.evaluate((button: HTMLButtonElement) => button.click());
  await page.waitForTimeout(100);
  expect(scheduleRequests).toBe(3);
  releaseSchedules();
  await expect(retry).toHaveCount(0);

  await page.goto(`/tasks/${task.id}`);
  await page.getByRole("button", { name: "删除", exact: true }).click();
  const deletionDialog = page.getByRole("alertdialog");
  await expect(deletionDialog).toContainText("preview unavailable");
  const recheck = deletionDialog.getByRole("button", {
    name: "重新检查影响",
    exact: true
  });
  await recheck.click();
  await expectSharedPending(recheck);
  await recheck.evaluate((button: HTMLButtonElement) => button.click());
  await page.waitForTimeout(100);
  expect(deletionRequests).toBe(2);
  releaseDeletion();
  await expect(
    deletionDialog.getByRole("button", { name: "确认删除", exact: true })
  ).toBeEnabled();
});

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
]) {
  test(`routed resource editors retain field, slot and action geometry at ${viewport.width}x${viewport.height}`, async ({
    page
  }) => {
    test.setTimeout(180000);
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockSchedulesAndRunCatalog(page, "zh-CN");
    const evidence: Record<string, unknown>[] = [];

    for (const route of editorRoutes) {
      await page.goto(route.path);
      const editor = routedEditor(page);
      await expect(
        editor.getByRole("heading", { name: route.heading, exact: true })
      ).toBeVisible();
      await waitForVisualSettled(page);
      await expectNoPageOverflow(page);
      await expectCompactInteractionGeometry(page, editor);
      await expectCompactContentGeometry(page, editor);
      await expectButtonLabelsContained(page, editor);
      await expectTabContentSlots(page, editor);
      await expectReadableText(editor);
      await expectFieldContentSlots(page, editor);
      await expectSameRowFieldAlignment(editor);
      await expectContentSizedActions(page, editor);
      const canvasSurfaces = await expectRoutedEditorCanvasSurfaces(
        editor,
        route.path,
        viewport.width
      );

      evidence.push({
        route: route.path,
        viewport,
        canvasSurfaces,
        fieldSlots: await collectFieldContentSlots(editor),
        fieldRows: await collectSameRowFieldAlignment(editor),
        actions: await collectContentSizedActions(editor)
      });

      if (process.env.FRONTEND_CONFORMANCE_EVIDENCE === "1") {
        await saveEvidence(
          page,
          `${viewport.width}x${viewport.height}-${route.slug}.png`
        );
      }
    }

    await saveJsonEvidence(
      `editor-geometry-${viewport.width}x${viewport.height}.json`,
      evidence
    );
  });
}

test("search, select, input and tabs expose stable content slots and readable states", async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockSchedulesAndRunCatalog(page, "zh-CN");
  await page.goto("/solution-templates");

  const table = page.locator(".resource-data-table");
  const searchInput = await openTableSearch(table, tableLabels["zh-CN"]);
  const search = table.locator('[data-slot="table-search"]');
  await expect(search).toBeVisible();
  await searchInput.fill("OpenAI 模板 with a long query value");
  await searchInput.focus();
  await expectReadableText(search);
  await expectCompactInteractionGeometry(page, search);
  await table.locator('[data-slot="table-filter-trigger"]').click();
  const filterDialog = page.getByRole("dialog");
  await filterDialog
    .locator('[data-slot="filter-field"] [data-slot="select-trigger"]')
    .click();
  const options = page.getByRole("option");
  await expect(options.first()).toBeVisible();
  await options.first().hover();
  await expectReadableText(options.first());
  await expectCompactInteractionGeometry(page, page.getByRole("listbox"));
  const catalogSlots = await collectFieldContentSlots(filterDialog);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");

  await page.goto("/tasks/text-classification");
  const editor = routedEditor(page);
  await expect(
    editor.getByRole("heading", { name: "编辑 Task", exact: true })
  ).toBeVisible();
  await waitForVisualSettled(page);

  await editor.locator('[data-editor-target="contract"] button').click();
  const save = editor.getByRole("button", { name: "另存 Task 修订", exact: true });
  await expect(save).toBeDisabled();
  await save.scrollIntoViewIfNeeded();
  await expect(save).toBeInViewport();
  await expectReadableText(save);
  const disabledSave = await elementState(save);
  await editor.locator('[data-editor-target="basics"] button').click();

  const name = editor.getByRole("textbox", { name: "名称", exact: true });
  await restoreKeyboardModality(page);
  await name.focus();
  await page.keyboard.press("End");
  await page.keyboard.type(" — 中文/English 混排");
  await expect(name).toBeFocused();
  await expectVisibleKeyboardFocus(name);
  const inputState = await inspectFocusState(name);
  await expectReadableText(name.locator("xpath=.."));
  await expectFieldContentSlots(page, editor);

  const selectedTab = editor.locator('[role="tab"][aria-selected="true"]:visible').first();
  await expect(selectedTab).toBeVisible();
  await selectedTab.hover();
  await waitForVisualSettled(page);
  await expectReadableText(selectedTab);
  expect(await compactRadiusMetrics(selectedTab)).toBe(true);

  await saveJsonEvidence("field-slot-and-state-results.json", {
    searchAndSelect: catalogSlots,
    input: await collectFieldContentSlots(editor),
    selectedTab: await elementState(selectedTab),
    disabledSave
  });
});

test("hover, pressed and selected states preserve readable foregrounds", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockWorkspace(page, true);
  await page.goto("/tasks");
  await waitForVisualSettled(page);

  const activeNavigation = page.locator(
    '[data-slot="sidebar-item"][aria-current="page"]'
  );
  await expect(activeNavigation).toBeVisible();
  await expectReadableText(activeNavigation.getByText("任务", { exact: true }));
  await activeNavigation.hover();
  await expectReadableText(activeNavigation.getByText("任务", { exact: true }));

  const row = page.locator(".resource-data-table tbody tr").first();
  await row.hover();
  await waitForVisualSettled(page);
  await expectReadableText(row);
  await row.getByRole("checkbox").check({ force: true });
  await expect(row).toHaveAttribute("data-selected", "true");
  await expectReadableText(row);

  const primary = page.getByRole("button", { name: "新建任务", exact: true }).first();
  await primary.hover();
  await waitForVisualSettled(page);
  await expectReadableText(primary);
  const box = await primary.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await expectReadableText(primary);
  const pressed = await elementState(primary);
  await page.mouse.up();
  const editor = routedEditor(page);
  await expect(editor).toBeVisible();
  await expectCompactInteractionGeometry(page, editor);

  await saveJsonEvidence("interaction-state-results.json", {
    navigation: await elementState(activeNavigation),
    selectedRow: await elementState(row),
    pressedPrimary: pressed,
    editor: await elementState(editor)
  });
});

test("result evidence, review, formula and risk dialogs retain conformance", async ({
  page
}) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mockWorkspace(page, true);

  const result = {
    id: "result-1",
    case_id: "case-1",
    status: "succeeded",
    normalized_output: { label: "positive" },
    raw_output: { answer: "positive" },
    latency_ms: 120,
    cost_usd: 0,
    created_at: "2026-11-10T00:00:00Z"
  };
  const reviewSession = {
    id: "review-1",
    run_id: "run-1",
    name: "人工复核",
    status: "open",
    blind: true,
    hide_metrics: false,
    review_config: {
      review_mode: "accept-reject",
      reviewers_per_case: 1,
      require_adjudication: false,
      visibility: "blind-output",
      output_schema: {
        type: "object",
        properties: {
          comment: { type: "string" }
        }
      },
      publish_mapping: {}
    },
    summary: {
      total: 1,
      reviewed: 1,
      pending: 0,
      passed: 1,
      failed: 0,
      uncertain: 0,
      completion_rate: 1,
      pass_rate: 1,
      uncertain_rate: 0,
      independent_reviews: 1,
      unresolved_conflicts: 0
    },
    created_at: "2026-11-10T00:00:00Z"
  };
  const reviewItem = {
    id: "review-item-1",
    session_id: "review-1",
    case_result_id: "result-1",
    case_id: "case-1",
    external_id: "sentiment-001",
    input: { text: "Excellent service" },
    reference_output: { label: "positive" },
    normalized_output: { label: "positive" },
    latency_ms: 120,
    automatic_metrics: {},
    verdict: "pass",
    score: 5,
    notes: "符合预期",
    reviewer: "reviewer-a",
    decisions: [],
    ordinal: 1,
    created_at: "2026-11-10T00:00:00Z"
  };
  await page.route("**/api/v1/runs/run-1/results?*", (route) =>
    route.fulfill({ json: { items: [result] } })
  );
  await page.route("**/api/v1/runs/run-1/results/result-1", (route) =>
    route.fulfill({
      json: {
        result,
        case: {
          id: "case-1",
          external_id: "sentiment-001",
          input: { text: "Excellent service" },
          reference_output: { label: "positive" }
        }
      }
    })
  );
  await page.route("**/api/v1/runs/run-1/reviews**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/items")) return route.fulfill({ json: { items: [reviewItem] } });
    return route.fulfill({ json: { items: [reviewSession] } });
  });

  await page.goto("/runs/run-1");
  const runDialog = page.getByRole("dialog");
  await runDialog.getByRole("tab", { name: "个案结果", exact: true }).click();
  await page.getByRole("button", { name: "用例详情 1", exact: true }).click();
  const caseDrawer = page.locator(".case-detail-drawer");
  await expect(caseDrawer).toBeVisible();
  await expectCompactInteractionGeometry(page, caseDrawer);
  await expectReadableText(caseDrawer);
  await expectButtonLabelsContained(page, caseDrawer);
  if (process.env.FRONTEND_CONFORMANCE_EVIDENCE === "1") {
    await saveEvidence(page, "1440x900-result-evidence.png");
  }
  const caseClose = caseDrawer.getByRole("button", { name: "关闭", exact: true });
  await caseClose.click();

  const reviewTab = runDialog.getByRole("tab", {
    name: "评测模板评审",
    exact: true
  });
  await reviewTab.click();
  const reviewWorkspace = runDialog.locator(".review-workspace");
  await expect(reviewWorkspace).toBeVisible();
  await waitForVisualSettled(page);
  await expectCompactInteractionGeometry(page, reviewWorkspace);
  await expectReadableText(reviewWorkspace);
  await expectNoPageOverflow(page);
  if (process.env.FRONTEND_CONFORMANCE_EVIDENCE === "1") {
    await saveEvidence(page, "1440x900-review-workspace.png");
  }

  const formula = {
    engine: "metric-formula/v1",
    expression: "value",
    bindings: { value: "output.total_tokens" },
    aggregation: "sum",
    missing: "skip"
  };
  const evaluation = {
    id: "formula-evaluation",
    version: "1",
    name: "公式评测",
    description: "公式试算",
    method_kind: "performance-cost",
    reference_policy: "none",
    source: "user",
    metrics: [
      {
        name: "total_tokens",
        version: "1",
        direction: "lower",
        scope: "aggregate",
        calculation: formula
      }
    ]
  };
  await page.route("**/api/v1/tasks", (route) =>
    route.fulfill({
      json: {
        items: [
          {
            ...task,
            output_schema: {
              type: "object",
              properties: {
                total_tokens: { type: "number", title: "Token total" }
              }
            }
          }
        ]
      }
    })
  );
  await page.route("**/api/v1/evaluation-templates**", (route) =>
    route.fulfill({ json: { items: [evaluation] } })
  );
  await page.route("**/api/v1/metrics/preview", (route) =>
    route.fulfill({
      json: { value: 1, evaluated: 1, skipped: 0, error_count: 0 }
    })
  );
  await page.goto("/evaluation-templates/formula-evaluation%401");
  const formulaEditor = routedEditor(page);
  await formulaEditor.locator('[data-editor-target="metrics"] button').click();
  const metricBubble = formulaEditor.locator(".template-metric-bubble").filter({ hasText: "total_tokens" });
  await expect(metricBubble).toBeVisible();
  await expect(metricBubble.locator(".template-metric-properties")).toBeVisible();
  await metricBubble.getByRole("button", { name: "试算公式", exact: true }).click();
  const tryout = page.getByRole("dialog", { name: "试算公式", exact: true });
  await expect(tryout).toBeVisible();
  const tryoutBounds = await tryout.boundingBox();
  expect(tryoutBounds!.x).toBeGreaterThanOrEqual(-1);
  expect(tryoutBounds!.x + tryoutBounds!.width).toBeLessThanOrEqual(1441);
  await expectCompactInteractionGeometry(page, tryout);
  await expectCompactContentGeometry(page, tryout);
  await expectReadableText(tryout);
  if (process.env.FRONTEND_CONFORMANCE_EVIDENCE === "1") {
    await saveEvidence(page, "1440x900-formula-tryout.png");
  }
  await tryout.locator('[data-slot="dialog-close"]').click();
  await expect(tryout).toHaveCount(0);

  await page.route("**/api/v1/resource-deletions/*", (route) => {
    if (!route.request().url().endsWith("/plan")) {
      return route.fulfill({ status: 500, json: { error: { message: "unexpected" } } });
    }
    const { resource } = route.request().postDataJSON();
    return route.fulfill({
      json: {
        resource,
        name: "公式评测",
        target_hash: "target-formula-evaluation",
        affected_plan_count: 0,
        affected_plans: [],
        historical_run_count: 2,
        active_run_count: 0,
        fingerprint: "preview-formula"
      }
    });
  });
  await expect(formulaEditor).toBeVisible();
  await expect(metricBubble).toBeVisible();
  const deleteTrigger = formulaEditor.getByRole("button", { name: "删除", exact: true });
  await deleteTrigger.click();
  const alert = page.getByRole("alertdialog");
  await expect(alert).toBeVisible();
  await expect(alert.getByRole("button", { name: "取消", exact: true })).toBeFocused();
  await expectCompactInteractionGeometry(page, alert);
  await expectCompactContentGeometry(page, alert);
  await expectReadableText(alert);
  if (process.env.FRONTEND_CONFORMANCE_EVIDENCE === "1") {
    await saveEvidence(page, "1440x900-resource-delete-confirmation.png");
  }
  await page.keyboard.press("Escape");
  await expect(alert).toHaveCount(0);
  await expect(deleteTrigger).toBeFocused();
});

test("decision evidence remains contained and readable", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockWorkspace(page, true);
  await page.route("**/api/v1/plans/plan-1/executions**", (route) =>
    route.fulfill({
      json: {
        items: [
          {
            id: "execution-1",
            plan_id: "plan-1",
            status: "succeeded",
            item_count: 1,
            created_at: "2026-11-10T00:00:00Z"
          }
        ]
      }
    })
  );
  await page.route("**/api/v1/plan-executions/execution-1/matrix**", (route) =>
    route.fulfill({ json: { items: [] } })
  );
  await page.route(
    "**/api/v1/plan-executions/execution-1/decision-report",
    (route) =>
      route.fulfill({
        json: {
          report: {
            recommendation: {
              status: "ineligible",
              reason: "no candidate satisfies all required constraints"
            },
            candidates: [
              {
                run_id: "run-1",
                solution_id: "sol-1",
                eligible: false,
                pareto: true,
                eligibility_reasons: [
                  "minimum successful samples: got 1, require 10"
                ],
                success_rate: 0.9,
                cost_per_success_usd: 0.004,
                latency_p95_ms: 25,
                confidence_intervals: [
                  {
                    metric_name: "accuracy",
                    available: false,
                    reason: "insufficient_sample",
                    confidence: 0.95
                  },
                  {
                    metric_name: "latency",
                    available: true,
                    lower: 0.1,
                    upper: 0.9,
                    confidence: 0.95
                  }
                ]
              }
            ],
            warnings: []
          }
        }
      })
  );
  await page.goto("/plans/plan-1");
  const editor = routedEditor(page);
  await expect(
    editor.getByRole("heading", { name: "编辑评测计划", exact: true })
  ).toBeVisible();
  await waitForVisualSettled(page);
  await editor
    .getByRole("tab", { name: "执行与结果", exact: true })
    .click({ force: true });
  const evidence = editor.locator("section").filter({
    has: page.getByRole("heading", { name: "决策证据", exact: true })
  });
  await expect(evidence).toBeVisible();
  const candidate = evidence.locator(".resource-data-table tbody tr").first();
  await expect(candidate).toBeVisible();
  await evidence.scrollIntoViewIfNeeded();
  await waitForVisualSettled(page);
  await expectCompactInteractionGeometry(page, evidence);
  await expectReadableText(evidence);
  await candidate.hover();
  await waitForVisualSettled(page);
  await expectReadableText(candidate);
  if (process.env.FRONTEND_CONFORMANCE_EVIDENCE === "1") {
    await saveEvidence(page, "1440x900-decision-evidence.png");
  }
});

test("retained compatibility widths keep routes and editors reachable", async ({ page }) => {
  test.setTimeout(180000);
  await mockSchedulesAndRunCatalog(page, "zh-CN");
  const compatibilityRoutes = [
    "/overview",
    "/tasks",
    "/tasks/text-classification",
    "/solution-templates",
    "/evaluation-templates",
    "/datasets",
    "/datasets/data-1",
    "/solutions",
    "/solutions/sol-1",
    "/plans",
    "/plans/plan-1",
    "/schedules",
    "/runs",
    "/runs/run-plan-1-new"
  ] as const;

  for (const width of [620, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    if (width === 320) await page.emulateMedia({ reducedMotion: "reduce" });
    for (const route of compatibilityRoutes) {
      await page.goto(route);
      await expect(page.locator("main h1, main .drawer-title").first()).toBeVisible();
      await expectNoPageOverflow(page);
      await expectButtonLabelsContained(page);
      await expectContentSizedActions(page);
      if (width === 320 && process.env.FRONTEND_CONFORMANCE_EVIDENCE === "1") {
        const slug = route.replaceAll("/", "-").replace(/^-/, "");
        await saveEvidence(page, `320x900-${slug}.png`);
      }
    }
  }
});

test("reduced motion reaches the complete editor and overlay state immediately", async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mockWorkspace(page, true);
  await page.goto("/plans/plan-1");
  const editor = routedEditor(page);
  await expect(editor).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.getAnimations().filter(
            (animation) =>
              animation.playState === "running" &&
              animation.effect?.getComputedTiming().iterations !== Infinity
          ).length
      )
    )
    .toBe(0);
  await editor.getByRole("tab", { name: "执行与结果", exact: true }).click();
  await expect(editor.getByText("分类服务对比", { exact: true }).first()).toBeVisible();
  expect(
    await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)
  ).toBe(true);
});

async function expectNoPageOverflow(page: Page) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth
  }));
  expect(metrics.scrollWidth, JSON.stringify(metrics)).toBeLessThanOrEqual(
    metrics.clientWidth + 1
  );
}

async function expectCompactInteractionGeometry(page: Page, scope = page.locator("body")) {
  const circularControlSelector = [
    '[data-icon-only="true"]',
    ".drawer-close",
    '[data-slot="sidebar-close"]',
    '[data-slot="sidebar-toggle"]',
    ".navigation-toggle",
    ".formula-tryout-close",
    ".help-tooltip-trigger",
    ".icon-button",
    '[data-slot="dialog-close"]',
    '[data-slot="search-field"] :is(button, [role="button"])'
  ].join(",");
  const violations = await scope
    .locator(
      [
        "button:visible",
        '[role="button"]:visible',
        '[role="tab"]:visible',
        '[data-slot="tabs-trigger"]:visible',
        '[data-slot="trigger"]:visible',
        '[data-slot="search-field-group"]:visible',
        '[data-slot="input-wrapper"]:visible',
        '[data-slot="input-surface"]:visible',
        '[data-slot="select-surface"]:visible',
        '[data-slot="textarea-surface"]:visible',
        '[data-slot="sidebar-item"]:visible',
        '[data-slot="sidebar-rail-item"]:visible',
        ".status-badge:visible",
        ".template-badge:visible",
        ".badge-live:visible",
        'input:not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="range"]):not([type="hidden"]):visible'
      ].join(",")
    )
    .evaluateAll((elements, circularSelector) =>
      elements.flatMap((element) => {
        if (element.classList.contains("navigation-backdrop")) return [];
        if (
          element.matches('[data-slot="input-surface"]') &&
          element.closest('[data-slot="search-field-group"], [data-slot="table-search"]')
        ) {
          return [];
        }
        const componentSurface = element.closest(
          [
            '[data-slot="input-surface"]',
            '[data-slot="textarea-surface"]',
            '[data-slot="search-field-group"]',
            '[data-slot="select"]',
            '[data-slot="select-surface"]',
            '[data-slot="combobox"]',
            '[data-slot="number-field"]'
          ].join(",")
        );
        if (
          componentSurface &&
          (element.matches(
            '[data-slot="input-control"], [data-slot="select-trigger"], [data-slot="textarea-control"]'
          ) ||
            element instanceof HTMLInputElement ||
            element instanceof HTMLTextAreaElement)
        ) {
          return [];
        }
        const rect = element.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) return [];
        const style = getComputedStyle(element);
        const radii = [
          style.borderTopLeftRadius,
          style.borderTopRightRadius,
          style.borderBottomRightRadius,
          style.borderBottomLeftRadius
        ].map((value) => parseFloat(value));
        const matchesCircularSelector =
          element.matches(circularSelector) ||
          Boolean(element.closest(circularSelector));
        const intrinsicallyCircular =
          Math.abs(rect.width - rect.height) <= 1 &&
          radii.every(
            (radius) =>
              Number.isFinite(radius) &&
              radius >= Math.min(rect.width, rect.height) / 2 - 1
          );
        const circular = matchesCircularSelector || intrinsicallyCircular;
        const circularTolerance = element.closest('[data-slot="table-search"]') ? 2 : 1;
        const valid = circular
          ? Math.abs(rect.width - rect.height) <= circularTolerance &&
            radii.every(
              (radius) =>
                Number.isFinite(radius) &&
                radius >= Math.min(rect.width, rect.height) / 2 - 1
            )
          : radii.every((radius) => Number.isFinite(radius) && radius >= 5 && radius <= 8);
        return valid
          ? []
          : [
              {
                tag: element.tagName,
                className: element.getAttribute("class"),
                circular,
                radius: style.borderRadius,
                width: Math.round(rect.width),
                height: Math.round(rect.height),
                text: (element.textContent ?? "").trim().slice(0, 80)
              }
            ];
      }),
      circularControlSelector
    );
  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
}

async function expectCompactContentGeometry(page: Page, scope = page.locator("body")) {
  const violations = await scope
    .locator(
      [
        ".workbench-section:visible",
        ".resource-table-shell:visible",
        '[data-slot="dialog-content"]:visible',
        ".resource-delete-dialog:visible",
        ".formula-tryout-dialog:visible",
        ".task-draft-confirmation:visible"
      ].join(",")
    )
    .evaluateAll((elements) =>
      elements.flatMap((element) => {
        const value = parseFloat(getComputedStyle(element).borderTopLeftRadius);
        return Number.isFinite(value) && value <= 12
          ? []
          : [
              {
                className: element.getAttribute("class"),
                radius: getComputedStyle(element).borderTopLeftRadius
              }
            ];
      })
    );
  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
}

async function expectTabContentSlots(page: Page, scope = page.locator("body")) {
  const violations = await scope.locator('[role="tab"]:visible').evaluateAll((tabs) =>
    tabs.flatMap((tab) => {
      const labelWrap = tab.querySelector<HTMLElement>(":scope > span");
      const label =
        labelWrap?.querySelector<HTMLElement>(":scope > span") ?? labelWrap;
      const icon = label?.querySelector<SVGElement>("svg");
      if (!label || !icon) return [];

      const tabRect = tab.getBoundingClientRect();
      const labelRect = label.getBoundingClientRect();
      const iconRect = icon.getBoundingClientRect();
      const textRects = Array.from(label.childNodes)
        .filter(
          (node): node is Text =>
            node.nodeType === Node.TEXT_NODE && Boolean(node.textContent?.trim())
        )
        .flatMap((node) => {
          const range = document.createRange();
          range.selectNodeContents(node);
          return Array.from(range.getClientRects());
        });
      const labelStyle = getComputedStyle(label);
      const lineHeight = Number.parseFloat(labelStyle.lineHeight);
      const verticalCenterSpread = textRects.length
        ? Math.max(
            ...textRects.map(
              (rect) => Math.abs(
                rect.top + rect.height / 2 - (iconRect.top + iconRect.height / 2)
              )
            )
          )
        : Number.POSITIVE_INFINITY;
      const horizontalOverlap = textRects.some(
        (rect) => rect.left < iconRect.right - 1
      );
      const outsideLabel = [iconRect, ...textRects].some(
        (rect) =>
          rect.left < labelRect.left - 1 ||
          rect.right > labelRect.right + 1 ||
          rect.top < labelRect.top - 1 ||
          rect.bottom > labelRect.bottom + 1
      );
      const outsideTab = [labelRect, iconRect, ...textRects].some(
        (rect) =>
          rect.left < tabRect.left - 1 ||
          rect.right > tabRect.right + 1 ||
          rect.top < tabRect.top - 1 ||
          rect.bottom > tabRect.bottom + 1
      );

      return verticalCenterSpread > 1.5 ||
        horizontalOverlap ||
        outsideLabel ||
        outsideTab ||
        (Number.isFinite(lineHeight) && labelRect.height > lineHeight * 1.5)
        ? [
            {
              text: tab.textContent?.trim(),
              labelHeight: labelRect.height,
              lineHeight,
              verticalCenterSpread,
              horizontalOverlap,
              outsideLabel,
              outsideTab
            }
          ]
        : [];
    })
  );
  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
}

async function expectButtonLabelsContained(page: Page, scope = page.locator("body")) {
  const violations = await scope.locator("button:visible").evaluateAll((buttons) =>
    buttons.flatMap((button) => {
      const buttonRect = button.getBoundingClientRect();
      const walker = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
      const textRects: DOMRect[] = [];
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        textRects.push(...Array.from(range.getClientRects()));
      }
      if (textRects.length === 0) return [];
      const style = getComputedStyle(button);
      const textNode = Array.from(button.querySelectorAll("*")).find(
        (element) => element.childNodes.length === 1 && element.firstChild?.nodeType === Node.TEXT_NODE
      );
      const textStyle = getComputedStyle(textNode ?? button);
      const clipped = textRects.some(
        (rect) =>
          rect.left < buttonRect.left - 1 ||
          rect.right > buttonRect.right + 1 ||
          rect.top < buttonRect.top - 1 ||
          rect.bottom > buttonRect.bottom + 1
      );
      const invisible =
        parseFloat(style.opacity) < 0.99 ||
        parseFloat(textStyle.opacity) < 0.99 ||
        textStyle.visibility === "hidden";
      return clipped || invisible
        ? [
            {
              text: (button.textContent ?? "").trim().slice(0, 100),
              className: button.getAttribute("class"),
              label: (() => {
                const labelElement = button.querySelector<HTMLElement>(
                  ".resource-name-button-label"
                );
                if (!labelElement) return null;
                const labelStyle = getComputedStyle(labelElement);
                const labelRect = labelElement.getBoundingClientRect();
                return {
                  width: labelRect.width,
                  flex: labelStyle.flex,
                  overflow: labelStyle.overflow,
                  whiteSpace: labelStyle.whiteSpace,
                  wordBreak: labelStyle.wordBreak
                };
              })(),
              button: {
                left: buttonRect.left,
                right: buttonRect.right,
                top: buttonRect.top,
                bottom: buttonRect.bottom
              },
              textRects: textRects.map((rect) => ({
                left: rect.left,
                right: rect.right,
                top: rect.top,
                bottom: rect.bottom
              })),
              opacity: style.opacity,
              textOpacity: textStyle.opacity
            }
          ]
        : [];
    })
  );
  expect(
    violations,
    JSON.stringify(
      {
        url: page.url(),
        viewport: page.viewportSize(),
        violations
      },
      null,
      2
    )
  ).toEqual([]);
}

async function expectFieldContentSlots(page: Page, scope = page.locator("body")) {
  const slots = await collectFieldContentSlots(scope);
  const violations = slots.filter(
    (slot) =>
      slot.overlap ||
      slot.outsideTrigger ||
      slot.gaps.some((gap) => gap !== null && gap < 6.5)
  );
  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
  expect(slots.length, "field slot check must inspect at least one control").toBeGreaterThan(0);
}

async function collectFieldContentSlots(scope: Locator) {
  return scope
    .locator(
      [
        '[data-slot="search-field"]:visible',
        ".library-select:visible",
        '[data-slot="select"]:visible',
        '[data-slot="table-search"]:visible',
        'input[data-slot="input"]:visible',
        'input:not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="range"]):not([type="hidden"]):visible'
      ].join(",")
    )
    .evaluateAll((elements) => {
      const rectValue = (element: Element | null) => {
        if (!element) return null;
        const rect = element.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) return null;
        return {
          left: rect.left,
          top: rect.top,
          right: rect.right,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height
        };
      };
      const overlaps = (
        left: ReturnType<typeof rectValue>,
        right: ReturnType<typeof rectValue>
      ) => {
        if (!left || !right) return false;
        const width = Math.min(left.right, right.right) - Math.max(left.left, right.left);
        const height = Math.min(left.bottom, right.bottom) - Math.max(left.top, right.top);
        return width > 1 && height > 1;
      };
      const horizontalGap = (
        left: ReturnType<typeof rectValue>,
        right: ReturnType<typeof rectValue>
      ) => (left && right ? right.left - left.right : null);
      const contained = (
        child: ReturnType<typeof rectValue>,
        parent: ReturnType<typeof rectValue>
      ) =>
        !child ||
        !parent ||
        (child.left >= parent.left - 1 &&
          child.right <= parent.right + 1 &&
          child.top >= parent.top - 1 &&
          child.bottom <= parent.bottom + 1);

      return elements.flatMap((root) => {
        if (
          root instanceof HTMLInputElement &&
          root.closest(
            '[data-slot="search-field"], .library-select, [data-slot="select"], [data-slot="table-search"]'
          )
        ) {
          return [];
        }
        const searchField = root.matches(
          '[data-slot="search-field"], [data-slot="table-search"]'
        );
        const select = root.matches('.library-select, [data-slot="select"]');
        const plainInput = root instanceof HTMLInputElement;
        const trigger = plainInput
          ? root
          : select
            ? root.querySelector<HTMLElement>(
                '[data-slot="select-trigger"], [data-slot="trigger"]'
              )
            : searchField
              ? root
              : root.querySelector<HTMLElement>(
                  '[data-slot="input-surface"], [data-slot="search-field-group"]'
                );
        if (!trigger) return [];

        const leading = searchField
          ? root.querySelector<HTMLElement>(
              '[data-slot="input-prefix"] svg, [data-slot="search-field-search-icon"]'
            )
          : null;
        const value = plainInput
          ? root
          : select
            ? root.querySelector<HTMLElement>(
                '[data-slot="select-value"], [data-slot="value"]'
              )
            : root.querySelector<HTMLElement>(
                '[data-slot="input-control"], input[type="search"], input'
              );
        const trailing = searchField
          ? root.querySelector<HTMLElement>(
              '[data-slot="search-field-clear"], [data-slot="search-field-submit"]'
            )
          : select
            ? root.querySelector<HTMLElement>(
                '[data-slot="select-trigger"] > svg, [data-slot="indicator"]'
              )
            : null;

        const triggerRect = rectValue(trigger);
        const leadingRect = rectValue(leading);
        const trailingRect = rectValue(trailing);
        const triggerStyle = getComputedStyle(trigger);
        const valueStyle = value ? getComputedStyle(value) : null;
        const rawValueRect = rectValue(value);
        const valueRect =
          rawValueRect && value instanceof HTMLInputElement
            ? {
                ...rawValueRect,
                left: rawValueRect.left + parseFloat(valueStyle?.paddingLeft ?? "0"),
                right:
                  rawValueRect.right -
                  parseFloat(valueStyle?.paddingRight ?? "0"),
                width:
                  rawValueRect.width -
                  parseFloat(valueStyle?.paddingLeft ?? "0") -
                  parseFloat(valueStyle?.paddingRight ?? "0")
              }
            : rawValueRect;

        return [
          {
            kind: plainInput ? "input" : searchField ? "search" : select ? "select" : "unknown",
            text: (root.textContent ?? "").trim().slice(0, 120),
            inputValue:
              value instanceof HTMLInputElement ? value.value : null,
            trigger: triggerRect,
            leading: leadingRect,
            value: valueRect,
            trailing: trailingRect,
            gaps: [
              horizontalGap(leadingRect, valueRect),
              horizontalGap(valueRect, trailingRect)
            ],
            overlap:
              overlaps(leadingRect, valueRect) ||
              overlaps(valueRect, trailingRect) ||
              overlaps(leadingRect, trailingRect),
            outsideTrigger:
              !contained(leadingRect, triggerRect) ||
              !contained(valueRect, triggerRect) ||
              !contained(trailingRect, triggerRect),
            triggerRadius: triggerStyle.borderRadius,
            valueMinWidth: valueStyle?.minWidth ?? null,
            valueFlex: valueStyle?.flex ?? null,
            valueOverflow: valueStyle?.overflow ?? null,
            valueTextOverflow: valueStyle?.textOverflow ?? null
          }
        ];
      });
    });
}

async function expectContentSizedActions(page: Page, scope = page.locator("body")) {
  const actions = await collectContentSizedActions(scope);
  const violations = actions.filter((action) => action.stretched);
  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
}

async function collectContentSizedActions(scope: Locator) {
  return scope
    .locator(
      [
        ".sheet-actions:visible",
        ".form-action-row:visible",
        ".page-header-actions:visible",
        ".editor-step-actions:visible",
        ".resource-delete-footer:visible"
      ].join(",")
    )
    .evaluateAll((wrappers) =>
      wrappers.flatMap((wrapper) => {
        const wrapperRect = wrapper.getBoundingClientRect();
        const buttons = Array.from(
          wrapper.querySelectorAll<HTMLButtonElement>("button:not(.navigation-backdrop)")
        ).filter(
          (button) =>
            button.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
            button.getBoundingClientRect().width > 0 &&
            button.getBoundingClientRect().height > 0
        );
        return buttons.map((button) => {
          const rect = button.getBoundingClientRect();
          const style = getComputedStyle(button);
          const label = (button.textContent ?? "").trim();
          const almostFull =
            wrapperRect.width >= 120 &&
            rect.width >= wrapperRect.width * 0.88 &&
            label.length < 18;
          const stretched =
            style.width === "100%" ||
            parseFloat(style.flexGrow || "0") > 0 ||
            style.alignSelf === "stretch" ||
            almostFull;
          return {
            wrapper: wrapper.className,
            label,
            wrapperWidth: wrapperRect.width,
            buttonWidth: rect.width,
            computedWidth: style.width,
            flex: style.flex,
            flexGrow: style.flexGrow,
            alignSelf: style.alignSelf,
            stretched
          };
        });
      })
    );
}

async function inspectFocusState(locator: Locator) {
  return locator.evaluate((element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return {
      active: document.activeElement === element,
      inputModality: document.documentElement.dataset.inputModality,
      focusVisible: element.matches(":focus-visible"),
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      outlineColor: style.outlineColor,
      outlineOffset: style.outlineOffset,
      boxShadow: style.boxShadow,
      borderColor: style.borderColor,
      borderRadius: style.borderRadius,
      backgroundColor: style.backgroundColor,
      color: style.color,
      width: rect.width,
      height: rect.height
    };
  });
}

async function expectNoPointerFocusDecoration(
  locator: Locator,
  baseline?: { boxShadow: string }
) {
  const state = await inspectFocusState(locator);
  expect(state.inputModality, JSON.stringify(state)).toBe("pointer");
  expect(
    state.outlineStyle === "none" || parseFloat(state.outlineWidth) === 0,
    JSON.stringify(state)
  ).toBe(true);
  const hasFocusMarker = await locator.evaluate(
    element =>
      element.getAttribute("data-focus-visible") === "true" ||
      element.querySelector(
        '[data-focus-visible="true"]'
      ) !== null
  );
  expect(hasFocusMarker, JSON.stringify(state)).toBe(false);
  if (baseline) {
    expect(state.boxShadow, JSON.stringify(state)).toBe(baseline.boxShadow);
  }
}

async function restoreKeyboardModality(page: Page) {
  // Tab is keyboard navigation; typing inside a pointer-focused field is not.
  await page.keyboard.press("Tab");
}

async function expectVisibleKeyboardFocus(locator: Locator) {
  const state = await locator.evaluate((element) => {
    const resolveColor = (value: string) => {
      const probe = document.createElement("span");
      probe.style.color = value;
      document.body.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    };
    const focusColor = resolveColor(
      getComputedStyle(document.documentElement).getPropertyValue("--focus").trim() ||
        getComputedStyle(document.documentElement).getPropertyValue("--sl-ring").trim() ||
        "#171717"
    );
    const candidates = new Set<HTMLElement>([element]);
    let ancestor = element.parentElement;
    for (let depth = 0; ancestor && depth < 4; depth += 1, ancestor = ancestor.parentElement) {
      candidates.add(ancestor);
    }
    for (const node of element.querySelectorAll<HTMLElement>(
      '[data-focus-visible="true"], [data-slot="input-surface"], [data-slot="textarea-surface"], [data-slot="select-surface"], [data-slot="button"]'
    )) {
      candidates.add(node);
    }

    const evidence = [...candidates].map(candidate => {
      const style = getComputedStyle(candidate);
      const rect = candidate.getBoundingClientRect();
      const hasFocusMarker =
        candidate.matches(":focus-visible") ||
        candidate.getAttribute("data-focus-visible") === "true" ||
        candidate.querySelector('[data-focus-visible="true"]') !== null;
      const hasOutline = style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0;
      const hasShadow = style.boxShadow !== "none";
      const hasFocusBorder =
        hasFocusMarker && style.borderColor === focusColor && parseFloat(style.borderWidth) > 0;

      return {
        slot: candidate.getAttribute("data-slot"),
        className: candidate.getAttribute("class"),
        focusVisible: candidate.matches(":focus-visible"),
        focusMarker: hasFocusMarker,
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        outlineColor: style.outlineColor,
        outlineOffset: style.outlineOffset,
        boxShadow: style.boxShadow,
        borderColor: style.borderColor,
        borderWidth: style.borderWidth,
        width: rect.width,
        height: rect.height,
        visible: rect.width > 0 && rect.height > 0 && style.visibility !== "hidden",
        valid: rect.width > 0 && rect.height > 0 && (hasOutline || hasShadow || hasFocusBorder)
      };
    });

    return {
      active:
        document.activeElement === element ||
        (document.activeElement instanceof Node && element.contains(document.activeElement)),
      inputModality: document.documentElement.dataset.inputModality,
      focusColor,
      candidates: evidence
    };
  });
  expect(state.active, JSON.stringify(state)).toBe(true);
  expect(state.inputModality, JSON.stringify(state)).toBe("keyboard");
  expect(state.candidates.some(candidate => candidate.valid), JSON.stringify(state)).toBe(true);
}

async function expectRoutedEditorCanvasSurfaces(
  editor: Locator,
  route: string,
  viewportWidth: number
) {
  const state = await editor.evaluate((root, route) => {
    const canvas =
      getComputedStyle(document.querySelector<HTMLElement>(".app-main") ?? document.body)
        .backgroundColor;
    const visible = (element: Element | null): element is HTMLElement => {
      if (!(element instanceof HTMLElement)) return false;
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return (
        rect.width > 0 &&
        rect.height > 0 &&
        style.display !== "none" &&
        style.visibility !== "hidden"
      );
    };
    const find = (selector: string) =>
      Array.from(root.querySelectorAll(selector)).find(visible) ?? null;
    const inspect = (element: HTMLElement | null) => {
      if (!element) return null;
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return {
        background: style.backgroundColor,
        position: style.position,
        borderTopWidth: style.borderTopWidth,
        borderTopStyle: style.borderTopStyle,
        borderRadius: style.borderRadius,
        boxShadow: style.boxShadow,
        top: rect.top,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height
      };
    };

    const nativeSurfaces = [
      find('.editor-form [data-slot="input-surface"]'),
      find('.editor-form [data-slot="textarea-surface"]'),
      find('.editor-form [data-slot="select-trigger"]'),
      find('.editor-form [data-slot="table"]')
    ]
      .filter((element): element is HTMLElement => Boolean(element))
      .map(element => ({
        slot: element.getAttribute("data-slot"),
        ...inspect(element)!
      }));

    const form = find(".editor-form");
    const formAction =
      form === null
        ? null
        : Array.from(
            form.querySelectorAll<HTMLElement>(".sheet-actions, .form-action-row")
          ).find(visible) ?? null;

    return {
      route,
      canvas,
      form: inspect(form),
      configurationWorkspace: inspect(find(".configuration-workspace")),
      configurationModeBar: inspect(find(".configuration-mode-bar")),
      configurationPanel: inspect(find(".configuration-panel")),
      resourceEditorTabs: inspect(find(".resource-editor-tabs")),
      actionBar: inspect(formAction),
      editorOutline: inspect(find(".editor-outline")),
      nativeSurfaces
    };
  }, route);

  const isTransparent = (color: string) =>
    color === "rgba(0, 0, 0, 0)" || color === "transparent";
  expect(state.form, JSON.stringify(state)).not.toBeNull();
  expect(isTransparent(state.form!.background), JSON.stringify(state)).toBe(true);
  for (const surface of [
    state.configurationWorkspace,
    state.configurationModeBar,
    state.configurationPanel
  ]) {
    if (!surface) continue;
    expect(isTransparent(surface.background), JSON.stringify(state)).toBe(true);
    expect(parseFloat(surface.borderTopWidth), JSON.stringify(state)).toBe(0);
    expect(surface.borderRadius, JSON.stringify(state)).toBe("0px");
    expect(surface.boxShadow, JSON.stringify(state)).toBe("none");
  }
  expect(state.actionBar, JSON.stringify(state)).not.toBeNull();
  expect(state.actionBar!.background, JSON.stringify(state)).toBe(state.canvas);
  if (viewportWidth >= 861) {
    expect(state.actionBar!.position, JSON.stringify(state)).toBe("static");
  }
  if (state.resourceEditorTabs) {
    expect(state.resourceEditorTabs.background, JSON.stringify(state)).toBe(
      state.canvas
    );
    expect(state.resourceEditorTabs.boxShadow, JSON.stringify(state)).toBe("none");
    expect(state.resourceEditorTabs.borderRadius, JSON.stringify(state)).toBe("0px");
  }
  if (state.editorOutline) {
    expect(state.editorOutline.background, JSON.stringify(state)).toBe(state.canvas);
  }
  expect(state.nativeSurfaces.length, JSON.stringify(state)).toBeGreaterThan(0);
  expect(
    state.nativeSurfaces.some(surface => !isTransparent(surface.background)),
    JSON.stringify(state)
  ).toBe(true);
  return state;
}

async function elementState(locator: Locator) {
  return locator.evaluate((element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return {
      tag: element.tagName,
      role: element.getAttribute("role"),
      className: element.getAttribute("class"),
      text: (element.textContent ?? "").trim().slice(0, 160),
      color: style.color,
      backgroundColor: style.backgroundColor,
      borderColor: style.borderColor,
      borderRadius: style.borderRadius,
      outline: style.outline,
      boxShadow: style.boxShadow,
      opacity: style.opacity,
      width: rect.width,
      height: rect.height,
      top: rect.top,
      left: rect.left,
      ariaBusy: element.getAttribute("aria-busy"),
      pending: element.getAttribute("data-pending"),
      disabled:
        element instanceof HTMLButtonElement ||
        element instanceof HTMLInputElement ||
        element instanceof HTMLSelectElement ||
        element instanceof HTMLTextAreaElement
          ? element.disabled
          : element.getAttribute("aria-disabled")
    };
  });
}

async function saveJsonEvidence(name: string, value: unknown) {
  const directory = `${evidenceDirectory}/logs`;
  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(`${directory}/${name}`, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

async function circleMetrics(locator: ReturnType<Page["locator"]>) {
  return locator.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      width: rect.width,
      height: rect.height,
      radius: style.borderTopLeftRadius,
      circular: Math.abs(rect.width - rect.height) <= 1 &&
        parseFloat(style.borderTopLeftRadius) >= Math.min(rect.width, rect.height) / 2 - 1
    };
  });
}

async function compactRadiusMetrics(locator: ReturnType<Page["locator"]>) {
  return locator.evaluate((element) => {
    const radius = parseFloat(getComputedStyle(element).borderTopLeftRadius);
    return Number.isFinite(radius) && radius >= 5 && radius <= 8;
  });
}

async function expectSharedPending(button: Locator) {
  const root = button.locator('xpath=ancestor::*[@data-slot="button"][1]');
  await expect(button).toHaveAttribute("aria-busy", "true");
  await expect(root).toHaveAttribute("data-pending", "true");
  await expect(button).toBeDisabled();
  await expect(button.locator('[data-slot="button-loading-indicator"]')).toBeVisible();
}

async function expectSharedIdle(button: Locator) {
  const root = button.locator('xpath=ancestor::*[@data-slot="button"][1]');
  await expect(root).not.toHaveAttribute("data-pending", "true");
  await expect(button).not.toHaveAttribute("aria-busy", "true");
  await expect(button).toBeEnabled();
  await expect(button.locator('[data-slot="button-loading-indicator"]')).toHaveCount(0);
}

async function saveEvidence(page: Page, name: string) {
  await fs.mkdir(evidenceDirectory, { recursive: true });
  await page.screenshot({ path: `${evidenceDirectory}/${name}`, fullPage: true });
}

async function waitForVisualSettled(page: Page) {
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .map((animation) => animation.finished.catch(() => undefined))
    );
  });
}
