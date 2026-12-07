import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { mockWorkspace } from "./fixtures";
import { searchTable, tableLabels } from "./table-controls";

test.use({ video: "on" });

const evidenceDirectory = join(process.cwd(), "..", "..", ".codex-artifacts", "workbench-motion-20261024");

test("Plan execution acknowledgement follows the accepted request", async ({ page }) => {
  await mkdir(evidenceDirectory, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.goto("/overview");
  await expect(page.getByRole("heading", { name: "资源总览" })).toBeVisible();
  await page.screenshot({ path: join(evidenceDirectory, "overview-settled.png"), fullPage: true });

  await page.locator('[data-slot="sidebar-item"][data-sidebar-key="/datasets"]').click();
  await expect(page).toHaveURL(/\/datasets$/);
  await expect(page.getByRole("heading", { name: "数据集与版本" }).first()).toBeVisible();
  await page.locator('[data-slot="sidebar-item"][data-sidebar-key="/runs"]').click();
  await expect(page).toHaveURL(/\/runs$/);
  await expect(page.getByRole("heading", { name: "运行与证据" }).first()).toBeVisible();
  await expect(page.locator('[data-slot="sidebar"]')).toBeVisible();
  await page.screenshot({ path: join(evidenceDirectory, "runs-settled.png"), fullPage: true });

  await page.locator('[data-slot="sidebar-item"][data-sidebar-key="/plans"]').click();
  await expect(page).toHaveURL(/\/plans$/);
  await page.locator(".resource-name-button").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").getByRole("tab", { name: "执行与结果" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "执行计划", exact: true }).click();
  const accepted = page
    .locator('[data-slot="alert"]')
    .filter({ hasText: "执行请求已接受" });
  await expect(accepted).toBeVisible();
  await expect(accepted).toContainText("Plan 执行已排入工作队列");
});

test("reduced motion renders complete content without an entrance delay", async ({ page }) => {
  await mkdir(evidenceDirectory, { recursive: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mockWorkspace(page, true, { language: "en" });
  await page.goto("/overview");
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await expect(page.locator(".workbench-section").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Templates", exact: false }).first()).toBeVisible();
  await page.screenshot({ path: join(evidenceDirectory, "overview-reduced-motion.png"), fullPage: true });
});

test("changing the motion preference while navigating lands on the real page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await mockWorkspace(page, true, { language: "en" });
  await page.goto("/overview");
  await page.locator('[data-slot="sidebar-item"][data-sidebar-key="/datasets"]').click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("heading", { name: "Datasets and Versions" }).first()).toBeVisible();
  await expect(page.locator('[data-slot="sidebar"]')).toBeVisible();
});

test("workbench sections enter in hierarchy and keyboard focus is immediate", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.goto("/overview");
  const header = page.locator(".page-header");
  const section = page.locator(".workbench-section").first();
  await expect(header).toBeVisible();
  await expect(section).toBeVisible();
  const transforms = await Promise.all([header, section].map((node) => node.evaluate((element) => getComputedStyle(element).transform)));
  expect(transforms.some((value) => value !== "none")).toBeTruthy();
  await expect(page.locator(".overview-workflow .pipeline-step").first()).toHaveCSS("animation-name", "workflow-step-arrive");
  await expect(page.locator('[data-slot="sidebar"]')).toHaveCSS("transition-property", "width");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  const datasetsItem = page.locator(
    '[data-slot="sidebar-item"][data-sidebar-key="/datasets"]'
  );
  await datasetsItem.focus();
  await expect(datasetsItem).toHaveCSS("animation-name", "none");
  await page.screenshot({ path: join(evidenceDirectory, "overview-motion-midpoint.png"), fullPage: true });
  await expect(section).toHaveCSS("opacity", "1", { timeout: 2000 });
});

test("navigation choreography remains interruptible across consecutive destinations", async ({ page }) => {
  await mkdir(evidenceDirectory, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockWorkspace(page, true, { language: "en" });
  await page.goto("/overview");
  await page.locator('[data-slot="sidebar-item"][data-sidebar-key="/datasets"]').click();
  await expect(page.getByRole("heading", { name: "Datasets and Versions" }).first()).toBeVisible();
  await searchTable(
    page.locator(".resource-data-table"),
    tableLabels.en,
    "分类"
  );
  await expect(page.getByRole("row").filter({ hasText: "分类回归集" })).toBeVisible();
  await page.locator('[data-slot="sidebar-item"][data-sidebar-key="/runs"]').click();
  await expect(page.getByRole("heading", { name: "Runs and Evidence" }).first()).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Datasets and Versions" }).first()).toBeVisible();
  await page.waitForTimeout(300);
});

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
]) {
  test(`production navigation has no long task above 50ms at ${viewport.width}x${viewport.height}`, async ({
    page
  }) => {
    test.skip(!process.env.PLAYWRIGHT_BASE_URL, "Production preview URL is required.");
    test.setTimeout(60_000);
    await page.setViewportSize(viewport);
    await mockWorkspace(page, true, { language: "en" });

    for (let trial = 1; trial <= 3; trial += 1) {
      await page.goto("/overview");
      await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
      await page.evaluate(async () => {
        await Promise.all(
          document
            .getAnimations()
            .map((animation) => animation.finished.catch(() => undefined))
        );
      });

      await page.evaluate(() => {
        const target = window as Window & {
          __workbenchLongTasks?: number[];
        };
        target.__workbenchLongTasks = [];
        new PerformanceObserver((list) => {
          target.__workbenchLongTasks?.push(...list.getEntries().map((entry) => entry.duration));
        }).observe({ type: "longtask", buffered: false });
      });

      await page.locator('[data-slot="sidebar-item"][data-sidebar-key="/datasets"]').click();
      await expect(page.getByRole("heading", { name: "Datasets and Versions" }).first()).toBeVisible();
      await page.waitForTimeout(800);

      const longTasks = await page.evaluate(
        () =>
          (
            window as Window & {
              __workbenchLongTasks?: number[];
            }
          ).__workbenchLongTasks ?? []
      );
      expect(
        longTasks.filter((duration) => duration > 50),
        `trial ${trial}: ${JSON.stringify(longTasks)}`
      ).toEqual([]);
    }
  });
}

test("runtime reduced motion settles in-progress entrance animation immediately", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockWorkspace(page, true, { language: "en" });
  await page.goto("/overview");
  const header = page.locator(".workbench-motion-header");
  const section = page.locator(".workbench-motion-section").first();
  await expect(header).toBeVisible();
  await page.waitForTimeout(40);

  await page.emulateMedia({ reducedMotion: "reduce" });
  const state = await Promise.all(
    [header, section].map((node) =>
      node.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          animationName: style.animationName,
          opacity: style.opacity,
          transform: style.transform
        };
      })
    )
  );

  expect(state).toEqual([
    { animationName: "none", opacity: "1", transform: "none" },
    { animationName: "none", opacity: "1", transform: "none" }
  ]);
  const activeFiniteAnimations = await page.evaluate(
    () =>
      document
        .getAnimations()
        .filter(
          (animation) =>
            animation.playState === "running" &&
            animation.effect?.getComputedTiming().iterations !== Infinity
        ).length
  );
  expect(activeFiniteAnimations).toBe(0);
});

test("resource tables and plan detail groups use capped entrance choreography", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.goto("/datasets");
  const row = page.locator(".resource-data-table [data-slot='table-row']").first();
  await expect(row).toHaveAttribute("data-row-entrance", "slide-up");
  await expect(row).toHaveAttribute("data-row-entrance-state", /entering|settled/);
  await expect(row).toHaveCSS("opacity", "1", { timeout: 2000 });
  const lastRow = page.locator(".resource-data-table [data-slot='table-row']").last();
  expect(await lastRow.evaluate((element) => Number(element.dataset.rowMotionIndex))).toBeLessThanOrEqual(8);
  await page.locator('[data-slot="sidebar-item"][data-sidebar-key="/plans"]').click();
  await expect(page.getByRole("heading", { name: "评测计划" }).first()).toBeVisible();
  await page.locator(".resource-name-button").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const binding = page.locator(".binding-list > article").first();
  if (await binding.count()) await expect(binding).toHaveCSS("animation-name", "resource-group-arrive");
  await page.screenshot({ path: join(evidenceDirectory, "plan-detail-groups.png"), fullPage: true });
});

test("selection actions and resource context panels animate from their real state changes", async ({ page }) => {
  const video = page.video();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.goto("/datasets");
  const rowCheckbox = page.locator(".resource-data-table tbody tr").first().getByRole("checkbox");
  await rowCheckbox.focus();
  await page.keyboard.press("Space");
  await expect(rowCheckbox).toBeChecked();
  const selectionBar = page.locator(".selection-bar");
  await expect(selectionBar).toBeVisible();
  await expect(selectionBar).toHaveAttribute("data-motion-state", "present");
  await expect(selectionBar).toHaveCSS("clip-path", "inset(0px 0px 0%)");
  await selectionBar.getByRole("button", { name: "清除选择" }).focus();
  await page.keyboard.press("Enter");
  await expect(selectionBar).toHaveAttribute("data-motion-state", "exiting");
  await expect(selectionBar).toHaveAttribute("inert", "");
  await expect(selectionBar).toHaveCount(0);

  await page.locator(".resource-data-table tbody tr").first().getByRole("button", { name: /编辑/ }).click();
  const drawer = page.getByRole("dialog");
  await expect(drawer).toBeVisible();
  await drawer.getByRole("tab", { name: "数据版本" }).click();
  const contextPanel = drawer.locator(".resource-editor-panel-context");
  await expect(contextPanel).toBeVisible();
  await expect(contextPanel).toHaveCSS("animation-name", "resource-context-arrive");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await drawer.getByRole("tab", { name: "配置" }).click();
  await drawer.getByRole("tab", { name: "数据版本" }).click();
  await expect(contextPanel).toBeVisible();
  await expect(contextPanel).toHaveCSS("animation-name", "none");
  await page.context().close();
  await video?.saveAs(join(evidenceDirectory, "selection-context-flow.webm"));
});
