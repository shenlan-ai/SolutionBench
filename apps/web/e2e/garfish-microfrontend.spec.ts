import { expect, test, type Page } from "@playwright/test";

import { mockWorkspace } from "./fixtures";

const apps = [
  { appId: "overview", label: "总览", path: "/overview" },
  { appId: "solution-templates", label: "方案模板", path: "/solution-templates" },
  { appId: "evaluation-templates", label: "评测模板", path: "/evaluation-templates" },
  { appId: "datasets", label: "数据集", path: "/datasets" },
  { appId: "tasks", label: "任务", path: "/tasks" },
  { appId: "solutions", label: "方案", path: "/solutions" },
  { appId: "plans", label: "评测计划", path: "/plans" },
  { appId: "schedules", label: "定时任务", path: "/schedules" },
  { appId: "runs", label: "运行结果", path: "/runs" }
] as const;

const directRoutes = [
  { appId: "overview", path: "/overview" },
  { appId: "solution-templates", path: "/solution-templates/openai-compatible-chat%401" },
  { appId: "evaluation-templates", path: "/evaluation-templates/classification-evaluation%401" },
  { appId: "datasets", path: "/datasets/new" },
  { appId: "datasets", path: "/datasets/data-1" },
  { appId: "tasks", path: "/tasks/text-classification" },
  { appId: "solutions", path: "/solutions/sol-1" },
  { appId: "plans", path: "/plans/plan-1" },
  { appId: "schedules", path: "/schedules" },
  { appId: "runs", path: "/runs/run-1" }
] as const;

async function expectRemote(page: Page, appId: string) {
  const outlet = page.locator(`[data-remote-app="${appId}"]`);
  await expect(outlet).toHaveAttribute("data-remote-state", "ready");
  await expect(page.locator(".remote-stage")).toHaveCount(1);
  await expect(page.locator(".page-header h1")).toBeVisible();
  expect(await page.locator(".remote-stage").evaluate((element) => (element.textContent ?? "").trim().length > 0)).toBe(true);
}

test("each sidebar tab loads its own Garfish remote and replaces the previous page", async ({ page }) => {
  const pageErrors: Error[] = [];
  page.on("pageerror", (error) => pageErrors.push(error));
  await mockWorkspace(page, true);
  await page.goto("/overview");
  await expectRemote(page, "overview");

  const navigation = page.getByRole("navigation", { name: "主导航" });
  for (const app of apps) {
    await navigation.getByRole("link", { name: app.label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${app.path}(?:$|[?#])`));
    await expectRemote(page, app.appId);
    await expect(navigation.getByRole("link", { name: app.label, exact: true })).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".page-header h1")).toHaveCount(1);
  }

  expect(pageErrors).toEqual([]);
});

test("a failed remote stays inside the content region and recovers without replacing the host shell", async ({ page }) => {
  let blocked = true;
  await page.route("**/remotes/runs/index.html*", (route) =>
    blocked ? route.abort("failed") : route.continue()
  );
  await mockWorkspace(page, true);
  await page.goto("/runs");

  const navigation = page.getByRole("navigation", { name: "主导航" });
  const errorRegion = page.locator(".remote-error");
  await expect(errorRegion).toBeVisible({ timeout: 20000 });
  await expect(errorRegion).toContainText("页面暂时无法加载，请检查连接后重试。");
  expect(await errorRegion.innerText()).not.toMatch(/stack|token|remote chunk|server error/i);
  await expect(navigation).toBeVisible();
  await expect(page.getByText("本地工作台")).toBeVisible();

  await navigation.getByRole("link", { name: "总览", exact: true }).click();
  await expectRemote(page, "overview");

  await navigation.getByRole("link", { name: "运行结果", exact: true }).click();
  await expect(errorRegion).toBeVisible({ timeout: 20000 });
  blocked = false;
  await errorRegion.getByRole("button", { name: "重试" }).click();
  await expectRemote(page, "runs");

  await expect(navigation).toBeVisible();
  await expect(page.getByText("本地工作台")).toBeVisible();
});

test("every remote supports direct nested-route refresh with the host shell", async ({ page }) => {
  const pageErrors: Error[] = [];
  page.on("pageerror", (error) => pageErrors.push(error));
  await mockWorkspace(page, true);

  for (const route of directRoutes) {
    await page.goto(route.path);
    await expectRemote(page, route.appId);
    await expect(page.getByRole("navigation", { name: "主导航" })).toBeVisible();
  }

  expect(pageErrors).toEqual([]);
});

test("datasets keeps create, detail, history and direct-refresh behavior on the host route", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.goto("/datasets");

  const navigation = page.getByRole("navigation", { name: "主导航" });
  await expectRemote(page, "datasets");
  await page.getByRole("button", { name: "新建数据集", exact: true }).click();
  await expect(page).toHaveURL(/\/datasets\/new$/);
  const createDialog = page.getByRole("dialog", { name: "新建数据集" });
  await expect(createDialog).toBeVisible();
  await createDialog.getByRole("textbox", { name: "名称", exact: true }).fill("路由新建回归集");
  await createDialog.getByRole("button", { name: "创建数据集", exact: true }).click();
  await expect(page).toHaveURL(/\/datasets\/data-created$/);
  const detailDialog = page.getByRole("dialog", { name: "编辑数据集" });
  await expect(detailDialog).toBeVisible();
  await expect(detailDialog.getByRole("textbox", { name: "名称", exact: true })).toHaveValue("路由新建回归集");
  await expect(detailDialog.getByRole("button", { name: "保存数据集", exact: true })).toBeDisabled();

  await page.goBack();
  await expect(page).toHaveURL(/\/datasets\/new$/);
  await expect(createDialog).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL(/\/datasets\/data-created$/);
  await expect(detailDialog).toBeVisible();
  await expect(detailDialog.getByRole("textbox", { name: "名称", exact: true })).toHaveValue("路由新建回归集");

  await page.goto("/datasets/new");
  await expectRemote(page, "datasets");
  await expect(createDialog).toBeVisible();
  await expect(navigation).toBeVisible();
});

for (const width of [1280, 1440, 1920] as const) {
  test(`all sidebar remotes stay contained at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await mockWorkspace(page, true);
    await page.goto("/overview");
    await expectRemote(page, "overview");

    const navigation = page.getByRole("navigation", { name: "主导航" });
    for (const app of apps) {
      await navigation.getByRole("link", { name: app.label, exact: true }).click();
      await expectRemote(page, app.appId);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      expect(await page.locator(".remote-stage").evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    }
  });
}
