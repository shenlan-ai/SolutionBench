import { expect, test } from "@playwright/test";
import { mockWorkspace, task } from "./fixtures";
import { routedEditor } from "./routed-editor";

const plan = (id: string, name: string, created_at?: string) => ({
  id, name, created_at, version: "1", task_id: task.id, task_version: "1",
  dataset_version_id: "version-1", candidate_solution_ids: ["sol-1"],
  solution_revisions: [{ solution_id: "sol-1", version: "1" }], evaluation_bindings: [],
  repetitions: 1, random_seed: 42, execution_policy: { concurrency: 2 },
  decision_policy: {}, configuration_hash: "sha256:plan"
});

const unorderedPlans = [
  plan("oldest", "较早的计划", "2026-10-01T00:00:00Z"),
  plan("middle", "中间的计划", "2026-10-21T00:00:00Z"),
  plan("fourth", "第四新的计划", "2026-10-22T00:00:00Z"),
  plan("third", "第三新的计划", "2026-10-23T10:00:00+08:00"),
  plan("newest", "最新计划 · 中文名称", "2026-10-23T03:00:00Z"),
  plan("second", "第二新的计划", "2026-10-23T02:30:00Z")
];

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1280, 1440, 1920]) {
    test(`overview shows newest four plans before slicing ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      if (width === 1280) await page.emulateMedia({ reducedMotion: "reduce" });
      await mockWorkspace(page, true, { language });
      const writes: string[] = [];
      page.on("request", request => { if (["POST", "PUT", "DELETE"].includes(request.method())) writes.push(request.url()); });
      await page.route("**/api/v1/plans", route => route.fulfill({ json: { items: unorderedPlans } }));
      await page.route("**/api/v1/plans/newest", route => route.fulfill({ json: unorderedPlans[4] }));
      await page.goto("/overview");
      const recent = page.locator(".overview-recent .workbench-section").first();
      const links = recent.locator("a.ledger-row");
      await expect(links.locator("strong")).toHaveText(["最新计划 · 中文名称", "第二新的计划", "第三新的计划", "第四新的计划"]);
      await expect(links).toHaveCount(4);
      await expect(links.first()).toHaveAttribute("href", "/plans/newest");
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const viewAll = recent.getByRole("link", { name: language === "en" ? "View all" : "查看全部", exact: true });
      await viewAll.focus();
      await page.keyboard.press("Tab");
      await expect(links.first()).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/\/plans\/newest$/);
      const editor = routedEditor(page);
      await expect(editor.getByRole("textbox", { name: language === "en" ? "Name" : "名称", exact: true })).toHaveValue("最新计划 · 中文名称");
      await editor.getByRole("button", { name: language === "en" ? "Cancel" : "取消", exact: true }).click();
      await expect(page).toHaveURL(/\/plans$/);
      await expect(page.locator(".resource-name-button .resource-cell-primary")).toHaveText(unorderedPlans.map(plan => plan.name));
      await page.locator('nav a[href="/overview"]').click();
      await viewAll.click();
      await expect(page).toHaveURL(/\/plans$/);
      await expect(page.locator(".resource-name-button .resource-cell-primary")).toHaveText(unorderedPlans.map(plan => plan.name));
      expect(writes).toEqual([]);
    });
  }
}

test("unknown dates follow known dates and equal dates keep their input order", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/plans", route => route.fulfill({ json: { items: [
    plan("missing", "缺失时间"),
    plan("invalid", "无效时间", "unknown"),
    plan("tie-a", "同一时间甲", "2026-10-23T10:00:00+08:00"),
    plan("older", "较早时间", "2026-10-22T00:00:00Z"),
    plan("tie-b", "同一时间乙", "2026-10-23T02:00:00Z")
  ] } }));
  await page.goto("/overview");
  await expect(page.locator(".overview-recent .ledger-list").first().locator("strong")).toHaveText(["同一时间甲", "同一时间乙", "较早时间", "缺失时间"]);
});

test("an empty plan collection retains its existing empty state", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/plans", route => route.fulfill({ json: { items: [] } }));
  await page.goto("/overview");
  const recent = page.locator(".overview-recent .workbench-section").first();
  await expect(recent.locator("a.ledger-row")).toHaveCount(0);
  await expect(recent.locator(".compact-empty")).toBeVisible();
  await expect(recent.locator('.compact-empty a[href="/plans"]')).toBeVisible();
});

test("fewer than four plans with unknown times remain readable", async ({ page }) => {
  await mockWorkspace(page, true);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/api/v1/plans", route => route.fulfill({ json: { items: [
    plan("invalid", "无效时间", "unknown"),
    plan("missing", "缺失时间"),
    plan("known", "已知时间", "2026-10-23T02:00:00Z")
  ] } }));
  await page.goto("/overview");
  const links = page.locator(".overview-recent .ledger-list").first().locator("a.ledger-row");
  await expect(links.locator("strong")).toHaveText(["已知时间", "无效时间", "缺失时间"]);
  await expect(links.nth(1).locator("time")).toHaveText("—");
  await expect(links.nth(2).locator("time")).toHaveText("—");
  expect(errors).toEqual([]);
});
