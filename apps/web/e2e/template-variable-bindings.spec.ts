import { expect, test, type Locator } from "@playwright/test";
import { mockWorkspace, task } from "./fixtures";
import { routedEditor } from "./routed-editor";
import fs from "node:fs/promises";

const calculation = { engine: "metric-formula/v3", expression: "rate(equal([prediction], [expected]))", variables: [{ name: "prediction", description: "Predicted label" }, { name: "expected", description: "Reference label" }], missing: "skip" };
const template = { id: "variables", version: "1", name: "Reusable classification", method_kind: "deterministic", reference_policy: "required", source: "user", metrics: [{ name: "accuracy", version: "1", direction: "higher", scope: "aggregate", calculation }] };
const plan = { id: "plan-1", name: "Mapped classification", version: "1", task_id: task.id, task_version: "1", dataset_version_id: "version-1", solution_revisions: [{ solution_id: "sol-1", version: "1" }], evaluation_bindings: [{ name: "Labels", template_id: template.id, template_version: "1", parameters: {}, metrics: [] }], repetitions: 1, random_seed: 42, execution_policy: { concurrency: 1 }, decision_policy: {} };

test("new plan metric JSON rejects removed settings and keeps variable mapping", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [template] } }));
  await page.goto("/plans");
  await page.getByRole("button", { name: "新建计划", exact: true }).click();
  const editorPage = routedEditor(page);
  await editorPage.locator('[data-editor-target="plan-evaluations"] button').click();
  await editorPage.locator(".selection-card").filter({ hasText: template.name }).click();
  const editor = editorPage.locator('[data-configuration-editor]').filter({ has: page.getByRole("tablist", { name: "指标配置编辑模式" }) });
  await expect(editor.getByText("指标阈值与权重", { exact: true })).toHaveCount(0);
  await expect(editor.locator("code.formula-tryout-expression")).toHaveText(calculation.expression);
  await editor.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  const json = editor.getByRole("textbox", { name: "指标配置", exact: true });
  expect(JSON.parse(await json.inputValue())).toEqual([{ name: "accuracy" }]);
  await json.fill(JSON.stringify([{ name: "accuracy", threshold: .9 }]));
  await editor.getByRole("tab", { name: "可视化编辑", exact: true }).click();
  await expect(json).toBeVisible();
  await expect(editor.getByRole("alert")).toContainText("metrics[0].threshold");
  await json.fill(JSON.stringify([{ name: "accuracy", variable_bindings: { prediction: "output.output", expected: "answer.output" } }]));
  await editor.getByRole("tab", { name: "可视化编辑", exact: true }).click();
  await expect(editor.locator(".metric-variable-mappings")).toBeVisible();
});

test("plan formula keeps the play action inside the formula surface before native variable mappings", async ({ page }) => {
  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [template] } }));
  await page.route("**/api/v1/plans**", route => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/api/v1/plans") return route.fulfill({ json: { items: [plan] } });
    if (path === "/api/v1/plans/plan-1") return route.fulfill({ json: plan });
    if (path === "/api/v1/plans/plan-1/availability") return route.fulfill({ json: { executable: true, blockers: [] } });
    if (path === "/api/v1/plans/plan-1/executions") return route.fulfill({ json: { items: [] } });
    return route.fulfill({ json: { items: [] } });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/plans/plan-1");
  const editor = routedEditor(page);
  await stage(editor, "plan-evaluations");
  const metric = editor.locator(".metric-config-details").first();
  const heading = metric.locator(".metric-step-heading");
  const formula = metric.locator("code.formula-tryout-expression");
  const surface = metric.locator(".metric-formula-surface");
  const mappings = metric.locator(".metric-variable-mappings");
  const tryout = metric.locator(".metric-tryout-trigger");
  const tryoutControl = metric.getByRole("button", { name: "试算公式", exact: true });

  await expect(metric.getByText("模板公式", { exact: true })).toBeVisible();
  await expect(formula).toHaveText(calculation.expression);
  await expect(surface.locator(".metric-tryout-trigger")).toHaveCount(1);
  await expect(mappings).toBeVisible();
  await expect(mappings).toHaveAttribute("data-field-list-label", "变量映射");
  await expect(mappings).toHaveAttribute("role", "group");
  const mappingBubbles = mappings.locator(".field-list-bubble");
  await expect(mappingBubbles).toHaveCount(2);
  await expect(mappings.locator("[data-field-list-name-text]")).toHaveCount(2);
  await expect(mappings.locator("table, thead, tbody, th, td, [role='table']")).toHaveCount(0);
  await expect(mappings.getByRole("columnheader", { name: "操作", exact: true })).toHaveCount(0);
  await expect(mappings.locator('[aria-label="内置字段不可删除"]')).toHaveCount(0);
  await expect(metric.getByRole("heading", { name: "变量映射", exact: true })).toHaveCount(0);
  await expect(metric.getByRole("button", { name: "帮助：变量映射", exact: true })).toHaveCount(0);
  await expect(metric.getByRole("button", { name: "帮助：prediction", exact: true })).toBeVisible();
  await expect(metric.getByRole("button", { name: "帮助：expected", exact: true })).toBeVisible();
  await expect(tryoutControl).toHaveAttribute("title", "试算公式");
  await expect(tryoutControl).toHaveAttribute("data-slot", "button-control");
  await expect(tryoutControl).toHaveAttribute("data-icon-only", "true");
  await expect(tryout).toHaveAttribute("data-icon-only", "true");
  await expect(tryout).toHaveAttribute("data-slot", "button");
  await expect(tryout.locator("svg")).toHaveCount(1);
  expect((await tryoutControl.innerText()).trim()).toBe("");

  expect(await metric.evaluate(element => {
    const headingElement = element.querySelector(".metric-step-heading");
    const surfaceElement = element.querySelector(".metric-formula-surface");
    const formulaElement = element.querySelector("code.formula-tryout-expression");
    const buttonElement = element.querySelector(".metric-tryout-trigger");
    const mappingsElement = element.querySelector(".metric-variable-mappings");
    if (!headingElement || !surfaceElement || !formulaElement || !buttonElement || !mappingsElement) return false;
    const follows = (first: Element, second: Element) =>
      (first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    return follows(headingElement, surfaceElement) && follows(surfaceElement, mappingsElement)
      && surfaceElement.contains(formulaElement) && surfaceElement.contains(buttonElement);
  })).toBe(true);

  const results: Record<string, unknown>[] = [];
  for (const viewport of [{ width: 1280, height: 720 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(viewport);
    await expect(metric).toBeVisible();
    await surface.evaluate(element => element.scrollIntoView({ block: "center" }));
    const geometry = await metric.evaluate(element => {
      const headingElement = element.querySelector<HTMLElement>(".metric-step-heading")!;
      const surfaceElement = element.querySelector<HTMLElement>(".metric-formula-surface")!;
      const buttonElement = element.querySelector<HTMLElement>(".metric-tryout-trigger")!;
      const iconElement = buttonElement.querySelector<SVGElement>("svg")!;
      const formulaElement = element.querySelector<HTMLElement>("code.formula-tryout-expression")!;
      const mappingsElement = element.querySelector<HTMLElement>(".metric-variable-mappings")!;
      const headingRect = headingElement.getBoundingClientRect();
      const surfaceRect = surfaceElement.getBoundingClientRect();
      const buttonRect = buttonElement.getBoundingClientRect();
      const iconRect = iconElement.getBoundingClientRect();
      const formulaRect = formulaElement.getBoundingClientRect();
      const mappingsRect = mappingsElement.getBoundingClientRect();
      const style = getComputedStyle(buttonElement);
      const formulaStyle = getComputedStyle(formulaElement);
      const range = document.createRange();
      range.selectNodeContents(formulaElement);
      const contentRect = range.getBoundingClientRect();
      const mappingBubbles = Array.from(mappingsElement.querySelectorAll<HTMLElement>(".field-list-bubble"));
      const tableCount = mappingsElement.querySelectorAll("table, thead, tbody, th, td, [role='table']").length;
      const bubbleStructure = mappingBubbles.map(row => {
        const disclosure = row.querySelector<HTMLElement>(":scope > .content-disclosure");
        const name = disclosure?.querySelector<HTMLElement>(
          ".content-disclosure-heading .field-list-name"
        );
        const control = disclosure?.querySelector<HTMLElement>(
          '[data-field-list-value] [data-slot="select-trigger"]'
        );
        return Boolean(
          disclosure?.dataset.state === "open" &&
          name &&
          control &&
          disclosure.contains(name) &&
          disclosure.contains(control)
        );
      });
      return {
        heading: { top: headingRect.top, right: headingRect.right, centerY: headingRect.top + headingRect.height / 2 },
        surface: { top: surfaceRect.top, bottom: surfaceRect.bottom, left: surfaceRect.left, right: surfaceRect.right },
        button: {
          width: buttonRect.width,
          height: buttonRect.height,
          left: buttonRect.left,
          right: buttonRect.right,
          top: buttonRect.top,
          bottom: buttonRect.bottom,
          centerY: buttonRect.top + buttonRect.height / 2,
          borderRadius: style.borderRadius
        },
        icon: { width: iconRect.width, height: iconRect.height },
        formula: { top: formulaRect.top, left: formulaRect.left, right: formulaRect.right, bottom: formulaRect.bottom, centerY: formulaRect.top + formulaRect.height / 2, paddingRight: Number.parseFloat(formulaStyle.paddingRight), contentRight: contentRect.right },
        mappings: { top: mappingsRect.top },
        mappingBubbles: {
          count: mappingBubbles.length,
          tableCount,
          bubbleStructure,
          widths: mappingBubbles.map(bubble => bubble.getBoundingClientRect().width),
          documentOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          lockCount: mappingsElement.querySelectorAll('[aria-label="内置字段不可删除"]').length
        },
        inHeading: headingElement.contains(buttonElement),
        parentClass: buttonElement.parentElement?.className ?? "",
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
      };
    });

    expect(Math.abs(geometry.button.width - 32)).toBeLessThanOrEqual(1);
    expect(Math.abs(geometry.button.height - 32)).toBeLessThanOrEqual(1);
    expect(geometry.inHeading).toBe(false);
    expect(geometry.parentClass).toContain("metric-formula-surface");
    expect(Math.abs(geometry.button.right - (geometry.formula.right - 8))).toBeLessThanOrEqual(1);
    expect(Math.abs(geometry.button.centerY - geometry.formula.centerY)).toBeLessThanOrEqual(1);
    expect(geometry.button.top).toBeGreaterThanOrEqual(geometry.formula.top);
    expect(geometry.button.bottom).toBeLessThanOrEqual(geometry.formula.bottom);
    expect(geometry.button.left).toBeGreaterThan(geometry.formula.left);
    expect(geometry.formula.paddingRight).toBeGreaterThanOrEqual(48);
    expect(geometry.formula.contentRight).toBeLessThanOrEqual(geometry.button.left - 4);
    expect(Math.abs(geometry.surface.right - geometry.formula.right)).toBeLessThanOrEqual(1);
    expect(Math.abs(geometry.icon.width - 14)).toBeLessThanOrEqual(1);
    expect(Math.abs(geometry.icon.height - 14)).toBeLessThanOrEqual(1);
    expect(Number.parseFloat(geometry.button.borderRadius)).toBeGreaterThanOrEqual(16);
    expect(geometry.formula.bottom).toBeLessThan(geometry.mappings.top);
    expect(geometry.overflow).toBeLessThanOrEqual(0);
    expect(geometry.mappingBubbles.count).toBe(2);
    expect(geometry.mappingBubbles.tableCount).toBe(0);
    expect(geometry.mappingBubbles.bubbleStructure).toEqual([true, true]);
    expect(geometry.mappingBubbles.widths.every(width => width > 0)).toBe(true);
    expect(geometry.mappingBubbles.documentOverflow).toBeLessThanOrEqual(0);
    expect(geometry.mappingBubbles.lockCount).toBe(0);
    results.push({ viewport, ...geometry });

    if (process.env.VARIABLE_BINDING_EVIDENCE) {
      await fs.mkdir(process.env.VARIABLE_BINDING_EVIDENCE, { recursive: true });
      await page.screenshot({ path: `${process.env.VARIABLE_BINDING_EVIDENCE}/plan-formula-layout-${viewport.width}x${viewport.height}-zh-CN.png` });
    }
  }
  if (process.env.VARIABLE_BINDING_EVIDENCE) {
    await fs.writeFile(`${process.env.VARIABLE_BINDING_EVIDENCE}/plan-formula-layout-computed.json`, JSON.stringify(results, null, 2));
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await tryoutControl.click();
  const tryoutDialog = page.getByRole("dialog", { name: "试算公式", exact: true });
  await expect(tryoutDialog).toBeVisible();
  await tryoutDialog.locator('[data-slot="dialog-close"]').click();
  await expect(tryoutDialog).toHaveCount(0);
  await expect(tryoutControl).toBeFocused();
});

test("plan variable mappings render two native form bubbles without an action lock in English", async ({ page }) => {
  await mockWorkspace(page, true, { language: "en" });
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [template] } }));
  await page.route("**/api/v1/plans**", route => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/api/v1/plans") return route.fulfill({ json: { items: [plan] } });
    if (path === "/api/v1/plans/plan-1") return route.fulfill({ json: plan });
    if (path === "/api/v1/plans/plan-1/availability") return route.fulfill({ json: { executable: true, blockers: [] } });
    if (path === "/api/v1/plans/plan-1/executions") return route.fulfill({ json: { items: [] } });
    return route.fulfill({ json: { items: [] } });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/plans/plan-1");
  const editor = routedEditor(page);
  await stage(editor, "plan-evaluations");
  const metric = editor.locator(".metric-config-details").first();
  const mappings = metric.locator(".metric-variable-mappings");
  await expect(mappings).toBeVisible();
  await expect(mappings).toHaveAttribute("data-field-list-label", "Variable mappings");
  await expect(mappings).toHaveAttribute("role", "group");
  await expect(mappings.locator(".field-list-bubble")).toHaveCount(2);
  await expect(mappings.locator("table, thead, tbody, th, td, [role='table']")).toHaveCount(0);
  await expect(mappings.getByRole("columnheader", { name: "Actions", exact: true })).toHaveCount(0);
  await expect(mappings.locator(".field-list-lock")).toHaveCount(0);

  const results: Record<string, unknown>[] = [];
  for (const viewport of [{ width: 1280, height: 720 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(viewport);
    await expect(metric).toBeVisible();
    await mappings.evaluate(element => element.scrollIntoView({ block: "center" }));
    const geometry = await mappings.evaluate(element => {
      const bubbles = Array.from(element.querySelectorAll<HTMLElement>(".field-list-bubble"));
      const tableCount = element.querySelectorAll("table, thead, tbody, th, td, [role='table']").length;
      const bubbleStructure = bubbles.map(row => {
        const disclosure = row.querySelector<HTMLElement>(":scope > .content-disclosure");
        const name = disclosure?.querySelector<HTMLElement>(
          ".content-disclosure-heading .field-list-name"
        );
        const control = disclosure?.querySelector<HTMLElement>(
          '[data-field-list-value] [data-slot="select-trigger"]'
        );
        return Boolean(
          disclosure?.dataset.state === "open" &&
          name &&
          control &&
          disclosure.contains(name) &&
          disclosure.contains(control)
        );
      });
      return {
        count: bubbles.length,
        tableCount,
        bubbleStructure,
        widths: bubbles.map(bubble => bubble.getBoundingClientRect().width),
        lockCount: element.querySelectorAll(".field-list-lock").length,
        documentOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
      };
    });

    expect(geometry.count).toBe(2);
    expect(geometry.tableCount).toBe(0);
    expect(geometry.bubbleStructure).toEqual([true, true]);
    expect(geometry.widths.every(width => width > 0)).toBe(true);
    expect(geometry.lockCount).toBe(0);
    expect(geometry.documentOverflow).toBeLessThanOrEqual(0);
    results.push({ viewport, ...geometry });
    await capture(page, `plan-variable-mapping-bubbles-${viewport.width}x${viewport.height}-en`);
  }

  if (process.env.VARIABLE_BINDING_EVIDENCE) {
    await fs.mkdir(process.env.VARIABLE_BINDING_EVIDENCE, { recursive: true });
    await fs.writeFile(`${process.env.VARIABLE_BINDING_EVIDENCE}/plan-variable-mapping-bubbles-computed.json`, JSON.stringify(results, null, 2));
  }
});

async function stage(editor: Locator, key: string) { await editor.locator(`[data-editor-target="${key}"] button`).click(); }
async function waitForStablePaint(page: import("@playwright/test").Page) {
  await page.waitForFunction(() => document.getAnimations().every(animation =>
    animation.playState !== "running" || animation.effect?.getComputedTiming().iterations === Infinity
  ));
  await page.evaluate(() => new Promise<void>(resolve => {
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()));
  }));
}
async function capture(page: import("@playwright/test").Page, name: string) {
  if (!process.env.VARIABLE_BINDING_EVIDENCE) return;
  await fs.mkdir(process.env.VARIABLE_BINDING_EVIDENCE, { recursive: true });
  await page.screenshot({ path: `${process.env.VARIABLE_BINDING_EVIDENCE}/${name}.png` });
}

const desktopViewports = [{ width: 1280, height: 720 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }] as const;
for (const language of ["zh-CN", "en"] as const) for (const viewport of desktopViewports) {
  const width = viewport.width;
  const en = language === "en", label = (zh: string, english: string) => en ? english : zh;
  test(`template variables add rename delete drag and preserve formula ${language} ${width}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await mockWorkspace(page, true, { language });
    const saved: Record<string, unknown>[] = [], items: unknown[] = [template];
    await page.route("**/api/v1/evaluation-templates**", route => {
      if (route.request().method() === "POST") { const body = route.request().postDataJSON(); saved.push(body); items.push(body); return route.fulfill({ json: body }); }
      return route.fulfill({ json: { items } });
    });
    await page.route("**/api/v1/metrics/preview", route => route.fulfill({ json: { value: 1, evaluated: 1, skipped: 0, error_count: 0 } }));
    await page.goto("/evaluation-templates/variables%401");
    const editor = routedEditor(page);
    await stage(editor, "advanced");
    await expect(editor.getByRole("button", { name: label("保存新版本", "Save new version"), exact: true })).toBeDisabled();
    await stage(editor, "metrics");
    const metricBubble = editor.locator(".template-metric-bubble").filter({ hasText: "accuracy" });
    await expect(metricBubble).toBeVisible();
    await expect(metricBubble.locator("table, [data-slot='table'], [role='table']")).toHaveCount(0);
    const list = metricBubble.getByRole("group", { name: label("公式变量", "Formula variables"), exact: true });
    const inlineNames = list.locator("[data-slot='inline-edit']");
    const displayedNames = inlineNames.locator('[data-slot="inline-edit-value"]');
    await expect(list.getByRole("columnheader")).toHaveCount(0);
    await expect(list.locator(".field-list-bubble")).toHaveCount(2);
    await expect(list.locator("table, thead, tbody, th, td, [role='table']")).toHaveCount(0);
    await expect(page.locator("table table")).toHaveCount(0);
    const description = label("用于绑定方案预测的分类标签", "Bind the solution's predicted classification label");
    await list.getByRole("textbox", { name: label("变量 prediction 的说明", "Description for prediction"), exact: true }).fill(description);
    const firstInlineName = inlineNames.first();
    await firstInlineName
      .getByRole("button", { name: label("编辑: 变量名称", "Edit: Variable name"), exact: true })
      .click();
    const firstNameEditor = firstInlineName.locator("input");
    await firstNameEditor.fill("expected");
    await firstNameEditor.press("Enter");
    await expect(firstNameEditor).toHaveAttribute("aria-invalid", "true");
    await firstNameEditor.press("Escape");
    await expect(firstInlineName.locator("input")).toHaveCount(0);
    await firstInlineName
      .getByRole("button", { name: label("编辑: 变量名称", "Edit: Variable name"), exact: true })
      .click();
    const correctedName = firstInlineName.locator("input");
    await correctedName.fill("actual");
    await correctedName.press("Enter");
    const formula = metricBubble.getByRole("combobox", { name: label("计算公式", "Calculation formula"), exact: true });
    await expect(formula).toHaveValue("rate(equal([actual], [expected]))");
    await list.getByRole("button", { name: label("添加变量", "Add variable"), exact: true }).click();
    const addedNameEditor = list.locator("[data-slot='inline-edit'] input").last();
    await expect(addedNameEditor).toBeFocused();
    await addedNameEditor.pressSequentially("_unused"); await addedNameEditor.press("Enter");
    await list.getByRole("button", { name: label("移除 variable_unused", "Remove variable_unused"), exact: true }).click();
    const rows = list.locator(".field-list-bubble");
    await rows.first().locator(".field-list-drag-handle").dragTo(rows.nth(1));
    await expect(displayedNames.first()).toHaveText("expected");
    await formula.focus(); await formula.press("End"); await formula.pressSequentially(" ");
    await expect(formula).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await capture(page, `template-${language}-${width}`);
    await stage(editor, "advanced");
    await editor.getByRole("button", { name: label("保存新版本", "Save new version"), exact: true }).click();
    await expect(page).toHaveURL(/variables%402$/);
    expect(saved[0]).toMatchObject({ metrics: [{ calculation: { engine: "metric-formula/v3", expression: "rate(equal([actual], [expected])) ", variables: [{ name: "expected", description: "Reference label" }, { name: "actual", description }] } }] });
    expect(JSON.stringify(saved[0])).not.toContain('"bindings"');
    expect(template.metrics[0].calculation.variables[0].name).toBe("prediction");
  });

  test(`template revision save enables only for a changed configuration ${language} ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await mockWorkspace(page, true, { language });
    await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [template] } }));
    await page.goto("/evaluation-templates/variables%401");
    const editor = routedEditor(page);
    await stage(editor, "basics");
    const name = editor.getByRole("textbox", { name: label("名称", "Name"), exact: true });
    const original = await name.inputValue();
    await stage(editor, "advanced");
    const save = editor.getByRole("button", { name: label("保存新版本", "Save new version"), exact: true });
    await expect(save).toBeDisabled();
    await stage(editor, "basics");
    await name.fill(`${original} changed`);
    await stage(editor, "advanced");
    await expect(save).toBeEnabled();
    await stage(editor, "basics");
    await name.fill(original);
    await stage(editor, "advanced");
    await expect(save).toBeDisabled();
  });

  test(`plan maps variables and clears stale mappings on template change ${language} ${width}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await mockWorkspace(page, true, { language });
    const other = { ...template, id: "other-variables", name: "Other classification" };
    await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [template, other] } }));
    const saved: Record<string, unknown>[] = [];
    await page.route("**/api/v1/plans**", route => {
      if (route.request().method() === "POST") { const body = route.request().postDataJSON(); saved.push(body); return route.fulfill({ json: { ...body, id: "mapped-plan" } }); }
      const path = new URL(route.request().url()).pathname;
      if (path === "/api/v1/plans") return route.fulfill({ json: { items: [plan] } });
      if (path === "/api/v1/plans/plan-1") return route.fulfill({ json: plan });
      if (path === "/api/v1/plans/plan-1/availability") return route.fulfill({ json: { executable: true, blockers: [] } });
      if (path === "/api/v1/plans/plan-1/executions") return route.fulfill({ json: { items: [] } });
      return route.fulfill({ json: { items: [] } });
    });
    const previews: Record<string, unknown>[] = [];
    await page.route("**/api/v1/metrics/preview", route => { previews.push(route.request().postDataJSON()); return route.fulfill({ json: { value: 1, evaluated: 1, skipped: 0, error_count: 0 } }); });
    await page.goto("/plans/plan-1");
    const editor = routedEditor(page);
    await stage(editor, "plan-execution");
    const save = editor.getByRole("button", { name: label("另存计划修订", "Save plan revision"), exact: true });
    await expect(save).toBeDisabled();
    const repetitions = editor.getByRole("textbox", { name: label("重复次数", "Repetitions"), exact: true });
    await repetitions.fill("2");
    await repetitions.press("Tab");
    await expect(save).toBeEnabled();
    await save.click();
    await expect(editor.locator('[data-editor-target="plan-evaluations"] button')).toHaveAttribute("aria-current", "step");
    await expect(editor.getByRole("alert").first()).toContainText(label("请完成指标 accuracy 的变量映射。", "Complete variable mappings for metric accuracy."));
    expect(saved).toHaveLength(0);
    await expect(editor.getByRole("combobox", { name: label("计算公式", "Calculation formula"), exact: true })).toHaveCount(0);
    await expect(editor.getByText(label("指标阈值与权重", "Metric thresholds and weights"), { exact: true })).toHaveCount(0);
    await expect(editor.locator("code.formula-tryout-expression")).toHaveText(calculation.expression);
    const metric = editor.locator(".metric-config-details").first();
    await expect(metric.locator(".metric-variable-mappings")).toBeVisible();
    await metric.locator(".metric-enabled-control").click();
    await expect(metric).toHaveAttribute("data-metric-enabled", "false");
    await expect(metric.locator(".metric-variable-mappings")).toBeVisible();
    await expect(metric.locator("[data-slot=accordion-trigger]")).toHaveCount(0);
    await metric.locator(".metric-enabled-control").click();
    await expect(metric).toHaveAttribute("data-metric-enabled", "true");
    const variableHelp = editor.getByRole("button", { name: label("帮助：prediction", "Help: prediction"), exact: true });
    await variableHelp.click();
    const variableTooltip = page.locator(".help-tooltip-content").filter({ hasText: "Predicted label" });
    await expect(variableTooltip).toContainText("Predicted label");
    await variableHelp.press("Escape");
    await expect(variableTooltip).toBeHidden();
    async function chooseSelectOption(select: Locator, name: string, option: string) {
      await select.scrollIntoViewIfNeeded();
      await select.focus();
      await select.press("Enter");
      const popup = page.getByRole("listbox", { name, exact: true });
      await expect(popup).toBeVisible();
      await popup.getByRole("option", { name: option, exact: true }).click();
      await expect(popup).toBeHidden();
    }
    async function mapVariables() {
      for (const [variable, option] of [["prediction", label("输出字段 · output", "output fields · output")], ["expected", label("答案字段 · output", "Answer fields · output")]]) {
        const runtimeLabel = label(`变量 ${variable} 的运行字段`, `Runtime field for ${variable}`);
        const select = drawer.getByRole("button", { name: new RegExp(runtimeLabel + "$") });
        await chooseSelectOption(select, runtimeLabel, option);
      }
    }
    await mapVariables();
    const templateLabel = label("评测模板 1", "Evaluation template 1");
    const select = drawer.getByRole("button", { name: new RegExp(templateLabel + "$") });
    await chooseSelectOption(select, templateLabel, "Other classification · v1");
    await expect(drawer.getByRole("button", { name: new RegExp(label("变量 prediction 的运行字段", "Runtime field for prediction") + "$") })).toContainText(label("请选择运行字段", "Choose a runtime field"));
    await mapVariables();
    await editor.getByRole("button", { name: label("试算公式", "Try formula"), exact: true }).click();
    const tryout = page.getByRole("dialog", { name: label("试算公式", "Try formula"), exact: true });
    await tryout.getByRole("button", { name: label("填入示例", "Fill example"), exact: true }).click();
    await tryout.getByRole("button", { name: label("预览计算", "Preview calculation"), exact: true }).click();
    await expect(tryout.locator(".metric-preview-result")).toContainText("1");
    expect(previews.at(-1)).toMatchObject({ calculation: { ...calculation, bindings: { prediction: "output.output", expected: "answer.output" } } });
    await tryout.locator('[data-slot="dialog-close"]').click();
    await expect(tryout).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await capture(page, `plan-${language}-${width}`);
    await stage(editor, "plan-execution");
    await editor.getByRole("button", { name: label("另存计划修订", "Save plan revision"), exact: true }).click();
    await expect.poll(() => saved.length).toBe(1);
    expect(saved[0]).toMatchObject({ evaluation_bindings: [{ template_id: other.id, metrics: [{ name: "accuracy", variable_bindings: { prediction: "output.output", expected: "answer.output" } }] }] });
    expect(JSON.stringify(saved[0])).not.toContain('"calculation"');
    for (const key of ["threshold", "weight", "required", "direction"]) expect(JSON.stringify(saved[0])).not.toContain(`"${key}"`);
  });
}
