import { expect, test, type Locator } from "@playwright/test";
import { mockWorkspace } from "./fixtures";
import { routedEditor } from "./routed-editor";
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
      await page.route("**/api/v1/solution-templates**", route => route.fulfill({ json: { items: [{ id: "openai-compatible-chat", version: "1", name: "OpenAI Compatible Chat", source: "builtin", parameters: [{ name: "base_url", type: "string", required: true, default: "https://api.example.com/v1" }, { name: "temperature", type: "number", advanced: true, default: 0 }], manifest: { provider: "openai-compatible" } }] } }));
      await page.goto("/solution-templates/openai-compatible-chat%401");
      const solutionEditor = routedEditor(page);
      await expect(solutionEditor.getByRole("heading", { name: en ? "Edit solution template" : "编辑方案模板", exact: true })).toBeVisible();
      await solutionEditor.locator('[data-editor-target="parameters"] button').click();
      const parameterBubbles = solutionEditor.locator(".template-parameter-editor .parameter-bubble");
      await expect(parameterBubbles).toHaveCount(3);
      const firstParameter = solutionEditor.locator('[data-parameter-editor="base_url"]').locator('xpath=ancestor::section[contains(concat(" ", normalize-space(@class), " "), " parameter-bubble ")]');
      const firstParameterTrigger = firstParameter.getByRole("button", { name: en ? /^(Collapse|Expand) base_url$/ : /^(收起|展开) base_url$/ });
      await expect(firstParameter).toHaveAttribute("data-state", "open");
      await expect(firstParameterTrigger).toHaveAttribute("aria-expanded", "true");
      await firstParameterTrigger.press("Space");
      await expect(firstParameter).toHaveAttribute("data-state", "closed");
      await expect(firstParameterTrigger).toHaveAttribute("aria-expanded", "false");
      await expect(firstParameter.locator(".content-disclosure-body").first()).toBeHidden();
      await firstParameterTrigger.press("Enter");
      await expect(firstParameter).toHaveAttribute("data-state", "open");
      await expect(firstParameter.locator(".content-disclosure-body").first()).toBeVisible();
      await expect(firstParameter.locator('[data-parameter-editor="base_url"]')).toBeVisible();
      await expect(solutionEditor.locator(".template-parameter-editor [data-slot='table']")).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [{ id: "classification-evaluation", version: "1", name: "分类评测", method_kind: "deterministic", reference_policy: "required", source: "user", metrics: [{ name: "accuracy", version: "1", direction: "higher", scope: "aggregate", extension: { count: 0, enabled: false } }] }] } }));
      await page.goto("/evaluation-templates/classification-evaluation%401");
      const editor = routedEditor(page);
      await expect(editor.getByRole("heading", { name: en ? "Edit evaluation template" : "编辑评测模板", exact: true })).toBeVisible();
      await editor.locator('[data-editor-target="metrics"] button').click();
      const metricBubble = editor.locator(".template-metric-bubble").filter({ hasText: "accuracy" });
      await expect(metricBubble).toBeVisible();
      await expect(metricBubble.locator(".template-metric-properties")).toBeVisible();
      const metricJSON = editor.locator(".template-metric-json-disclosure");
      const jsonTrigger = metricJSON.locator(".content-disclosure-trigger button");
      await inspectTrigger(jsonTrigger, 18);
      await expect(metricJSON).toHaveAttribute("data-state", "closed");
      await expect(jsonTrigger).toHaveAttribute("aria-expanded", "false");
      await jsonTrigger.press("Enter");
      await expect(jsonTrigger).toBeFocused();
      const jsonTextarea = metricJSON.getByRole("textbox", { name: en ? "Full metric definitions" : "完整指标定义", exact: true });
      await jsonTextarea.fill(JSON.stringify([{ name: "accuracy_draft", version: "1", direction: "higher", scope: "aggregate" }], null, 2));
      await jsonTrigger.press("Space");
      await expect(jsonTextarea).toBeHidden();
      await jsonTrigger.press("Tab");
      expect(await page.evaluate(() => !document.activeElement?.closest(".content-disclosure-body[hidden]"))).toBe(true);
      await jsonTrigger.press("Enter");
      await expect(jsonTextarea).toBeVisible();
      expect(JSON.parse(await jsonTextarea.inputValue())[0].name).toBe("accuracy_draft");
      await expect(page.locator("details, summary")).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      if (width === 320) await expect(metricJSON.locator(".content-disclosure-body")).toHaveCSS("animation-name", "none");

      const restoredMetricBubble = editor.locator(".template-metric-bubble").filter({ hasText: "accuracy_draft" });
      await expect(restoredMetricBubble).toBeVisible();
      await expect(page.getByRole("dialog", { name: en ? "Edit metric" : "编辑指标", exact: true })).toHaveCount(0);
      await expect(restoredMetricBubble.locator("table, [data-slot='table'], [role='table']")).toHaveCount(0);
      const advancedMetric = restoredMetricBubble.locator(".parameter-constraints");
      await advancedMetric.locator(".content-disclosure-trigger button").click();
      const extension = advancedMetric.getByRole("textbox", { name: en ? "Other metric fields" : "其他指标字段", exact: true });
      await expect(extension).toBeVisible();
      expect(JSON.parse(await extension.inputValue())).toEqual({ extension: { count: 0, enabled: false } });
      await editor.getByRole("button", { name: en ? "Cancel" : "取消", exact: true }).click();
      expect(writes).toBe(0);

      await page.route("**/api/v1/solution-templates**", route => route.fulfill({ json: { items: [{ id: "advanced", version: "1", name: "Advanced template", source: "user", parameters: [{ name: "settings", type: "object", advanced: true, default: { nested: { enabled: false } } }], manifest: { provider: "http" } }] } }));
      await page.goto("/solutions");
      await page.getByRole("button", { name: en ? "Create Solution" : "创建方案", exact: true }).click();
      await editor.getByRole("textbox", { name: en ? "Solution instance name" : "方案实例名称", exact: true }).fill("Disclosure QA");
      await editor.locator('[data-editor-target="parameters"] button').click();
      const advanced = editor.locator(".parameter-advanced");
      await expect(advanced.locator('[data-slot="accordion-trigger"]')).toHaveCount(0);
      await expect(advanced.getByRole("heading", { name: /高级设置|Advanced settings/ })).toHaveCSS("font-size", "18px");
      const json = advanced.locator("textarea.code-editor, .code-editor textarea");
      await expect(json).toBeVisible();
      await json.fill('{"nested":{"enabled":true}}');
      await json.press("Tab");
      expect(JSON.parse(await json.inputValue())).toEqual({ nested: { enabled: true } });
      const jsonDisclosure = editor.locator(".json-disclosure");
      const jsonToggle = jsonDisclosure.locator(".content-disclosure-trigger button");
      await inspectTrigger(jsonToggle, 18);
      await jsonToggle.click();
      await jsonDisclosure.locator("textarea").fill("{");
      await jsonToggle.click();
      await expect(jsonDisclosure.locator("textarea")).toBeFocused();
      await expect(jsonDisclosure.getByRole("alert")).toHaveCount(1);
      await expect(editor.getByRole("alert")).toHaveCount(1);
      await jsonDisclosure.locator("textarea").fill("{}");
      await expect(page.locator("details, summary")).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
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


