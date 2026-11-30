import { expect, test } from "@playwright/test";
import fs from "node:fs/promises";

import { mockSchedulesAndRunCatalog } from "./fixtures";
import {
  applyTableFilter,
  clearTableConditions,
  searchTable,
  tableLabels
} from "./table-controls";

const copy = {
  "zh-CN": {
    schedules: "定时任务",
    scheduleCatalog: "调度目录",
    newSchedule: "新建定时任务",
    taskName: "任务名称",
    plan: "BenchmarkPlan",
    choosePlan: "选择已保存的 Plan",
    save: "保存定时任务",
    nameRequired: "请填写任务名称。",
    planRequired: "请选择 BenchmarkPlan。",
    edit: "编辑",
    editSheet: "编辑定时任务",
    run: "运行",
    disable: "停用",
    reused: "已复用现有 Plan 执行",
    created: "已创建 Plan 执行",
    disabled: "已停用",
    runDisabled: "运行已停用",
    runs: "运行与证据",
    planFilter: "按评测计划筛选",
    sort: "运行排序",
    allPlans: "全部评测计划",
    unassociated: "未关联评测计划",
    noPlan: "未关联计划",
    unavailable: "计划不可用",
    plan1: "分类服务对比",
    plan2: "夜间质量回归",
    search: "搜索运行、Task 或评测计划",
    searchAccessible: "搜索运行",
    close: "关闭",
    noMatch: "没有匹配的运行",
    createdDesc: "创建时间：最新在前",
    createdAsc: "创建时间：最早在前",
    durationDesc: "运行耗时：最长在前",
    successDesc: "执行成功率：最高在前",
    latencyAsc: "平均调用耗时：最低在前"
  },
  en: {
    schedules: "Scheduled tasks",
    scheduleCatalog: "Schedule catalog",
    newSchedule: "New scheduled task",
    taskName: "Task name",
    plan: "BenchmarkPlan",
    choosePlan: "Choose a saved Plan",
    save: "Save scheduled task",
    nameRequired: "Enter a task name.",
    planRequired: "Choose a Benchmark Plan.",
    edit: "Edit",
    editSheet: "Edit scheduled task",
    run: "Run",
    disable: "Disable",
    reused: "reused existing Plan execution",
    created: "created Plan execution",
    disabled: "was disabled.",
    runDisabled: "Run disabled",
    runs: "Runs and evidence",
    planFilter: "Filter by Benchmark Plan",
    sort: "Run sort order",
    allPlans: "All Benchmark Plans",
    unassociated: "Runs without a Benchmark Plan",
    noPlan: "No Plan",
    unavailable: "Plan unavailable",
    plan1: "分类服务对比",
    plan2: "夜间质量回归",
    search: "Search Runs, Tasks, or Benchmark Plans",
    searchAccessible: "Search runs",
    close: "Close",
    noMatch: "No matching runs",
    createdDesc: "Created: newest first",
    createdAsc: "Created: oldest first",
    durationDesc: "Run duration: longest first",
    successDesc: "Execution success rate: highest first",
    latencyAsc: "Mean call latency: lowest first"
  }
} as const;

for (const language of ["zh-CN", "en"] as const) {
  const labels = copy[language];

  test(`schedule create validation, draft preservation and save ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await mockSchedulesAndRunCatalog(page, language);
    let failCreate = true;
    await page.route("**/api/v1/regression-schedules", async (route) => {
      if (route.request().method() === "POST" && failCreate) {
        failCreate = false;
        return route.fulfill({
          status: 422,
          json: { error: { code: "invalid_regression_schedule", message: "schedule rejected by test" } }
        });
      }
      return route.fallback();
    });
    await page.goto("/schedules");
    const catalogRows = page.locator(".resource-data-table tbody tr");
    await expect(catalogRows).toHaveCount(2);
    await expect(page.getByRole("heading", { name: labels.scheduleCatalog })).toContainText(
      labels.scheduleCatalog
    );
    await page.getByRole("button", { name: labels.newSchedule, exact: true }).first().click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: labels.save, exact: true }).click();
    await expect(dialog.getByText(labels.nameRequired)).toBeVisible();
    await expect(dialog.getByText(labels.planRequired)).toBeVisible();
    await expect(dialog.getByLabel(labels.taskName, { exact: true })).toBeFocused();

    const name = language === "en" ? "Nightly regression check" : "夜间回归检查";
    await dialog.getByLabel(labels.taskName, { exact: true }).fill(name);
    await dialog.getByRole("button", { name: labels.save, exact: true }).click();
    await expect(dialog.getByText(labels.planRequired)).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: new RegExp(labels.choosePlan) })
    ).toBeFocused();
    await dialog.getByRole("button", { name: new RegExp(labels.choosePlan) }).click();
    await page.getByRole("option", { name: new RegExp(labels.plan2) }).click();
    await dialog.getByRole("button", { name: labels.save, exact: true }).click();
    await expect(dialog).toContainText("schedule rejected by test");
    await expect(dialog.getByLabel(labels.taskName, { exact: true })).toHaveValue(name);
    await expect(dialog.getByRole("button", { name: labels.save, exact: true })).toBeEnabled();
    await dialog.getByRole("button", { name: labels.save, exact: true }).click();
    await expect(page).toHaveURL(/\/schedules\/schedule-3$/);
    const createdDialog = page.getByRole("dialog", { name: labels.editSheet });
    await expect(createdDialog).toContainText(name);
    await expect(page.getByRole("dialog", { name: labels.newSchedule })).toBeHidden();
    await expect.poll(() => dialogOpacity(createdDialog)).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await saveEvidence(page, `schedule-editor-${language}.png`);
  });

  test(`schedule edit, run-now outcomes and disable ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await mockSchedulesAndRunCatalog(page, language);
    await page.goto("/schedules");
    const rows = page.locator(".resource-data-table tbody tr");
    await expect(rows).toHaveCount(2);
    await page.getByRole("button", { name: `${labels.edit} 每日分类回归`, exact: true }).click();
    const dialog = page.getByRole("dialog");
    const editedName = language === "en" ? "Daily regression edited" : "每日回归已更新";
    await dialog.getByLabel(labels.taskName, { exact: true }).fill(editedName);
    const updateResponse = page.waitForResponse(
      (response) =>
        response.request().method() === "PUT" &&
        new URL(response.url()).pathname === "/api/v1/regression-schedules/schedule-1"
    );
    await dialog.getByRole("button", { name: labels.save, exact: true }).click();
    const update = await updateResponse;
    expect(update.request().postDataJSON()).toMatchObject({ plan_id: "plan-1", name: editedName });
    await expect(dialog.getByRole("button", { name: labels.close, exact: true })).toBeEnabled();
    await dialog.getByRole("button", { name: labels.close, exact: true }).click();
    await expect(page).toHaveURL(/\/schedules$/);

    const reusedRequest = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/api/v1/regression-schedules/schedule-1/trigger"
    );
    await page.getByRole("button", { name: runActionName(language, editedName), exact: true }).click();
    expect(new URL((await reusedRequest).url()).searchParams.get("force")).toBe("true");
    await expect(page.getByRole("status")).toContainText(labels.reused);

    await page.getByRole("button", { name: runActionName(language, "每周质量检查"), exact: true }).click();
    await expect(page.getByRole("status")).toContainText(labels.created);
    await page.getByRole("button", { name: `${labels.disable} 每周质量检查`, exact: true }).click();
    await expect(page.getByRole("status")).toContainText(labels.disabled);
    await expect(rows.filter({ hasText: "每周质量检查" })).toContainText(labels.runDisabled);
    await expect(page.getByRole("button", { name: runActionName(language, "每周质量检查"), exact: true })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await saveEvidence(page, `schedule-actions-${language}.png`);

    await page.getByRole("button", { name: `${labels.edit} 每周质量检查`, exact: true }).click();
    const escapeDialog = page.getByRole("dialog");
    await escapeDialog.getByRole("button", { name: labels.close, exact: true }).focus();
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/schedules$/);
  });

  for (const width of [1280, 1440, 1920]) {
    test(`run native filter, search and deterministic sorts ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await mockSchedulesAndRunCatalog(page, language);
      await page.goto("/runs");
      const table = page.locator(".resource-data-table");
      const rows = table.locator("tbody tr");
      const nativeLabels = tableLabels[language];
      await expect(rows).toHaveCount(4);
      await expectPlanOrder(page, [
        labels.noPlan,
        labels.plan1,
        labels.unavailable,
        labels.plan2
      ]);

      await applyTableFilter(table, nativeLabels, { value: labels.plan2 });
      await expect(rows).toHaveCount(1);
      await expect(rows.first()).toContainText(labels.plan2);

      await searchTable(table, nativeLabels, "run-plan-2-old");
      await expect(rows).toHaveCount(1);
      await clearTableConditions(table, nativeLabels);
      await applyTableFilter(table, nativeLabels, { value: labels.plan1 });
      await expect(page.getByText(labels.noMatch)).toBeVisible();
      await clearTableConditions(table, nativeLabels);
      await applyTableFilter(table, nativeLabels, { value: labels.plan2 });
      await expect(rows).toHaveCount(1);
      await clearTableConditions(table, nativeLabels);

      const createdHeader = table.getByRole("columnheader", {
        name: language === "en" ? "Created" : "创建时间"
      });
      const createdPlans = {
        ascending: [labels.plan2, labels.unavailable, labels.plan1, labels.noPlan],
        descending: [labels.noPlan, labels.plan1, labels.unavailable, labels.plan2],
        none: [labels.plan1, labels.plan2, labels.unavailable, labels.noPlan]
      } as const;
      const expectCreatedPlanOrder = async (
        direction: keyof typeof createdPlans
      ) => {
        const planCells = table.locator("tbody tr td:nth-child(8)");
        await expect.poll(async () => ({
          direction: await createdHeader.getAttribute("aria-sort"),
          plans: await planCells.allTextContents()
        })).toEqual({
          direction,
          plans: [...createdPlans[direction]]
        });
      };

      await table.getByRole("button", { name: language === "en" ? "Created" : "创建时间" }).click();
      await expectCreatedPlanOrder("ascending");
      await table.getByRole("button", { name: language === "en" ? "Created" : "创建时间" }).click();
      await expectCreatedPlanOrder("none");
      await table.getByRole("button", { name: language === "en" ? "Created" : "创建时间" }).click();
      await expectCreatedPlanOrder("descending");

      const durationHeader = table.getByRole("columnheader", {
        name: language === "en" ? "Run duration" : "运行耗时"
      });
      const durationSort = durationHeader.locator('[data-slot="table-sort"]');
      await durationSort.click();
      const planCells = table.locator("tbody tr td:nth-child(8)");
      await expect.poll(async () => ({
        direction: await durationHeader.getAttribute("aria-sort"),
        plans: await planCells.allTextContents()
      })).toEqual({
        direction: "descending",
        plans: [labels.unavailable, labels.plan2, labels.plan1, labels.noPlan]
      });

      await expect(page.locator(".resource-data-table thead")).toContainText(
        language === "en" ? /Benchmark plan/i : "评测计划"
      );
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.emulateMedia({ reducedMotion: "reduce" });
      const filterTrigger = table.getByRole("button", { name: new RegExp(`^${nativeLabels.filters}`) });
      await filterTrigger.focus();
      await expect(filterTrigger).toBeFocused();
      await saveEvidence(page, `run-filter-sort-${language}-${width}.png`);
    });
  }
}

function runActionName(language: "zh-CN" | "en", scheduleName: string) {
  return language === "zh-CN" ? `立即运行 ${scheduleName}` : `Run ${scheduleName} now`;
}

async function dialogOpacity(dialog: import("@playwright/test").Locator) {
  return dialog.evaluate((element) => {
    let node: HTMLElement | null = element as HTMLElement;
    let opacity = 1;
    while (node) {
      opacity *= Number.parseFloat(getComputedStyle(node).opacity);
      node = node.parentElement;
    }
    return Number(opacity.toFixed(2));
  });
}

async function expectPlanOrder(
  page: import("@playwright/test").Page,
  expected: readonly string[]
) {
  const plans = page.locator(".resource-data-table tbody tr td:nth-child(8)");
  await expect.poll(async () => plans.allTextContents()).toEqual([...expected]);
}

async function saveEvidence(page: import("@playwright/test").Page, name: string) {
  const output = "../../acceptance/evidence/assets/schedules-and-run-sorting";
  await fs.mkdir(output, { recursive: true });
  await page.screenshot({ path: `${output}/${name}`, fullPage: true });
}
