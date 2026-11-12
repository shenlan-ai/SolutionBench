import { expect, test, type Page } from "@playwright/test";

import { expectReadableText } from "./contrast";
import { mockSchedulesAndRunCatalog, mockWorkspace } from "./fixtures";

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

  const dialog = page.getByRole("dialog");
  await dialog.locator('[data-editor-target="metrics"] button').click();
  const configuration = dialog.getByRole("region", { name: "完整指标定义", exact: true });
  const metricName = configuration.getByRole("textbox", { name: "指标名称", exact: true });
  await metricName.fill("accuracy_draft");
  await expect(metricName).toBeFocused();

  await configuration.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  const json = configuration.getByRole("textbox");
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
  await page.getByRole("dialog").getByRole("button", { name: "删除", exact: true }).click();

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

for (const closeMode of ["escape", "button"] as const) {
  test(`closing a routed drawer with ${closeMode} never strands focus on body`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await mockWorkspace(page, true, { language: "zh-CN" });
    await page.goto("/solution-templates");

    await page.getByRole("button", { name: "编辑 OpenAI 兼容对话", exact: true }).click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    if (closeMode === "escape") {
      await page.keyboard.press("Escape");
    } else {
      await drawer.getByRole("button", { name: "关闭", exact: true }).click();
    }
    await expect(drawer).toBeHidden();

    await expect
      .poll(() =>
        page.evaluate(() => {
          const active = document.activeElement;
          const restored =
            active !== document.body &&
            active instanceof HTMLElement &&
            active.matches(
              'main h1[data-page-heading], [aria-label="编辑 OpenAI 兼容对话"]'
            );
          if (restored) return "focus-restored";
          if (!(active instanceof HTMLElement)) return `focus-${active?.nodeName ?? "none"}`;
          return [
            active.tagName,
            active.getAttribute("aria-label"),
            active.getAttribute("data-slot"),
            active.textContent?.trim().slice(0, 80)
          ].join("|");
        })
      )
      .toBe("focus-restored");
  });
}
