import { expect, test } from "@playwright/test";
import { mockWorkspace } from "./fixtures";
import { routedEditor } from "./routed-editor";

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 960, 390, 320]) {
    test(`fixed execution values preserve policy ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      if (width === 320) await page.emulateMedia({ reducedMotion: "reduce" });
      await mockWorkspace(page, true, { language });
      const saved: Record<string, unknown>[] = [];
      await page.route("**/api/v1/plans", async route => {
        if (route.request().method() !== "POST") return route.fallback();
        saved.push(route.request().postDataJSON());
        return route.fulfill({ status: 503, json: { error: { message: "Save unavailable" } } });
      });
      await page.goto("/plans/plan-1");
      const editor = routedEditor(page);
      await editor.locator('[data-editor-target="plan-execution"] button').click();
      await expect(editor.getByRole("button", { name: language === "en" ? "Slices and advanced policies" : "切片与高级策略", exact: true })).toHaveCount(0);
      const fixed = editor.locator("[data-plan-execution-fields]");
      await expect(fixed.locator("input")).toHaveCount(10);
      await expect(fixed.locator("button, [role=combobox], [data-reorder-root]")).toHaveCount(0);
      await expect(fixed.locator("output")).toHaveText("production-realism/v1");
      const concurrency = fixed.getByRole("textbox", { name: language === "en" ? "Concurrency" : "并发度", exact: true });
      await concurrency.click();
      await page.keyboard.press("Tab");
      await page.keyboard.press("Shift+Tab");
      await expect(concurrency).toBeFocused();
      await concurrency.fill("");
      await editor.locator('[data-editor-target="basics"] button').click();
      await expect(concurrency).toBeVisible();
      await expect(concurrency).toHaveAttribute("aria-invalid", "true");
      await concurrency.fill("8");
      await editor.getByRole("tab", { name: language === "en" ? "JSON editor" : "JSON 编辑", exact: true }).click();
      expect(JSON.parse(await editor.locator("textarea.code-editor, .code-editor textarea").inputValue()).execution_policy).toEqual({ concurrency: 8 });
      await editor.getByRole("tab", { name: language === "en" ? "Visual editor" : "可视化编辑", exact: true }).click();
      await expect(concurrency).toHaveValue("8");
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await expect.poll(() => page.evaluate(() => document.getAnimations().filter(animation => animation.playState === "running" && animation.effect?.getComputedTiming().iterations !== Infinity).length)).toBe(0);
      if (process.env.EXECUTION_FIELDS_EVIDENCE) await page.screenshot({ path: `${process.env.EXECUTION_FIELDS_EVIDENCE}/${language}-${width}.png` });
      await editor
        .getByRole("button", {
          name: language === "en" ? "Save plan revision" : "另存计划修订",
          exact: true
        })
        .click();
      await expect.poll(() => saved.length).toBe(1);
      expect(saved[0]).toMatchObject({ repetitions: 1, random_seed: 42, execution_policy: { concurrency: 8 }, decision_policy: {}, slices: [] });
      expect(saved[0].execution_policy).toEqual({ concurrency: 8 });
      await expect(concurrency).toHaveValue("8");
    });
  }
}

test("new plans use the same fixed execution fields", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.goto("/plans");
  await page.getByRole("button", { name: "新建计划", exact: true }).click();
  const editor = routedEditor(page);
  await editor.locator('[data-editor-target="plan-execution"] button').click();
  const fixed = editor.locator("[data-plan-execution-fields]");
  await expect(fixed.locator("input")).toHaveCount(10);
  await expect(fixed.locator("button, [role=combobox]")).toHaveCount(0);
  await expect(fixed.getByRole("textbox", { name: "预热次数", exact: true })).toHaveValue("0");
});
