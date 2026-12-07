import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { expect, test, type Browser, type Locator, type Page } from "@playwright/test";

import { expectReadableText } from "./contrast";
import { openFieldBubble } from "./field-bubbles";
import { mockWorkspace } from "./fixtures";

const evidenceDirectory = path.resolve(process.cwd(), "../../acceptance/evidence/garfish-microfrontend-service-layers");
const screenshotDirectory = path.join(evidenceDirectory, "screenshots");
const logDirectory = path.join(evidenceDirectory, "logs");

const apps = [
  { appId: "overview", path: "/overview", chinese: "总览", english: "Overview" },
  { appId: "solution-templates", path: "/solution-templates", chinese: "方案模板", english: "Solution templates" },
  { appId: "evaluation-templates", path: "/evaluation-templates", chinese: "评测模板", english: "Evaluation templates" },
  { appId: "datasets", path: "/datasets", chinese: "数据集", english: "Datasets" },
  { appId: "tasks", path: "/tasks", chinese: "任务", english: "Tasks" },
  { appId: "solutions", path: "/solutions", chinese: "方案", english: "Solutions" },
  { appId: "plans", path: "/plans", chinese: "评测计划", english: "Benchmark plans" },
  { appId: "schedules", path: "/schedules", chinese: "定时任务", english: "Schedules" },
  { appId: "runs", path: "/runs", chinese: "运行结果", english: "Run results" }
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

const observations: Record<string, unknown> = {};
let browserVersion = "unknown";

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  await fs.mkdir(screenshotDirectory, { recursive: true });
  await fs.mkdir(logDirectory, { recursive: true });
});

test.afterAll(async ({ browser }: { browser: Browser }) => {
  browserVersion = await browser.version();
  await fs.writeFile(
    path.join(evidenceDirectory, "environment.txt"),
    [
      `recorded_at=${new Date().toISOString()}`,
      `os=${os.type()} ${os.release()} ${os.arch()}`,
      `node=${process.version}`,
      `browser=${browserVersion}`,
      `base_url=${process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:4187"}`,
      `locale=zh-CN and en via the in-product language switch`,
      "dpi=Playwright Desktop Chrome defaults (deviceScaleFactor=1)",
      "fixtures=mockWorkspace and mockSchedulesAndRunCatalog-compatible API route mocks",
      "viewports=1280x720,1440x900,1920x1080",
      "input=real Playwright mouse and keyboard events"
    ].join("\n")
  );
  await fs.writeFile(
    path.join(evidenceDirectory, "observations.json"),
    JSON.stringify(observations, null, 2)
  );
});

async function expectRemote(page: Page, appId: string) {
  const outlet = page.locator(`[data-remote-app="${appId}"]`);
  await expect(outlet).toHaveAttribute("data-remote-state", "ready", { timeout: 30000 });
  await expect(page.locator(".remote-stage")).toHaveCount(1);
  await expect(outlet.locator(".page-header h1")).toBeVisible();
  expect((await outlet.locator(".remote-stage").innerText()).trim().length).toBeGreaterThan(0);
}

async function expectNoPageOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
}

async function screenshot(page: Page, name: string) {
  const relative = path.join("screenshots", name);
  const absolute = path.join(evidenceDirectory, relative);
  await page.screenshot({ path: absolute, fullPage: true });
  return relative.replaceAll("\\", "/");
}

async function focusByKeyboard(page: Page, locator: Locator) {
  await locator.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(locator).toBeFocused();
}

async function focusState(locator: Locator) {
  return locator.evaluate((element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return {
      inputModality: document.documentElement.dataset.inputModality,
      focusVisible: element.matches(":focus-visible"),
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      outlineColor: style.outlineColor,
      boxShadow: style.boxShadow,
      borderColor: style.borderColor,
      width: rect.width,
      height: rect.height
    };
  });
}

async function expectNoPointerDecoration(locator: Locator) {
  const state = await focusState(locator);
  observations.pointerFocus = state;
  expect(state.inputModality).toBe("pointer");
  expect(state.outlineStyle === "none" || Number.parseFloat(state.outlineWidth) === 0).toBe(true);
  expect(state.boxShadow).toBe("none");
}

async function expectVisibleKeyboardFocus(locator: Locator) {
  const state = await locator.evaluate((element) => {
    const focusColor = getComputedStyle(document.documentElement).getPropertyValue("--focus").trim();
    const candidates = new Set<HTMLElement>([element]);
    let ancestor = element.parentElement;
    for (let depth = 0; ancestor && depth < 4; depth += 1, ancestor = ancestor.parentElement) {
      candidates.add(ancestor);
    }
    const evidence = [...candidates].map((candidate) => {
      const style = getComputedStyle(candidate);
      const rect = candidate.getBoundingClientRect();
      const hasFocusMarker =
        candidate.matches(":focus-visible") ||
        candidate.matches(":focus-within") ||
        candidate.getAttribute("data-focus-visible") === "true";
      const hasOutline = style.outlineStyle !== "none" && Number.parseFloat(style.outlineWidth) > 0;
      const hasShadow = style.boxShadow !== "none";
      const hasFocusBorder = hasFocusMarker && style.borderColor === focusColor && Number.parseFloat(style.borderWidth) > 0;
      return {
        className: candidate.getAttribute("class"),
        focusVisible: candidate.matches(":focus-visible"),
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        outlineColor: style.outlineColor,
        boxShadow: style.boxShadow,
        borderColor: style.borderColor,
        borderWidth: style.borderWidth,
        width: rect.width,
        height: rect.height,
        valid: rect.width > 0 && rect.height > 0 && (hasOutline || hasShadow || hasFocusBorder)
      };
    });
    return {
      active: document.activeElement === element,
      inputModality: document.documentElement.dataset.inputModality,
      candidates: evidence
    };
  });
  observations.keyboardFocus = state;
  expect(state.active).toBe(true);
  expect(state.inputModality).toBe("keyboard");
  expect(state.candidates.some((candidate) => candidate.valid)).toBe(true);
}

async function expectEditorHasNoTableEditor(dialog: Locator) {
  await expect(dialog.locator("table")).toHaveCount(0);
  await expect(dialog.locator("table table")).toHaveCount(0);
}

test("nine sidebar destinations mount one distinct remote each at all required viewports", async ({ page }) => {
  test.setTimeout(240000);
  await mockWorkspace(page, true, { language: "zh-CN" });
  observations.sidebarMatrix = [];

  for (const viewport of [
    { width: 1280, height: 720 },
    { width: 1440, height: 900 },
    { width: 1920, height: 1080 }
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/overview");
    await expectRemote(page, "overview");
    const shell = page.locator(".app-shell");
    await shell.evaluate((element) => { (element as HTMLElement).dataset.evidenceIdentity = "stable-host-shell"; });

    for (const app of apps) {
      const navigation = page.getByRole("navigation", { name: "主导航" });
      const link = navigation.locator(`a[href="${app.path}"]`);
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${app.path}(?:$|[?#])`));
      await expectRemote(page, app.appId);
      await expect(link).toHaveAttribute("aria-current", "page");
      await expect(page.locator(".app-shell")).toHaveAttribute("data-evidence-identity", "stable-host-shell");
      await expect(page.locator(".remote-stage")).toHaveCount(1);
      await expectNoPageOverflow(page);
      expect(await shell.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);

      const snapshot = await screenshot(page, `${viewport.width}x${viewport.height}-${app.appId}.png`);
      observations.sidebarMatrix.push({
        viewport,
        appId: app.appId,
        path: page.url(),
        selectedLabel: await link.getAttribute("aria-label"),
        remoteState: await page.locator(`[data-remote-app="${app.appId}"]`).getAttribute("data-remote-state"),
        remoteStageCount: await page.locator(".remote-stage").count(),
        shellIdentity: await page.locator(".app-shell").getAttribute("data-evidence-identity"),
        screenshot: snapshot
      });
    }
  }
});

test("all nine functional domains support direct nested-route refresh", async ({ page }) => {
  test.setTimeout(180000);
  await mockWorkspace(page, true, { language: "zh-CN" });
  const results = [];
  for (const route of directRoutes) {
    await page.goto(route.path);
    await expectRemote(page, route.appId);
    await expect(page.getByRole("navigation", { name: "主导航" })).toBeVisible();
    await expectNoPageOverflow(page);
    results.push({ path: route.path, appId: route.appId, url: page.url() });
  }
  observations.directRefresh = results;
});

test("remote loading, failure and retry remain isolated inside the stable host shell", async ({ page }) => {
  test.setTimeout(180000);
  let holdOverview = false;
  let releaseOverview!: () => void;
  const overviewGate = new Promise<void>((resolve) => { releaseOverview = resolve; });
  await page.route("**/remotes/overview/index.html*", async (route) => {
    if (holdOverview) await overviewGate;
    await route.continue();
  });
  let blockRuns = true;
  await page.route("**/remotes/runs/index.html*", async (route) => {
    if (blockRuns) await route.abort("failed");
    else await route.continue();
  });
  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.goto("/solution-templates");
  await expectRemote(page, "solution-templates");

  holdOverview = true;
  await page.getByRole("navigation", { name: "主导航" }).locator('a[href="/overview"]').click();
  await expect(page.locator('[data-remote-app="overview"]')).toHaveAttribute("data-remote-state", "loading");
  await expect(page.locator(".remote-overlay")).toContainText("正在加载");
  await expect(page.getByRole("navigation", { name: "主导航" })).toBeVisible();
  await page.locator('nav a[href="/overview"]').focus();
  releaseOverview();
  await expectRemote(page, "overview");

  await page.getByRole("navigation", { name: "主导航" }).locator('a[href="/runs"]').click();
  const error = page.locator(".remote-error");
  await expect(error).toBeVisible({ timeout: 30000 });
  await expect(error).toContainText("页面暂时无法加载，请检查连接后重试。");
  await expect(page.locator(".app-shell")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "主导航" })).toBeVisible();
  const retry = error.getByRole("button", { name: "重试" });
  const errorWidth = (await error.locator(".inline-error").boundingBox())?.width;
  const retryWidth = (await retry.boundingBox())?.width;
  expect(errorWidth).toBeGreaterThan(0);
  expect(retryWidth).toBeGreaterThan(0);
  expect(retryWidth!).toBeLessThan(errorWidth! * 0.6);
  const failureScreenshot = await screenshot(page, "1440x900-runs-remote-error.png");

  await page.getByRole("navigation", { name: "主导航" }).locator('a[href="/overview"]').click();
  await expectRemote(page, "overview");
  await page.getByRole("navigation", { name: "主导航" }).locator('a[href="/runs"]').click();
  await expect(error).toBeVisible({ timeout: 30000 });
  blockRuns = false;
  await retry.click();
  await expectRemote(page, "runs");
  const recoveredScreenshot = await screenshot(page, "1440x900-runs-remote-recovered.png");

  observations.remoteFailure = {
    failureText: await error.count() ? undefined : "retry cleared the local error state",
    shellStayedVisible: true,
    errorWidth,
    retryWidth,
    failureScreenshot,
    recoveredScreenshot
  };
});

test("Dataset create, detail and browser history stay on the host route", async ({ page }) => {
  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.goto("/datasets");
  await expectRemote(page, "datasets");

  await page.getByRole("button", { name: "新建数据集", exact: true }).click();
  await expect(page).toHaveURL(/\/datasets\/new$/);
  const createDialog = page.getByRole("dialog", { name: "新建数据集" });
  await expect(createDialog).toBeVisible();
  await createDialog.getByRole("textbox", { name: "名称", exact: true }).fill("路由证据回归集");
  const createScreenshot = await screenshot(page, "1440x900-dataset-create.png");
  await createDialog.getByRole("button", { name: "创建数据集", exact: true }).click();
  await expect(page).toHaveURL(/\/datasets\/data-created$/);
  const detailDialog = page.getByRole("dialog", { name: "编辑数据集" });
  await expect(detailDialog).toBeVisible();
  await expect(detailDialog.getByRole("textbox", { name: "名称", exact: true })).toHaveValue("路由证据回归集");

  await page.goBack();
  await expect(page).toHaveURL(/\/datasets\/new$/);
  await expect(createDialog).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL(/\/datasets\/data-created$/);
  await expect(detailDialog).toBeVisible();
  const detailScreenshot = await screenshot(page, "1440x900-dataset-detail.png");
  observations.datasetHistory = { createScreenshot, detailScreenshot, backForward: "passed" };
});

test("Solution parameters and evaluation metrics use one collapsible bubble per item without tables", async ({ page }) => {
  test.setTimeout(120000);
  await mockWorkspace(page, true, { language: "zh-CN" });

  await page.goto("/solution-templates/openai-compatible-chat%401");
  const solutionDialog = page.getByRole("dialog");
  await expect(solutionDialog.getByRole("heading", { name: "编辑方案模板", exact: true })).toBeVisible();
  await solutionDialog.locator('[data-editor-target="parameters"] button').click();
  await expect(solutionDialog.locator('[data-editor-target="parameters"] button')).toHaveAttribute("aria-current", "step");
  const parameterList = solutionDialog.locator(".parameter-editor-list");
  const parameterBubbles = parameterList.locator(".editable-field-stack > article[data-editable-field-bubble]");
  const solutionBubbleCount = await parameterBubbles.count();
  expect(solutionBubbleCount).toBeGreaterThanOrEqual(2);
  await expectEditorHasNoTableEditor(solutionDialog);
  const solutionCollapsed = await screenshot(page, "1440x900-solution-parameters-collapsed.png");
  const baseUrlBubble = await openFieldBubble(solutionDialog, "base_url");
  await expect(baseUrlBubble).toBeVisible();
  await expect(solutionDialog.locator('[data-parameter-editor="base_url"]')).toBeVisible();
  const parameterInput = solutionDialog
    .locator('[data-parameter-editor="base_url"]')
    .getByRole("textbox", { name: "参数说明", exact: true });
  await expect(parameterInput).toBeVisible();
  expect((await parameterInput.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(36);
  const solutionExpanded = await screenshot(page, "1440x900-solution-parameters-expanded.png");

  await page.goto("/evaluation-templates/classification-evaluation%401");
  const metricDialog = page.getByRole("dialog");
  await expect(metricDialog.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
  await metricDialog.locator('[data-editor-target="metrics"] button').click();
  const metricList = metricDialog.locator(".template-metric-list");
  const metricBubbles = metricList.locator(".editable-field-stack > article[data-editable-field-bubble]");
  const metricBubbleCount = await metricBubbles.count();
  expect(metricBubbleCount).toBeGreaterThanOrEqual(1);
  await expectEditorHasNoTableEditor(metricDialog);
  const metricCollapsed = await screenshot(page, "1440x900-evaluation-metrics-collapsed.png");
  const accuracyBubble = await openFieldBubble(metricDialog, "accuracy");
  await expect(accuracyBubble).toBeVisible();
  await expect(metricDialog.locator(".template-metric-properties:visible")).toHaveCount(1);
  const metricExpanded = await screenshot(page, "1440x900-evaluation-metrics-expanded.png");

  observations.fieldBubbles = {
    solution: { count: solutionBubbleCount, collapsed: solutionCollapsed, expanded: solutionExpanded, tableCount: 0 },
    evaluation: { count: metricBubbleCount, collapsed: metricCollapsed, expanded: metricExpanded, tableCount: 0 }
  };
});

test("Drawer focus returns, overlay content is cleaned on tab switch, and locale propagates", async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(() => {
    const NativeAbortController = window.AbortController;
    const stats = { created: 0, aborted: 0 };
    class TrackedAbortController extends NativeAbortController {
      constructor() {
        super();
        stats.created += 1;
      }
      abort(reason?: unknown) {
        stats.aborted += 1;
        return super.abort(reason);
      }
    }
    Object.defineProperty(window, "AbortController", { configurable: true, value: TrackedAbortController });
    (window as Window & { __sbAbortStats?: typeof stats }).__sbAbortStats = stats;
  });
  await mockWorkspace(page, true, { language: "zh-CN" });

  await page.goto("/solution-templates");
  await expectRemote(page, "solution-templates");
  const trigger = page.locator(".resource-name-button").first().locator('[data-slot="button-control"]');
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const close = dialog.getByRole("button", { name: "关闭", exact: true });
  await expect(close).toBeFocused();
  await close.click();
  await expect(trigger).toBeFocused();
  const focusScreenshot = await screenshot(page, "1440x900-drawer-focus-return.png");

  await page.goto("/runs/run-1");
  await expectRemote(page, "runs");
  const runsDialog = page.getByRole("dialog");
  await expect(runsDialog).toBeVisible();
  await page.waitForTimeout(100);
  await runsDialog.getByRole("button", { name: "关闭", exact: true }).click();
  await expect(runsDialog).toBeHidden();
  await page.getByRole("navigation", { name: "主导航" }).locator('a[href="/overview"]').click();
  await expectRemote(page, "overview");
  const abortStats = await page.evaluate(() => (window as Window & { __sbAbortStats?: { created: number; aborted: number } }).__sbAbortStats);
  expect(abortStats?.aborted).toBeGreaterThan(0);
  await expect(page.locator("[data-remote-app]")).toHaveCount(1);
  await expect(page.locator(".remote-stage")).toHaveCount(1);

  const navigationLink = page.getByRole("navigation", { name: "主导航" }).locator('a[href="/datasets"]');
  await navigationLink.click();
  await expectNoPointerDecoration(navigationLink);
  await focusByKeyboard(page, navigationLink);
  await expectVisibleKeyboardFocus(navigationLink);

  await page.getByRole("button", { name: "切换语言", exact: true }).click();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  await expect(page.locator('nav a[href="/datasets"]')).toHaveAttribute("aria-label", "Datasets");
  await expect(page.locator(".toolbar-breadcrumb")).toContainText("Datasets and versions");
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('14px "Outfit Variable"', "SolutionBench"),
      document.fonts.load('14px "MiSans VF"', "中文")
    ]);
  });
  const fontState = await page.evaluate(() => ({
    body: getComputedStyle(document.body).fontFamily,
    outfitLoaded: document.fonts.check('14px "Outfit Variable"', "SolutionBench"),
    misansLoaded: document.fonts.check('14px "MiSans VF"', "中文")
  }));
  expect(fontState.body).toContain("Outfit Variable");
  expect(fontState.body).toContain("MiSans VF");
  expect(fontState.outfitLoaded && fontState.misansLoaded).toBe(true);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/overview");
  await expectRemote(page, "overview");
  const motion = await page.locator(".workbench-motion-header").first().evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      mediaMatches: matchMedia("(prefers-reduced-motion: reduce)").matches,
      animationName: style.animationName,
      opacity: style.opacity,
      transform: style.transform,
      runningFiniteAnimations: document.getAnimations().filter((animation) =>
        animation.playState === "running" && animation.effect?.getComputedTiming().iterations !== Infinity
      ).length
    };
  });
  expect(motion).toMatchObject({ mediaMatches: true, animationName: "none", opacity: "1", transform: "none" });
  expect(motion.runningFiniteAnimations).toBe(0);
  await expectReadableText(page.locator("main"));
  const reducedMotionScreenshot = await screenshot(page, "1440x900-overview-reduced-motion.png");

  observations.focusCleanupLocale = {
    drawerFocusScreenshot: focusScreenshot,
    abortStats,
    pointerFocus: observations.pointerFocus,
    keyboardFocus: observations.keyboardFocus,
    fontState,
    motion,
    reducedMotionScreenshot,
    remoteInstanceCount: await page.locator("[data-remote-app]").count(),
    remoteStageCount: await page.locator(".remote-stage").count()
  };
});
