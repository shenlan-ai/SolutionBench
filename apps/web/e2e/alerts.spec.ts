import { expect, test, type Page } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { mockSchedulesAndRunCatalog, mockWorkspace } from "./fixtures";

const evidenceDirectory = join(
  process.cwd(),
  "..",
  "..",
  "acceptance",
  "evidence",
  "assets",
  "liquid-glass-alert-notifications-v1"
);

async function openFirstPlan(page: Page) {
  await page.goto("/plans");
  await expect(page.getByRole("heading", { name: "评测计划" }).first()).toBeVisible();
  await page.locator(".resource-name-button").first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("tab", { name: "执行与结果" }).click();
  await expect(dialog.getByRole("button", { name: "执行计划", exact: true })).toBeVisible();
  return dialog;
}

async function executePlan(dialog: ReturnType<Page["getByRole"]>) {
  const button = dialog.getByRole("button", { name: "执行计划", exact: true });
  await expect(button).toBeEnabled();
  await button.click();
  return button;
}

async function writeEvidence(name: string, value: unknown) {
  await mkdir(evidenceDirectory, { recursive: true });
  await writeFile(join(evidenceDirectory, name), `${JSON.stringify(value, null, 2)}\n`);
}

async function focusAlertDismissWithKeyboard(page: Page) {
  for (let index = 0; index < 100; index += 1) {
    await page.keyboard.press("Tab");
    const focusedDismiss = await page.evaluate(() =>
      Boolean(document.activeElement?.closest('[data-slot="alert-dismiss"]'))
    );
    if (focusedDismiss) return;
  }
  throw new Error("Keyboard focus did not reach an Alert dismiss control.");
}

test("alerts are top-right liquid glass and expire after five seconds", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockSchedulesAndRunCatalog(page, "zh-CN");
  await page.goto("/schedules");
  await expect(page.getByRole("heading", { name: "定时任务", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "立即运行 每日分类回归" }).click();

  const alert = page
    .locator('[data-slot="alert"]')
    .filter({ hasText: "已复用 Plan 执行" });
  const stack = page.locator(".workbench-alert-viewport");
  await expect(alert).toBeVisible();
  await expect(alert).toHaveAttribute("data-duration", "5000");
  await expect(alert).toHaveAttribute("data-sl-material", "liquid-glass");
  await expect(alert).toHaveCSS("border-radius", "16px");

  const geometry = await stack.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return {
      top: rect.top,
      right: window.innerWidth - rect.right,
      width: rect.width
    };
  });
  expect(geometry.top).toBeCloseTo(16, 0);
  expect(geometry.right).toBeCloseTo(16, 0);
  expect(geometry.width).toBeLessThanOrEqual(390);

  const observations = await alert.evaluate((element) => {
    const stack = element.closest<HTMLElement>(".workbench-alert-viewport");
    const title = element.querySelector<HTMLElement>('[data-slot="alert-title"]');
    const description = element.querySelector<HTMLElement>('[data-slot="alert-description"]');
    const dismiss = element.querySelector<HTMLElement>('[data-slot="alert-dismiss"]');
    const snapshot = (node: Element | null) => {
      if (!node) return null;
      const style = getComputedStyle(node);
      const rect = node.getBoundingClientRect();
      return {
        color: style.color,
        backgroundColor: style.backgroundColor,
        backgroundImage: style.backgroundImage,
        borderColor: style.borderColor,
        borderRadius: style.borderRadius,
        boxShadow: style.boxShadow,
        backdropFilter: style.backdropFilter,
        outline: `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}`,
        width: rect.width,
        height: rect.height
      };
    };
    const stackRect = stack?.getBoundingClientRect();
    return {
      role: element.getAttribute("role"),
      tone: element.getAttribute("data-tone"),
      duration: element.getAttribute("data-duration"),
      material: element.getAttribute("data-sl-material"),
      expanded: stack?.getAttribute("data-expanded"),
      reducedMotion: stack?.getAttribute("data-reduced-motion"),
      stackGeometry: stackRect
        ? {
            top: stackRect.top,
            right: window.innerWidth - stackRect.right,
            width: stackRect.width,
            height: stackRect.height
          }
        : null,
      alert: snapshot(element),
      title: snapshot(title),
      description: snapshot(description),
      dismiss: snapshot(dismiss),
      pageOverflow:
        document.documentElement.scrollWidth > document.documentElement.clientWidth
    };
  });
  await writeEvidence("alerts-observations-1440x900.json", observations);

  await expect(alert).toHaveCount(0, { timeout: 6_500 });
});

test("workspace connectivity feedback is deduplicated and removed after recovery", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockWorkspace(page, true, { language: "zh-CN" });
  let tasksUnavailable = true;
  await page.route("**/api/v1/tasks", async (route) => {
    if (!tasksUnavailable) return route.fallback();
    await route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: { message: "workspace unavailable" } })
    });
  });

  await page.goto("/overview");
  const connectivityAlert = page
    .locator('[data-slot="alert"]')
    .filter({ hasText: "平台 API 暂时不可用" });
  await expect(connectivityAlert).toHaveCount(1, { timeout: 8_000 });
  await expect(connectivityAlert).toHaveAttribute("data-tone", "danger");

  tasksUnavailable = false;
  await page.getByRole("button", { name: "刷新全部数据" }).click();
  await expect(connectivityAlert).toHaveCount(0, { timeout: 8_000 });
  await expect(page.getByText("数据已加载")).toBeVisible();
});

test("alerts survive navigation, expand on hover and cap the queue at five", async ({ page }) => {
  await mkdir(evidenceDirectory, { recursive: true });
  await page.setViewportSize({ width: 1280, height: 720 });
  await mockWorkspace(page, true, { language: "zh-CN" });
  const dialog = await openFirstPlan(page);
  await page.clock.install();
  await page.clock.pauseAt(Date.now() + 60_000);

  for (let index = 0; index < 6; index += 1) {
    const button = await executePlan(dialog);
    await expect(page.locator('[data-slot="alert"]')).toHaveCount(Math.min(index + 1, 5));
    await expect(button).toBeEnabled();
  }

  const alerts = page.locator('[data-slot="alert"]');
  const stack = page.locator(".workbench-alert-viewport");
  await expect(alerts).toHaveCount(5);
  expect(
    await stack.evaluate((element) => Boolean(element.closest('[role="dialog"]')))
  ).toBe(true);
  await expect(stack).toHaveAttribute("data-expanded", "false");
  await stack.hover();
  await expect(stack).toHaveAttribute("data-expanded", "true");
  await expect(stack).toHaveAttribute("aria-expanded", "true");
  await page.clock.fastForward(10_000);
  await expect(alerts).toHaveCount(5);
  await page.screenshot({
    path: join(evidenceDirectory, "alerts-five-expanded-1280x720.png")
  });

  await page.clock.resume();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await page.locator('nav a[href="/runs"]').click();
  await expect(page.getByRole("heading", { name: "运行与证据" }).first()).toBeVisible();
  await expect(page.locator('[data-slot="alert"]').first()).toBeVisible();
  expect(
    await page.locator(".workbench-alert-viewport").evaluate(
      (element) => Boolean(element.closest('[role="dialog"]'))
    )
  ).toBe(false);
});

test("schedule warning, failure and disable feedback all use the shared alert queue", async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockSchedulesAndRunCatalog(page, "zh-CN");
  let triggerAttempt = 0;
  await page.route("**/api/v1/regression-schedules/schedule-1/trigger**", async (route) => {
    triggerAttempt += 1;
    if (triggerAttempt === 1) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          executed: false,
          reason: "not_due",
          next_run_at: "2026-11-17T01:00:00Z"
        })
      });
    }
    return route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: { message: "schedule trigger unavailable" } })
    });
  });

  await page.goto("/schedules");
  await expect(page.getByRole("heading", { name: "定时任务", exact: true })).toBeVisible();

  const runButton = page.getByRole("button", { name: "立即运行 每日分类回归" });
  const [warningResponse] = await Promise.all([
    page.waitForResponse(
      (response) =>
        response.request().method() === "POST" &&
        new URL(response.url()).pathname ===
          "/api/v1/regression-schedules/schedule-1/trigger"
    ),
    runButton.click()
  ]);
  expect(warningResponse.status()).toBe(200);
  await expect(warningResponse.json()).resolves.toMatchObject({ executed: false });
  await expect(
    page.locator('[data-slot="alert"]').filter({ hasText: "未创建 Plan 执行" })
  ).toHaveAttribute("data-tone", "warning");
  await expect(runButton).toBeEnabled();

  await runButton.click();
  await expect(
    page.locator('[data-slot="alert"]').filter({ hasText: "定时任务操作失败" })
  ).toHaveAttribute("data-tone", "danger");
  await expect(runButton).toBeEnabled();

  const disableButton = page.getByRole("button", { name: "停用 每日分类回归" });
  await disableButton.click();
  await expect(
    page.locator('[data-slot="alert"]').filter({ hasText: "定时任务已停用" })
  ).toHaveAttribute("data-tone", "success");
  await expect(page.locator('[data-slot="alert"]')).toHaveCount(3);

  const dismiss = page.locator('[data-slot="alert-dismiss"]').first();
  const baselineDismissStyle = await dismiss.evaluate((element) => {
    const button = element.querySelector<HTMLElement>('[data-slot="button-control"]') ?? element;
    const style = getComputedStyle(button);
    return {
      backgroundColor: style.backgroundColor,
      boxShadow: style.boxShadow,
      color: style.color,
      outlineColor: style.outlineColor,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth
    };
  });
  await focusAlertDismissWithKeyboard(page);
  const keyboardFocus = await page.evaluate(() => {
    const active = document.activeElement;
    const dismissElement = active?.closest<HTMLElement>('[data-slot="alert-dismiss"]');
    const button =
      dismissElement?.querySelector<HTMLElement>('[data-slot="button-control"]') ??
      dismissElement;
    const style = button ? getComputedStyle(button) : null;
    return {
      activeSlot: active?.getAttribute("data-slot"),
      inputModality: document.documentElement.getAttribute("data-input-modality"),
      withinAlertDismiss: Boolean(dismissElement),
      backgroundColor: style?.backgroundColor,
      boxShadow: style?.boxShadow,
      color: style?.color,
      outlineColor: style?.outlineColor,
      outlineStyle: style?.outlineStyle,
      outlineWidth: style?.outlineWidth
    };
  });
  expect(keyboardFocus.inputModality).toBe("keyboard");
  expect(keyboardFocus.withinAlertDismiss).toBe(true);
  const hasVisibleOutline =
    keyboardFocus.outlineStyle !== "none" && keyboardFocus.outlineWidth !== "0px";
  const focusStyleChanged =
    keyboardFocus.boxShadow !== baselineDismissStyle.boxShadow ||
    keyboardFocus.backgroundColor !== baselineDismissStyle.backgroundColor ||
    keyboardFocus.color !== baselineDismissStyle.color;
  expect(hasVisibleOutline || focusStyleChanged).toBe(true);
  await writeEvidence("alerts-keyboard-focus-1440x900.json", {
    baseline: baselineDismissStyle,
    focused: keyboardFocus
  });
  await page.screenshot({
    path: join(evidenceDirectory, "alerts-keyboard-focus-1440x900.png")
  });
});

test("failure alerts are assertive and settle under reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.route("**/api/v1/plans/plan-1/execute", async (route) => {
    await route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({
        error: {
          message:
            "执行服务暂时不可用。上游队列连接在重试三次后仍无响应，请检查调度器与 Redis 连接状态后重试。"
        }
      })
    });
  });

  const dialog = await openFirstPlan(page);
  for (let index = 0; index < 2; index += 1) {
    const button = await executePlan(dialog);
    await expect(button).toBeEnabled();
  }

  const stack = page.locator(".workbench-alert-viewport");
  await expect(stack).toHaveAttribute("data-reduced-motion", "true");
  const failures = page.getByRole("alert", { name: "Plan 执行失败" });
  await expect(failures).toHaveCount(2);
  await stack.hover();
  await expect(stack).toHaveAttribute("data-expanded", "true");
  await expect(
    page.getByText("上游队列连接在重试三次后仍无响应", { exact: false }).first()
  ).toBeVisible();
  await mkdir(evidenceDirectory, { recursive: true });
  await page.screenshot({
    path: join(evidenceDirectory, "alerts-failure-expanded-1920x1080.png")
  });

  const runningDisplacementAnimations = await stack.evaluate((element) => {
    const motionProperties = new Set([
      "transform",
      "translate",
      "scale",
      "rotate",
      "opacity",
      "clip-path"
    ]);
    return element
      .getAnimations({ subtree: true })
      .filter(
        (animation) =>
          animation.playState === "running" &&
          animation.effect?.getComputedTiming().iterations !== Infinity &&
          (animation instanceof CSSAnimation ||
            (animation instanceof CSSTransition &&
              motionProperties.has(animation.transitionProperty)))
      ).length;
  });
  expect(runningDisplacementAnimations).toBe(0);
});

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
]) {
  test(`alert evidence stays inside ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await mkdir(evidenceDirectory, { recursive: true });
    await page.setViewportSize(viewport);
    await mockWorkspace(page, true, { language: "zh-CN" });
    const dialog = await openFirstPlan(page);
    await executePlan(dialog);
    const button = await executePlan(dialog);
    await expect(button).toBeEnabled();

    const stack = page.locator(".workbench-alert-viewport");
    await expect(page.locator('[data-slot="alert"]')).toHaveCount(2);
    await stack.hover();
    await expect(stack).toHaveAttribute("data-expanded", "true");

    const containment = await page.evaluate(() => {
      const stackElement = document.querySelector<HTMLElement>(".workbench-alert-viewport");
      const rect = stackElement?.getBoundingClientRect();
      return {
        pageOverflow:
          document.documentElement.scrollWidth > document.documentElement.clientWidth,
        stackInsideViewport: Boolean(
          rect &&
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.right <= window.innerWidth &&
            rect.bottom <= window.innerHeight
        )
      };
    });
    expect(containment.pageOverflow).toBe(false);
    expect(containment.stackInsideViewport).toBe(true);

    await page.screenshot({
      path: join(evidenceDirectory, `alerts-expanded-${viewport.width}x${viewport.height}.png`),
      fullPage: true
    });
  });
}
