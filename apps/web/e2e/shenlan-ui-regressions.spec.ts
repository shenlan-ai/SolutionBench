import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs/promises";

import { expectReadableText } from "./contrast";
import { mockSchedulesAndRunCatalog, mockWorkspace } from "./fixtures";
import { routedCatalogLink, routedEditor } from "./routed-editor";

function contrastRatio(foreground: string, background: string) {
  const channels = (value: string) =>
    value
      .match(/[\d.]+/g)!
      .slice(0, 3)
      .map(Number)
      .map(channel => channel / 255)
      .map(channel =>
        channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
      );
  const luminance = (value: string) => {
    const [red, green, blue] = channels(value);
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const foregroundLuminance = luminance(foreground);
  const backgroundLuminance = luminance(background);
  return (
    (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
    (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
  );
}

async function settleAnimations(page: Page) {
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .map(animation => animation.finished.catch(() => undefined))
    );
  });
}

test("schedules empty-state primary action keeps its button foreground", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockSchedulesAndRunCatalog(page, "zh-CN");
  await page.route("**/api/v1/regression-schedules**", route =>
    route.request().method() === "GET"
      ? route.fulfill({ json: { items: [] } })
      : route.fallback()
  );
  await page.goto("/schedules");

  const emptyState = page.locator(".feature-empty").filter({ hasText: "还没有定时任务" });
  const create = emptyState.getByRole("button", { name: "新建定时任务", exact: true });
  await expect(create).toBeVisible();
  await expect(create.locator('[data-slot="button-label"]')).toHaveCSS(
    "color",
    "rgb(255, 255, 255)"
  );
  await expectReadableText(create);
});

test("switching directly to JSON commits the focused inline field", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.goto("/evaluation-templates/classification-evaluation%401");

  const editor = routedEditor(page);
  await editor.locator('[data-editor-target="metrics"] button').click();
  const configuration = editor.getByRole("region", { name: "完整指标定义", exact: true });
  await configuration
    .getByRole("button", { name: "编辑: 指标名称", exact: true })
    .click();
  const metricName = configuration.getByRole("textbox", { name: "指标名称", exact: true });
  await metricName.fill("accuracy_draft");
  await expect(metricName).toBeFocused();

  const jsonDisclosure = configuration.locator(".template-metric-json-disclosure");
  await expect(jsonDisclosure).toHaveAttribute("data-state", "closed");
  await configuration
    .getByRole("button", { name: "高级指标定义（JSON）", exact: true })
    .click();
  const json = configuration.getByRole("textbox", {
    name: "完整指标定义",
    exact: true
  });
  await expect.poll(async () => JSON.parse(await json.inputValue())[0].name).toBe("accuracy_draft");
});

test("delete confirmation keeps the danger action recipe readable while pending", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockWorkspace(page, true, { language: "zh-CN" });
  let releaseApply = () => undefined;
  const applyGate = new Promise<void>(resolve => {
    releaseApply = resolve;
  });
  await page.route("**/api/v1/resource-deletions/**", async route => {
    const { resource } = route.request().postDataJSON();
    if (route.request().url().endsWith("/apply")) await applyGate;
    return route.fulfill({
      json: {
        resource,
        name: "分类服务对比",
        target_hash: "target",
        affected_plan_count: 0,
        affected_plans: [],
        historical_run_count: 0,
        active_run_count: 0,
        fingerprint: "preview"
      }
    });
  });
  await page.goto("/plans/plan-1");
  await routedEditor(page).getByRole("button", { name: "删除", exact: true }).click();

  const confirm = page
    .getByRole("alertdialog")
    .getByRole("button", { name: "确认删除", exact: true });
  const recipe = confirm.locator("xpath=ancestor::*[@data-variant][1]");
  await expect(recipe).toHaveAttribute("data-variant", "danger");
  await expect(recipe).toHaveClass(/danger-button/);
  await expect(recipe).not.toHaveAttribute("data-pending", "true");
  await expect(recipe).toHaveCSS("background-color", "rgb(159, 52, 44)");
  await expect(recipe).toHaveCSS("transition", "border-color 0.14s, box-shadow 0.14s");
  await expect(confirm.locator('[data-slot="button-label"]')).toHaveCSS(
    "color",
    "rgb(255, 255, 255)"
  );
  await settleAnimations(page);
  await expectReadableText(confirm);

  const applyRequest = page.waitForRequest("**/api/v1/resource-deletions/apply");
  await confirm.click();
  await applyRequest;
  await expect(recipe).toHaveAttribute("data-pending", "true");

  const pendingColors = await confirm.evaluate(element => {
    const spinner = element.querySelector<HTMLElement>(
      '[data-slot="button-loading-indicator"] span'
    );
    const style = getComputedStyle(element);
    return {
      background: style.backgroundColor,
      foreground: style.color,
      spinner: spinner ? getComputedStyle(spinner).borderTopColor : null
    };
  });
  expect(pendingColors.background).toBe("rgb(159, 52, 44)");
  expect(pendingColors.foreground).toBe("rgb(255, 255, 255)");
  expect(pendingColors.spinner).toBe("rgb(255, 255, 255)");
  expect(contrastRatio(pendingColors.foreground, pendingColors.background)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(pendingColors.spinner!, pendingColors.background)).toBeGreaterThanOrEqual(3);
  await expectReadableText(confirm);

  releaseApply();
  await expect(page.getByRole("alertdialog")).toBeHidden();
});

test("routed editors keep the catalog breadcrumb and return through page navigation", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.goto("/solution-templates");

  await page.getByRole("button", { name: "编辑 OpenAI 兼容对话", exact: true }).click();
  const editor = routedEditor(page);
  await expect(editor.getByRole("heading", { name: "编辑方案模板", exact: true })).toBeVisible();
  await expect(routedCatalogLink(page, "solution-templates")).toHaveAttribute("href", "/solution-templates");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await editor.getByRole("button", { name: "取消", exact: true }).click();
  await expect(page).toHaveURL(/\/solution-templates$/);
  await expect(page.locator(".resource-data-table")).toBeVisible();
});

test("compact routed editors keep spacing, breadcrumbs and edit-mode tabs reachable", async ({ page }) => {
  await page.setViewportSize({ width: 712, height: 550 });
  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.goto("/tasks/text-classification");

  const editor = routedEditor(page);
  const configurationTab = editor.getByRole("tab", { name: "配置", exact: true });
  const relatedTab = editor.getByRole("tab", { name: "关联资源", exact: true });
  const taskKind = editor
    .locator(".sl-form-field")
    .filter({ hasText: "任务类型" })
    .first()
    .locator('[data-slot="select-trigger"]');
  const actions = editor.locator(".sheet-actions").first();
  await expect(editor.getByRole("heading", { name: "编辑 Task", exact: true })).toBeVisible();
  await expect(configurationTab).toBeVisible();
  await expect(relatedTab).toBeVisible();
  await expect(routedCatalogLink(page, "tasks")).toBeVisible();
  await expect(taskKind).toBeVisible();
  await expect(actions).toBeVisible();

  const geometry = await page.evaluate(() => {
    const workspace = document.querySelector<HTMLElement>(".workspace");
    const toolbar = document.querySelector<HTMLElement>(".app-toolbar");
    if (!workspace || !toolbar) throw new Error("Missing workbench shell");
    const workspaceStyle = getComputedStyle(workspace);
    return {
      sidePadding: Number.parseFloat(workspaceStyle.paddingLeft),
      toolbarTop: toolbar.getBoundingClientRect().top
    };
  });
  expect(geometry.sidePadding).toBeGreaterThanOrEqual(24);
  expect(Math.abs(geometry.toolbarTop)).toBeLessThanOrEqual(1);

  const [actionsBox, taskKindBox] = await Promise.all([
    actions.boundingBox(),
    taskKind.boundingBox()
  ]);
  if (!actionsBox || !taskKindBox) throw new Error("Missing compact editor action geometry");
  const overlapTop = Math.max(actionsBox.y, taskKindBox.y);
  const overlapBottom = Math.min(
    actionsBox.y + actionsBox.height,
    taskKindBox.y + taskKindBox.height
  );
  expect(overlapBottom).toBeGreaterThan(overlapTop);

  const hitTargets = await page.evaluate(
    ({ left, width, top, bottom }) => {
      const actionsElement = document.querySelector<HTMLElement>(".sheet-actions");
      if (!actionsElement) throw new Error("Missing compact editor action bar");
      const y = (top + bottom) / 2;
      return [0.2, 0.35, 0.5].map(ratio => {
        const x = left + width * ratio;
        const target = document.elementFromPoint(x, y);
        return {
          x,
          y,
          insideActions:
            target === actionsElement || Boolean(target && actionsElement.contains(target))
        };
      });
    },
    { left: actionsBox.x, width: actionsBox.width, top: overlapTop, bottom: overlapBottom }
  );
  expect(hitTargets.every(target => target.insideActions)).toBe(true);

  const blockedPoint = hitTargets[1];
  await page.mouse.click(blockedPoint.x, blockedPoint.y);
  await expect(taskKind).not.toBeFocused();
  await expect(page.getByRole("listbox")).toHaveCount(0);

  await configurationTab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(relatedTab).toBeFocused();
  await expect(relatedTab).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowLeft");
  await expect(configurationTab).toBeFocused();
  await expect(configurationTab).toHaveAttribute("aria-selected", "true");

  await page.evaluate(() => window.scrollTo(0, 300));
  await expect.poll(() =>
    page.evaluate(() => Math.abs(document.querySelector(".app-toolbar")?.getBoundingClientRect().top ?? Infinity))
  ).toBeLessThanOrEqual(1);

  const stickyTabs = await editor.locator(".resource-editor-tabs").evaluate(element => {
    const box = element.getBoundingClientRect();
    return {
      top: box.top,
      position: getComputedStyle(element).position
    };
  });
  expect(stickyTabs.position).toBe("sticky");
  expect(stickyTabs.top).toBeGreaterThanOrEqual(57);
  expect(stickyTabs.top).toBeLessThanOrEqual(59);
  await expect(configurationTab).toBeInViewport();
  await expect(relatedTab).toBeInViewport();

  await relatedTab.click();
  await expect(relatedTab).toHaveAttribute("aria-selected", "true");
  await expect.poll(() =>
    page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)
  ).toBe(true);
});

test("create and import routes render every authoring form as page content", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockWorkspace(page, true, { language: "zh-CN" });

  const routes = [
    { path: "/tasks/new", catalog: "tasks", heading: "新建任务" },
    { path: "/datasets/new", catalog: "datasets", heading: "新建数据集" },
    { path: "/solutions/new", catalog: "solutions", heading: "创建方案" },
    { path: "/plans/new", catalog: "plans", heading: "新建评测计划" },
    { path: "/schedules/new", catalog: "schedules", heading: "新建定时任务" },
    {
      path: "/solution-templates/new",
      catalog: "solution-templates",
      heading: "创建方案模板"
    },
    {
      path: "/solution-templates/import",
      catalog: "solution-templates",
      heading: "导入方案模板"
    },
    {
      path: "/evaluation-templates/new",
      catalog: "evaluation-templates",
      heading: "添加评测模板"
    },
    {
      path: "/evaluation-templates/import",
      catalog: "evaluation-templates",
      heading: "导入评测模板"
    }
  ] as const;

  for (const route of routes) {
    await page.goto(route.path);
    const editor = routedEditor(page);
    await expect(
      editor.getByRole("heading", { name: route.heading, exact: true })
    ).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(routedCatalogLink(page, route.catalog)).toBeVisible();
    const current = page
      .getByRole("navigation", { name: "面包屑导航" })
      .locator('strong[aria-current="page"]');
    await expect(current).toHaveText(route.heading);
    await expect.poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)
    ).toBe(true);
    if (process.env.ROUTED_AUTHORING_ROUTE_EVIDENCE) {
      await fs.mkdir(process.env.ROUTED_AUTHORING_ROUTE_EVIDENCE, {
        recursive: true
      });
      const slug = route.path.replaceAll("/", "-").replace(/^-/, "");
      await page.screenshot({
        path: `${process.env.ROUTED_AUTHORING_ROUTE_EVIDENCE}/zh-CN-1440-${slug}.png`,
        fullPage: true
      });
    }
  }
});
