import { expect, test, type Locator } from "@playwright/test";
import { mockWorkspace } from "./fixtures";
test.use({ video: "on" });

async function inspectTrigger(trigger: Locator, size: number) {
  await expect(trigger).toHaveCSS("font-size", `${size}px`);
  const geometry = await trigger.evaluate(element => {
    const target = element.getBoundingClientRect(), arrow = element.querySelector("svg")!.getBoundingClientRect();
    return { height: target.height, arrowWidth: arrow.width, right: Math.abs(target.right - arrow.right), textFits: element.scrollWidth <= element.clientWidth + 1 };
  });
  expect(geometry.height).toBeGreaterThanOrEqual(44);
  expect(geometry.arrowWidth).toBe(18);
  expect(geometry.right).toBeLessThan(18);
  expect(geometry.textFits).toBe(true);
}

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 960, 320]) {
    test(`unified disclosures preserve drafts and keyboard state ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      if (width === 320) await page.emulateMedia({ reducedMotion: "reduce" });
      await mockWorkspace(page, true, { language });
      const en = language === "en";
      let writes = 0;
      page.on("request", request => { if (["POST", "PUT", "DELETE"].includes(request.method())) writes++; });
      await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [{ id: "classification-evaluation", version: "1", name: "分类评测", method_kind: "deterministic", reference_policy: "required", source: "user", metrics: [{ name: "accuracy", version: "1", direction: "higher", scope: "aggregate", extension: { count: 0, enabled: false } }] }] } }));
      await page.goto("/evaluation-templates/classification-evaluation%401");
      const dialog = page.getByRole("dialog");
      await expect(dialog.getByRole("heading", { name: en ? "Edit evaluation template" : "编辑评测模板", exact: true })).toBeVisible();
      const disclosure = dialog.locator(".business-advanced").first();
      const trigger = disclosure.locator(".content-disclosure-trigger button");
      await inspectTrigger(trigger, 18);
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await trigger.press("Enter");
      await expect(trigger).toBeFocused();
      const id = disclosure.locator("input");
      await id.fill("draft-id");
      await trigger.press("Space");
      await expect(id).toBeHidden();
      await trigger.press("Tab");
      expect(await id.evaluate(element => element === document.activeElement)).toBe(false);
      await trigger.press("Enter");
      await expect(id).toHaveValue("draft-id");
      await expect(page.locator("details, summary")).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      if (width === 320) await expect(disclosure.locator(".content-disclosure-body")).toHaveCSS("animation-name", "none");
      await dialog.locator('[data-editor-target="metrics"] button').click();
      const metrics = dialog.locator(`[data-field-list-label="${en ? "Metric configuration" : "指标配置"}"]`);
      const metric = metrics.locator("[data-editable-field-bubble]").first();
      const metricToggle = metric.locator(".field-list-expand").first();
      const metricToggleButton = metricToggle.getByRole("button");
      await expect(metricToggleButton).toBeVisible();
      await expect(metricToggleButton).toHaveAccessibleName(en ? "Expand accuracy" : "展开 accuracy");
      await metricToggleButton.click();
      await expect(metricToggleButton).toHaveAttribute("aria-expanded", "true");
      await expect(metricToggleButton).toHaveAccessibleName(en ? "Collapse accuracy" : "收起 accuracy");
      await expect(metric.locator(".editable-field-body").first()).toBeVisible();
      await expect(metric.locator("table")).toHaveCount(0);
      const extension = metric.locator(`[data-field-list-label="${en ? "Metric fields" : "指标字段"}"]`).locator(":scope > .editable-field-stack > [data-editable-field-bubble]").nth(3);
      const extensionToggleButton = extension.locator(".field-list-expand").getByRole("button");
      await expect(extensionToggleButton).toHaveAccessibleName(en ? "Expand extension" : "展开 extension");
      await extensionToggleButton.click();
      const expandedExtensionToggle = extension.locator(".field-list-expand").getByRole("button");
      await expect(expandedExtensionToggle).toHaveAttribute("aria-expanded", "true");
      await expect(expandedExtensionToggle).toHaveAccessibleName(en ? "Collapse extension" : "收起 extension");
      const extensionBody = extension.locator(".editable-field-body").first();
      await expect(extensionBody.getByRole("textbox").first()).toBeVisible();
      await expect(extension.locator(".field-list-preview").first()).toHaveCSS("font-size", "16px");
      await expandedExtensionToggle.click();
      await expect(expandedExtensionToggle).toHaveAttribute("aria-expanded", "false");
      await expandedExtensionToggle.click();
      await expect(extensionBody.getByRole("textbox").first()).toBeVisible();
      expect(writes).toBe(0);

      await page.route("**/api/v1/solution-templates**", route => route.fulfill({ json: { items: [{ id: "advanced", version: "1", name: "Advanced template", source: "user", parameters: [{ name: "settings", type: "object", advanced: true, default: { nested: { enabled: false } } }], manifest: { provider: "http" } }] } }));
      await page.goto("/solutions");
      await page.getByRole("button", { name: en ? "Create Solution" : "创建方案", exact: true }).click();
      await dialog.getByRole("textbox", { name: en ? "Solution instance name" : "方案实例名称", exact: true }).fill("Disclosure QA");
      await dialog.locator('[data-editor-target="parameters"] button').click();
      const advanced = dialog.locator(".parameter-advanced");
      await expect(advanced.locator('[data-slot="accordion-trigger"]')).toHaveCount(0);
      await expect(advanced.getByRole("heading", { name: /高级设置|Advanced settings/ })).toHaveCSS("font-size", "18px");
      const json = advanced.locator("textarea.code-editor, .code-editor textarea");
      await expect(json).toBeVisible();
      await json.fill('{"nested":{"enabled":true}}');
      await json.press("Tab");
      expect(JSON.parse(await json.inputValue())).toEqual({ nested: { enabled: true } });
      const jsonDisclosure = dialog.locator(".json-disclosure");
      const jsonToggle = jsonDisclosure.locator(".content-disclosure-trigger button");
      await inspectTrigger(jsonToggle, 18);
      await jsonToggle.click();
      await jsonDisclosure.locator("textarea").fill("{");
      await jsonToggle.click();
      await expect(jsonDisclosure.locator("textarea")).toBeFocused();
      await expect(jsonDisclosure.getByRole("alert")).toHaveCount(1);
      await expect(dialog.getByRole("alert")).toHaveCount(1);
      await jsonDisclosure.locator("textarea").fill("{}");
      await expect(page.locator("details, summary")).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await dialog.getByRole("button", { name: en ? "Close" : "关闭", exact: true }).click();
      expect(writes).toBe(0);
    });
  }
}

for (const width of [1440, 320]) {
  test(`readonly computation disclosure wraps long titles ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await mockWorkspace(page, true, { language: width === 320 ? "zh-CN" : "en" });
    await page.route("**/api/v1/runs/run-1", route => route.fulfill({ json: {
      id: "run-1", task_id: "text-classification", solution_id: "sol-1", dataset_version_id: "version-1", status: "succeeded", total_cases: 1, completed_cases: 1, failed_cases: 0, created_at: "2026-10-21T00:00:00Z",
      summary: { metrics: [], usage: {}, computations: [{ name: "长计算名称LongUnbrokenMetricName".repeat(6), binding_name: "method", total: 1, evaluated: 1, skipped: 0, error_count: 0, calculation: { engine: "metric-formula/v2", expression: "mean([record.latency_ms])", missing: "skip" } }] }
    } }));
    await page.goto("/runs/run-1");
    const disclosure = page.locator(".result-computations .content-disclosure");
    const trigger = disclosure.locator(".content-disclosure-trigger button");
    await inspectTrigger(trigger, 18);
    await trigger.press("Space");
    await expect(disclosure.locator("pre")).toBeVisible();
    await trigger.press("Enter");
    await expect(disclosure.locator("pre")).toBeHidden();
    await expect(trigger).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
