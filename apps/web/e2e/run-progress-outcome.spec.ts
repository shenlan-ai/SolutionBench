import { expect, test, type Page } from "@playwright/test";
import { mockWorkspace, task } from "./fixtures";

const makeRun = (id: string, status: string, total: number, completed: number, succeeded: number, failed: number, legacy = false) => ({
  id, status, task_id: task.id, solution_id: "sol-1", dataset_version_id: "version-1", baseline: false,
  total_cases: total, completed_cases: completed, failed_cases: failed, created_at: "2026-10-23T00:00:00Z",
  summary: {
    metrics: [{ name: "success_rate", version: "user/v1", value: 0.99, sample_count: completed }], usage: {}, cost: {},
    ...(!legacy ? { execution: { completed_cases: completed, succeeded_cases: succeeded, failed_cases: failed, success_rate: completed ? succeeded / completed : null, latency_mean_ms: completed ? 10 : null } } : {})
  }
});
type FixtureRun = ReturnType<typeof makeRun>;

async function mockRuns(page: Page, getRuns: () => FixtureRun[]) {
  const writes: string[] = [];
  page.on("request", request => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method())) writes.push(request.method() + " " + request.url());
  });
  await page.route("**/api/v1/runs**", async route => {
    const path = new URL(route.request().url()).pathname;
    const runs = getRuns();
    if (path === "/api/v1/runs") return route.fulfill({ json: { items: runs } });
    if (path.endsWith("/events")) return route.fulfill({ contentType: "text/event-stream", body: ": ready\n\n" });
    return route.fulfill({ json: runs.find(run => path === `/api/v1/runs/${run.id}`) ?? { items: [], total: 0 } });
  });
  return writes;
}

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1280, 1440, 1920]) {
    test(`completion is not execution success ${language} ${width}`, async ({ page }) => {
      const en = language === "en";
      await page.setViewportSize({ width, height: 1000 });
      if (width === 1280) await page.emulateMedia({ reducedMotion: "reduce" });
      await mockWorkspace(page, true, { language });
      const writes = await mockRuns(page, () => [makeRun("all-failed", "succeeded", 4, 4, 0, 4), makeRun("mixed", "succeeded", 4, 4, 3, 1)]);
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto("/runs");
      const runsTable = page.locator(".run-records-table [data-slot='table']");
      await expect(runsTable).toHaveAttribute("data-state", "ready");
      await expect(page.locator(".resource-data-table tbody tr").first()).toBeVisible();
      const statusHelp = page.getByRole("button", {
        name: en ? "Help: Run status" : "帮助：运行状态",
        exact: true
      });
      const statusHelpText = en ? "Completed does not mean every call succeeded" : "已完成不代表所有调用成功";
      const statusTooltip = page.locator('[data-slot="tooltip-overlay"]:not([data-exiting]) .help-tooltip-content').filter({ hasText: statusHelpText });
      await statusHelp.hover();
      await expect(statusTooltip).toContainText(statusHelpText);
      await page.mouse.move(0, 0);
      await statusHelp.focus();
      await page.keyboard.press("Escape");
      await expect(statusTooltip).toBeHidden();
      const rows = page.locator(".resource-data-table tbody tr");
      await expect(rows.first()).toContainText(en ? "Completed 4/4 cases" : "已完成 4/4 个案");
      const open = rows.first().locator(".resource-name-button").getByRole("button");
      await open.focus();
      await expect(open).toBeFocused();
      await open.press("Enter");
      const dialog = page.getByRole("dialog");
      const progress = dialog.getByRole("progressbar", { name: en ? "Completion" : "完成进度", exact: true });
      await expect(progress).toHaveAttribute("aria-valuenow", "100");
      await expect(progress.locator('[data-slot="progress-label"]')).toHaveText(en ? "Completion" : "完成进度");
      await expect(progress).toContainText("100%");
      const statistics = page.getByRole("region", { name: en ? "System execution statistics" : "系统执行统计" });
      await expect(statistics).toContainText("0%");
      await expect(statistics).toContainText("0 / 4");
      await expect(dialog).toContainText(en ? "Completed" : "已完成");
      await expect(dialog.locator(".metric-grid")).toContainText("99.00%");
      const help = dialog.getByRole("button", { name: en ? "Help: Completion" : "帮助：完成进度", exact: true });
      const completionHelpText = en ? "not that calls succeeded or answers were correct" : "不代表调用成功或答案正确";
      const completionTooltip = page.locator('[data-slot="tooltip-overlay"]:not([data-exiting]) .help-tooltip-content').filter({ hasText: completionHelpText });
      await help.focus();
      await expect(completionTooltip).toContainText(completionHelpText);
      await page.keyboard.press("Escape");
      await expect(completionTooltip).toBeHidden();
      await expect(dialog).toBeVisible();
      await expect(help).toBeFocused();
      const workflowHelp = dialog.getByRole("button", { name: en ? "Help: Run status" : "帮助：运行状态", exact: true });
      const workflowHelpText = en ? "check execution success rate" : "调用结果以执行成功率";
      const workflowTooltip = page.locator('[data-slot="tooltip-overlay"]:not([data-exiting]) .help-tooltip-content').filter({ hasText: workflowHelpText });
      await workflowHelp.focus();
      await expect(workflowTooltip).toContainText(workflowHelpText);
      await page.keyboard.press("Escape");
      await dialog.getByRole("tab", { name: en ? "Case results" : "个案结果", exact: true }).click();
      await dialog.getByRole("tab", { name: en ? "Summary" : "摘要", exact: true }).click();
      await expect(progress).toHaveAttribute("aria-valuenow", "100");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: `../../.codex-artifacts/uiux-review-20261023/04-run-progress/checked-${language}-${width}.png` });
      await dialog.getByRole("button", { name: en ? "Close" : "关闭", exact: true }).click();
      await expect(page).toHaveURL(/\/runs$/);
      await rows.nth(1).locator(".resource-name-button").click();
      await expect(statistics).toContainText("75%");
      await expect(statistics).toContainText("3 / 1");
      await expect(progress).toHaveAttribute("aria-valuenow", "100");
      expect(writes).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

test("pending, interrupted, empty and legacy results keep independent progress", async ({ page }) => {
  await mockWorkspace(page, true);
  const fixtures = [
    { run: makeRun("partial", "running", 10, 2, 2, 0), progress: "20", rate: "100%", status: "执行中" },
    { run: makeRun("queued", "queued", 10, 0, 0, 0), progress: "0", rate: "—", status: "排队中" },
    { run: makeRun("zero", "succeeded", 0, 0, 0, 0), progress: "0", rate: "—", status: "已完成" },
    { run: makeRun("cancelled", "cancelled", 10, 3, 1, 2), progress: "30", rate: "33.3%", status: "已取消" },
    { run: makeRun("interrupted", "failed", 10, 3, 1, 2), progress: "30", rate: "33.3%", status: "失败" },
    { run: makeRun("legacy", "succeeded", 3, 3, 3, 0, true), progress: "100", rate: "—", status: "已完成" }
  ];
  const writes = await mockRuns(page, () => fixtures.map(item => item.run));
  for (const {run, progress, rate, status} of fixtures) {
    await page.goto(`/runs/${run.id}`);
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("progressbar", { name: "完成进度", exact: true })).toHaveAttribute("aria-valuenow", progress);
    await expect(dialog.locator(".run-compact-header .status-badge")).toHaveText(status);
    const stats = dialog.getByRole("region", { name: "系统执行统计" });
    await expect(stats.locator("dl > div").first().locator("dd")).toHaveText(rate);
    await expect(stats.locator("dl > div").last().locator("dd")).toHaveText(`${run.completed_cases} / ${run.total_cases}`);
    await expect(dialog).not.toContainText("NaN");
  }
  expect(writes).toEqual([]);
});

test("polling updates completion and success independently when the workflow completes", async ({ page }) => {
  await mockWorkspace(page, true);
  let current = makeRun("changing", "running", 4, 2, 2, 0);
  await mockRuns(page, () => [current]);
  await page.goto("/runs/changing");
  const progress = page.getByRole("progressbar", { name: "完成进度", exact: true });
  const stats = page.getByRole("region", { name: "系统执行统计" });
  await expect(progress).toHaveAttribute("aria-valuenow", "50");
  await expect(stats).toContainText("100%");
  current = makeRun("changing", "succeeded", 4, 4, 2, 2);
  await expect(progress).toHaveAttribute("aria-valuenow", "100", { timeout: 10000 });
  await expect(progress).toHaveAttribute("data-state", "complete");
  await expect(progress.locator('[data-slot="progress-fill"]')).toHaveCSS("animation-name", "progress-complete-arrive");
  await expect(stats).toContainText("50%");
  await expect(stats).toContainText("2 / 2");
  await expect(page.locator(".run-compact-header .status-badge")).toHaveText("已完成");
});
