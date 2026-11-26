import { expect, test, type Locator } from "@playwright/test";
import { mockWorkspace, task } from "./fixtures";
import fs from "node:fs/promises";

const calculation = { engine: "metric-formula/v3", expression: "rate(equal([prediction], [expected]))", variables: [{ name: "prediction", description: "Predicted label" }, { name: "expected", description: "Reference label" }], missing: "skip" };
const template = { id: "variables", version: "1", name: "Reusable classification", method_kind: "deterministic", reference_policy: "required", source: "user", metrics: [{ name: "accuracy", version: "1", direction: "higher", scope: "aggregate", calculation }] };
const plan = { id: "plan-1", name: "Mapped classification", version: "1", task_id: task.id, task_version: "1", dataset_version_id: "version-1", solution_revisions: [{ solution_id: "sol-1", version: "1" }], evaluation_bindings: [{ name: "Labels", template_id: template.id, template_version: "1", parameters: {}, metrics: [] }], repetitions: 1, random_seed: 42, execution_policy: { concurrency: 1 }, decision_policy: {} };

test("new plan metric JSON rejects removed settings and keeps variable mapping", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [template] } }));
  await page.goto("/plans");
  await page.getByRole("button", { name: "新建计划", exact: true }).click();
  const drawer = page.getByRole("dialog");
  await drawer.locator('[data-editor-target="plan-evaluations"] button').click();
  await drawer.locator(".selection-card").filter({ hasText: template.name }).click();
  const editor = drawer.locator('[data-configuration-editor]').filter({ has: page.getByRole("tablist", { name: "指标配置编辑模式" }) });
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

async function stage(drawer: Locator, key: string) { await drawer.locator(`[data-editor-target="${key}"] button`).click(); }
async function capture(page: import("@playwright/test").Page, name: string) {
  if (!process.env.VARIABLE_BINDING_EVIDENCE) return;
  await fs.mkdir(process.env.VARIABLE_BINDING_EVIDENCE, { recursive: true });
  await page.screenshot({ path: `${process.env.VARIABLE_BINDING_EVIDENCE}/${name}.png` });
}

for (const language of ["zh-CN", "en"] as const) for (const width of [1440, 390, 375, 320]) {
  const en = language === "en", label = (zh: string, english: string) => en ? english : zh;
  test(`template variables add rename delete drag and preserve formula ${language} ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    if (width === 320) await page.emulateMedia({ reducedMotion: "reduce" });
    await mockWorkspace(page, true, { language });
    const saved: Record<string, unknown>[] = [], items: unknown[] = [template];
    await page.route("**/api/v1/evaluation-templates**", route => {
      if (route.request().method() === "POST") { const body = route.request().postDataJSON(); saved.push(body); items.push(body); return route.fulfill({ json: body }); }
      return route.fulfill({ json: { items } });
    });
    await page.route("**/api/v1/metrics/preview", route => route.fulfill({ json: { value: 1, evaluated: 1, skipped: 0, error_count: 0 } }));
    await page.goto("/evaluation-templates/variables%401");
    const drawer = page.getByRole("dialog");
    await stage(drawer, "advanced");
    await expect(drawer.getByRole("button", { name: label("保存新版本", "Save new version"), exact: true })).toBeDisabled();
    await stage(drawer, "metrics");
    await drawer.getByRole("button", { name: label("编辑指标 accuracy", "Edit metric accuracy"), exact: true }).click();
    const modal = page.getByRole("dialog", { name: label("编辑指标", "Edit metric"), exact: true });
    const list = modal.locator(`[data-field-list-label="${label("公式变量", "Formula variables")}"]`);
    const names = list.getByRole("textbox", { name: label("变量名称", "Variable name"), exact: true });
    await expect(list.getByRole("columnheader", { name: label("变量名称", "Variable name"), exact: true })).toBeVisible();
    await expect(list.getByRole("columnheader", { name: label("说明", "Description"), exact: true })).toHaveCount(0);
    await expect(list.getByRole("columnheader", { name: label("值", "Value"), exact: true })).toHaveCount(0);
    const description = label("用于绑定方案预测的分类标签", "Bind the solution's predicted classification label");
    await list.getByRole("textbox", { name: label("变量 prediction 的说明", "Description for prediction"), exact: true }).fill(description);
    await names.first().fill("expected");
    await modal.getByRole("button", { name: label("完成", "Done"), exact: true }).click();
    await expect(names.first()).toBeFocused();
    await expect(names.first()).toHaveAttribute("aria-invalid", "true");
    await names.first().fill("actual"); await names.first().press("Enter");
    const formula = modal.getByRole("combobox", { name: label("计算公式", "Calculation formula"), exact: true });
    await expect(formula).toHaveValue("rate(equal([actual], [expected]))");
    await list.getByRole("button", { name: label("添加变量", "Add variable"), exact: true }).click();
    await expect(names.last()).toBeFocused();
    await names.last().pressSequentially("_unused"); await names.last().press("Enter");
    await list.getByRole("button", { name: label("移除 variable_unused", "Remove variable_unused"), exact: true }).click();
    const rows = list.locator(".field-list-row");
    await rows.first().locator(".field-list-drag-handle").dragTo(rows.nth(1));
    await expect(names.first()).toHaveValue("expected");
    expect(await list.locator("[role=columnheader], [role=gridcell]").evaluateAll(cells => cells.every(cell => getComputedStyle(cell).textAlign === "center"))).toBe(true);
    await formula.focus(); await formula.press("End"); await formula.pressSequentially(" ");
    await expect(formula).toBeFocused();
    expect(await list.getByRole("columnheader").evaluateAll(headers => headers.every(header => {
      const headerRect = header.getBoundingClientRect();
      const tableRect = header.closest("table")!.getBoundingClientRect();
      return headerRect.top >= tableRect.top - 1 && headerRect.bottom <= tableRect.bottom + 1;
    }))).toBe(true);
    expect(await modal.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    await capture(page, `template-${language}-${width}`);
    await modal.getByRole("button", { name: label("完成", "Done"), exact: true }).click();
    await expect(modal).toHaveCount(0);
    await stage(drawer, "advanced");
    await drawer.getByRole("button", { name: label("保存新版本", "Save new version"), exact: true }).click();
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
    const drawer = page.getByRole("dialog");
    await stage(drawer, "basics");
    const name = drawer.getByRole("textbox", { name: label("名称", "Name"), exact: true });
    const original = await name.inputValue();
    await stage(drawer, "advanced");
    const save = drawer.getByRole("button", { name: label("保存新版本", "Save new version"), exact: true });
    await expect(save).toBeDisabled();
    await stage(drawer, "basics");
    await name.fill(`${original} changed`);
    await stage(drawer, "advanced");
    await expect(save).toBeEnabled();
    await stage(drawer, "basics");
    await name.fill(original);
    await stage(drawer, "advanced");
    await expect(save).toBeDisabled();
  });

  test(`plan maps variables and clears stale mappings on template change ${language} ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    if (width === 320) await page.emulateMedia({ reducedMotion: "reduce" });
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
    const drawer = page.getByRole("dialog");
    await stage(drawer, "plan-execution");
    const save = drawer.getByRole("button", { name: label("另存计划修订", "Save plan revision"), exact: true });
    await expect(save).toBeDisabled();
    await drawer.getByRole("textbox", { name: label("重复次数", "Repetitions"), exact: true }).fill("2");
    await expect(save).toBeEnabled();
    await save.click();
    await expect(drawer.locator('[data-editor-target="plan-evaluations"] button')).toHaveAttribute("aria-current", "step");
    await expect(drawer.getByRole("alert").first()).toContainText(label("请完成指标 accuracy 的变量映射。", "Complete variable mappings for metric accuracy."));
    expect(saved).toHaveLength(0);
    await expect(drawer.getByRole("combobox", { name: label("计算公式", "Calculation formula"), exact: true })).toHaveCount(0);
    await expect(drawer.getByText(label("指标阈值与权重", "Metric thresholds and weights"), { exact: true })).toHaveCount(0);
    await expect(drawer.locator("code.formula-tryout-expression")).toHaveText(calculation.expression);
    const metric = drawer.locator(".metric-config-details").first();
    await expect(metric.locator(".metric-variable-mappings")).toBeVisible();
    await metric.locator(".metric-enabled-control").click();
    await expect(metric).toHaveAttribute("data-metric-enabled", "false");
    await expect(metric.locator(".metric-variable-mappings")).toBeVisible();
    await expect(metric.locator("[data-slot=accordion-trigger]")).toHaveCount(0);
    await metric.locator(".metric-enabled-control").click();
    await expect(metric).toHaveAttribute("data-metric-enabled", "true");
    const variableHelp = drawer.getByRole("button", { name: label("帮助：prediction", "Help: prediction"), exact: true });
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
    await drawer.getByRole("button", { name: label("试算公式", "Try formula"), exact: true }).click();
    const tryout = page.getByRole("dialog", { name: label("试算公式", "Try formula"), exact: true });
    await tryout.getByRole("button", { name: label("填入示例", "Fill example"), exact: true }).click();
    await tryout.getByRole("button", { name: label("预览计算", "Preview calculation"), exact: true }).click();
    await expect(tryout.locator(".metric-preview-result")).toContainText("1");
    expect(previews.at(-1)).toMatchObject({ calculation: { ...calculation, bindings: { prediction: "output.output", expected: "answer.output" } } });
    await tryout.locator('[data-slot="dialog-close"]').click();
    await expect(tryout).toHaveCount(0);
    expect(await drawer.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await capture(page, `plan-${language}-${width}`);
    await stage(drawer, "plan-execution");
    await drawer.getByRole("button", { name: label("另存计划修订", "Save plan revision"), exact: true }).click();
    await expect.poll(() => saved.length).toBe(1);
    expect(saved[0]).toMatchObject({ evaluation_bindings: [{ template_id: other.id, metrics: [{ name: "accuracy", variable_bindings: { prediction: "output.output", expected: "answer.output" } }] }] });
    expect(JSON.stringify(saved[0])).not.toContain('"calculation"');
    for (const key of ["threshold", "weight", "required", "direction"]) expect(JSON.stringify(saved[0])).not.toContain(`"${key}"`);
  });
}
