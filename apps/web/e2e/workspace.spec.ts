import { templateCalculation } from "../src/metricVariables";
import type { MetricCalculation } from "../src/types";
import { mockWorkspace, task } from "./fixtures";
import { expect, test } from "@playwright/test";
import { expectReadableText } from "./contrast";
import fs from "node:fs/promises";
import path from "node:path";
import {
  clearTableSearch,
  openTableSearch,
  searchTable,
  tableLabels
} from "./table-controls";
import { routedCatalogLink, routedEditor } from "./routed-editor";


async function editorStage(dialog: import("@playwright/test").Locator, key: string) {
  const buttons = dialog.locator(".editor-step-navigation").getByRole("button");
  const target =
    key === "last"
      ? buttons.last()
      : dialog.locator(`[data-editor-target="${key}"]`).getByRole("button");
  await expect(target).toBeVisible({ timeout: 30000 });
  await target.click();
  await expect(target).toHaveAttribute("aria-current", "step");
}

async function expectTemplateFormulaLast(container: import("@playwright/test").Locator) {
  const order = await container.evaluate(grid => {
    const formula = grid.lastElementChild!;
    const fields = grid.firstElementChild!;
    return { afterFields: fields.getBoundingClientRect().bottom <= formula.getBoundingClientRect().top + 1,
      fullWidth: Math.abs(formula.getBoundingClientRect().width - grid.getBoundingClientRect().width) < 1 };
  });
  expect(order).toEqual({ afterFields: true, fullWidth: true });
}

async function appendField(list: import("@playwright/test").Locator, name: string) {
  await list.locator(":scope > .field-list-add-bar button").click();
  const input = list.locator("[data-field-list-main-row] .field-list-name input").last();
  await input.fill(name);
  await input.press("Enter");
}

async function appendParameter(list: import("@playwright/test").Locator, name: string) {
  await list.locator(":scope > .field-list-add-bar button").click();
  const article = list.locator(":scope > .parameter-form-item").last();
  const input = article.locator(".field-list-name-editor input");
  await input.fill(name);
  await input.press("Enter");
}

async function appendTemplateMetric(list: import("@playwright/test").Locator, name: string) {
  await list.getByRole("button", { name: /添加指标|Add metric/ }).click();
  const input = list
    .locator(".template-metric-bubble")
    .last()
    .locator(".field-list-name-editor input");
  await expect(input).toBeFocused();
  await input.fill(name);
  await input.press("Enter");
}

function templateMetricBubble(editor: import("@playwright/test").Locator, index = 0) {
  return editor.locator(`.template-metric-list > .template-metric-bubble[data-list-reorder-index="${index}"]`);
}

async function openAdvancedMetricJSON(editor: import("@playwright/test").Locator) {
  const disclosure = editor.locator(".template-metric-json-disclosure");
  await expect(disclosure).toHaveCount(1);
  if ((await disclosure.getAttribute("data-state")) !== "open") {
    await disclosure.locator(".content-disclosure-trigger button").click();
  }
  return disclosure.locator("textarea").first();
}

function directTable(list: import("@playwright/test").Locator) {
  return list.locator('[data-slot="table"].resource-data-table').first();
}

const fieldFormula = { engine: "metric-formula/v1", expression: "value", bindings: { value: "output.total_tokens" }, aggregation: "sum", missing: "skip" };
const variableFormula = templateCalculation(fieldFormula as MetricCalculation);
const formulaTemplate = { id: "field-test", version: "1", name: "Token usage", method_kind: "performance-cost", reference_policy: "none", source: "user", metrics: [{ name: "total_tokens", version: "1", direction: "lower", scope: "aggregate", calculation: fieldFormula }] };

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 375, 320]) {
    test(`concise evaluation methods preserve legacy and plugin saves ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await mockWorkspace(page, true, { language });
      const en = language === "en";
      const posts: Record<string, unknown>[] = [];
      const items: Record<string, unknown>[] = [formulaTemplate];
      await page.route("**/api/v1/evaluation-templates**", async route => {
        if (route.request().method() === "POST") {
          const body = route.request().postDataJSON();
          posts.push(body);
          const id =
            typeof body.id === "string" && body.id.trim()
              ? body.id
              : `eval-template-${Date.now()}${posts.length}`;
          const saved = { ...body, id, source: "user" };
          items.push(saved);
          await route.fulfill({ json: saved });
        } else await route.fulfill({ json: { items } });
      });
      await page.goto("/evaluation-templates");
      const table = page.locator(".resource-data-table");
      await table.locator('[data-slot="table-filter-trigger"]').click();
      const filterDialog = page.getByRole("dialog");
      await filterDialog
        .locator('[data-slot="filter-field"] [data-slot="select-trigger"]')
        .click();
      await page
        .getByRole("option", {
          name: en ? "Evaluation method" : "评测方法",
          exact: true
        })
        .click();
      await filterDialog
        .locator('[data-slot="filter-value"] [data-slot="select-trigger"]')
        .click();
      await expect(page.getByRole("option")).toHaveCount(4);
      await expect(page.getByRole("option", { name: en ? "Performance and cost" : "性能与成本", exact: true })).toHaveCount(0);
      await expect(page.getByRole("option", { name: en ? "Metric plugin" : "指标插件", exact: true })).toBeVisible();
      await page.keyboard.press("Escape");
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: en ? "Add evaluation template" : "添加评测模板", exact: true }).click();
      const drawer = routedEditor(page);
      await expect(drawer.getByRole("heading", { name: en ? "Basic information" : "基本信息", exact: true })).toBeVisible();
      await expect(drawer.getByRole("textbox", { name: en ? "Unique ID" : "唯一 ID", exact: true })).toHaveCount(0);
      await expect(drawer.getByText(en ? "Resource identifier (advanced)" : "资源标识（高级）", { exact: true })).toHaveCount(0);
      await drawer.getByRole("textbox", { name: en ? "Name" : "名称", exact: true }).fill("Plugin test");
      await drawer.getByRole("button", { name: en ? /Evaluation method$/ : /评测方法$/ }).click();
      await expect(page.getByRole("option")).toHaveCount(4);
      await expect(page.getByRole("option", { name: /Python|Performance and cost|性能与成本/ })).toHaveCount(0);
      await page.getByRole("option", { name: en ? "Metric plugin" : "指标插件", exact: true }).click();
      await editorStage(drawer, "advanced");
      const plugin = drawer.getByRole("region", { name: en ? "Metric plugin" : "指标插件", exact: true });
      await plugin.getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑", exact: true }).click();
      const pluginValue = { artifact_id: "approved-plugin@1", entrypoint: "metrics:score", dependencies: [], runtime_image: "approved-runtime@1" };
      await plugin.getByRole("textbox").fill(JSON.stringify(pluginValue));
      await drawer.getByRole("button", { name: en ? "Save template" : "保存模板", exact: true }).click();
      await expect(page).toHaveURL(/\/evaluation-templates\/eval-template-\d+%401$/);
      const createdEvaluationID = decodeURIComponent(new URL(page.url()).pathname).match(/\/evaluation-templates\/(eval-template-\d+)@1$/)?.[1];
      expect(createdEvaluationID).toMatch(/^eval-template-\d+$/);
      expect(posts[0]).toMatchObject({ method_kind: "python-plugin", plugin: pluginValue });
      expect(posts[0]).not.toHaveProperty("id");

      await page.goto("/evaluation-templates/field-test%401");
      await expect(drawer.getByRole("heading", { name: en ? "Edit evaluation template" : "编辑评测模板", exact: true })).toBeVisible();
      await editorStage(drawer, "metrics");
      await editorStage(drawer, "basics");
      await drawer.getByRole("textbox", { name: en ? "Name" : "名称", exact: true }).fill("Token usage updated");
      const method = drawer.getByRole("button", { name: en ? /Evaluation method$/ : /评测方法$/ });
      await expect(method).toContainText(en ? "Performance and cost" : "性能与成本");
      await method.click();
      await expect(page.getByRole("option", { name: en ? "Performance and cost" : "性能与成本", exact: true })).toBeDisabled();
      await page.keyboard.press("Escape");
      await editorStage(drawer, "advanced");
      await drawer.getByRole("button", { name: en ? "Save new version" : "保存新版本", exact: true }).click();
      await expect(page).toHaveURL(/field-test%402$/);
      expect(posts[1]).toMatchObject({
        method_kind: "performance-cost",
        metrics: [{ ...formulaTemplate.metrics[0], calculation: variableFormula }]
      });
      expect(posts[1].id).toBe("field-test");
      await expect(drawer.getByRole("heading", { name: en ? "Edit evaluation template" : "编辑评测模板", exact: true })).toBeVisible();
      await editorStage(drawer, "metrics");
      await editorStage(drawer, "basics");
      await method.click();
      await page.getByRole("option", { name: en ? "Deterministic metrics" : "确定性指标", exact: true }).click();
      await method.click();
      await expect(page.getByRole("option")).toHaveCount(4);
      await expect(page.getByRole("option", { name: en ? "Performance and cost" : "性能与成本", exact: true })).toHaveCount(0);
      await page.getByRole("option", { name: en ? "Deterministic metrics" : "确定性指标", exact: true }).click();
      await expect(page.getByRole("option")).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    });
  }
}

test("metric advanced fields reject invalid JSON drafts and keep nested tryout isolated", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [formulaTemplate] } }));
  await page.route("**/api/v1/metrics/preview", route => route.fulfill({ json: { value: 1, evaluated: 1, skipped: 0, error_count: 0 } }));
  await page.goto("/evaluation-templates/field-test%401");
  const drawer = routedEditor(page);
  await expect(drawer.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
  await editorStage(drawer, "metrics");
  const metricList = drawer.locator(".template-metric-list");
  const bubble = templateMetricBubble(drawer);
  const first = bubble.locator(".template-metric-properties");
  await expect(first).toBeVisible();
  await expect(page.getByRole("dialog", { name: "编辑指标", exact: true })).toHaveCount(0);
  await expect(metricList.locator(':scope > [data-slot="table"]')).toHaveCount(0);
  await expect(metricList.locator(':scope > [data-slot="table-head"]')).toHaveCount(0);
  await expect(metricList.locator('[data-slot="search-field-trigger"]')).toHaveCount(0);
  await expect(metricList.locator('[data-slot="table-filter-trigger"]')).toHaveCount(0);
  const advanced = first.locator(".parameter-constraints");
  await advanced.locator(".content-disclosure-trigger button").click();
  const fields = advanced.getByRole("textbox", { name: "其他指标字段", exact: true });
  await fields.fill("{");
  await expect(fields).toHaveAttribute("aria-invalid", "true");
  await expect(advanced.getByRole("alert")).toContainText("请输入有效的 JSON 对象");
  await fields.fill(JSON.stringify({ name: "hacked", multiplier: 0 }, null, 2));
  await expect(fields).not.toHaveAttribute("aria-invalid", "true");
  await first.getByRole("button", { name: "试算公式", exact: true }).click();
  const tryout = page.getByRole("dialog", { name: "试算公式", exact: true });
  await expect(tryout).toBeVisible();
  await tryout
    .locator('[data-slot="dialog-actions"]')
    .getByRole("button", { name: "关闭", exact: true })
    .focus();
  await page.keyboard.press("Escape");
  await expect(tryout).toHaveCount(0);
  await expect(first.getByRole("button", { name: "试算公式", exact: true })).toBeFocused();
  await expect(bubble).toBeVisible();
  await expect(drawer.locator('[data-editor-target="metrics"] button')).toHaveAttribute("aria-current", "step");
  const jsonDisclosure = drawer.locator(".template-metric-json-disclosure");
  await expect(jsonDisclosure).toHaveAttribute("data-state", "closed");
  const json = await openAdvancedMetricJSON(drawer);
  expect(JSON.parse(await json.inputValue())[0]).toEqual({ ...formulaTemplate.metrics[0], calculation: variableFormula, multiplier: 0 });
});

test("metric bubble validates inline names and saves a renamed revision", async ({ page }) => {
  await mockWorkspace(page, true);
  const other = { ...formulaTemplate.metrics[0], name: "other" };
  const original = { ...formulaTemplate, metrics: [...formulaTemplate.metrics, other] };
  const items = [original];
  const posts: Record<string, unknown>[] = [];
  await page.route("**/api/v1/evaluation-templates**", async route => {
    if (route.request().method() === "POST") {
      const saved = route.request().postDataJSON(); posts.push(saved); items.push(saved);
      await route.fulfill({ json: saved });
    } else await route.fulfill({ json: { items } });
  });
  await page.goto("/evaluation-templates/field-test%401");
  const drawer = routedEditor(page);
  await expect(drawer.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
  await editorStage(drawer, "metrics");
  const bubble = templateMetricBubble(drawer);
  const nameEditor = bubble.locator(".content-disclosure-heading .field-list-name-editor");
  const name = nameEditor.locator("input");
  await nameEditor.getByRole("button", { name: "编辑: 指标名称", exact: true }).click();
  await expect(name).toHaveValue("total_tokens");
  for (const invalid of ["", "other"]) {
    await name.fill(invalid);
    await name.press("Enter");
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(nameEditor).toContainText("字段名不能为空或重复");
  }
  await name.fill("discard");
  await name.press("Escape");
  await expect(nameEditor.locator('[data-slot="inline-edit-value"]')).toHaveText("total_tokens");
  await nameEditor.getByRole("button", { name: "编辑: 指标名称", exact: true }).click();
  await name.fill("renamed_metric");
  await name.press("Enter");
  await expect(
    bubble.locator(".content-disclosure-heading [data-slot='inline-edit-value']")
  ).toHaveText("renamed_metric");
  expect(posts).toHaveLength(0);
  await editorStage(drawer, "advanced");
  await drawer.getByRole("button", { name: "保存新版本", exact: true }).click();
  await expect(page).toHaveURL(/field-test%402$/);
  expect(posts).toHaveLength(1);
  expect(posts[0].metrics).toEqual([{ ...formulaTemplate.metrics[0], calculation: variableFormula, name: "renamed_metric" }, { ...other, calculation: variableFormula }]);
  expect(original.metrics[0].name).toBe("total_tokens");
});

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 960, 620, 375, 320]) {
    test(`inline template metric field list ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      if (width === 320) await page.emulateMedia({ reducedMotion: "reduce" });
      await mockWorkspace(page, true, { language });
      const en = language === "en";
      const label = (zh: string, english: string) => en ? english : zh;
      const metric = { ...formulaTemplate.metrics[0], unit: "token", extension: { nested: { count: 0, active: false } } };
      const other = { ...formulaTemplate.metrics[0], name: "other_metric" };
      let writes = 0;
      await page.route("**/api/v1/evaluation-templates**", route => { if (route.request().method() === "POST") writes++; return route.fulfill({ json: { items: [{ ...formulaTemplate, metrics: [metric, other] }] } }); });
      await page.goto("/evaluation-templates/field-test%401");
      const drawer = routedEditor(page);
      const edit = drawer.getByRole("heading", { name: label("编辑评测模板", "Edit evaluation template"), exact: true });
      await expect(edit).toBeVisible();
      await editorStage(drawer, "metrics");
      const metricsList = drawer.locator(".template-metric-list");
      await expect(metricsList).toHaveAttribute("role", "group");
      await expect(metricsList).toHaveAttribute("aria-label", label("指标配置", "Metric configuration"));
      await expect(metricsList.locator(':scope > table, :scope > [data-slot="table"], :scope > [data-slot="table-head"], :scope > [data-slot="search-field-trigger"], :scope > [data-slot="table-filter-trigger"]')).toHaveCount(0);
      const bubbles = metricsList.locator(":scope > .template-metric-bubble");
      const disclosures = bubbles.locator(":scope > .content-disclosure");
      await expect(bubbles).toHaveCount(2);
      await expect(disclosures.nth(0)).toHaveAttribute("data-state", "open");
      await expect(disclosures.nth(1)).toHaveAttribute("data-state", "open");
      await expect(bubbles.locator(".template-metric-properties")).toHaveCount(2);
      await expect(bubbles.nth(0).locator(".template-metric-properties")).toBeVisible();
      await expect(bubbles.nth(1).locator(".template-metric-properties")).toBeVisible();
      await expect(page.getByRole("dialog", { name: label("编辑指标", "Edit metric"), exact: true })).toHaveCount(0);
      await expect(drawer.getByRole("button", { name: label("编辑指标 total_tokens", "Edit metric total_tokens"), exact: true })).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);

      const first = bubbles.nth(0);
      const second = bubbles.nth(1);
      const firstDisclosure = disclosures.nth(0);
      const nameEditor = first.locator(".content-disclosure-heading .field-list-name-editor");
      const editName = nameEditor.getByRole("button", { name: label("编辑: 指标名称", "Edit: Metric name"), exact: true });
      await editName.click();
      let nameInput = nameEditor.getByRole("textbox", { name: label("指标名称", "Metric name"), exact: true });
      await expect(nameInput).toBeFocused();
      await nameInput.fill("discarded_name");
      await nameInput.press("Escape");
      await expect(nameEditor.locator('[data-slot="inline-edit-value"]')).toHaveText("total_tokens");

      await editName.click();
      nameInput = nameEditor.getByRole("textbox", { name: label("指标名称", "Metric name"), exact: true });
      await nameInput.fill("renamed_metric");
      await nameInput.press("Enter");
      await expect(nameEditor.locator('[data-slot="inline-edit-value"]')).toHaveText("renamed_metric");

      await editName.click();
      nameInput = nameEditor.getByRole("textbox", { name: label("指标名称", "Metric name"), exact: true });
      await nameInput.fill("");
      await nameInput.press("Enter");
      await expect(nameInput).toHaveAttribute("aria-invalid", "true");
      await nameInput.fill("other_metric");
      await nameInput.press("Enter");
      await expect(nameInput).toHaveAttribute("aria-invalid", "true");
      await nameInput.press("Escape");
      await expect(nameEditor.locator('[data-slot="inline-edit-value"]')).toHaveText("renamed_metric");

      await first.getByRole("button", { name: label("收起 renamed_metric", "Collapse renamed_metric"), exact: true }).click();
      await expect(firstDisclosure).toHaveAttribute("data-state", "closed");
      await expect(disclosures.nth(1)).toHaveAttribute("data-state", "open");
      await first.getByRole("button", { name: label("展开 renamed_metric", "Expand renamed_metric"), exact: true }).click();
      await expect(firstDisclosure).toHaveAttribute("data-state", "open");

      const advancedFields = first.locator(".parameter-constraints");
      await expect(advancedFields).toHaveAttribute("data-state", "closed");
      await advancedFields.locator(".content-disclosure-trigger button").click();
      const extra = advancedFields.getByRole("textbox", { name: label("其他指标字段", "Other metric fields"), exact: true });
      await expect(extra).toHaveValue(JSON.stringify({ extension: metric.extension }, null, 2));
      await extra.fill(JSON.stringify({ extension: { nested: { count: 1, active: true } }, note: "kept" }, null, 2));
      const unit = first.getByRole("textbox", { name: label("单位", "Unit"), exact: true });
      await expect(unit).toHaveValue("token");
      await unit.fill("");

      await appendTemplateMetric(metricsList, "temporary_metric");
      await expect(bubbles).toHaveCount(3);
      const handles = bubbles.locator(":scope > .content-disclosure > .content-disclosure-heading .field-list-drag-handle button");
      const displayedNames = bubbles.locator(":scope > .content-disclosure > .content-disclosure-heading .content-disclosure-title [data-slot='inline-edit-value']");
      await handles.first().dragTo(bubbles.nth(1));
      await expect(displayedNames.nth(0)).toHaveText("other_metric");
      await expect(displayedNames.nth(1)).toHaveText("renamed_metric");
      await drawer.getByRole("button", { name: label("移除 temporary_metric", "Remove temporary_metric"), exact: true }).click();
      await expect(bubbles).toHaveCount(2);
      await handles.first().dragTo(bubbles.nth(1));
      await expect(displayedNames.nth(0)).toHaveText("renamed_metric");
      await expect(displayedNames.nth(1)).toHaveText("other_metric");

      if (process.env.INLINE_FIELD_EVIDENCE) {
        await fs.mkdir(process.env.INLINE_FIELD_EVIDENCE, { recursive: true });
        await page.screenshot({ path: `${process.env.INLINE_FIELD_EVIDENCE}/${language}-${width}-metric-bubbles.png` });
      }

      const jsonDisclosure = drawer.locator(".template-metric-json-disclosure");
      await expect(jsonDisclosure).toHaveAttribute("data-state", "closed");
      const configuration = await openAdvancedMetricJSON(drawer);
      await expect(jsonDisclosure).toHaveAttribute("data-state", "open");
      const result = JSON.parse(await configuration.inputValue());
      expect(result).toEqual([
        {
          ...metric,
          name: "renamed_metric",
          unit: "",
          calculation: templateCalculation(metric.calculation as MetricCalculation),
          extension: { nested: { count: 1, active: true } },
          note: "kept"
        },
        { ...other, calculation: templateCalculation(other.calculation as MetricCalculation) }
      ]);
      await jsonDisclosure.locator(".content-disclosure-trigger button").click();
      await expect(jsonDisclosure).toHaveAttribute("data-state", "closed");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await drawer.getByRole("button", { name: label("取消", "Cancel"), exact: true }).click();
      expect(writes).toBe(0);
    });
  }
}
for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 960, 620, 375, 320]) {
    test(`configuration mode toolbar ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      if (width === 320) await page.emulateMedia({ reducedMotion: "reduce" });
      await mockWorkspace(page, true, { language });
      const en = language === "en";
      let writes = 0;
      page.on("request", request => { if (["POST", "PUT", "DELETE"].includes(request.method())) writes++; });
      await page.goto("/plans/plan-1");
      const dialog = routedEditor(page);
      await expect(dialog.getByRole("heading", { name: en ? "Edit benchmark plan" : "编辑评测计划", exact: true })).toBeVisible();
      const workspace = dialog.locator(".configuration-workspace");
      const toolbar = dialog.locator(".configuration-mode-bar");
      const tabs = workspace.locator(".configuration-tabs");
      const visual = tabs.getByRole("tab", { name: en ? "Visual editor" : "可视化编辑", exact: true });
      const jsonTab = tabs.getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑", exact: true });
      await expect(toolbar.getByText(en ? "Editing mode" : "编辑方式", { exact: true })).toBeVisible();
      await expect(workspace.locator(".configuration-mode-bar")).toHaveCount(1);
      await expect(
        workspace.locator('[data-slot="persistent-tab-panel"]:not([hidden])')
      ).toBeVisible();
      const visualPanel = workspace.locator('[data-slot="persistent-tab-panel"]:not([hidden])');
      await expect(visualPanel.locator(".configuration-panel-heading")).toHaveCount(0);
      expect(await visualPanel.evaluate(panel => {
        const frame = panel.closest(".configuration-workspace")!.getBoundingClientRect();
        const body = panel.getBoundingClientRect();
        const style = getComputedStyle(panel);
        return body.top >= frame.top && body.bottom <= frame.bottom && body.left >= frame.left && body.right <= frame.right && style.borderTopWidth === "0px";
      })).toBe(true);
      await expect(toolbar.locator(".configuration-mode-hint")).toHaveCount(0);
      await expect(visual).toHaveAttribute("aria-selected", "true");
      await expect(jsonTab).toHaveAttribute("aria-selected", "false");
      await visual.click();
      expect(await visual.evaluate(element => getComputedStyle(element).backgroundColor)).not.toBe(await jsonTab.evaluate(element => getComputedStyle(element).backgroundColor));
      const left = (await visual.boundingBox())!, right = (await jsonTab.boundingBox())!;
      expect(Math.abs(left.width - right.width)).toBeLessThan(2);
      expect(Math.abs(left.y - right.y)).toBeLessThan(2);
      expect(left.width).toBeGreaterThan(80);
      expect(left.height).toBeGreaterThanOrEqual(32);
      expect(left.height).toBeLessThan(40);
      await page.keyboard.press("ArrowRight");
      await expect(jsonTab).toBeFocused();
      await expect(jsonTab).toHaveAttribute("aria-selected", "true");
      await expect(visual).toHaveAttribute("aria-selected", "false");
      await expect(
        workspace.locator('[data-slot="persistent-tab-panel"]:not([hidden])')
      ).toBeVisible();
      const jsonPanel = workspace.locator('[data-slot="persistent-tab-panel"]:not([hidden])');
      await expect(jsonPanel.locator(".configuration-panel-heading")).toHaveCount(0);
      expect(await jsonPanel.evaluate(panel => {
        const frame = panel.closest(".configuration-workspace")!.getBoundingClientRect();
        const body = panel.getBoundingClientRect();
        const style = getComputedStyle(panel);
        return body.top >= frame.top && body.bottom <= frame.bottom && body.left >= frame.left && body.right <= frame.right && style.borderTopWidth === "0px";
      })).toBe(true);
      await page.keyboard.press("Tab");
      const json = dialog.getByRole("textbox", { name: en ? "Basic information" : "基本信息", exact: true });
      await expect(json).toBeFocused();
      const original = await json.inputValue();
      await page.keyboard.press("Shift+Tab");
      await expect(jsonTab).toBeFocused();
      await page.keyboard.press("Home");
      await expect(visual).toBeFocused();
      await expect(visual).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("End");
      await expect(jsonTab).toBeFocused();
      await expect(json).toHaveValue(original);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await dialog.getByRole("button", { name: en ? "Cancel" : "取消", exact: true }).click();
      expect(writes).toBe(0);
    });

    test(`routed resource editors ${language} ${width}`, async ({ page }) => {
      test.setTimeout(60000);
      await page.setViewportSize({ width, height: 900 });
      if (width === 320) await page.emulateMedia({ reducedMotion: "reduce" });
      await mockWorkspace(page, true, { language });
      const en = language === "en";
      let writes = 0;
      page.on("request", request => { if (["POST", "PUT", "DELETE"].includes(request.method())) writes++; });
      const entries = [
        { path: "/tasks/text-classification", edit: en ? "Edit Task" : "编辑 Task" },
        { path: "/datasets/data-1", edit: en ? "Edit dataset" : "编辑数据集" },
        { path: "/solutions/sol-1", edit: en ? "Edit solution" : "编辑方案" },
        { path: "/plans/plan-1", edit: en ? "Edit benchmark plan" : "编辑评测计划" },
        { path: "/solution-templates/openai-compatible-chat%401", edit: en ? "Edit solution template" : "编辑方案模板" },
        { path: "/evaluation-templates/classification-evaluation%401", edit: en ? "Edit evaluation template" : "编辑评测模板" }
      ];
      for (const entry of entries) {
        await page.goto(entry.path);
        const dialog = routedEditor(page);
        await expect(dialog.getByRole("heading", { name: entry.edit, exact: true })).toBeVisible();
        await waitForStablePaint(page);
        await expect(page.locator(".resource-editor-workspace")).toHaveCount(1);
        if (width === 320) {
          expect(await dialog.locator(".editor-section").evaluateAll(sections => sections.every(section =>
            parseFloat(getComputedStyle(section).animationDuration) <= 0.001
          ))).toBe(true);
        }
        const actions = dialog.locator(".sheet-actions");
        await expect(actions.getByRole("button").last()).toBeAttached();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        expect((await dialog.boundingBox())!.width).toBeLessThanOrEqual(width);
        const outline = dialog.getByRole("navigation", { name: en ? "Edit steps" : "编辑步骤" });
        if (!entry.path.startsWith("/datasets")) {
          await expect(outline).toBeVisible();
          await outline.getByRole("button").last().click();
          await expect(outline).toBeInViewport();
          await expect(outline.getByRole("button").last()).toHaveAttribute("aria-current", "step");
          await expect(dialog.locator(".editor-section:visible").first()).toBeInViewport();
          const navigationBox = (await outline.boundingBox())!;
          const sectionBox = (await dialog.locator(".editor-section:visible").first().boundingBox())!;
          expect(sectionBox.y).toBeGreaterThanOrEqual(navigationBox.y + navigationBox.height - 1);
          if (entry.path.startsWith("/solution-templates")) {
            await expect(dialog.locator('[data-editor-section="advanced"]')).toBeVisible();
          }
          await outline.getByRole("button").first().click();
          await expect(dialog.locator('[data-editor-section="basics"] h3:not(.sr-only h3):visible')).toBeFocused();
        }
        const status = dialog.locator(".editor-save-status");
        await expect(status).toBeEmpty();
        const name = dialog.locator('input:not([type="hidden"]):not([type="checkbox"])').first();
        const originalName = await name.inputValue();
        await name.fill(`${originalName} updated`);
        await expect(status).toContainText(en ? "Unsaved changes" : "有未保存修改");
        await name.fill(originalName);
        await expect(status).toBeEmpty();
        await name.click();
        await page.keyboard.press("Tab");
        await page.keyboard.press("Shift+Tab");
        await expect(name).toBeFocused();
        expect(await name.evaluate(element => {
          const inputStyle = getComputedStyle(element);
          const surface = element.closest<HTMLElement>('[data-slot="input-surface"]');
          const surfaceStyle = surface ? getComputedStyle(surface) : undefined;
          return {
            inputOutlineStyle: inputStyle.outlineStyle,
            inputShadow: inputStyle.boxShadow,
            surfaceShadow: surfaceStyle?.boxShadow
          };
        })).toMatchObject({
          inputOutlineStyle: "none",
          inputShadow: "none"
        });
        expect(await name.evaluate(element => {
          const surface = element.closest<HTMLElement>('[data-slot="input-surface"]');
          return surface ? getComputedStyle(surface).boxShadow : "none";
        })).not.toBe("none");
        const box = (await name.boundingBox())!;
        const footer = (await actions.boundingBox())!;
        if (footer) expect(box.y + box.height).toBeLessThanOrEqual(footer.y + 1);
        if (process.env.SIDEBAR_EDITOR_EVIDENCE) {
          await fs.mkdir(process.env.SIDEBAR_EDITOR_EVIDENCE, { recursive: true });
          await page.screenshot({ path: `${process.env.SIDEBAR_EDITOR_EVIDENCE}/${language}-${width}-${entry.path.split("/")[1]}.png` });
        }
        await dialog.getByRole("button", { name: en ? "Cancel" : "取消", exact: true }).click();
        await expect(dialog).toHaveCount(0);
        expect(writes).toBe(0);
      }
    });
  }
}

test("plan editor navigation follows editing mode without losing drafts", async ({ page }) => {
  await mockWorkspace(page, true);
  let writes = 0;
  page.on("request", request => { if (["POST", "PUT", "DELETE"].includes(request.method())) writes++; });
  await page.goto("/plans/plan-1");
  const dialog = routedEditor(page);
  await expect(dialog.getByRole("heading", { name: "编辑评测计划", exact: true })).toBeVisible();
  const outline = dialog.getByRole("navigation", { name: "编辑步骤" });
  await expect(outline.getByRole("button")).toHaveCount(5);
  await dialog.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  const json = dialog.getByRole("textbox", { name: "基本信息", exact: true });
  const original = await json.inputValue();
  await json.fill("{");
  await expect(dialog.locator(".editor-save-status")).toContainText("有未保存修改");
  await outline.getByRole("button", { name: /执行设置/ }).click();
  await expect(outline.getByRole("button").first()).toHaveAttribute("aria-current", "step");
  await dialog.getByRole("tab", { name: "可视化编辑", exact: true }).click();
  await expect(json).toHaveValue("{");
  await expect(json).toHaveAttribute("aria-invalid", "true");
  await json.fill(original);
  await expect(dialog.locator(".editor-save-status")).toBeEmpty();
  await dialog.getByRole("tab", { name: "可视化编辑", exact: true }).click();
  await editorStage(dialog, "plan-execution");
  await expect(dialog.locator('[data-editor-section="plan-execution"] h3').last()).toBeFocused();
  await editorStage(dialog, "basics");
  await expect(dialog.getByRole("textbox", { name: "名称", exact: true })).toHaveValue(JSON.parse(original).name);
  await dialog.getByRole("button", { name: "取消", exact: true }).click();
  expect(writes).toBe(0);
});

test("plan metric selection preserves calculations when disabled", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/tasks", route => route.fulfill({ json: { items: [{ ...task, output_schema: { type: "object", properties: { total_tokens: { type: "integer", title: "Token total" } } } }] } }));
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [formulaTemplate] } }));
  const plan = { id: "plan-1", name: "Formula plan", version: "1", task_id: task.id, task_version: "1", dataset_version_id: "version-1", solution_revisions: [{ solution_id: "sol-1", version: "1" }], evaluation_bindings: [{ name: "Usage", template_id: "field-test", template_version: "1", metrics: [{ name: "total_tokens", enabled: true, calculation: fieldFormula }] }], repetitions: 1, random_seed: 42, execution_policy: { concurrency: 1 }, decision_policy: {} };
  await page.route("**/api/v1/plans**", route => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/api/v1/plans") return route.fulfill({ json: { items: [plan] } });
    if (path === "/api/v1/plans/plan-1") return route.fulfill({ json: plan });
    return route.fallback();
  });
  await page.goto("/plans/plan-1");
  const dialog = routedEditor(page);
  await expect(dialog.getByRole("heading", { name: "编辑评测计划", exact: true })).toBeVisible();
  await editorStage(dialog, "plan-evaluations");
  const checkbox = dialog.getByRole("checkbox", { name: "总 Token", exact: true });
  await dialog.locator('.metric-enabled-control [data-slot="checkbox-control"]').click();
  await expect(checkbox).not.toBeChecked();
  await expect(dialog.locator(".metric-calculation-form")).toBeHidden();
  await dialog.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  const json = dialog.getByRole("textbox", { name: "评测方法", exact: true });
  let config = JSON.parse(await json.inputValue());
  expect(config.evaluation_bindings[0].metrics[0]).toMatchObject({ enabled: false, calculation: fieldFormula });
  await dialog.getByRole("tab", { name: "可视化编辑", exact: true }).click();
  await dialog.locator('.metric-enabled-control [data-slot="checkbox-control"]').click();
  await expect(checkbox).toBeChecked();
  await expect(dialog.getByRole("combobox", { name: "计算公式", exact: true })).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: /变量 output.total_tokens 的运行字段$/ })).toContainText("Token total");
  await expect(dialog.locator("code.formula-tryout-expression")).toHaveText("sum([output.total_tokens])");
  await dialog.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  config = JSON.parse(await json.inputValue());
  expect(config.evaluation_bindings[0].metrics[0]).toMatchObject({ enabled: true, calculation: fieldFormula });
  await dialog.getByRole("tab", { name: "可视化编辑", exact: true }).click();
  await dialog.getByRole("button", { name: "试算公式", exact: true }).click();
  const tryout = page.getByRole("dialog", { name: "试算公式", exact: true });
  await expect(tryout.locator('[data-slot="select-trigger"][aria-label^="样例值类型"]')).toContainText("数值");
});

test("legacy OCR formula converts to independent variables without changing historical definition", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/tasks", route => route.fulfill({
    json: {
      items: [{
        ...task,
        reference_schema: {
          type: "object",
          properties: { text: { type: "string" } }
        },
        output_schema: {
          type: "object",
          properties: { text: { type: "string" } }
        }
      }]
    }
  }));
  const calculation = { engine: "metric-formula/v1", expression: "max(char_length(normalize(expected)) - char_errors(normalize(expected), normalize(actual)), 0)", denominator: "char_length(normalize(expected))", bindings: { expected: "answer.text", actual: "output.text" }, aggregation: "ratio-of-sums", missing: "skip", extension: { preserved: true } };
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [{ ...formulaTemplate, metrics: [{ name: "character_accuracy", calculation }] }] } }));
  const previews: Record<string, unknown>[] = [];
  await page.route("**/api/v1/metrics/preview", route => {
    previews.push(route.request().postDataJSON());
    return route.fulfill({ json: { value: 0.5, numerator: 1, denominator: 2, evaluated: 1, skipped: 0, error_count: 0 } });
  });
  await page.goto("/evaluation-templates/field-test%401");
  const dialog = routedEditor(page);
  await expect(dialog.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
  await editorStage(dialog, "metrics");
  const editor = templateMetricBubble(dialog).locator(".metric-calculation-form");
  const expression = editor.getByRole("combobox", { name: "计算公式", exact: true });
  await expect(expression).toHaveValue(/ratio_of_sums\(max\(char_length\(normalize\(\[answer\.text\]\)\)/);
  await expect(editor).not.toContainText("字段绑定");
  await expect(editor).not.toContainText("汇总与缺失");
  const configuration = await openAdvancedMetricJSON(dialog);
  expect(JSON.parse(await configuration.inputValue())[0].calculation).toEqual(templateCalculation(calculation as MetricCalculation));
  await editor.getByRole("button", { name: "试算公式", exact: true }).click();
  const tryout = page.getByRole("dialog", { name: "试算公式", exact: true });
  await tryout.getByRole("button", { name: "填入示例", exact: true }).click();
  await tryout.getByRole("button", { name: "预览计算", exact: true }).click();
  await expect(tryout.locator(".metric-preview-result")).toContainText("0.5");
  expect(previews.some(item => JSON.stringify(item).includes('"engine":"metric-formula/v3"') && JSON.stringify(item).includes('"answer_text":'))).toBe(true);
  await tryout
    .locator('[data-slot="dialog-actions"]')
    .getByRole("button", { name: "关闭", exact: true })
    .click();
  await expression.fill("mean(equal([answer.text], [output.text]))");
  await editor.getByRole("button", { name: "试算公式", exact: true }).click();
  await expect(tryout.locator(".metric-preview-result")).toHaveCount(0);
  await tryout
    .locator('[data-slot="dialog-actions"]')
    .getByRole("button", { name: "关闭", exact: true })
    .click();
  expect(JSON.parse(await configuration.inputValue())[0].calculation).toMatchObject({ engine: "metric-formula/v3", expression: "mean(equal([answer_text], [output_text]))", missing: "skip", extension: { preserved: true } });
});
test("field and function suggestions insert at the formula caret", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/tasks", route => route.fulfill({ json: { items: [{ ...task, output_schema: { type: "object", properties: { total_tokens: { type: "number", title: "Token total" } } } }] } }));
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [formulaTemplate] } }));
  await page.route("**/api/v1/metrics/preview", route => route.fulfill({ json: { value: null, evaluated: 0, skipped: 1, error_count: 0 } }));
  await page.goto("/evaluation-templates/field-test%401");
  const dialog = routedEditor(page);
  await expect(dialog.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
  await editorStage(dialog, "metrics");
  await expect(dialog.getByText("参考任务字段", { exact: true })).toHaveCount(0);
  const editor = templateMetricBubble(dialog).locator(".metric-calculation-form");
  const expression = editor.getByRole("combobox", { name: "计算公式", exact: true });
  await expression.fill("sum");
  await expect(editor.locator(".formula-candidate").first()).toContainText("sum(value)");
  await expression.press("Enter");
  await expect(expression).toHaveValue("sum()");
  expect(await expression.evaluate(element => (element as HTMLTextAreaElement).selectionStart)).toBe(4);
  await expression.type("[output.total");
  await expect(editor.locator(".formula-candidate").first()).toContainText("output.total_tokens");
  await expression.press("Enter");
  await expect(expression).toHaveValue(/sum\(\[output\.total_tokens/);
  await expression.press("End");
  await expression.type(" / count()");
  const configuration = await openAdvancedMetricJSON(dialog);
  expect(JSON.parse(await configuration.inputValue())[0].calculation).toMatchObject({ engine: "metric-formula/v3", expression: "sum([output_total_tokens]) / count()" });
  await expression.fill("mean([output.total");
  await editor.locator(".formula-candidate").first().click();
  await expect(expression).toHaveValue(/mean\(\[output\.total_tokens/);
  await expression.fill("mean([output.total");
  await expression.press("Escape");
  await expect(editor.locator(".formula-completions")).toHaveCount(0);
  await expect(editor).toBeVisible();
});
test("custom formulas survive visual JSON round trips", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/tasks", route => route.fulfill({
    json: {
      items: [{
        ...task,
        output_schema: {
          type: "object",
          properties: { total_tokens: { type: "number", title: "Token total" } }
        }
      }]
    }
  }));
  const calculation = { ...fieldFormula, expression: "value * 0.002", denominator: "value + 1", aggregation: "ratio-of-sums", extension: { future: [1, false] } };
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [{ ...formulaTemplate, metrics: [{ name: "custom_cost", calculation }] }] } }));
  await page.goto("/evaluation-templates/field-test%401");
  const dialog = routedEditor(page);
  await expect(dialog.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
  await editorStage(dialog, "metrics");
  const editor = templateMetricBubble(dialog).locator(".metric-calculation-form");
  const expression = editor.getByRole("combobox", { name: "计算公式", exact: true });
  const expected = "ratio_of_sums([output.total_tokens] * 0.002, [output.total_tokens] + 1)";
  await expect(expression).toHaveValue(expected);
  const disclosure = dialog.locator(".template-metric-json-disclosure");
  for (let i = 0; i < 2; i++) {
    const configuration = await openAdvancedMetricJSON(dialog);
    expect(JSON.parse(await configuration.inputValue())[0].calculation).toEqual(templateCalculation(calculation as MetricCalculation));
    await disclosure.locator(".content-disclosure-trigger button").click();
    await expect(disclosure).toHaveAttribute("data-state", "closed");
    await expect(expression).toHaveValue(expected);
  }
});
test("field sample preview submits typed values and hides stale results", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/tasks", route => route.fulfill({ json: { items: [{ ...task, output_schema: { type: "object", properties: { total_tokens: { type: "integer", title: "Token total" } } } }] } }));
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [formulaTemplate] } }));
  const requests: Record<string, unknown>[] = [];
  await page.route("**/api/v1/metrics/preview", route => { requests.push(route.request().postDataJSON()); return route.fulfill({ json: { value: 10, evaluated: 1, skipped: 0, error_count: 0 } }); });
  await page.goto("/evaluation-templates/field-test%401");
  const dialog = routedEditor(page);
  await expect(dialog.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
  await editorStage(dialog, "metrics");
  await expect(dialog.getByText("参考任务字段", { exact: true })).toHaveCount(0);
  const editor = templateMetricBubble(dialog).locator(".metric-calculation-form");
  await editor.getByRole("button", { name: "试算公式", exact: true }).click();
  const tryout = page.getByRole("dialog", { name: "试算公式", exact: true });
  await tryout.locator('[data-slot="select-trigger"][aria-label="样例值类型 output.total_tokens"]').click();
  await page.getByRole("option", { name: "数值", exact: true }).click();
  const input = tryout.getByRole("textbox", { name: "output.total_tokens", exact: true });
  await input.fill("10");
  await tryout.getByRole("button", { name: "预览计算", exact: true }).click();
  await expect(tryout.locator(".metric-preview-result")).toContainText("10");
  expect(requests.some(item => JSON.stringify(item).includes('"output":{"total_tokens":10}'))).toBe(true);
  await input.fill("");
  await expect(tryout.locator(".metric-preview-result")).toHaveCount(0);
});for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 960, 375, 320]) {
    test("single formula editor " + language + " " + width, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      if (width === 320) await page.emulateMedia({ reducedMotion: "reduce" });
      await mockWorkspace(page, true, { language });
      const label = (zh: string, english: string) => language === "en" ? english : zh;
      await page.route("**/api/v1/tasks", route => route.fulfill({ json: { items: [{ ...task, output_schema: { type: "object", properties: { total_tokens: { type: "number", title: "Token total" } } } }] } }));
      await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [formulaTemplate] } }));
      await page.route("**/api/v1/metrics/preview", route => route.fulfill({ json: { value: 1.5, evaluated: 1, skipped: 0, error_count: 0 } }));
      await page.goto("/evaluation-templates/field-test%401");
      const dialog = routedEditor(page);
      await expect(dialog.getByRole("heading", { name: label("编辑评测模板", "Edit evaluation template"), exact: true })).toBeVisible();
      await editorStage(dialog, "metrics");
      await expect(dialog.getByText(label("参考任务字段", "Task fields for reference"), { exact: true })).toHaveCount(0);
      await expect(dialog.getByRole("button", { name: label("帮助：参考任务字段", "Help: Task fields for reference"), exact: true })).toHaveCount(0);
      if (process.env.SOLUTIONBENCH_CAPTURE_REFERENCE_REMOVAL === "true") {
        await expect.poll(() => page.evaluate(() => document.getAnimations().filter(animation => animation.playState === "running" && animation.effect?.getComputedTiming().iterations !== Infinity).length)).toBe(0);
        await page.screenshot({ path: `../../acceptance/evidence/remove-template-reference-task-field-v1/${language}-${width}.png` });
      }
      const editor = templateMetricBubble(dialog).locator(".metric-calculation-form");
      const expression = editor.getByRole("combobox", { name: label("计算公式", "Calculation formula"), exact: true });
      await expect(expression).toBeVisible();
      await expect(editor.locator(".metric-formula-label")).toHaveText(label("计算公式", "Calculation formula"));
      await expect(editor).not.toContainText(label("字段绑定", "Field bindings"));
      const help = editor.getByRole("button", { name: label("帮助：计算公式", "Help: Calculation formula"), exact: true });
      await help.hover();
      const tooltip = page.locator(".help-tooltip-content");
      await expect(tooltip).toContainText("mean()");
      const tip = await tooltip.boundingBox();
      expect(tip).not.toBeNull();
      expect(tip!.x).toBeGreaterThanOrEqual(0);
      expect(tip!.x + tip!.width).toBeLessThanOrEqual(width + 1);
      await expression.fill("mean([output.total");
      await expect(editor.locator(".formula-completions")).toBeVisible();
      const suggestion = await editor.locator(".formula-completions").boundingBox();
      expect(suggestion).not.toBeNull();
      expect(suggestion!.x).toBeGreaterThanOrEqual(0);
      expect(suggestion!.x + suggestion!.width).toBeLessThanOrEqual(width + 1);
      await expression.press("Enter");
      await expression.press("End");
      await expression.type(") / 1000");
      await expect(expression).toHaveValue("mean([output.total_tokens]) / 1000");
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const disclosure = dialog.locator(".template-metric-json-disclosure");
      const json = await openAdvancedMetricJSON(dialog);
      expect(JSON.parse(await json.inputValue())[0].calculation).toMatchObject({ engine: "metric-formula/v3", expression: "mean([output_total_tokens]) / 1000" });
      await disclosure.locator(".content-disclosure-trigger button").click();
      await expect(disclosure).toHaveAttribute("data-state", "closed");
      await editor.getByRole("button", { name: label("试算公式", "Try formula"), exact: true }).click();
      const tryout = page.getByRole("dialog", { name: label("试算公式", "Try formula"), exact: true });
      await tryout.getByRole("button", { name: label("预览计算", "Preview calculation"), exact: true }).click();
      await expect(tryout.locator(".metric-preview-result")).toContainText("1.5");
      await tryout
        .locator('[data-slot="dialog-actions"]')
        .getByRole("button", { name: label("关闭", "Close"), exact: true })
        .click();
      await expression.fill("sum([output.total_tokens])");
      await editor.getByRole("button", { name: label("试算公式", "Try formula"), exact: true }).click();
      await expect(tryout.locator(".metric-preview-result")).toHaveCount(0);
      await tryout
        .locator('[data-slot="dialog-actions"]')
        .getByRole("button", { name: label("关闭", "Close"), exact: true })
        .click();
      if (process.env.SOLUTIONBENCH_CAPTURE_METRICS === "true") {
        await expression.scrollIntoViewIfNeeded();
        await page.screenshot({ path: "../../acceptance/evidence/single-formula/" + language + "-" + width + ".png" });
      }
    });
  }
}for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 375, 320]) {
    test(`readable Task schema labels ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await mockWorkspace(page, true, { language });
      await page.goto("/tasks/text-classification");
      const dialog = routedEditor(page);
      const en = language === "en";
      const reference = en ? "Reference output schema" : "参考输出结构";
      const attachment = en ? "Attachment schema" : "资源附件结构";
      await editorStage(dialog, "contract");
      await expect(dialog.getByText(reference, { exact: true }).first()).toBeVisible();
      await expect(dialog.getByText(attachment, { exact: true }).first()).toBeVisible();
      await dialog.getByRole("button", { name: en ? `Help: ${reference}` : "帮助：参考输出结构", exact: true }).click();
      await expect(page.locator(".help-tooltip-content")).toContainText(en ? /Actual reference outputs belong/ : /实际参考输出保存在数据集中/);
      await page.keyboard.press("Escape");
      await dialog.getByRole("button", { name: en ? `Help: ${attachment}` : "帮助：资源附件结构", exact: true }).click();
      await expect(page.locator(".help-tooltip-content").filter({ hasText: en ? /Files are linked through/ : /此处不上传文件/ })).toContainText(en ? /Files are linked through/ : /此处不上传文件/);
      await page.keyboard.press("Escape");
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (process.env.SOLUTIONBENCH_CAPTURE_TASK_LABELS === "true") {
        await dialog.evaluate(async element => {
          await document.fonts.ready;
          await Promise.all(element.getAnimations({ subtree: true }).filter(animation => Number.isFinite(animation.effect?.getComputedTiming().endTime)).map(animation => animation.finished.catch(() => undefined)));
        });
        await page.screenshot({ path: `../../acceptance/evidence/task-contract-readable-labels-v1/${language}-${width}-detail.png` });
      }
      await expect(dialog.getByRole("heading", { name: en ? "Edit Task" : "编辑 Task", exact: true })).toBeVisible();
      await editorStage(dialog, "contract");
      await dialog.getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑", exact: true }).first().click();
      const json = dialog.locator("textarea").first();
      const contract = JSON.parse(await json.inputValue());
      expect(contract).toHaveProperty("reference_schema");
      expect(contract).toHaveProperty("asset_schema");
      await page.goto("/tasks");
      await page.getByRole("button", { name: en ? "New Task" : "新建任务", exact: true }).click();
      await editorStage(dialog, "contract");
      await expect(dialog.getByText(reference, { exact: true }).first()).toBeVisible();
      await dialog.getByText(attachment, { exact: true }).first().scrollIntoViewIfNeeded();
      await expect(dialog.getByText(attachment, { exact: true }).first()).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (process.env.SOLUTIONBENCH_CAPTURE_TASK_LABELS === "true") {
        await page.screenshot({ path: `../../acceptance/evidence/task-contract-readable-labels-v1/${language}-${width}-create.png` });
      }
    });
  }
}

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 960, 375, 320]) {
    test(`deep solution template parameter editing ${language} ${width}`, async ({ page }) => {
      test.slow();
      await page.setViewportSize({ width, height: 1000 });
      await mockWorkspace(page, true, { language });
      const en = language === "en";
      const writes: Record<string, unknown>[] = [];
      const definitions = [
        { name: "base_url", description: "Endpoint", type: "string", required: true, default: "https://old.example/v1" },
        { name: "temperature", description: "Sampling", type: "number", required: false, advanced: true, default: 0, minimum: 0, maximum: 2 },
        { name: "enabled", description: "Flag", type: "boolean", required: false, default: false },
        { name: "labels", description: "Labels", type: "string-list", required: false, default: [], min_items: 0 },
        { name: "settings", description: "Settings", type: "object", required: false, default: {} }
      ];
      const original = { id: "openai-compatible-chat", version: "2", name: "OpenAI Compatible Chat", source: "builtin", parameters: definitions, manifest: { provider: "openai-compatible", name: "{{name}}", config: { base_url: "{{base_url}}", temperature: "{{temperature}}" } } };
      await page.route("**/api/v1/solution-templates**", async route => {
        if (route.request().method() === "POST") {
          const body = route.request().postDataJSON();
          writes.push(body);
          return route.fulfill({ status: 201, json: { ...body, source: "user" } });
        }
        return route.fulfill({ json: { items: [original, ...writes.map(item => ({ ...item, source: "user" }))] } });
      });
      await page.goto("/solution-templates/openai-compatible-chat%402");
      const dialog = routedEditor(page);
      await expect(dialog.getByRole("heading", { name: en ? "Edit solution template" : "编辑方案模板", exact: true })).toBeVisible();
      await expect(dialog.getByRole("textbox", { name: en ? "Version" : "版本", exact: true })).toHaveValue("3");
      await expect(dialog.locator('[data-builtin-parameter="name"]')).toHaveAttribute("data-state", "open");
      await editorStage(dialog, "parameters");
      await expect(dialog.locator('[data-parameter-editor="name"]')).toHaveCount(0);
      const parameterList = dialog.locator(".parameter-editor-list");
      expect(await parameterList.locator('table, [data-slot="table"], [role="table"]').count()).toBe(0);
      await expect(parameterList.locator(":scope > .parameter-form-item")).toHaveCount(5);
      const row = (name: string) => dialog.locator(`[data-parameter-editor="${name}"]`);
      const label = (zh: string, english: string) => en ? english : zh;
      const header = (name: string) => row(name).locator("xpath=ancestor::*[contains(@class,'parameter-form-item')][1]");
      await header("base_url")
        .getByRole("button", { name: label("编辑: 参数名称", "Edit: Parameter name"), exact: true })
        .click();
      const parameterName = header("base_url").getByRole("textbox", { name: label("参数名称", "Parameter name"), exact: true });
      await parameterName.fill("endpoint"); await parameterName.press("Enter");
      await row("endpoint").getByRole("textbox", { name: label("参数说明", "Parameter description"), exact: true }).fill("可选服务地址 / optional endpoint");
      const endpointFlag = (text: string) =>
        row("endpoint").locator(".parameter-editor-flag").filter({ hasText: text });
      await endpointFlag(label("必填参数", "Required parameter"))
        .locator('[data-slot="checkbox-control"]')
        .click();
      await endpointFlag(label("高级参数", "Advanced parameters"))
        .locator('[data-slot="checkbox-control"]')
        .click();
      await row("endpoint").getByRole("textbox", { name: label("默认值", "Default value"), exact: false }).fill("https://new.example/v1");
      await row("endpoint").locator(".parameter-constraints .content-disclosure-trigger button").click();
      await row("endpoint").getByRole("textbox", { name: label("枚举选项", "Enum options"), exact: false }).fill("https://new.example/v1\nhttps://other.example/v1");
      const chooseSelectOption = async (trigger: import("@playwright/test").Locator, option: string) => {
        await trigger.evaluate(node => node.scrollIntoView({ block: "center", inline: "nearest" }));
        await waitForStablePaint(page);
        await trigger.click();
        const popover = page.locator('[data-slot="select-popover"]:visible');
        await expect(popover).toBeVisible();
        await popover.getByRole("option", { name: option, exact: true }).click();
      };
      await chooseSelectOption(row("temperature").locator('.library-select [data-slot="select-trigger"]').first(), "integer");
      await row("temperature").getByRole("textbox", { name: label("默认值", "Default value"), exact: false }).fill("2");
      await row("temperature").locator(".parameter-constraints .content-disclosure-trigger button").click();
      await row("temperature").getByRole("textbox", { name: label("最大值", "Maximum"), exact: false }).fill("10");
      await chooseSelectOption(row("enabled").locator('.library-select [data-slot="select-trigger"]').last(), "true");
      await row("labels").getByRole("tab", { name: label("JSON 编辑", "JSON editor"), exact: true }).click();
      await row("labels").getByRole("textbox", { name: label("默认值", "Default value"), exact: false }).fill('["prod"]');
      await row("labels").locator(".parameter-constraints .content-disclosure-trigger button").click();
      await row("labels").getByRole("textbox", { name: label("最小项数", "Minimum items"), exact: false }).fill("1");
      await row("settings").getByRole("tab", { name: label("JSON 编辑", "JSON editor"), exact: true }).click();
      await row("settings").getByRole("textbox", { name: label("默认值", "Default value"), exact: false }).fill('{"nested":{"enabled":false}}');
      await appendParameter(parameterList, "parameter_1");
      await row("parameter_1").getByRole("textbox", { name: label("参数说明", "Parameter description"), exact: true }).fill("Temporary");
      await expect(header("parameter_1").locator(".field-list-drag-handle")).toHaveCount(1);
      await expect(header("settings").locator(".field-list-drag-handle")).toHaveCount(1);
      await header("parameter_1").getByRole("button", { name: label("删除参数", "Delete parameter"), exact: true }).click();
      await expect(row("parameter_1")).toHaveCount(0);
      const jsonButton = dialog.getByRole("button", { name: label("编辑参数 JSON", "Edit parameter JSON"), exact: true });
      await jsonButton.click();
      const json = dialog.locator("textarea.code-editor, .code-editor textarea").first();
      const values = JSON.parse(await json.inputValue());
      values[0].extension = { preserved: true };
      await json.fill("{");
      await dialog.getByRole("button", { name: label("使用参数表单", "Use parameter form"), exact: true }).click();
      await expect(json).toHaveValue("{");
      await json.fill(JSON.stringify(values));
      await dialog.getByRole("button", { name: label("使用参数表单", "Use parameter form"), exact: true }).click();
      const selectedFlag = row("endpoint").locator('.parameter-editor-flag:has(input:checked)').first();
      await selectedFlag.scrollIntoViewIfNeeded();
      await expect(selectedFlag.locator('[data-slot="checkbox-control"]')).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await expect(selectedFlag.locator('[data-slot="checkbox-indicator"]')).toHaveCSS("background-color", "rgb(10, 10, 10)");
      await expect(selectedFlag.locator("svg")).toHaveCSS("color", "rgb(250, 250, 250)");
      await expect(row("endpoint").locator('.parameter-editor-flag:not(:has(input:checked)) [data-slot="checkbox-indicator"]').first()).toHaveCSS("border-top-color", "rgb(115, 115, 115)");
      await expect(selectedFlag).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await header("endpoint")
        .getByRole("button", { name: label("编辑: 参数名称", "Edit: Parameter name"), exact: true })
        .click();
      const endpoint = header("endpoint").getByRole("textbox", { name: label("参数名称", "Parameter name"), exact: true });
      await endpoint.click();
      await endpoint.press("Tab");
      await page.keyboard.press("Shift+Tab");
      await expect(endpoint).toBeFocused();
      await waitForStablePaint(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      if (process.env.PARAMETER_EDITOR_EVIDENCE) {
        await fs.mkdir(process.env.PARAMETER_EDITOR_EVIDENCE, { recursive: true });
        await page.screenshot({ path: `${process.env.PARAMETER_EDITOR_EVIDENCE}/${language}-${width}-deep-editor.png` });
      }
      await editorStage(dialog, "advanced");
      await dialog.getByRole("button", { name: label("另存模板版本", "Save template revision"), exact: true }).click();
      await expect.poll(() => writes.length).toBe(1);
      expect(writes[0]).toMatchObject({ version: "3", manifest: { config: { base_url: "{{endpoint}}" } }, parameters: [
        { name: "name", type: "string", required: true },
        { name: "endpoint", description: "可选服务地址 / optional endpoint", required: false, advanced: true, default: "https://new.example/v1", options: ["https://new.example/v1", "https://other.example/v1"], extension: { preserved: true } },
        { name: "temperature", type: "integer", default: 2, minimum: 0, maximum: 10 },
        { name: "enabled", type: "boolean", default: true },
        { name: "labels", type: "string-list", default: ["prod"], min_items: 1 },
        { name: "settings", type: "object", default: { nested: { enabled: false } } }
      ] });
      expect(original.parameters).toEqual(definitions);
      await expect(page).toHaveURL(/openai-compatible-chat%403$/);
      await page.goto("/solution-templates/openai-compatible-chat%402");
      await expect(dialog.getByRole("heading", { name: en ? "Edit solution template" : "编辑方案模板", exact: true })).toBeVisible({ timeout: 15_000 });
      await editorStage(dialog, "parameters");
      await expect(row("base_url").getByRole("textbox", { name: label("默认值", "Default value"), exact: false })).toHaveValue("https://old.example/v1");
    });
  }
}

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 960, 375, 320]) {
    test(`required solution instance name ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await mockWorkspace(page, true, { language });
      const en = language === "en";
      const writes: Record<string, unknown>[] = [];
      await page.route("**/api/v1/solution-templates", route => route.fulfill({ json: { items: [
        { id: "openai-compatible-chat", version: "1", name: "OpenAI Compatible Chat", source: "builtin", manifest: { provider: "openai-compatible" }, parameters: [
          { name: "base_url", description: "API base URL", type: "string", required: true, default: "https://api.example.com/v1" },
          { name: "name", description: "Legacy name", type: "string", required: false, advanced: true, default: "legacy-default" }
        ] },
        { id: "http-alternate", version: "1", name: "HTTP alternate", source: "user", manifest: { provider: "http" }, parameters: [
          { name: "url", description: "URL", type: "string", required: true, default: "https://example.test" }
        ] }
      ] } }));
      await page.route("**/api/v1/solution-templates/*/instantiate*", async route => {
        const body = route.request().postDataJSON();
        writes.push(body);
        return route.fulfill({ status: 201, json: { id: "sol-1", name: body.parameters.name, version: "1", task_id: task.id, solution_template_id: "openai-compatible-chat", solution_template_version: "1", resolved_parameters: body.parameters, manifest: { name: body.parameters.name } } });
      });
      await page.goto("/solutions");
      await page.getByRole("button", { name: en ? "Create Solution" : "创建方案", exact: true }).click();
      const dialog = routedEditor(page);
      const name = dialog.getByRole("textbox", {
        name: en ? "Solution instance name" : "方案实例名称",
        exact: true
      });
      await expect(name).toBeVisible();
      await expect(name).toHaveAttribute("required", "");
      await expect(name).toBeEmpty();
      const create = dialog.getByRole("button", { name: en ? "Create Solution" : "创建方案", exact: true });
      await expect(create).toHaveCount(0);
      await dialog.getByRole("button", { name: en ? "Next" : "下一步", exact: true }).click();
      await expect(name).toBeFocused();
      await name.fill("   ");
      await dialog.getByRole("button", { name: en ? "Next" : "下一步", exact: true }).click();
      await expect(name).toBeFocused();
      await name.fill("命名测试 A");
      await name.click();
      await page.keyboard.press("Tab");
      await page.keyboard.press("Shift+Tab");
      await expect(name).toBeFocused();
      await expect(dialog.getByRole("button", { name: en ? "Next" : "下一步", exact: true })).toBeEnabled();
      for (const option of ["HTTP alternate", "OpenAI Compatible Chat"]) {
        await dialog.locator('.library-combobox [data-slot="combobox-trigger"]').first().click();
        await page.getByRole("option", { name: new RegExp(option) }).click();
        await expect(name).toHaveValue("命名测试 A");
      }
      await editorStage(dialog, "parameters");
      const json = dialog.locator("textarea.code-editor, .code-editor textarea");
      await dialog.locator(".content-disclosure").filter({ hasText: en ? "Use JSON parameters directly" : "直接使用 JSON 参数" }).locator(".content-disclosure-trigger button").click();
      await json.fill(JSON.stringify({ base_url: "https://api.example.com/v1" }));
      await expect(create).toBeDisabled();
      await expect(
        dialog.locator(".inline-error").filter({ visible: true })
      ).toContainText(en ? "Solution instance name" : "方案实例名称");
      await json.fill(JSON.stringify({ name: 7, base_url: "https://api.example.com/v1" }));
      await expect(create).toBeDisabled();
      await json.fill(JSON.stringify({ name: "命名测试 JSON", base_url: "https://api.example.com/v1" }));
      const hiddenName = dialog.locator('[data-editor-section="basics"] input').first();
      await expect(hiddenName).toHaveValue("命名测试 JSON");
      await create.click();
      await expect.poll(() => writes.length).toBe(1);
      expect((writes[0].parameters as Record<string, unknown>).name).toBe("命名测试 JSON");
      await page.goto("/solutions/sol-1");
      await expect(dialog.getByRole("heading", { name: en ? "Edit solution" : "编辑方案", exact: true })).toBeVisible();
      await expect(name).toHaveValue("分类服务");
      await editorStage(dialog, "parameters");
      await dialog.getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑", exact: true }).click();
      const editJSON = dialog.locator("textarea.code-editor, .code-editor textarea");
      const originalParameters = JSON.parse(await editJSON.inputValue());
      delete originalParameters.name;
      await editJSON.fill(JSON.stringify(originalParameters));
      const save = dialog.getByRole("button", { name: en ? "Save solution revision" : "另存方案修订", exact: true });
      await save.click();
      await expect(
        dialog.locator(".inline-error").filter({ visible: true })
      ).toContainText(en ? "Solution instance name" : "方案实例名称");
      await name.fill("分类服务");
      await editorStage(dialog, "parameters");
      await dialog.getByRole("tab", { name: en ? "Visual editor" : "可视化编辑", exact: true }).click();
      await editorStage(dialog, "basics");
      await name.fill("  ");
      await dialog.getByRole("button", { name: en ? "Next" : "下一步", exact: true }).click();
      await expect(
        dialog.locator(".inline-error").filter({ visible: true })
      ).toContainText(en ? "Solution instance name" : "方案实例名称");
      expect(writes).toHaveLength(1);
      await name.fill("方案修订 B");
      await name.click();
      await waitForStablePaint(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      if (process.env.INSTANCE_NAME_EVIDENCE) {
        await fs.mkdir(process.env.INSTANCE_NAME_EVIDENCE, { recursive: true });
        await page.screenshot({ path: `${process.env.INSTANCE_NAME_EVIDENCE}/${language}-${width}-solution-edit.png` });
      }
      await editorStage(dialog, "parameters");
      await save.click();
      await expect.poll(() => writes.length).toBe(2);
      expect((writes[1].parameters as Record<string, unknown>).name).toBe("方案修订 B");
    });

    test(`required template instance name ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await mockWorkspace(page, true, { language });
      const en = language === "en";
      const writes: Record<string, unknown>[] = [];
      await page.route("**/api/v1/solution-templates", async route => {
        if (route.request().method() === "POST") writes.push(route.request().postDataJSON());
        return route.fallback();
      });
      await page.goto("/solution-templates/openai-compatible-chat%401");
      const dialog = routedEditor(page);
      const first = dialog.locator('[data-builtin-parameter="name"]');
      await expect(first).toHaveAttribute("data-state", "open");
      await expect(first).toContainText(en ? "Required" : "必填");
      await expect(dialog.getByRole("heading", { name: en ? "Edit solution template" : "编辑方案模板", exact: true })).toBeVisible();
      await expect(first).toContainText("name");
      await expect(dialog.getByRole("textbox", { name: en ? "Unique ID" : "唯一 ID", exact: true })).toHaveCount(0);
      await editorStage(dialog, "parameters");
      await dialog.getByRole("button", { name: en ? "Edit parameter JSON" : "编辑参数 JSON", exact: true }).click();
      expect(JSON.parse(await dialog.locator("textarea.code-editor, .code-editor textarea").first().inputValue()).some((parameter: { name: string }) => parameter.name === "name")).toBe(false);
      await editorStage(dialog, "advanced");
      await dialog.getByRole("button", { name: en ? "Save template revision" : "另存模板版本", exact: true }).click();
      await expect.poll(() => writes.length).toBe(1);
      const parameters = writes[0].parameters as Record<string, unknown>[];
      expect(writes[0].id).toBe("openai-compatible-chat");
      expect(parameters[0]).toMatchObject({ name: "name", type: "string", required: true });
      expect(parameters.filter(parameter => parameter.name === "name")).toHaveLength(1);
      expect((writes[0].manifest as Record<string, unknown>).name).toBe("{{name}}");
      await page.goto("/solution-templates");
      await page.getByRole("button", { name: en ? "Create template" : "创建模板", exact: true }).click();
      await expect(dialog.locator('[data-builtin-parameter="name"]')).toHaveAttribute("data-state", "open");
      await expect(dialog.getByRole("textbox", { name: en ? "Unique ID" : "唯一 ID", exact: true })).toHaveCount(0);
      await dialog.getByRole("textbox", { name: en ? "Name" : "名称", exact: true }).fill("Template title");
      await editorStage(dialog, "advanced");
      await dialog.getByRole("button", { name: en ? "Save template" : "保存模板", exact: true }).click();
      await expect.poll(() => writes.length).toBe(2);
      expect(writes[1]).not.toHaveProperty("id");
      expect((writes[1].parameters as Record<string, unknown>[])[0]).toMatchObject({ name: "name", type: "string", required: true });
      expect((writes[1].manifest as Record<string, unknown>).name).toBe("{{name}}");
      await expect(page).toHaveURL(/\/solution-templates\/template-\d+%401$/);
      await waitForStablePaint(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      if (process.env.INSTANCE_NAME_EVIDENCE) {
        await fs.mkdir(process.env.INSTANCE_NAME_EVIDENCE, { recursive: true });
        await page.screenshot({ path: `${process.env.INSTANCE_NAME_EVIDENCE}/${language}-${width}-template.png` });
      }
    });
  }
}

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 375, 320]) {
    for (const kind of ["datasets", "tasks", "solutions", "plans", "solution-templates", "evaluation-templates"] as const) {
      test(`resource deletion ${kind} ${language} ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await mockWorkspace(page, true, { language });
        const en = language === "en";
        const ids = { datasets: "data-1", tasks: task.id, solutions: "sol-1", plans: "plan-1", "solution-templates": "openai-compatible-chat", "evaluation-templates": "classification-evaluation" };
        const resource = { kind, id: ids[kind], ...(kind.endsWith("templates") ? { version: "1" } : {}) };
        let previewCount = 0, applyCount = 0;
        let release: (() => void) | undefined;
        let fail = true;
        await page.route("**/api/v1/resource-deletions/*", async route => {
          const payload = route.request().postDataJSON();
          expect(payload.resource).toEqual(resource);
          const json = (body: unknown, status = 200) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
          if (route.request().url().endsWith("/plan")) {
            previewCount++;
            return json({ resource, name: "Delete target", target_hash: "target", affected_plan_count: 12, affected_plans: Array.from({ length: 12 }, (_, i) => ({ id: `affected-plan-${i}-${"long-id-".repeat(8)}`, name: `Affected plan ${i + 1} 中文名称`, version: "2", configuration_hash: "hash", reasons: [kind === "solution-templates" ? "solution_template" : "task"] })), historical_run_count: 3, active_run_count: 1, fingerprint: `preview-${previewCount}` });
          }
          applyCount++;
          expect(payload.confirmed).toBe(true);
          expect(payload.fingerprint).toBe(`preview-${previewCount}`);
          if (fail) return json({ error: { code: "deletion_preview_stale", message: "changed" } }, 409);
          await new Promise<void>(resolve => { release = resolve; });
          return json({ kind, resource_id: resource.id, version: resource.version, fingerprint: payload.fingerprint, deleted_at: "2026-10-16T00:00:00Z" });
        });
        await page.goto(`/${kind}/${resource.id}${resource.version ? `?version=${resource.version}` : ""}`);
        const drawer = routedEditor(page);
        const trigger = drawer.getByRole("button", { name: en ? "Delete" : "删除", exact: true });
        await trigger.click();
        const popup = page.getByRole("alertdialog");
        await expect(popup).toBeVisible();
        await expect(popup.getByText("Affected plan 1 中文名称 · v2", { exact: true })).toBeVisible();
        const cancel = popup.getByRole("button", { name: en ? "Cancel" : "取消", exact: true });
        const confirm = popup.getByRole("button", { name: en ? "Confirm deletion" : "确认删除", exact: true });
        await expect(cancel).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(confirm).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(cancel).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(popup).not.toBeVisible();
        await expect(trigger).toBeFocused();
        expect(applyCount).toBe(0);
        await trigger.click();
        await expect(confirm).toBeEnabled();
        await confirm.click();
        await expect(popup.locator(".inline-error")).toBeVisible();
        await expect(confirm).toBeDisabled();
        await popup.getByRole("button", { name: en ? "Check impact again" : "重新检查影响", exact: true }).click();
        await expect(confirm).toBeEnabled();
        fail = false;
        await confirm.hover();
        await waitForStablePaint(page);
        await expectReadableText(confirm);
        await confirm.click();
        await expect.poll(() => Boolean(release)).toBe(true);
        await expect(cancel).toBeDisabled();
        await page.keyboard.press("Escape");
        await expect(popup).toBeVisible();
        await waitForStablePaint(page);
        const overflow = await popup.evaluate(el => [el, ...el.querySelectorAll("*")].filter(node => node.scrollWidth > node.clientWidth + 1).map(node => ({ tag: node.tagName, className: node.className, client: node.clientWidth, scroll: node.scrollWidth })));
        expect(overflow).toEqual([]);
        await expect(popup).toHaveCSS("background-color", "rgb(255, 255, 255)");
        await expect(cancel).toBeInViewport();
        await expect(confirm).toBeInViewport();
        if (process.env.DELETION_EVIDENCE) {
          await fs.mkdir(process.env.DELETION_EVIDENCE, { recursive: true });
          await page.screenshot({ path: `${process.env.DELETION_EVIDENCE}/${language}-${width}-${kind}.png` });
        }
        release!();
        await expect(popup).not.toBeVisible();
        await expect(page).toHaveURL(new RegExp(`/${kind}$`));
        expect(applyCount).toBe(2);
      });
    }
  }
}

test("resource deletion cancellation restores focus to the editor action", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await mockWorkspace(page, true);
  await page.route("**/api/v1/resource-deletions/plan", route => route.fulfill({ json: {
    resource: { kind: "datasets", id: "data-1" }, affected_plans: [], affected_plan_count: 0,
    historical_run_count: 0, active_run_count: 0, fingerprint: "empty"
  } }));
  await page.goto("/datasets/data-1");
  const trigger = page.getByRole("button", { name: "删除", exact: true });
  const popup = page.getByRole("alertdialog");
  for (const action of ["escape", "cancel"] as const) {
    await trigger.click();
    await expect(popup).toContainText("没有评测计划引用此要素。");
    if (action === "escape") await page.keyboard.press("Escape");
    else await popup.getByRole("button", { name: "取消", exact: true }).click();
    await expect(popup).not.toBeVisible();
    await expect(trigger).toBeFocused();
  }
});

test("successful resource deletion moves focus from the routed editor to the catalog heading", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/resource-deletions/*", route => {
    if (route.request().url().endsWith("/plan")) {
      return route.fulfill({ json: {
        resource: { kind: "tasks", id: task.id },
        affected_plans: [],
        affected_plan_count: 0,
        historical_run_count: 0,
        active_run_count: 0,
        fingerprint: "task-delete"
      } });
    }
    return route.fulfill({ json: {} });
  });
  await page.goto(`/tasks/${task.id}`);
  await page.getByRole("button", { name: "删除", exact: true }).click();
  const popup = page.getByRole("alertdialog");
  await expect(popup.getByRole("button", { name: "确认删除", exact: true })).toBeEnabled();
  await popup.getByRole("button", { name: "确认删除", exact: true }).click();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.locator("main h1")).toBeFocused();
});

test("resource deletion preview failure empty impact and route isolation", async ({ page }) => {
  await mockWorkspace(page, true);
  let fail = true, applying = false;
  let applyCount = 0;
  let release: (() => void) | undefined;
  await page.route("**/api/v1/resource-deletions/*", async route => {
    if (route.request().url().endsWith("/plan")) {
      return route.fulfill({ status: fail ? 500 : 200, contentType: "application/json", body: JSON.stringify(fail ? { error: { message: "preview failed" } } : { resource: { kind: "datasets", id: "data-1" }, affected_plans: [], affected_plan_count: 0, historical_run_count: 0, active_run_count: 0, fingerprint: "new" }) });
    }
    applyCount++;
    applying = true;
    await new Promise<void>(resolve => { release = resolve; });
    return route.fulfill({ json: {} });
  });
  await page.goto("/datasets/data-1");
  await page.getByRole("button", { name: "删除", exact: true }).click();
  const popup = page.getByRole("alertdialog");
  await expect(popup.locator(".inline-error")).toContainText("preview failed");
  await expect(popup.getByRole("button", { name: "确认删除", exact: true })).toBeDisabled();
  fail = false;
  await popup.getByRole("button", { name: "重新检查影响", exact: true }).click();
  await expect(popup).toContainText("没有评测计划引用此要素。");
  await popup.getByRole("button", { name: "确认删除", exact: true }).click();
  await expect.poll(() => applying).toBe(true);
  await page.evaluate(() => { window.history.pushState({}, "", "/tasks"); window.dispatchEvent(new PopStateEvent("popstate")); });
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(popup).not.toBeVisible();
  release!();
  await expect(page.locator("h1")).toContainText("任务");
  await expect(page).toHaveURL(/\/tasks$/);
  expect(applyCount).toBe(1);
});

test("deleted plan dependency explains disabled execution", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/plans/plan-1/availability", route => route.fulfill({ json: { executable: false, blockers: [{ kind: "solution-templates", id: "openai-compatible-chat", version: "1" }] } }));
  await page.goto("/plans/plan-1");
  await routedEditor(page).getByRole("tab", { name: "执行与结果", exact: true }).click();
  await expect(page.locator(".plan-deleted-resource-notice")).toContainText("openai-compatible-chat");
  await expect(page.getByRole("button", { name: "执行计划", exact: true })).toBeDisabled();
});

test("resource deletion loading cancellation and failed apply stay recoverable", async ({ page }) => {
  await mockWorkspace(page, true);
  let release: (() => void) | undefined;
  let first = true;
  let applyCount = 0;
  await page.route("**/api/v1/resource-deletions/*", async route => {
    if (route.request().url().endsWith("/plan")) {
      if (first) { first = false; await new Promise<void>(resolve => { release = resolve; }); }
      return route.fulfill({ json: { resource: { kind: "tasks", id: task.id }, affected_plans: [], affected_plan_count: 0, historical_run_count: 0, active_run_count: 0, fingerprint: "fresh" } });
    }
    applyCount++;
    return route.fulfill({ status: 500, json: { error: { message: "temporary commit failure" } } });
  });
  await page.goto(`/tasks/${task.id}`);
  const trigger = page.getByRole("button", { name: "删除", exact: true });
  await trigger.click();
  const popup = page.getByRole("alertdialog");
  await expect(popup.getByRole("status")).toContainText("正在检查");
  await expect(popup.getByRole("button", { name: "确认删除", exact: true })).toBeDisabled();
  await popup.getByRole("button", { name: "取消", exact: true }).click();
  await expect(popup).not.toBeVisible();
  release!();
  await trigger.click();
  await expect(popup.getByRole("button", { name: "确认删除", exact: true })).toBeEnabled();
  await popup.getByRole("button", { name: "确认删除", exact: true }).click();
  await expect(popup.locator(".inline-error")).toContainText("temporary commit failure");
  await expect(popup.getByRole("button", { name: "确认删除", exact: true })).toBeEnabled();
  await popup.getByRole("button", { name: "取消", exact: true }).click();
  await expect(trigger).toBeVisible();
  expect(applyCount).toBe(1);
});

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 375, 320]) {
    for (const kind of ["datasets", "solutions", "plans", "solution-templates"] as const) {
      test(`routed editor editing ${kind} ${language} ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 1000 });
        await mockWorkspace(page, true, { language });
        const en = language === "en";
        const date = "2026-10-16T00:00:00Z";
        const parameters = { base_url: "https://api.example.com/v1", temperature: 0, enabled: false, nested: { labels: ["a", "b"] } };
        const editedParameters = { ...parameters, name: "Editable solution", base_url: "https://revised.example.com/v1" };
        const template = { id: "openai-compatible-chat", version: "1", name: "Editable template", description: "Original description", parameters: [{ name: "base_url", description: "Endpoint", type: "string", required: true }], manifest: { provider: "openai-compatible", config: { options: { streaming: false, temperature: 0 } } }, source: "user", content_hash: "original", created_at: date };
        const plan = { id: "plan-1", name: "Editable plan", version: "1", task_id: task.id, task_version: "1", dataset_version_id: "version-1", candidate_solution_ids: ["sol-1"], solution_revisions: [{ solution_id: "sol-1", version: "7" }], evaluation_bindings: [{ template_id: "classification-evaluation", template_version: "1", parameters: { strict: false }, metrics: [{ name: "accuracy", enabled: true }] }], slices: [{ field: "category", values: ["holdout"], holdout: true }], repetitions: 2, random_seed: 0, execution_policy: { concurrency: 2, retry_limit: 0, custom: { enabled: false } }, decision_policy: { version: "decision-policy/v1" }, configuration_hash: "original", created_at: date };
        const originals: Record<string, Record<string, unknown>> = {
          datasets: { id: "data-1", name: "Editable dataset", description: "Original description", created_at: date, updated_at: date },
          solutions: { id: "sol-1", name: "Editable solution", version: "7", task_id: task.id, task_version: "1", solution_template_id: template.id, solution_template_version: "1", provider: "openai-compatible", resolved_parameters: parameters, manifest: { config: parameters }, created_at: date },
          plans: plan,
          "solution-templates": template
        };
        const original = structuredClone(originals[kind]);
        const records = [structuredClone(original)];
        const writes: Record<string, unknown>[] = [];
        let fail = true;
        let release: (() => void) | undefined;
        await page.route("**/api/v1/**", async route => {
          const url = new URL(route.request().url());
          const path = url.pathname;
          const collection = `/api/v1/${kind}`;
          if (kind === "plans" && path === "/api/v1/solutions") return route.fulfill({ json: { items: [originals.solutions] } });
          const instantiate = kind === "solutions" && path.endsWith("/solution-templates/openai-compatible-chat/instantiate");
          if (instantiate || ((path === collection || path.startsWith(`${collection}/`)) && ["POST", "PUT"].includes(route.request().method()))) {
            const payload = route.request().postDataJSON();
            writes.push(payload);
            if (fail) return route.fulfill({ status: 409, json: { error: { message: "save conflict" } } });
            await new Promise<void>(resolve => { release = resolve; });
            const created = { ...original, ...payload, ...(kind === "solutions" ? { resolved_parameters: payload.parameters } : {}), id: kind === "datasets" || kind === "solution-templates" ? original.id : `${original.id}-revised` };
            if (kind === "datasets") records[0] = created; else records.push(created);
            return route.fulfill({ status: kind === "datasets" ? 200 : 201, json: created });
          }
          if (path === collection) return route.fulfill({ json: { items: records } });
          if (path.startsWith(`${collection}/`) && !/\/(versions|executions|availability)$/.test(path)) {
            return route.fulfill({ json: records.find(item => item.id === decodeURIComponent(path.split("/").at(-1)!) && (!url.searchParams.has("version") || item.version === url.searchParams.get("version"))) ?? original });
          }
          return route.fallback();
        });
        const key = kind === "solution-templates" ? `${original.id}%401` : original.id;
        await page.goto(`/${kind}/${key}`);
        const dialog = routedEditor(page);
        const labels = {
          datasets: [en ? "Edit dataset" : "编辑数据集", en ? "Save dataset" : "保存数据集"],
          solutions: [en ? "Edit solution" : "编辑方案", en ? "Save solution revision" : "另存方案修订"],
          plans: [en ? "Edit benchmark plan" : "编辑评测计划", en ? "Save plan revision" : "另存计划修订"],
          "solution-templates": [en ? "Edit solution template" : "编辑方案模板", en ? "Save template revision" : "另存模板版本"]
        }[kind];
        await expect(dialog.getByRole("heading", { name: labels[0], exact: true })).toBeVisible();
        await waitForStablePaint(page);
        const titleBox = await dialog.locator("[data-page-heading]").boundingBox();
        const firstInputBox = await dialog.locator('[data-slot="input"]:visible').first().boundingBox();
        if (kind === "datasets" || kind === "plans") {
          const panelBox = await dialog
            .locator(
              '.configuration-workspace [data-slot="persistent-tab-panel"]:not([hidden])'
            )
            .boundingBox();
          expect(firstInputBox!.x).toBeGreaterThanOrEqual(panelBox!.x);
          expect(firstInputBox!.x + firstInputBox!.width).toBeLessThanOrEqual(panelBox!.x + panelBox!.width);
        } else {
          expect(Math.abs(firstInputBox!.x - titleBox!.x)).toBeLessThanOrEqual(1);
        }
        if (kind === "datasets") {
          const description = dialog.getByRole("textbox", { name: en ? "Description" : "说明", exact: true });
          await description.click();
          await description.press("Tab");
          await page.keyboard.press("Shift+Tab");
          await expect(description).toBeFocused();
          const fieldBox = await description.boundingBox();
          const actionsBox = await dialog.locator(".sheet-actions").boundingBox();
          expect(fieldBox!.y + fieldBox!.height).toBeLessThanOrEqual(actionsBox!.y);
          expect(actionsBox!.y + actionsBox!.height).toBeLessThanOrEqual(
            (await page.locator("body").evaluate(() => document.documentElement.scrollHeight)) + 1
          );
        }
        await dialog.getByRole("button", { name: en ? "Cancel" : "取消", exact: true }).click();
        expect(writes).toHaveLength(0);
        await page.goto(`/${kind}/${key}`);
        await expect(dialog.getByRole("heading", { name: labels[0], exact: true })).toBeVisible();
        if (kind === "solutions") {
          await editorStage(dialog, "parameters");
          await dialog.getByRole("textbox", { name: /^base_url/ }).fill(editedParameters.base_url);
          await dialog.getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑", exact: true }).click();
        }
        if (kind === "plans") {
          await editorStage(dialog, "plan-solutions");
          await dialog.getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑", exact: true }).click();
          expect(JSON.parse(await dialog.locator("textarea.code-editor, .code-editor textarea").inputValue())).toMatchObject({ solution_revisions: plan.solution_revisions });
          await editorStage(dialog, "plan-evaluations");
          expect(JSON.parse(await dialog.locator("textarea.code-editor, .code-editor textarea").inputValue())).toMatchObject({ evaluation_bindings: plan.evaluation_bindings });
          await editorStage(dialog, "plan-execution");
        }
        if (kind === "solution-templates") {
          await editorStage(dialog, "advanced");
          await dialog.locator('[data-editor-section="advanced"]').getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑", exact: true }).click();
        }
        const field = kind === "datasets" ? dialog.getByRole("textbox", { name: en ? "Name" : "名称", exact: true }) : dialog.locator("textarea.code-editor, .code-editor textarea").last();
        const initialValue = await field.inputValue();
        const conflictValue = kind === "datasets" ? "Revised dataset"
          : kind === "solutions" ? initialValue
          : kind === "plans" ? JSON.stringify({ ...JSON.parse(initialValue), random_seed: 1 }, null, 2)
          : JSON.stringify({ ...JSON.parse(initialValue), name: "Conflict template" }, null, 2);
        if (kind === "datasets") expect(initialValue).toBe(original.name);
        if (kind === "solutions") expect(JSON.parse(initialValue)).toEqual(editedParameters);
        if (kind === "solution-templates") expect(JSON.parse(initialValue)).toEqual({ ...template.manifest, name: "{{name}}" });
        if (kind === "plans") {
          expect(JSON.parse(initialValue)).toMatchObject({ slices: plan.slices, execution_policy: plan.execution_policy, random_seed: 0 });
        }
        const save = dialog.getByRole("button", { name: labels[1], exact: true });
        await field.fill(kind === "datasets" ? " " : "{");
        if (kind === "solutions") {
          await dialog.getByRole("tab", { name: en ? "Visual editor" : "可视化编辑", exact: true }).click();
          await expect(field).toHaveValue("{");
        }
        await save.click();
        await expect(dialog.locator(".inline-error").filter({ visible: true })).toBeVisible();
        expect(writes).toHaveLength(0);
        await field.fill(conflictValue);
        await save.click();
        await expect(
          dialog.locator(".inline-error").filter({ visible: true })
        ).toContainText("save conflict");
        await expect(field).toHaveValue(conflictValue);
        fail = false;
        await save.click();
        await expect.poll(() => Boolean(release)).toBe(true);
        await expect(field).toBeDisabled();
        await expect(dialog.getByRole("button", { name: en ? "Cancel" : "取消", exact: true })).toBeDisabled();
        await page.keyboard.press("Escape");
        await expect(dialog).toBeVisible();
        await save.scrollIntoViewIfNeeded();
        await waitForStablePaint(page);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
        await expect(save).toBeInViewport();
        if (process.env.UNIFIED_EDIT_EVIDENCE) {
          await fs.mkdir(process.env.UNIFIED_EDIT_EVIDENCE, { recursive: true });
          await page.screenshot({ path: `${process.env.UNIFIED_EDIT_EVIDENCE}/${language}-${width}-${kind}.png` });
        }
        release!();
        await expect(dialog.getByRole("heading", { name: labels[0], exact: true })).toBeVisible();
        expect(writes).toHaveLength(2);
        if (kind === "solutions") expect(writes[1]).toEqual({ task_id: task.id, task_version: "1", parameters: editedParameters });
        if (kind === "plans") expect(writes[1]).toMatchObject({ solution_revisions: plan.solution_revisions, evaluation_bindings: plan.evaluation_bindings, slices: plan.slices, execution_policy: plan.execution_policy, random_seed: 1 });
        if (kind === "solution-templates") expect(writes[1]).toMatchObject({ parameters: [{ name: "name", type: "string", required: true }, ...template.parameters], manifest: { ...template.manifest, name: "{{name}}" }, version: "2" });
        if (kind !== "datasets") expect(records[0]).toEqual(original);
        await page.reload();
        await expect(routedEditor(page).getByRole("heading", { name: labels[0], exact: true })).toBeVisible();
      });
    }
  }
}

for (const entry of [
  { path: "/datasets", key: "data-1", name: "分类回归集", edit: "编辑数据集", save: "保存数据集", response: { id: "data-1", name: "Late dataset", description: "" } },
  { path: "/solutions", key: "sol-1", name: "分类服务", edit: "编辑方案", save: "另存方案修订", response: { id: "sol-late", name: "Late solution" } },
  { path: "/plans", key: "plan-1", name: "分类服务对比", edit: "编辑评测计划", save: "另存计划修订", response: { id: "plan-late", name: "Late plan" } },
  { path: "/solution-templates", key: "openai-compatible-chat%401", name: "OpenAI 兼容对话", edit: "编辑方案模板", save: "另存模板版本", response: { id: "openai-compatible-chat", version: "late", name: "Late template" } }
]) {
  test(`late edit response preserves current route ${entry.path}`, async ({ page }) => {
    await mockWorkspace(page, true);
    let release: (() => void) | undefined;
    await page.route("**/api/v1/**", async route => {
      if (["PUT", "POST"].includes(route.request().method())) {
        await new Promise<void>(resolve => { release = resolve; });
        return route.fulfill({ status: 200, json: entry.response });
      }
      return route.fallback();
    });
    await page.goto(entry.path);
    await page.getByRole("button", { name: `编辑 ${entry.name}`, exact: true }).click();
    const dialog = routedEditor(page);
    await expect(dialog.getByRole("heading", { name: entry.edit, exact: true })).toBeVisible();
    await dialog.getByRole("textbox", { name: entry.path === "/solutions" ? "方案实例名称" : "名称", exact: true }).first().fill(`变更 ${entry.name}`);
    if (entry.path !== "/datasets") await editorStage(dialog, "last");
    await dialog.getByRole("button", { name: entry.save, exact: true }).click();
    await expect.poll(() => Boolean(release)).toBe(true);
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`${entry.path}$`));
    release!();
    await expect(dialog).toHaveCount(0);
    await waitForStablePaint(page);
    await expect(page).toHaveURL(new RegExp(`${entry.path}$`));
    await page.goForward();
    await expect(page).toHaveURL(new RegExp(`${entry.key}$`));
    await expect(dialog.getByRole("heading", { name: entry.edit, exact: true })).toBeVisible();
  });
}

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 375, 320]) {
    test(`edits immutable resources in routed editors ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await mockWorkspace(page, true, { language });
      const en = language === "en";
      const original = {
        ...task,
        input_schema: {
          type: "object", additionalProperties: false, required: ["text"],
          properties: {
            text: { type: "string", minLength: 1 },
            options: { type: "object", properties: { labels: { type: "array", items: { enum: ["positive", "negative"] } } } }
          }
        }
      };
      const tasks: Record<string, unknown>[] = [original];
      const taskPosts: Record<string, unknown>[] = [];
      let releaseTask: (() => void) | undefined;
      let rejectTask = true;
      await page.route("**/api/v1/tasks**", async route => {
        if (route.request().method() === "POST") {
          const payload = route.request().postDataJSON();
          taskPosts.push(payload);
          if (rejectTask) return route.fulfill({ status: 409, json: { error: { message: "duplicate Task revision" } } });
          await new Promise<void>(resolve => { releaseTask = resolve; });
          const created = { ...payload, id: `task-generated-${language}-${width}`, kind: payload.task_kind };
          tasks.push(created);
          return route.fulfill({ status: 201, json: created });
        }
        const path = new URL(route.request().url()).pathname;
        return route.fulfill({ json: path.endsWith("/tasks") ? { items: tasks } : tasks.find(item => item.id === decodeURIComponent(path.split("/").at(-1)!)) });
      });
      await page.goto("/tasks/text-classification");
      let dialog = routedEditor(page);
      const editTask = en ? "Edit Task" : "编辑 Task";
      await expect(dialog.getByRole("heading", { name: editTask, exact: true })).toBeVisible();
      await expect(dialog.getByRole("textbox", { name: en ? "Name" : "名称", exact: true })).toHaveValue(original.name);
      await editorStage(dialog, "contract");
      await dialog.getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑", exact: true }).click();
      const editor = dialog.locator("textarea.code-editor, .code-editor textarea");
      expect(JSON.parse(await editor.inputValue()).input_schema).toEqual(original.input_schema);
      await editorStage(dialog, "basics");
      await dialog.getByRole("textbox", { name: en ? "Name" : "名称", exact: true }).fill("discarded draft");
      await dialog.getByRole("button", { name: en ? "Cancel" : "取消", exact: true }).click();
      expect(taskPosts).toHaveLength(0);
      await page.goto("/tasks/text-classification");
      await expect(dialog.getByRole("heading", { name: editTask, exact: true })).toBeVisible();
      await expect(dialog.getByRole("textbox", { name: en ? "Name" : "名称", exact: true })).toHaveValue(original.name);
      await editorStage(dialog, "contract");
      await dialog.getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑", exact: true }).click();
      await editor.fill("{");
      const saveTask = dialog.getByRole("button", { name: en ? "Save Task revision" : "另存 Task 修订", exact: true });
      await saveTask.click();
      await expect(dialog.locator(".inline-error").filter({ visible: true })).toBeVisible();
      expect(taskPosts).toHaveLength(0);
      await expect(editor).toHaveValue("{");
      const contract = { input_schema: original.input_schema, output_schema: { ...original.output_schema, description: "duplicate guard" }, reference_schema: original.reference_schema, asset_schema: original.asset_schema };
      await editor.fill(JSON.stringify(contract, null, 2));
      await saveTask.click();
      await expect(
        dialog.locator(".inline-error").filter({ visible: true })
      ).toContainText("duplicate Task revision");
      expect(JSON.parse(await editor.inputValue())).toEqual(contract);
      rejectTask = false;
      await saveTask.click();
      await expect.poll(() => Boolean(releaseTask)).toBe(true);
      await expect(dialog.getByRole("button", { name: en ? "Cancel" : "取消", exact: true })).toBeDisabled();
      await expect(editor).toBeDisabled();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeVisible();
      releaseTask!();
      await expect(page).toHaveURL(new RegExp(`task-generated-${language}-${width}$`));
      expect(taskPosts.at(-1)).toMatchObject(contract);
      expect(taskPosts.at(-1)).not.toHaveProperty("id");
      expect(taskPosts.at(-1)).not.toHaveProperty("metric_config");
      expect(tasks[0]).toEqual(original);
      await page.reload();
      await expect(routedEditor(page).getByRole("heading", { name: editTask, exact: true })).toBeVisible();

      let evaluationPost: Record<string, unknown> | undefined;
      page.on("request", request => { if (request.method() === "POST" && request.url().endsWith("/evaluation-templates")) evaluationPost = request.postDataJSON(); });
      await page.goto("/evaluation-templates/classification-evaluation%401");
      dialog = routedEditor(page);
      await expect(dialog.getByRole("heading", { name: en ? "Edit evaluation template" : "编辑评测模板", exact: true })).toBeVisible();
      await expect(dialog.getByRole("textbox", { name: en ? "Version" : "版本", exact: true })).toHaveValue("2");
      await expect(dialog.getByRole("textbox", { name: en ? "Name" : "名称", exact: true })).toHaveValue("分类评测");
      await editorStage(dialog, "metrics");
      const metricName = dialog.getByRole("button", {
        name: en ? "Edit: Metric name" : "编辑: 指标名称",
        exact: true
      });
      await expect(metricName).toBeVisible();
      await metricName.click();
      await expect(
        dialog.getByRole("textbox", {
          name: en ? "Metric name" : "指标名称",
          exact: true
        })
      ).toHaveValue("accuracy");
      await page.keyboard.press("Escape");
      const version = dialog.getByRole("textbox", { name: en ? "Version" : "版本", exact: true });
      const saveTemplate = dialog.getByRole("button", { name: en ? "Save new version" : "保存新版本", exact: true });
      await editorStage(dialog, "basics");
      await version.fill("1");
      await editorStage(dialog, "advanced");
      await saveTemplate.click();
      await expect(dialog.locator(".inline-error").filter({ visible: true })).toBeVisible();
      expect(evaluationPost).toBeUndefined();
      await editorStage(dialog, "basics");
      await version.fill("2");
      await dialog.getByRole("textbox", { name: en ? "Name" : "名称", exact: true }).fill("分类评测 v2");
      await editorStage(dialog, "advanced");
      await saveTemplate.scrollIntoViewIfNeeded();
      await waitForStablePaint(page);
      await expect(saveTemplate).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      if (process.env.DRAWER_EDIT_EVIDENCE) {
        await fs.mkdir(process.env.DRAWER_EDIT_EVIDENCE, { recursive: true });
        await page.screenshot({ path: `${process.env.DRAWER_EDIT_EVIDENCE}/${language}-${width}-template-edit.png` });
      }
      await saveTemplate.click();
      await expect(page).toHaveURL(/classification-evaluation%402$/);
      expect(evaluationPost).toMatchObject({ id: "classification-evaluation", version: "2", metrics: [expect.objectContaining({ name: "accuracy", version: "1", description: "准确率" })] });
      for (const key of ["source", "content_hash", "created_at"]) expect(evaluationPost).not.toHaveProperty(key);
      await page.reload();
      const reloaded = routedEditor(page);
      await expect(reloaded.getByRole("heading", { name: en ? "Edit evaluation template" : "编辑评测模板", exact: true })).toBeVisible();
      await expect(reloaded.getByRole("textbox", { name: en ? "Version" : "版本", exact: true })).toHaveValue("3");
    });
  }
}

for (const method of ["python-plugin", "human-review"] as const) {
  test(`preserves complete ${method} definitions when revising in a routed editor`, async ({ page }) => {
    await mockWorkspace(page, true);
    const metric = { name: "quality", version: "2", description: "Quality metric", direction: "higher", scope: "aggregate", aggregation: "mean", unit: "score", evaluator: { kind: "exact-match", output_path: "output" } };
    const definition = {
      id: "custom-evaluation", version: "v1", name: "Custom evaluation", description: "Keep all fields", method_kind: method, reference_policy: "optional",
      metrics: [metric], parameters: [{ name: "mode", type: "string", required: true, default: "strict", enum: ["strict", "lenient"], description: "Comparison mode" }],
      required_input_paths: ["input.text"], required_reference_paths: ["reference.output"],
      ...(method === "python-plugin" ? { plugin: { artifact_id: "metric-artifact", entrypoint: "score:evaluate", dependencies: ["numpy==2.0.0"], runtime_image: "python:3.12", network_allowlist: [], timeout_seconds: 30, memory_mb: 256, cpus: 1 } } : { human_review: { review_mode: "label-annotation", reviewers_per_case: 2, require_adjudication: true, visibility: "input-only", output_schema: { type: "object", properties: { label: { enum: ["positive", "negative"] } }, required: ["label"] }, publish_mapping: { "reference.output": "label" } } }),
      source: "user", content_hash: "sha256:original", created_at: "2026-10-16T00:00:00Z"
    };
    const definitions = [definition];
    let posted: Record<string, unknown> | undefined;
    let fail = true;
    await page.route("**/api/v1/evaluation-templates**", async route => {
      if (route.request().method() === "POST") {
        posted = route.request().postDataJSON();
        if (fail) return route.fulfill({ status: 409, json: { error: { message: "duplicate evaluation revision" } } });
        const created = { ...definition, ...posted, content_hash: "sha256:new" };
        definitions.push(created);
        return route.fulfill({ status: 201, json: created });
      }
      return route.fulfill({ json: { items: definitions } });
    });
    await page.goto("/evaluation-templates/custom-evaluation%40v1");
    const dialog = routedEditor(page);
    await expect(dialog.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
    const version = dialog.getByRole("textbox", { name: "版本", exact: true });
    await expect(version).toHaveValue("v1-revision");
    const name = dialog.getByRole("textbox", { name: "名称", exact: true });
    await name.fill("Revised evaluation");
    await editorStage(dialog, "metrics");
    const metricEditor = await openAdvancedMetricJSON(dialog);
    expect(JSON.parse(await metricEditor.inputValue())).toEqual([metric]);
    await metricEditor.fill("{");
    await expect(metricEditor).toHaveValue("{");
    await expect(dialog.locator(".inline-error").filter({ visible: true })).toBeVisible();
    await expect(dialog.locator(".template-metric-list")).toHaveCount(0);
    const revisedMetric = { ...metric, unit: "ratio", evaluator: { ...metric.evaluator, output_path: "label" } };
    await metricEditor.fill(JSON.stringify([revisedMetric], null, 2));
    await expect(dialog.locator(".template-metric-list")).toHaveCount(1);
    const save = dialog.getByRole("button", { name: "保存新版本", exact: true });
    await editorStage(dialog, "advanced");
    await save.click();
    await expect(
      dialog.locator(".inline-error").filter({ visible: true })
    ).toContainText("duplicate evaluation revision");
    await editorStage(dialog, "basics");
    await expect(name).toHaveValue("Revised evaluation");
    await editorStage(dialog, "advanced");
    fail = false;
    await save.click();
    await expect(page).toHaveURL(/custom-evaluation%40v1-revision$/);
    const { source: _source, content_hash: _hash, created_at: _created, ...expected } = definition;
    expect(posted).toEqual({ ...expected, metrics: [revisedMetric], name: "Revised evaluation", version: "v1-revision" });
    expect(definitions[0]).toEqual(definition);
    await page.goBack();
    await expect(dialog.locator(".resource-editor-identity")).toContainText("Custom evaluation");
    await expect(dialog.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
    await expect(name).toHaveValue("Custom evaluation");
    await dialog.getByRole("button", { name: "取消", exact: true }).click();
    await expect(dialog).not.toBeVisible();
    await expect(page).toHaveURL(/\/evaluation-templates$/);
  });
}

test("renders the actual workbench fonts in content and portals", async ({ page }) => {
  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.goto("/solution-templates");
  await expect(page.locator(".resource-data-table tbody tr").first()).toBeVisible();
  await waitForStablePaint(page);
  await page.evaluate(() => document.fonts.ready);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  async function renderedFonts(selector: string, editor = false) {
    const { root } = await cdp.send("DOM.getDocument", { depth: -1, pierce: true });
    const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector });
    expect(nodeId, selector).toBeGreaterThan(0);
    let renderedNodeId = nodeId;
    if (editor) {
      const { node } = await cdp.send("DOM.describeNode", { nodeId, depth: 2, pierce: true });
      renderedNodeId = node.shadowRoots![0].children![0].nodeId;
    }
    const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId: renderedNodeId });
    return fonts.filter(font => font.isCustomFont).map(font => font.familyName);
  }
  expect(await renderedFonts('[data-slot="sidebar-item-label"]')).toContain("MiSans VF");
  expect(
    await renderedFonts(
      '.resource-data-table thead th:nth-child(2) [data-slot="table-sort"] [data-slot="button-label"]'
    )
  ).toContain("MiSans VF");
  await page.getByRole("button", { name: "创建模板", exact: true }).click();
  await waitForStablePaint(page);
  await page.evaluate(() => document.fonts.ready);
  expect(await renderedFonts("[data-page-heading]")).toContain("MiSans VF");
  const editor = routedEditor(page);
  await editorStage(editor, "advanced");
  await editor.locator('[data-editor-section="advanced"]').getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  expect(await renderedFonts("textarea.code-editor, .code-editor textarea", true)).toContain("IBM Plex Mono");
  await editorStage(editor, "basics");
  await editor.locator(".library-select button").first().click();
  await expect(page.getByRole("listbox")).toBeVisible();
  await waitForStablePaint(page);
  await page.evaluate(() => document.fonts.ready);
  const portalFonts = await renderedFonts(
    '[role="listbox"] [data-slot="select-option-label"]'
  );
  expect(portalFonts).toContain("MiSans VF");
  expect(portalFonts.some(font => font.startsWith("Outfit"))).toBe(true);
});

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 1024, 390, 320]) {
    test(`keeps routed editor content readable and contained ${language} ${width}`, async ({ page }) => {
      await mockWorkspace(page, true, { language });
      await page.setViewportSize({ width, height: 1000 });
      await page.goto("/solution-templates/openai-compatible-chat");
      let editor = routedEditor(page);
      await editorStage(editor, "parameters");
      await waitForStablePaint(page);
      await expect(editor.locator('[data-builtin-parameter="name"]')).toBeVisible();
      const formItems = editor.locator(".parameter-form-list > .parameter-form-item");
      await expect(formItems.first()).toBeVisible();
      for (const item of await formItems.all()) {
        const geometry = await item.evaluate(el => {
          const box = el.getBoundingClientRect();
          const list = el.parentElement!.getBoundingClientRect();
          return { width: box.width, listWidth: list.width };
        });
        expect(geometry.width, "each parameter occupies a complete form row").toBeCloseTo(geometry.listWidth, 0);
      }
      await page.goto("/datasets/data-1");
      editor = routedEditor(page);
      await editor.getByRole("tab", { name: language === "en" ? "Dataset version" : "数据版本", exact: true }).click();
      const toolbar = editor.locator(".import-toolbar");
      await expect(toolbar).toBeVisible();
      await waitForStablePaint(page);
      const importGeometry = await toolbar.evaluate(el => {
        const bounds = el.getBoundingClientRect();
        const select = el.querySelector('.library-select')!.getBoundingClientRect();
        const button = el.querySelector('.primary-button')!.getBoundingClientRect();
        return {
          contained: select.left >= bounds.left && select.right <= bounds.right + 1 && button.right <= bounds.right + 1,
          gap: Math.max(button.left - select.right, button.top - select.bottom),
          fieldGap: el.nextElementSibling!.getBoundingClientRect().top - bounds.bottom
        };
      });
      expect(importGeometry.contained).toBe(true);
      expect(importGeometry.gap).toBeGreaterThanOrEqual(11);
      expect(importGeometry.fieldGap).toBeGreaterThanOrEqual(15);
      await page.goto("/tasks");
      await page.getByRole("button", { name: language === "en" ? "New Task" : "新建任务", exact: true }).first().click();
      await waitForStablePaint(page);
      editor = routedEditor(page);
      await editorStage(editor, "contract");
      for (const row of await editor.locator(".schema-row").all()) {
        expect(await row.evaluate(el => {
          const box = el.getBoundingClientRect();
          return Array.from(el.children).every(child => {
            const control = child.getBoundingClientRect();
            return control.width === 0 || (control.left >= box.left && control.right <= box.right + 1);
          });
        }), "schema controls remain inside the row").toBe(true);
      }
      await editorStage(editor, "basics");
      const headerGap = await editor.evaluate(el => {
        const description = el.querySelector(".page-header")!.getBoundingClientRect();
        const firstField = el.querySelector('.sheet-form [data-slot="field-label"]')!.getBoundingClientRect();
        return firstField.top - description.bottom;
      });
      expect(headerGap).toBeGreaterThanOrEqual(16);
      await page.goto("/plans");
      await expect(page.locator(".loading-state")).toHaveCount(0);
      await page.locator(".page-header-actions button").first().click();
      await waitForStablePaint(page);
      editor = routedEditor(page);
      for (const select of await editor.locator(".form-grid .library-select:visible").all()) {
        expect(await select.evaluate(el => {
          const control = el.getBoundingClientRect();
        const field = el.closest('[data-slot="field-label"]')!.getBoundingClientRect();
          return control.left >= field.left && control.right <= field.right + 1;
        }), "plan dropdown respects the field column").toBe(true);
      }
      await page.goto("/solutions");
      await page.locator(".page-header-actions button").first().click();
      editor = routedEditor(page);
      await editor
        .getByRole("textbox", {
          name: language === "en" ? "Solution instance name" : "方案实例名称",
          exact: true
        })
        .fill("QA name");
      await editorStage(editor, "parameters");
      await editor.locator(".parameter-grid input").first().fill("");
      const parameterError = editor.locator(".workbench-field-error");
      await expect(parameterError).toBeVisible();
      await expect(parameterError).toHaveCSS("opacity", "1");
      expect((await parameterError.boundingBox())!.height, "required parameter feedback has visible height").toBeGreaterThan(0);
      if (process.env.SB_VISUAL_AUDIT === "1") {
        await page.screenshot({ path: test.info().outputPath(`contained-fields-${language}-${width}.png`) });
      }
    });
  }
}

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 1024]) {
    test(`centers shared table header content ${language} ${width}`, async ({ page }) => {
      test.setTimeout(60000);
      await mockWorkspace(page, true, { language });
      await page.setViewportSize({ width, height: 1000 });
      for (const path of ["solution-templates", "evaluation-templates", "datasets", "tasks", "solutions", "plans", "runs"]) {
        await page.goto(`/${path}`);
        await expect(page.locator(".resource-data-table tbody tr").first()).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        for (const header of await page.locator(".resource-data-table thead th:visible").all()) {
          const geometry = await header.evaluate((el) => {
            const box = el.getBoundingClientRect();
            const checkbox = el.querySelector('[data-slot="checkbox-control"]');
            const sort = el.querySelector<HTMLElement>('[data-slot="table-sort"]');
            if (sort) {
              const sortBox = sort.getBoundingClientRect();
              const label = sort.querySelector('[data-slot="button-label"]');
              const textBoxes: DOMRect[] = [];
              if (label) {
                const walker = document.createTreeWalker(
                  label,
                  NodeFilter.SHOW_TEXT,
                  {
                    acceptNode(node) {
                      if (!node.textContent?.trim()) {
                        return NodeFilter.FILTER_REJECT;
                      }
                      let parent = node.parentElement;
                      while (parent && parent !== label) {
                        if ((parent as HTMLElement).hidden) {
                          return NodeFilter.FILTER_REJECT;
                        }
                        parent = parent.parentElement;
                      }
                      return NodeFilter.FILTER_ACCEPT;
                    }
                  }
                );
                for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                  const range = document.createRange();
                  range.selectNodeContents(node);
                  textBoxes.push(range.getBoundingClientRect());
                }
              }
              if (textBoxes.length === 0) {
                const range = document.createRange();
                range.selectNodeContents(label ?? sort);
                textBoxes.push(range.getBoundingClientRect());
              }
              const textBox = textBoxes.reduce(
                (combined, current) => ({
                  top: Math.min(combined.top, current.top),
                  right: Math.max(combined.right, current.right),
                  bottom: Math.max(combined.bottom, current.bottom),
                  left: Math.min(combined.left, current.left)
                }),
                { top: Infinity, right: -Infinity, bottom: -Infinity, left: Infinity }
              );
              const icon = sort.querySelector("svg");
              const iconBox = icon?.getBoundingClientRect();
              return {
                kind: "sort" as const,
                text: el.textContent,
                sortCount: el.querySelectorAll('[data-slot="table-sort"]').length,
                iconCount: sort.querySelectorAll("svg").length,
                controlInsideHeader:
                  sortBox.top >= box.top - 1 &&
                  sortBox.bottom <= box.bottom + 1 &&
                  sortBox.left >= box.left - 1 &&
                  sortBox.right <= box.right + 1,
                controlCenterOffset: Math.abs(
                  sortBox.top + sortBox.height / 2 - box.top - box.height / 2
                ),
                textIconGap: iconBox ? iconBox.left - textBox.right : null,
                textIconCenterOffset: iconBox
                  ? Math.abs(
                      textBox.top +
                        (textBox.bottom - textBox.top) / 2 -
                        iconBox.top -
                        iconBox.height / 2
                    )
                  : null
              };
            }
            const content = checkbox?.getBoundingClientRect() ?? (() => {
              const range = document.createRange();
              range.selectNodeContents(el);
              return range.getBoundingClientRect();
            })();
            return {
              kind: checkbox ? "checkbox" as const : "text" as const,
              text: el.textContent,
              centerOffset: Math.abs(content.top + content.height / 2 - box.top - box.height / 2)
            };
          });
          if (geometry.kind === "sort") {
            expect(geometry.sortCount, `${path} ${geometry.text} sort count`).toBe(1);
            expect(geometry.iconCount, `${path} ${geometry.text} sort icon count`).toBe(1);
            expect(geometry.controlInsideHeader, `${path} ${geometry.text} control bounds`).toBe(true);
            expect(geometry.controlCenterOffset, `${path} ${geometry.text} vertical center`).toBeLessThanOrEqual(4);
            expect(geometry.textIconGap, `${path} ${geometry.text} icon placement`).toBeGreaterThanOrEqual(-0.5);
            expect(geometry.textIconCenterOffset, `${path} ${geometry.text} text/icon center`).toBeLessThanOrEqual(1);
          } else if (geometry.text.trim()) {
            expect(geometry.centerOffset, `${path} ${geometry.text} center`).toBeLessThanOrEqual(2);
          }
        }
        const selectAll = page.locator('.resource-data-table thead input[type="checkbox"]').first();
        if (await selectAll.count()) {
          const control = page.locator('.resource-data-table thead [data-slot="checkbox-control"]').first();
          await control.click();
          await expect(selectAll).toBeChecked();
          await expect(page.locator('.resource-data-table tbody input[type="checkbox"]').first()).toBeChecked();
          await control.click();
          await expect(page.locator('.resource-data-table tbody input[type="checkbox"]').first()).not.toBeChecked();
        }
        if (process.env.SB_VISUAL_AUDIT === "1") {
          await page.screenshot({ path: test.info().outputPath(`header-${language}-${width}-${path.replaceAll("/", "-")}.png`) });
        }
      }
    });
  }
}

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 1024, 390, 320]) {
    test(`workbench content insets and toolbar geometry ${language} ${width}`, async ({ page }) => {
      test.setTimeout(60000);
      await mockWorkspace(page, true, { language });
      await page.setViewportSize({ width, height: 1000 });
      const inset = width > 860 ? 24 : 16;
      for (const path of ["overview", "solution-templates", "evaluation-templates", "datasets", "tasks", "solutions", "plans", "runs"]) {
        await page.goto(`/${path}`);
        await expect(page.locator(".loading-state")).toHaveCount(0);
        const toolbar = await page.locator(".app-toolbar").boundingBox();
        const main = await page.locator(".app-main").boundingBox();
        expect(toolbar!.width, `${path} toolbar spans main`).toBeCloseTo(main!.width, 0);
        expect(toolbar!.height, `${path} toolbar remains one row`).toBeLessThanOrEqual(64.5);
        if (path === "overview") {
          await expect(page.locator(".workbench-section").first()).toBeVisible();
          for (const section of await page.locator(".workbench-section").all()) {
            const geometry = await section.evaluate((el) => {
              const box = el.getBoundingClientRect();
              const body = el.querySelector(".workbench-section-body")!;
              const content = body.firstElementChild!.getBoundingClientRect();
              return { left: content.left - box.left, right: box.right - content.right, bottom: box.bottom - content.bottom };
            });
            expect(geometry.left, `${path} content left inset`).toBeGreaterThanOrEqual(inset - 1);
            expect(geometry.right, `${path} content right inset`).toBeGreaterThanOrEqual(inset - 1);
            expect(geometry.bottom, `${path} content bottom inset`).toBeGreaterThanOrEqual(inset - 1);
          }
          await waitForStablePaint(page);
          const workflow = await page.locator(".overview-workflow").boundingBox();
          const recent = await page.locator(".overview-recent").boundingBox();
          const gap = recent!.y - workflow!.y - workflow!.height;
          expect(gap).toBeGreaterThanOrEqual(20);
          expect(gap).toBeLessThanOrEqual(24);
        } else {
          const catalog = page.locator(".table-catalog");
          await expect(catalog).toBeVisible();
          await expect(catalog.locator(":scope > .resource-data-table")).toHaveCount(1);
          await expect(catalog.locator(".workbench-section")).toHaveCount(0);
          await expect(catalog.locator(".resource-table-shell")).toHaveCount(0);
          await expect(catalog.locator("h2")).toHaveCount(0);
          const search = page
            .locator('.resource-data-table [data-slot="table-toolbar-actions"]')
            .first();
          if (await search.count()) {
            const searchBox = await search.boundingBox();
            const catalogBox = await catalog.boundingBox();
            expect(searchBox!.x - catalogBox!.x, `${path} search inset`).toBeGreaterThanOrEqual(0);
          }
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        if (process.env.SB_VISUAL_AUDIT === "1") {
          await page.screenshot({ path: test.info().outputPath(`${language}-${width}-${path}.png`), fullPage: true });
        }
      }
    });
  }
}

test("renders metric authoring through independent bubbles without table search", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/tasks");
  await page.getByRole("button", { name: "新建任务", exact: true }).first().click();
  await waitForStablePaint(page);
  await waitForStablePaint(page);
  const fields = routedEditor(page).locator('.form-grid > [data-slot="field"]');
  const alignment = await fields.evaluateAll(entries =>
    entries.slice(0, 2).map(field => {
      const label = field.querySelector<HTMLElement>('[data-slot="field-label"]')!;
      const control = field.querySelector<HTMLElement>(
        'input, textarea, [data-slot="select-trigger"], [data-slot="combobox-input"]'
      )!;
      const labelBox = label.getBoundingClientRect();
      const controlBox = control.getBoundingClientRect();
      return {
        labelTop: labelBox.top,
        labelBottom: labelBox.bottom,
        controlTop: controlBox.top,
        controlHeight: controlBox.height
      };
    })
  );
  expect(alignment[0]!.labelTop - alignment[1]!.labelTop).toBeCloseTo(0, 0);
  expect(alignment[0]!.controlTop - alignment[1]!.controlTop).toBeCloseTo(0, 0);
  expect(alignment[0]!.controlHeight - alignment[1]!.controlHeight).toBeCloseTo(0, 0);
  for (const entry of alignment) {
    expect(entry.controlTop).toBeGreaterThanOrEqual(entry.labelBottom);
  }
  await page.keyboard.press("Escape");
  await page.goto("/evaluation-templates");
  await page.getByRole("button", { name: "添加评测模板", exact: true }).click();
  await waitForStablePaint(page);
  const editor = routedEditor(page);
  await editorStage(editor, "metrics");
  const list = editor.locator(".template-metric-list");
  await expect(list).toHaveAttribute("role", "group");
  await appendTemplateMetric(list, "quality");
  await expect(templateMetricBubble(editor, 1)).toContainText("quality");
  await expect(list.locator(':scope > .template-metric-bubble')).not.toHaveCount(0);
  await expect(list.locator(':scope > table, :scope > [data-slot="table"], :scope > [data-slot="table-head"], :scope > [data-slot="search-field-trigger"], :scope > [data-slot="table-filter-trigger"]')).toHaveCount(0);
});
test("keeps one plan title with metadata and execution action", async ({ page }) => {
  await mockWorkspace(page, true);
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/plans/plan-1");
    const dialog = routedEditor(page);
    await expect(dialog.getByRole("heading", { name: "编辑评测计划", exact: true })).toHaveCount(1);
    await expect(dialog.locator(".resource-editor-identity")).toContainText("分类服务对比");
    await dialog.getByRole("tab", { name: "执行与结果", exact: true }).click();
    await expect(dialog.locator(".embedded-plan-actions").getByText("v1", { exact: true })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "执行计划", exact: true })).toBeVisible();
    await waitForStablePaint(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (process.env.SB_VISUAL_AUDIT === "1") {
      await page.screenshot({ path: test.info().outputPath(`${width}-single-plan-title.png`) });
    }
  }
});

test("hardening follows resource cursors and opens independent deep links", async ({ page }) => {
  await mockWorkspace(page);
  let followed = false;
  await page.route("**/api/v1/tasks**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith("/outside-page")) return route.fulfill({ json: { ...task, id: "outside-page", name: "独立深链任务" } });
    if (url.searchParams.get("cursor")) {
      followed = true;
      return route.fulfill({ json: { items: [{ ...task, id: "second-page", name: "第二页任务" }] } });
    }
    return route.fulfill({ json: { items: [task], next_cursor: "page/+2" } });
  });
  await page.goto("/tasks");
  await expect(page.getByText("第二页任务", { exact: true })).toBeVisible();
  expect(followed).toBe(true);
  await page.goto("/tasks/outside-page");
  await expect(routedEditor(page).getByRole("textbox", { name: "名称", exact: true })).toHaveValue("独立深链任务");
});

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 375, 320]) {
    test(`hardening decision evidence ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 960 });
      await mockWorkspace(page, true, { language });
      await page.route("**/api/v1/plans/plan-1/executions**", (route) => route.fulfill({ json: { items: [{ id: "execution-1", plan_id: "plan-1", status: "succeeded", item_count: 1, created_at: "2026-10-12T00:00:00Z" }] } }));
      await page.route("**/api/v1/plan-executions/execution-1/matrix**", (route) => route.fulfill({ json: { items: [] } }));
      await page.route("**/api/v1/plan-executions/execution-1/decision-report", (route) => route.fulfill({ json: { report: {
        recommendation: { status: "ineligible", reason: "no candidate satisfies all required constraints" },
        candidates: [{ run_id: "run-1", solution_id: "sol-1", eligible: false, pareto: true, eligibility_reasons: ["minimum successful samples: got 1, require 10"], success_rate: 0.9, cost_per_success_usd: 0.004, latency_p95_ms: 25, confidence_intervals: [{ metric_name: "accuracy", available: false, reason: "insufficient_sample", confidence: 0.95 }, { metric_name: "latency", available: true, lower: 0.1, upper: 0.9, confidence: 0.95 }] }], warnings: []
      } } }));
      await page.goto("/plans/plan-1");
      const dialog = routedEditor(page);
      const evidence = dialog.locator("section").filter({ has: page.getByRole("heading", { name: language === "en" ? "Decision evidence" : "决策证据", exact: true }) });
      await dialog.getByRole("tab", { name: language === "en" ? "Execution and results" : "执行与结果", exact: true }).click();
      await expect(evidence.getByText(language === "en" ? "Insufficient successful samples: 1 available, 10 required" : "成功样本不足：已有 1，至少需要 10").filter({ visible: true }).first()).toBeVisible();
      await expect(evidence.getByText(language === "en" ? "Insufficient samples" : "样本不足", { exact: false }).filter({ visible: true }).first()).toBeVisible();
      await expect(evidence.getByText("Pareto", { exact: false }).filter({ visible: true }).first()).toBeVisible();
      await expect(evidence.getByText("0.100–0.900", { exact: false }).filter({ visible: true }).first()).toBeVisible();
      await evidence.scrollIntoViewIfNeeded();
      await waitForStablePaint(page);
      const candidate = evidence.locator(".resource-data-table tbody tr").first();
      await expect(candidate).toHaveCSS("opacity", "1");
      await expect(candidate).toHaveCSS("transform", "none");
      await candidate.hover();
      await waitForStablePaint(page);
      const hoverText = await expectReadableText(candidate);
      expect(hoverText.some(entry => entry.className?.includes("resource-name-button-label"))).toBe(true);
      if (width === 1440) {
        expect(hoverText.some(entry => entry.text.includes("Pareto"))).toBe(true);
      }
      await page.screenshot({ path: `../../acceptance/evidence/web-hover-contrast-repair/decision-${language}-${width}.png`, fullPage: true });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      if (width <= 375) {
        const summary = evidence.locator(".resource-mobile-summary");
        await expect(summary).toHaveCSS("white-space", "normal");
        expect(await summary.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
        const content = summary.locator(":scope > span");
        for (const item of await content.all()) {
          expect(await item.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
        }
      }
      await page.screenshot({ path: `../../acceptance/evidence/hardening-decision-${language}-${width}.png`, fullPage: true });
      await evidence.getByRole("button", { name: /分类服务/ }).click();
      await expect(page).toHaveURL(/\/runs\/run-1$/);
    });
  }
}

test("hardening decision empty and failed states remain distinguishable", async ({ page }) => {
  await mockWorkspace(page,true);
  await page.route("**/api/v1/plans/plan-1/executions**",(route)=>route.fulfill({json:{items:[{id:"execution-empty",status:"succeeded",created_at:"2026-10-12T00:00:00Z"}]}}));
  await page.route("**/api/v1/plan-executions/execution-empty/decision-report",(route)=>route.fulfill({json:{report:{candidates:[],warnings:[]}}}));
  await page.goto("/plans/plan-1");
  const planEditor = routedEditor(page);
  const evidence=planEditor.locator("section").filter({has:page.getByRole("heading",{name:"决策证据",exact:true})});
  await planEditor.getByRole("tab", { name: "执行与结果", exact: true }).click();
  await expect(evidence.getByText("没有候选证据")).toBeVisible();
  await expect(evidence.getByText("NaN")).toHaveCount(0);
  await page.route("**/api/v1/plan-executions/execution-empty/decision-report",(route)=>route.fulfill({status:503,json:{error:{code:"unavailable",message:"Decision unavailable"}}}));
  await page.reload();
  await routedEditor(page).getByRole("tab", { name: "执行与结果", exact: true }).click();
  await expect(evidence.getByText(/Decision unavailable/)).toBeVisible();
});

for (const language of ["zh-CN", "en"] as const) {
  test(`classification evidence preserves configured usage metrics and business tabs ${language}`, async ({ page }) => {
    await mockWorkspace(page, true, { language });
    let includeUsageMetric = true;
    await page.route("**/api/v1/runs/run-1", (route) => route.fulfill({ json: {
      id: "run-1", task_id: "text-classification", dataset_version_id: "version-1", solution_id: "sol-1", status: "succeeded", total_cases: 1, completed_cases: 1, failed_cases: 0, created_at: "2026-10-15T00:00:00Z",
      summary: { metrics: [{ name: "accuracy", version: "1", direction: "higher", value: 1, sample_count: 1 }, ...(includeUsageMetric ? [{ name: "total_tokens", version: "metric-formula/v1:formula-1:hash", direction: "lower", value: 412, sample_count: 1 }] : [])], usage: { input_tokens: 0, output_tokens: 0, total_tokens: 0 }, cost: {} }
    } }));
    const result = { id: "result-1", case_id: "case-1", status: "succeeded", latency_ms: 100, cost_usd: 0, normalized_output: { label: "positive" }, raw_output: { choices: [{ message: { content: '{"label":"positive"}' } }] }, created_at: "2026-10-15T00:00:00Z" };
    let releaseDetail!: () => void;
    const detailGate = new Promise<void>((resolve) => { releaseDetail = resolve; });
    await page.route("**/api/v1/runs/run-1/results?*", (route) => route.fulfill({ json: { items: [result] } }));
    await page.route("**/api/v1/runs/run-1/results/result-1", async (route) => {
      await detailGate;
      await route.fulfill({ json: { result, case: { id: "case-1", external_id: "sentiment-001", input: { text: "Excellent service" }, reference_output: { label: "positive" } } } });
    });
    await page.goto("/runs/run-1");
    const tabs = page.getByRole("dialog").getByRole("tab");
    await expect(tabs).toHaveText(language === "en" ? ["Summary", "Case results"] : ["摘要", "个案结果"]);
    await expect(page.locator(".result-metric").filter({ hasText: language === "en" ? "Total tokens" : "总 Token" }).locator("strong")).toHaveText("412.000");
    await expect(page.getByText(/事件流待机|实时事件已连接|Event stream idle|Live events connected/)).toHaveCount(0);
    await page.getByRole("tab", { name: language === "en" ? "Case results" : "个案结果", exact: true }).click();
    await expect(page.locator(".case-detail")).toHaveCount(0);
    const rowButton = page.getByRole("button", { name: language === "en" ? "Case details 1" : "用例详情 1", exact: true });
    await rowButton.press("Enter");
    await expect(page.getByText(language === "en" ? "Loading case evidence" : "正在加载个案证据", { exact: true })).toBeVisible();
    releaseDetail();
    const caseDrawer = page.locator(".case-detail-drawer");
    const detail = page.locator(".case-detail");
    await expect(caseDrawer.getByRole("heading", { name: "sentiment-001" })).toBeVisible();
    const blocks = detail.locator(".detail-pair-grid > div");
    await expect(blocks).toHaveCount(4);
    await expect(blocks.nth(0).getByRole("heading", {level:3})).toHaveText(language === "en" ? "Original input" : "原始输入");
    await expect(blocks.nth(0)).toContainText('"text": "Excellent service"');
    await expect(blocks.nth(1)).toContainText('"label": "positive"');
    await expect(blocks.nth(2)).toContainText('"label": "positive"');
    await expect(blocks.nth(3)).toContainText('"choices"');
    await expect(caseDrawer.getByRole("button", { name: language === "en" ? "Close" : "关闭", exact: true })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(caseDrawer).not.toBeVisible();
    await expect(rowButton).toBeFocused();
    await expect(page.getByRole("tab", { name: language === "en" ? "Case results" : "个案结果", exact: true })).toHaveAttribute("aria-selected", "true");
    await page.route("**/api/v1/runs/run-1/results/result-1", (route) => route.fulfill({ status: 503, json: { error: { message: "Case evidence unavailable" } } }));
    await page.reload();
    await page.getByRole("tab", { name: language === "en" ? "Case results" : "个案结果", exact: true }).click();
    await rowButton.click();
    await expect(page.getByText(/Case evidence unavailable/)).toBeVisible({ timeout: 15000 });
    await expect(page.locator(".case-detail")).toHaveCount(0);
    includeUsageMetric = false;
    await page.reload();
    await expect(page.locator(".result-metric")).toHaveCount(1);
    await expect(tabs).toHaveText(language === "en" ? ["Summary", "Case results"] : ["摘要", "个案结果"]);
    await expect(page.locator(".usage-summary, .event-timeline")).toHaveCount(0);
  });
}

test("classification execution waits for completion and refreshes terminal matrix", async ({ page }) => {
  await mockWorkspace(page, true);
  let completed = false;
  let decisionRequests = 0;
  await page.route("**/api/v1/plans/plan-1/executions**", (route) => route.fulfill({ json: { items: [{ id: "execution-live", status: completed ? "succeeded" : "running", item_count: 1, created_at: "2026-10-15T00:00:00Z" }] } }));
  await page.route("**/api/v1/plan-executions/execution-live/matrix**", (route) => route.fulfill({ json: { items: [{ id: "item-1", solution_id: "sol-1", run_id: "run-1", status: completed ? "succeeded" : "queued", repetition: 0, random_seed: 42 }] } }));
  await page.route("**/api/v1/plan-executions/execution-live/decision-report", (route) => {
    decisionRequests += 1;
    return route.fulfill({ json: { report: { candidates: [], warnings: [] } } });
  });
  await page.goto("/plans/plan-1");
  await routedEditor(page).getByRole("tab", { name: "执行与结果", exact: true }).click();
  await expect(page.getByText("等待执行完成后生成决策证据", { exact: true })).toBeVisible();
  await expect(page.locator(".matrix-card")).toContainText("排队中");
  expect(decisionRequests).toBe(0);
  completed = true;
  await expect(page.locator(".matrix-card")).toContainText("已完成", { timeout: 10000 });
  await expect(page.getByText("没有候选证据", { exact: true })).toBeVisible();
  expect(decisionRequests).toBe(1);
  await expect(page.getByText("等待执行完成后生成决策证据", { exact: true })).toHaveCount(0);
});

async function waitForDrawerSettled(page: import("@playwright/test").Page) {
  await page.waitForFunction(() => {
    const dialog = document.querySelector('[role="dialog"]');
    if (!dialog) return false;
    const bounds = dialog.getBoundingClientRect();
    return Math.abs(bounds.right - window.innerWidth) <= 1 && bounds.left >= -1;
  });
}

async function waitForStablePaint(page: import("@playwright/test").Page) {
  await page.waitForFunction(() => document.getAnimations().every(animation =>
    animation.playState !== "running" || animation.effect?.getComputedTiming().iterations === Infinity
  ));
  await page.waitForFunction(
    () => document.querySelectorAll('[data-row-entrance-state="entering"]').length === 0
  );
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => resolve());
        });
      })
  );
}

async function waitForTabContentHeight(page: import("@playwright/test").Page) {
  await page.waitForFunction(() => {
    const contents = document.querySelector('[data-slot="tabs-contents"]');
    if (!contents) return true;
    return contents.clientHeight + 1 >= contents.scrollHeight;
  });
}

async function expectSelectValuesCentered(
  root: import("@playwright/test").Page | import("@playwright/test").Locator
) {
  const triggers = root.locator('[data-slot="select-trigger"]:visible');
  const count = await triggers.count();

  for (let index = 0; index < count; index += 1) {
    const metrics = await triggers.nth(index).evaluate((trigger) => {
      const value = trigger.querySelector('[data-slot="select-value"]');
      const indicator = trigger.querySelector(":scope > svg");
      if (!(value instanceof HTMLElement)) {
        return { hasValue: false };
      }
      const triggerBox = trigger.getBoundingClientRect();
      const valueBox = value.getBoundingClientRect();
      const indicatorBox = indicator?.getBoundingClientRect();
      const center = (box: DOMRect) => (box.top + box.bottom) / 2;
      return {
        hasValue: true,
        alignItems: getComputedStyle(trigger).alignItems,
        valueDisplay: getComputedStyle(value).display,
        valueOverflow: getComputedStyle(value).overflow,
        valueTextOverflow: getComputedStyle(value).textOverflow,
        centerDelta: Math.abs(center(triggerBox) - center(valueBox)),
        indicatorDelta: indicatorBox
          ? Math.abs(center(triggerBox) - center(indicatorBox))
          : 0
      };
    });

    expect(metrics.hasValue).toBe(true);
    expect(metrics.alignItems).toBe("center");
    expect(["block", "flex"]).toContain(metrics.valueDisplay);
    expect(metrics.valueOverflow).toBe("hidden");
    expect(metrics.valueTextOverflow).toBe("ellipsis");
    expect(metrics.centerDelta).toBeLessThanOrEqual(1);
    expect(metrics.indicatorDelta).toBeLessThanOrEqual(1);
  }

  const comboboxes = root.locator('[data-slot="combobox-input"]:visible');
  const comboboxCount = await comboboxes.count();
  for (let index = 0; index < comboboxCount; index += 1) {
    const metrics = await comboboxes.nth(index).evaluate((input) => {
      const surface = input.closest<HTMLElement>('[data-slot="combobox-surface"]');
      const leading = surface?.querySelector<HTMLElement>(
        '[data-slot="combobox-search-icon"]'
      );
      const trailing = surface?.querySelector<HTMLElement>(
        '[data-slot="combobox-trigger"], [data-slot="combobox-loading"]'
      );
      if (!surface) return { hasSurface: false };
      const surfaceBox = surface.getBoundingClientRect();
      const inputBox = input.getBoundingClientRect();
      const leadingBox = leading?.getBoundingClientRect();
      const trailingBox = trailing?.getBoundingClientRect();
      const center = (box: DOMRect) => (box.top + box.bottom) / 2;
      return {
        hasSurface: true,
        alignItems: getComputedStyle(surface).alignItems,
        centerDelta: Math.abs(center(surfaceBox) - center(inputBox)),
        leadingInside: leadingBox ? leadingBox.left >= surfaceBox.left - 1 : true,
        trailingInside: trailingBox ? trailingBox.right <= surfaceBox.right + 1 : true,
        leadingGap: leadingBox ? inputBox.left - leadingBox.right : null,
        trailingGap: trailingBox ? trailingBox.left - inputBox.right : null
      };
    });

    expect(metrics.hasSurface).toBe(true);
    expect(metrics.alignItems).toBe("center");
    expect(metrics.centerDelta).toBeLessThanOrEqual(1);
    expect(metrics.leadingInside).toBe(true);
    expect(metrics.trailingInside).toBe(true);
    if (metrics.leadingGap !== null) expect(metrics.leadingGap).toBeGreaterThanOrEqual(0);
    if (metrics.trailingGap !== null) expect(metrics.trailingGap).toBeGreaterThanOrEqual(0);
  }
}

function isDarkColor(color: string) {
  const values = color.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  if (values.length < 3) return false;
  return (values[0] + values[1] + values[2]) / 3 < 100;
}

async function expectQuietStructure(page: import("@playwright/test").Page) {
  const structure = await page.evaluate(() => {
    const selectors = [
      ".app-toolbar",
      ".page-header",
      ".workbench-section-header",
      ".resource-table-shell",
      ".resource-data-table thead th",
      ".resource-data-table tbody td",
      '[data-slot="sidebar-header"] [data-effect-slot="sidebar-label"]',
      "[data-slot=\"sidebar-item\"]"
    ];
    return selectors.flatMap((selector) => {
      const element = document.querySelector(selector);
      if (!element) return [];
      const style = getComputedStyle(element);
      return [
        {
          selector,
          top: style.borderTopWidth !== "0px" ? style.borderTopColor : "",
          right: style.borderRightWidth !== "0px" ? style.borderRightColor : "",
          bottom: style.borderBottomWidth !== "0px" ? style.borderBottomColor : "",
          left: style.borderLeftWidth !== "0px" ? style.borderLeftColor : ""
        }
      ];
    });
  });

  for (const boundary of structure) {
    for (const color of [boundary.top, boundary.right, boundary.bottom, boundary.left]) {
      expect(isDarkColor(color), `${boundary.selector} uses a dark structural border`).toBe(false);
    }
  }

  const resourceTable = page.locator(".resource-table-shell");
  if ((await resourceTable.count()) > 0) {
    expect(
      await resourceTable.evaluate((element) => getComputedStyle(element).borderTopWidth)
    ).toBe("0px");
  }
}

async function expectThemePalette(page: import("@playwright/test").Page) {
  const violations = await page.evaluate(() => {
    const tokenNames = [
      "--ink",
      "--ink-soft",
      "--muted",
      "--paper",
      "--surface",
      "--surface-subtle",
      "--line",
      "--line-strong",
      "--divider",
      "--accent",
      "--accent-strong",
      "--accent-soft",
      "--success",
      "--success-soft",
      "--warning",
      "--warning-soft",
      "--danger",
      "--danger-soft",
      "--sl-success",
      "--sl-success-surface",
      "--sl-warning",
      "--sl-warning-surface",
      "--sl-danger",
      "--sl-danger-surface"
    ];
    const hexRgb = (value: string) => {
      const hex = value.replace("#", "").trim();
      if (!/^[0-9a-f]{6}$/i.test(hex)) return "";
      return [
        Number.parseInt(hex.slice(0, 2), 16),
        Number.parseInt(hex.slice(2, 4), 16),
        Number.parseInt(hex.slice(4, 6), 16)
      ].join(",");
    };
    const root = getComputedStyle(document.documentElement);
    const allowedRgb = new Set(
      [
        "#0a0a0a",
        "#000000",
        "#ffffff",
        ...tokenNames.map((name) => root.getPropertyValue(name).trim())
      ]
        .filter(Boolean)
        .map(hexRgb)
    );
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    const normalizeColor = (value: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      return Array.from(context.getImageData(0, 0, 1, 1).data);
    };

    const allowed = (value: string) => {
      if (value === "transparent") return true;
      const [red, green, blue, alpha] = normalizeColor(value);
      if (alpha === 0) return true;
      const normalized = [red, green, blue];
      const neutral =
        Math.max(...normalized) - Math.min(...normalized) <= 1;
      return neutral || allowedRgb.has(normalized.join(","));
    };
    const effectiveBackground = (element: Element) => {
      let current: Element | null = element;
      while (current) {
        const background = getComputedStyle(current).backgroundColor;
        if (!allowed(background) || background !== "rgba(0, 0, 0, 0)") {
          return background;
        }
        current = current.parentElement;
      }
      return "rgb(255, 255, 255)";
    };
    return Array.from(document.querySelectorAll("body *"))
      .flatMap((element) => {
        const bounds = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        if (
          bounds.width < 1 ||
          bounds.height < 1 ||
          style.display === "none" ||
          style.visibility !== "visible" ||
          Number(style.opacity) === 0
        ) {
          return [];
        }
        const checks: Array<[string, string]> = [
          ["color", style.color],
          ["background", effectiveBackground(element)]
        ];
        if (
          style.outlineStyle !== "none" &&
          Number.parseFloat(style.outlineWidth) > 0
        ) {
          checks.push(["outline", style.outlineColor]);
        }
        for (const side of ["Top", "Right", "Bottom", "Left"]) {
          if (Number.parseFloat(style[`border${side}Width`]) > 0) {
            checks.push([
              `border${side}`,
              style[`border${side}Color`]
            ]);
          }
        }
        return checks
          .filter(([, value]) => !allowed(value))
          .map(([property, value]) => ({
            tag: element.tagName,
            cls: typeof element.className === "string" ? element.className : "",
            property,
            value
          }));
      })
      .slice(0, 20);
  });
  expect(violations).toEqual([]);
}

test("exposes the public resource workflow", async ({ page }) => {
  await mockWorkspace(page);
  await page.goto("/overview");

  await expect(page.getByRole("heading", { level: 1, name: "资源总览" })).toBeVisible();
  const sidebar = page.locator('[data-slot="sidebar"]');
  for (const [key, label] of [
    ["/solution-templates", "方案模板"],
    ["/evaluation-templates", "评测模板"],
    ["/datasets", "数据集"],
    ["/tasks", "任务"],
    ["/solutions", "方案"],
    ["/plans", "评测计划"],
    ["/runs", "运行结果"]
  ]) {
    const item = sidebar.locator(`[data-slot="sidebar-item"][data-sidebar-key="${key}"]`);
    await expect(item).toBeVisible();
    await expect(item).toContainText(label);
  }
  await expect(page.getByRole("link", { name: "Provider" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Stage Kit" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Rubric" })).toHaveCount(0);

  await sidebar.locator('[data-slot="sidebar-item"][data-sidebar-key="/solution-templates"]').click();
  await expect(page.getByText("OpenAI 兼容对话").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "创建方案" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "导入模板" })).toBeVisible();

  await sidebar.locator('[data-slot="sidebar-item"][data-sidebar-key="/evaluation-templates"]').click();
  await expect(page.getByText("分类评测").first()).toBeVisible();
  await page.getByRole("button", { name: "编辑 分类评测", exact:true }).click();
  await editorStage(routedEditor(page), "metrics");
  await expect(templateMetricBubble(routedEditor(page))).toContainText("accuracy");
});

test("browses, exports and imports a Solution template without creating a Solution", async ({ page }) => {
  await mockWorkspace(page);
  await page.goto("/solution-templates");
  await expect(page.getByRole("heading", { name: "方案模板" })).toBeVisible();
  await page.getByRole("button", { name: "编辑 OpenAI 兼容对话", exact:true }).click();
  const detailDialog = routedEditor(page);
  await expect(detailDialog.getByRole("heading", { name: "编辑方案模板" })).toBeVisible();
  await expect(page).toHaveURL(/\/solution-templates\/openai-compatible-chat%401$/);
  const dialogBox = await detailDialog.boundingBox();
  const viewport = page.viewportSize();
  expect(dialogBox).not.toBeNull();
  expect(viewport).not.toBeNull();
  expect(dialogBox!.x).toBeGreaterThanOrEqual(0);
  expect(dialogBox!.x + dialogBox!.width).toBeLessThanOrEqual(viewport!.width);
  await expect(detailDialog.locator(".page-header-actions")).toBeVisible();
  await expect(detailDialog.locator(".resource-editor-identity")).toContainText("OpenAI 兼容对话");
  await expect(detailDialog.locator('[data-slot="description-list"]')).toHaveCount(0);
  await editorStage(detailDialog, "parameters");
  const parameterRow = detailDialog.locator('[data-parameter-editor="base_url"]');
  await expect(parameterRow.getByRole("textbox", { name: "默认值", exact: false })).toHaveValue("https://api.example.com/v1");
  await expect(detailDialog.locator(".parameter-editor-list")).toBeVisible();
  if (process.env.SB_VISUAL_AUDIT === "1") {
    await waitForStablePaint(page);
    await page.screenshot({
      path: test.info().outputPath("solution-template-detail-1440.png")
    });
  }
  await page.setViewportSize({ width: 375, height: 900 });
  await waitForStablePaint(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  const advancedParameterRow = detailDialog.locator('[data-parameter-editor="temperature"]');
  await expect(advancedParameterRow.getByRole("textbox", { name: "默认值", exact: false })).toHaveValue("0");
  await expect(advancedParameterRow.getByRole("textbox", { name: "参数说明", exact: true })).toHaveValue("Sampling temperature");
  if (process.env.SB_VISUAL_AUDIT === "1") {
    await waitForStablePaint(page);
    await page.screenshot({
      path: test.info().outputPath("solution-template-detail-375.png")
    });
  }
  await editorStage(detailDialog, "advanced");
  await detailDialog.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  await expect(detailDialog.getByRole("textbox", { name: "模板清单", exact: true })).toHaveValue(/solutionbench\/v1/);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "导出 JSON" }).click();
  expect((await download).suggestedFilename()).toBe("openai-compatible-chat-1.json");

  await page.goBack();
  await expect(page).toHaveURL(/\/solution-templates$/);
  await expect(routedEditor(page)).toHaveCount(0);
  await page.getByRole("button", { name: "导入模板" }).click();
  await expect(page).toHaveURL(/\/solution-templates\/import$/);
  const dialog = routedEditor(page);
  await expect(dialog.getByRole("button", { name: "选择文件" })).toBeVisible();
  await expect(dialog.getByText("Choose File")).toHaveCount(0);
  await dialog.locator('[data-slot="file-upload-input"]').setInputFiles({
    name: "broken.json", mimeType: "application/json", buffer: Buffer.from("[]")
  });
  await expect(dialog.getByText("模板文件至少需要一个 JSON 对象")).toBeVisible();
  await dialog.getByRole("button", { name: "移除: broken.json", exact: true }).click();
  await expect(dialog.getByText("模板文件至少需要一个 JSON 对象")).toHaveCount(0);
  await dialog.locator('[data-slot="file-upload-input"]').setInputFiles({
    name: "legacy-kind.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({
      id: "legacy-kind", version: "1", name: "Legacy Kind", kind: "http", manifest: { provider: "http" }
    }))
  });
  await expect(dialog.getByText(/模板不支持顶层 kind/)).toBeVisible();
  await dialog.getByRole("button", { name: "移除: legacy-kind.json", exact: true }).click();
  await expect(dialog.getByText(/模板不支持顶层 kind/)).toHaveCount(0);
  await dialog.locator('[data-slot="file-upload-input"]').setInputFiles({
    name: "duplicate.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({
      id: "openai-compatible-chat", version: "1", name: "OpenAI Compatible Chat",
      manifest: { provider: "openai-compatible" }
    }))
  });
  await expect(dialog.getByText(/以下 ID 与版本已存在/)).toBeVisible();
  await expect(dialog.getByRole("button", { name: "导入 1 个模板" })).toBeDisabled();
  await dialog.getByRole("button", { name: "移除: duplicate.json", exact: true }).click();
  await expect(dialog.getByText(/以下 ID 与版本已存在/)).toHaveCount(0);
  await dialog.locator('[data-slot="file-upload-input"]').setInputFiles({
    name: "http-copy.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({
      id: "http-copy", version: "1", name: "HTTP Copy", description: "Reusable",
      parameters: [], manifest: {
        api_version: "solutionbench/v1", kind: "Solution", name: "http-copy",
        version: "1", provider: "http", task: { id: "placeholder", version: "1" },
        mapping: { version: "solutionbench/mapping/v1", input: { input: "case.input" }, output: { output: "output" } },
        config: { url: "https://example.com", method: "POST" }
      }
    }))
  });
  await expect(dialog.getByText("HTTP Copy")).toBeVisible();
  await dialog.getByRole("button", { name: "导入 1 个模板" }).click();
  await expect(routedEditor(page).getByRole("heading", { name: "编辑方案模板" })).toBeVisible();
  await expect(routedEditor(page).getByRole("textbox", { name: "名称", exact: true })).toHaveValue("HTTP Copy");
  await expect(page.getByRole("heading", { name: "创建方案" })).toHaveCount(0);
});

test("shows a Solution source, parameters, and fixed execution configuration", async ({
  page
}) => {
  await mockWorkspace(page, true);
  await page.goto("/solutions/sol-1");
  const dialog = routedEditor(page);

  await expect(dialog.getByRole("heading", { name: "编辑方案", exact: true })).toBeVisible();
  await dialog.getByRole("tab", { name: "固化快照", exact: true }).click();
  await expect(dialog.getByText("来源模板", { exact: true })).toBeVisible();
  await expect(dialog.getByText("OpenAI 兼容对话")).toBeVisible();
  await expect(dialog.getByText("目标任务", { exact: true })).toBeVisible();
  await expect(dialog.getByRole("tab", { name: "参数" })).toBeVisible();
  const parameterPanel = dialog.getByRole("tabpanel", { name: "参数" });
  await expect(parameterPanel.getByText("base_url", { exact: true })).toBeVisible();
  await expect(parameterPanel.getByText("https://api.example.com/v1", { exact: true })).toBeVisible();
  const parameterRow = dialog.locator(".solution-parameter-item").first();
  expect(
    (await parameterRow.evaluate((element) => getComputedStyle(element).gridTemplateColumns))
      .split(" ").length
  ).toBeGreaterThanOrEqual(2);
  await dialog.getByRole("tab", { name: "执行配置" }).click();
  await expect(dialog.locator(".solution-config-code")).toContainText("benchmark-model");
});

test("labels a legacy Solution without parameter snapshots", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/solutions", (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        items: [
          {
            id: "sol-legacy",
            name: "Legacy Solution",
            version: "1",
            task_id: "text-classification",
            task_version: "1",
            provider: "openai-compatible",
            solution_template_id: "openai-compatible-chat",
            solution_template_version: "1",
            configuration_hash: "sha256:legacy",
            manifest: {
              api_version: "solutionbench/v1",
              kind: "Solution",
              name: "Legacy Solution",
              version: "1",
              provider: "openai-compatible",
              task: {
                id: "text-classification",
                kind: "text-classification",
                version: "1"
              },
              mapping: {
                version: "solutionbench/mapping/v1",
                input: { input: "$.case.input" },
                output: { output: "$.choices[0].message.content" }
              },
              config: {
                base_url: "http://legacy.example/v1",
                model: "legacy-model"
              }
            },
            created_at: "2026-09-26T00:00:00Z"
          }
        ]
      })
    })
  );

  await page.goto("/solutions/sol-legacy");
  const dialog = routedEditor(page);
  await expect(dialog.locator(".resource-editor-identity")).toContainText("Legacy Solution");
  await dialog.getByRole("tab", { name: "固化快照", exact: true }).click();
  await dialog.getByRole("button", {name:"帮助：没有参数快照",exact:true}).click();
  await expect(page.getByRole("tooltip")).toContainText("该实例由旧数据创建，未记录模板参数；请在执行配置页签查看固化配置。");
  await page.keyboard.press("Escape");
  await dialog.getByRole("tab", { name: "执行配置" }).click();
  await expect(dialog.getByText(/legacy-model/).first()).toBeVisible();
});

test("creates a Solution template with a valid default manifest", async ({ page }) => {
  await mockWorkspace(page);
  await page.goto("/solution-templates");
  await page.getByRole("button", { name: "创建模板" }).click();
  const dialog = routedEditor(page);
  await expect(dialog.getByRole("textbox", { name: "唯一 ID" })).toHaveCount(0);
  await dialog.getByRole("textbox", { name: "名称", exact: true }).fill("Custom HTTP");
  await editorStage(dialog, "advanced");
  await dialog.getByRole("tab", {name:"JSON 编辑",exact:true}).click();
  await expect(dialog.getByRole("textbox", { name: "模板清单", exact: true })).toHaveValue(/solutionbench\/mapping\/v1/);
  await dialog.getByRole("button", { name: "保存模板" }).click();
  await expect(dialog.getByRole("heading", { name: "编辑方案模板" })).toBeVisible();
  await expect(page).toHaveURL(/\/solution-templates\/template-\d+%401$/);
  await expect(dialog.getByRole("textbox", { name: "名称", exact: true })).toHaveValue("Custom HTTP");
});

test("renders one run detail title inside the results drawer", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.goto("/runs/run-1");

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "分类服务" })).toHaveCount(1);
});

test("keeps Task detail data-only", async ({ page }) => {
  await mockWorkspace(page);
  await page.goto("/tasks/text-classification");

  const editor = routedEditor(page);
  await expect(editor.getByRole("heading", { name: "编辑 Task", exact: true })).toBeVisible();
  await editorStage(editor, "contract");
  await expect(editor.getByRole("heading", { name: "数据契约", exact: true })).toBeVisible();
  await expect(editor.getByText("参考输出结构", { exact: true })).toBeVisible();
  await expect(editor.getByText("资源附件结构", { exact: true })).toBeVisible();
  await editor.getByRole("button", { name: "帮助：参考输出结构", exact: true }).click();
  await expect(page.getByRole("tooltip")).toContainText(/实际参考输出保存在数据集中/);
  await page.keyboard.press("Escape");
  await editor.getByRole("button", { name: "帮助：资源附件结构", exact: true }).click();
  await expect(page.getByRole("tooltip").filter({ hasText: /此处不上传文件/ })).toBeVisible();
  await expect(editor.getByRole("heading", { name: "指标配置" })).toHaveCount(0);
});

test("opens and closes the resource navigation on mobile", async ({ page }) => {
  await mockWorkspace(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/overview");

  await page.getByRole("button", { name: "打开导航" }).click();
  const navigation = page.getByRole("navigation", { name: "主导航" });
  await expect(
    navigation.locator('[data-slot="sidebar-item"][data-sidebar-key="/plans"]')
  ).toContainText("评测计划");
  await navigation.locator('[data-slot="sidebar-item"][data-sidebar-key="/tasks"]').click();
  await expect(page.getByRole("heading", { level: 1, name: "任务目录" })).toBeVisible();
  await expect(page.getByRole("button", { name: "打开导航" })).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: "新建任务" }).first().click();
  const dialog = routedEditor(page);
  await expect(dialog.getByRole("heading", { name: "新建任务" })).toBeVisible();
  const taskType = dialog.locator('.library-select [data-slot="select-trigger"]').first();
  await expect(taskType).toContainText("OCR");
  await taskType.click();
  await expect(page.getByRole("listbox").getByRole("option")).toHaveCount(4);
  await page.keyboard.press("Escape");
  if (process.env.SB_VISUAL_AUDIT === "1") {
    await waitForStablePaint(page);
    await page.screenshot({
      path: test.info().outputPath("375-task-authoring-sheet.png"),
      fullPage: true
    });
  }
});

test("does not duplicate visible navigation labels in tooltips", async ({ page }) => {
  await mockWorkspace(page);
  await page.goto("/overview");

  const item = page.locator(
    '[data-slot="sidebar-item"][data-sidebar-key="/solution-templates"]'
  );
  await item.hover();
  await page.waitForTimeout(500);

  await expect(page.locator('[role="tooltip"]:visible')).toHaveCount(0);
  await expect(item).toContainText("方案模板");
});

test("keeps the desktop sidebar compact without duplicated summary content", async ({
  page
}) => {
  await mockWorkspace(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/overview");

  await expect(page.locator(".rail-status")).toHaveCount(0);
  const rail = page.locator('[data-slot="sidebar"][data-presentation="inline"]');
  const railBox = await rail.boundingBox();
  expect(railBox).not.toBeNull();
  expect(railBox!.width).toBe(224);
  await expect(rail.locator(".sidebar-brand-lockup small")).toHaveCount(0);
  await expect(rail.locator(".sidebar-brand-lockup")).toHaveCount(0);
  await expect(
    rail.locator('[data-slot="sidebar-header"] [data-effect-slot="sidebar-label"]')
  ).toHaveText("SolutionBench");
  await expect(rail.locator('[data-slot="sidebar-nav"]')).toHaveCount(1);
  await expect(rail.locator(".nav-group h2")).toHaveCount(0);
  const items = rail.locator('[data-slot="sidebar-item"][data-sidebar-key]');
  await expect(items).toHaveCount(9);
  const itemRows = await items.evaluateAll((entries) =>
    entries.map((entry) => {
      const content = entry.querySelector<HTMLElement>('[data-slot="sidebar-item-content"]') ?? entry;
      const rect = content.getBoundingClientRect();
      return { top: rect.top, height: rect.height };
    })
  );
  itemRows.forEach((row, index) => {
    expect(row.height).toBe(36);
    if (index) expect(row.top).toBeGreaterThanOrEqual(itemRows[index - 1].top + itemRows[index - 1].height);
  });
});

test("inline sidebar stays fixed while the workspace scrolls", async ({ page }) => {
  await mockWorkspace(page);
  for (const viewport of [
    { width: 1280, height: 720 },
    { width: 1440, height: 900 }
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/overview");
    await page.addStyleTag({
      content: ".workspace { min-height: 2000px !important; }"
    });

    const rail = page.locator('[data-slot="sidebar"][data-presentation="inline"]');
    const heading = page.getByRole("heading", { level: 1 }).first();
    const navigation = rail.locator('[data-slot="sidebar-nav"]');
    await expect(rail).toBeVisible();
    await expect(heading).toBeVisible();

    const railBefore = await rail.boundingBox();
    const headingBefore = await heading.boundingBox();
    expect(railBefore).not.toBeNull();
    expect(headingBefore).not.toBeNull();
    const scrollHeight = await page.evaluate(
      () => document.documentElement.scrollHeight
    );
    expect(scrollHeight).toBeGreaterThan(viewport.height + 1000);

    await page.evaluate(() =>
      window.scrollTo(0, Math.min(document.documentElement.scrollHeight - innerHeight, 600))
    );
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThanOrEqual(500);

    const railAfter = await rail.boundingBox();
    const headingAfter = await heading.boundingBox();
    expect(railAfter).not.toBeNull();
    expect(headingAfter).not.toBeNull();
    expect(Math.abs(railAfter!.y - railBefore!.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(railAfter!.height - viewport.height)).toBeLessThanOrEqual(1);
    expect(headingAfter!.y).toBeLessThan(headingBefore!.y);
    expect(
      ["auto", "scroll"].includes(
        await navigation.evaluate(element => getComputedStyle(element).overflowY)
      )
    ).toBe(true);

    if (process.env.SB_VISUAL_AUDIT === "1") {
      const evidenceDirectory = path.resolve(
        process.cwd(),
        "../../acceptance/evidence/assets/sync-latest-sltable-native-search/fixed-sidebar"
      );
      await fs.mkdir(evidenceDirectory, { recursive: true });
      await page.screenshot({
        path: path.join(
          evidenceDirectory,
          `fixed-sidebar-after-scroll-${viewport.width}x${viewport.height}.png`
        )
      });
      await fs.writeFile(
        path.join(
          evidenceDirectory,
          `fixed-sidebar-${viewport.width}x${viewport.height}.json`
        ),
        `${JSON.stringify(
          {
            viewport,
            scrollY: await page.evaluate(() => window.scrollY),
            scrollHeight,
            railBefore,
            railAfter,
            headingBefore,
            headingAfter
          },
          null,
          2
        )}\n`
      );
    }
  }
});

test("collapses desktop navigation to accessible icon tabs and remembers the choice", async ({ page }) => {
  await mockWorkspace(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/overview");

  const rail = page.locator('[data-slot="sidebar"][data-presentation="inline"]');
  const collapse = rail.locator('[data-slot="sidebar-toggle"]');
  await collapse.click();
  await expect(rail).toHaveAttribute("data-expanded", "false");
  await expect(rail).toHaveCSS("width", "56px");
  const overview = rail.locator(
    '[data-slot="sidebar-rail-item"][data-sidebar-key="/overview"]'
  );
  await overview.hover();
  const tooltipSurface = rail.locator('[data-tooltip="总览"] [role="tooltip"]');
  await expect(tooltipSurface).toHaveCSS("opacity", "1");
  await expect(tooltipSurface).toHaveCSS("background-color", "rgb(10, 10, 10)");
  await expect(tooltipSurface).toHaveCSS("color", "rgb(255, 255, 255)");
  await page.mouse.move(720, 450);
  await expect(tooltipSurface).toHaveCSS("opacity", "0");
  await expect(
    rail.locator('[data-slot="sidebar-selection-indicator"][data-visible="true"]')
  ).toHaveCount(1);
  const datasets = rail.locator(
    '[data-slot="sidebar-rail-item"][data-sidebar-key="/datasets"]'
  );
  await expect(datasets).toBeVisible();
  await datasets.click();
  await expect(page.getByRole("heading", { level: 1, name: "数据集" })).toBeVisible();
  await expect(rail).toHaveAttribute("data-expanded", "false");
  await page.reload();
  await expect(page.locator('[data-slot="sidebar"][data-presentation="inline"]')).toHaveAttribute(
    "data-expanded",
    "false"
  );
  await rail.locator('[data-slot="sidebar-toggle"]').click();
  await expect(rail).toHaveCSS("width", "224px");
  await expect(
    rail.locator(
      '[data-slot="sidebar-item"][data-sidebar-key="/datasets"] [data-slot="sidebar-item-label"]'
    )
  ).toBeVisible();
});

for (const language of ["zh-CN", "en"] as const) {
  test(`aligns sidebar branding, controls and active tabs in ${language}`, async ({ page }) => {
    await mockWorkspace(page, false, { language });
    await page.goto("/solution-templates");
    const rail = page.locator('[data-slot="sidebar"][data-presentation="inline"]');
    await page.evaluate(() => document.fonts.ready);
    await waitForStablePaint(page);
    for (const width of [1440, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(rail).toHaveCSS("width", "224px");
      const brand = await rail
        .locator('[data-slot="sidebar-header"] [data-effect-slot="sidebar-label"]')
        .boundingBox();
      const toggle = await rail.locator('[data-slot="sidebar-toggle"]').boundingBox();
      expect(brand!.x + brand!.width).toBeLessThanOrEqual(toggle!.x - 2);
      const items = rail.locator('[data-slot="sidebar-item"][data-sidebar-key]');
      await expect(items).toHaveCount(9);
      const layout = await items.evaluateAll((entries) => entries.map((entry) => {
        const content = entry.querySelector<HTMLElement>('[data-slot="sidebar-item-content"]') ?? entry;
        const rect = content.getBoundingClientRect();
        const icon = content.querySelector('[data-slot="sidebar-item-icon"]')!.getBoundingClientRect();
        return { top: rect.top, height: rect.height, icon: icon.x + icon.width / 2 };
      }));
      layout.forEach((row, index) => {
        expect(row.height).toBe(36);
        expect(Math.abs(row.icon - layout[0].icon)).toBeLessThan(1.5);
        if (index) expect(row.top).toBeGreaterThanOrEqual(layout[index - 1].top + layout[index - 1].height);
      });
      await expect(items.locator('[data-slot="sidebar-item-label"]')).toHaveCount(9);
      await expect(
        rail.locator('[data-slot="sidebar-item"][aria-current="page"]')
      ).toHaveCount(1);
      await expect(
        rail.locator('[data-slot="sidebar-selection-indicator"][data-visible="true"]')
      ).toHaveCount(1);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      expect(overflow).toBe(false);
    }
  });
}

test("keeps mobile navigation labels and touch targets after desktop collapse", async ({ page }) => {
  await mockWorkspace(page);
  await page.goto("/solution-templates");
  await page.locator('[data-slot="sidebar-toggle"]:visible').click();
  await expect(page.locator('[data-slot="sidebar"]')).toHaveCSS("width", "56px");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "打开导航" }).click();
  const rail = page.locator('[data-slot="sidebar"][data-presentation="overlay"]');
  await expect(
    rail.locator('[data-slot="sidebar-header"] [data-effect-slot="sidebar-label"]')
  ).toHaveText("SolutionBench");
  await expect(rail.locator(".sidebar-brand-lockup")).toHaveCount(0);
  for (const item of await rail.locator('[data-slot="sidebar-item"][data-sidebar-key]').all()) {
    await expect(item.locator('[data-slot="sidebar-item-label"]')).toBeVisible();
    expect((await item.locator('[data-slot="sidebar-item-content"]').boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await rail.locator('[data-slot="sidebar-item"][data-sidebar-key="/solution-templates"]').hover();
  await expect(rail.locator('[role="tooltip"]:visible')).toHaveCount(0);
  const close = rail.locator('[data-slot="sidebar-close"]');
  const hitTarget = await close.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    const hitArea = getComputedStyle(element, "::after");
    const left = Math.abs(Number.parseFloat(hitArea.left));
    const right = Math.abs(Number.parseFloat(hitArea.right));
    const top = Math.abs(Number.parseFloat(hitArea.top));
    const bottom = Math.abs(Number.parseFloat(hitArea.bottom));
    const points = [
      [bounds.left - left + 1, bounds.top + bounds.height / 2],
      [bounds.right + right - 1, bounds.top + bounds.height / 2],
      [bounds.left + bounds.width / 2, bounds.top - top + 1],
      [bounds.left + bounds.width / 2, bounds.bottom + bottom - 1]
    ];
    return {
      visualWidth: bounds.width,
      visualHeight: bounds.height,
      hitWidth: bounds.width + left + right,
      hitHeight: bounds.height + top + bottom,
      edgeHits: points.map(([x, y]) =>
        document.elementFromPoint(x, y)?.closest('[data-slot="sidebar-close"]') === element
      )
    };
  });
  expect(hitTarget.visualWidth).toBe(32);
  expect(hitTarget.visualHeight).toBe(32);
  expect(hitTarget.hitWidth).toBeGreaterThanOrEqual(44);
  expect(hitTarget.hitHeight).toBeGreaterThanOrEqual(44);
  expect(hitTarget.edgeHits).toEqual([true, true, true, true]);
  await close.click();
  await expect(page.getByRole("button", { name: "打开导航" })).toHaveAttribute("aria-expanded", "false");
});

test("defaults a new browser profile to English", async ({ page }) => {
  await mockWorkspace(page, false, { language: null });
  await page.goto("/overview");

  await expect(
    page.getByRole("heading", { level: 1, name: "Resource overview" })
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("keeps the Task authoring draft across field and JSON modes", async ({ page }) => {
  await mockWorkspace(page);
  await page.goto("/tasks");
  await page.getByRole("button", { name: "新建任务" }).first().click();
  const dialog = routedEditor(page);

  await editorStage(dialog, "contract");
  const properties = dialog.locator(
    '[data-field-list-label="完整任务数据契约.input_schema.properties"]'
  );
  await appendField(properties, "image");
  await dialog.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  const jsonEditor = dialog.locator(".sheet-form textarea.code-editor, .sheet-form .code-editor textarea");
  await expect(jsonEditor).toHaveValue(/"image"/);

  await jsonEditor.fill("{");
  await dialog.getByRole("tab", { name: "可视化编辑", exact: true }).click();
  await expect(dialog.getByRole("alert")).toHaveCount(1);
  await expect(dialog.getByRole("tabpanel", { name: "JSON 编辑", exact: true }).getByRole("alert")).toBeVisible();
  await expect(jsonEditor).toBeVisible();
  await expect(jsonEditor).toHaveValue("{");

  await jsonEditor.fill(
    JSON.stringify({
      input_schema: {
        type: "object",
        required: ["photo"],
        properties: { photo: { type: "string" } }
      },
      output_schema: {},
      reference_schema: {},
      asset_schema: {}
    })
  );
  await dialog.getByRole("tab", { name: "可视化编辑", exact: true }).click();
  await properties
    .getByRole("button", { name: "编辑: 字段名称", exact: true })
    .first()
    .click();
  await expect(
    properties.getByRole("textbox", { name: "字段名称", exact: true })
  ).toHaveValue("photo");
  await page.keyboard.press("Escape");
  await dialog.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  expect(JSON.parse(await jsonEditor.inputValue()).input_schema).toMatchObject({ required: ["photo"], properties: { photo: { type: "string" } } });
});

test("renders an explicit error for unknown detail URLs", async ({ page }) => {
  await mockWorkspace(page, true);
  for (const [path, editorHeading] of [
    ["/solution-templates/missing", "编辑方案模板"],
    ["/evaluation-templates/missing", "编辑评测模板"],
    ["/datasets/missing", "编辑数据集"]
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: editorHeading })).toBeVisible();
    await expect(page.getByRole("alert")).toContainText(/资源不存在|加载失败/);
    await expect(page.getByRole("form")).toHaveCount(0);
  }
});

test("closes direct detail routes back to their catalog", async ({ page }) => {
  test.setTimeout(60000);
  await mockWorkspace(page, true);
  for (const [path, catalog] of [
    ["/tasks/text-classification", "/tasks"],
    ["/solution-templates/openai-compatible-chat", "/solution-templates"],
    ["/evaluation-templates/classification-evaluation", "/evaluation-templates"],
    ["/plans/plan-1", "/plans"],
    ["/runs/run-1", "/runs"]
  ]) {
    await page.goto(path);
    if (catalog === "/runs") {
      await expect(page.getByRole("dialog")).toBeVisible({ timeout: 10000 });
      await page.getByRole("button", { name: "关闭" }).click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
    } else {
      await expect(routedEditor(page)).toBeVisible({ timeout: 10000 });
      await routedCatalogLink(page, catalog.slice(1)).click();
      await expect(routedEditor(page)).toHaveCount(0);
    }
    await expect(page).toHaveURL(new RegExp(`${catalog}$`));
  }
});

test("writes catalog selections to detail routes and restores them through history", async ({
  page
}) => {
  await mockWorkspace(page, true);
  const cases = [
    ["/tasks", "文本分类", "/tasks/text-classification"],
    ["/solution-templates", "OpenAI 兼容对话", "/solution-templates/openai-compatible-chat%401"],
    [
      "/evaluation-templates",
      "分类评测",
      "/evaluation-templates/classification-evaluation%401"
    ],
    ["/datasets", "分类回归集", "/datasets/data-1"],
    ["/solutions", "分类服务", "/solutions/sol-1"],
    ["/plans", "分类服务对比", "/plans/plan-1"],
    ["/runs", "分类服务", "/runs/run-1"]
  ] as const;

  for (const [catalog, label, detail] of cases) {
    await page.goto(catalog);
    await page.getByRole("button", { name: catalog === "/runs" ? `查看 ${label} 详情` : `编辑 ${label}` }).click();
    if (catalog === "/runs") {
      await expect(page.getByRole("dialog")).toBeVisible();
    } else {
      await expect(routedEditor(page)).toBeVisible();
    }
    await expect(page).toHaveURL(new RegExp(`${detail.replaceAll("/", "\\/")}$`));

    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`${catalog.replaceAll("/", "\\/")}$`));
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(routedEditor(page)).toHaveCount(0);

    await page.goForward();
    if (catalog === "/runs") {
      await expect(page.getByRole("dialog")).toBeVisible();
    } else {
      await expect(routedEditor(page)).toBeVisible();
    }
    await expect(page).toHaveURL(new RegExp(`${detail.replaceAll("/", "\\/")}$`));
  }
});

test("restores the exact template revision from its detail URL", async ({ page }) => {
  await mockWorkspace(page);
  await page.route("**/api/v1/solution-templates", (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        items: [
          {
            id: "openai-compatible-chat",
            version: "1",
            name: "OpenAI Compatible Chat v1",
            description: "Version one",
            parameters: [],
            manifest: { provider: "openai-compatible" }
          },
          {
            id: "openai-compatible-chat",
            version: "2",
            name: "OpenAI Compatible Chat v2",
            description: "Version two",
            parameters: [],
            manifest: { provider: "openai-compatible" }
          }
        ]
      })
    })
  );

  await page.goto("/solution-templates/openai-compatible-chat@1");
  await expect(
    routedEditor(page).getByRole("textbox", { name: "名称", exact: true })
  ).toHaveValue("OpenAI Compatible Chat v1");

  await page.goto("/solution-templates/openai-compatible-chat@2");
  await expect(
    routedEditor(page).getByRole("textbox", { name: "名称", exact: true })
  ).toHaveValue("OpenAI Compatible Chat v2");

  await page.goto("/solution-templates/openai-compatible-chat");
  await expect(routedEditor(page)).toBeVisible();
});

test("links recent overview resources to their exact details", async ({ page }) => {
  await mockWorkspace(page, true);

  await page.goto("/overview");
  await page.getByRole("link", { name: /^分类服务对比/ }).click();
  await expect(page).toHaveURL(/\/plans\/plan-1$/);
  await expect(routedEditor(page)).toBeVisible();

  await page.goto("/overview");
  await page.locator("a.ledger-row").filter({ hasText: "12/12" }).first().click();
  await expect(page).toHaveURL(/\/runs\/run-1$/);
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("separates filtered-empty state and row action semantics", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.goto("/tasks");

  const taskRow = page.locator(".resource-data-table tbody tr").first();
  await expect(taskRow.locator('[data-slot="checkbox-indicator"]')).toBeVisible();
  await expect(taskRow.locator('input[type="checkbox"]')).toHaveAttribute(
    "aria-label",
    "选择任务 文本分类"
  );
  await expect(
    page.getByRole("button", { name: "编辑 文本分类" })
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "选择任务 文本分类" })
  ).toHaveCount(0);

  await page.goto("/runs");
  await searchTable(
    page.locator(".resource-data-table"),
    tableLabels["zh-CN"],
    "不存在的运行"
  );
  await expect(page.getByText("没有匹配的运行")).toBeVisible();
  await expect(page.locator(".resource-data-table")).toBeVisible();
});

test("localizes known dataset and review enums", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.goto("/datasets/data-1");
  await routedEditor(page).getByRole("tab", { name: "数据版本", exact: true }).click();
  await expect(page.getByText("已确认", { exact: true })).toBeVisible();
  await expect(page.getByText("confirmed", { exact: true })).toHaveCount(0);
});

test("keeps routed editor actions in the page flow", async ({ page }) => {
  await mockWorkspace(page);
  await page.setViewportSize({ width: 320, height: 812 });
  await page.goto("/tasks");
  await page.getByRole("button", { name: "新建任务" }).first().click();
  const editor = routedEditor(page);
  await waitForStablePaint(page);
  await expect(editor.getByRole("heading", { name: "新建任务" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator('[data-slot="sheet-header"], [data-slot="sheet-scroll"], [data-slot="sheet-close"]')).toHaveCount(0);
  const breadcrumb = routedCatalogLink(page, "tasks");
  await expect(breadcrumb).toHaveCount(1);
  const actions = editor.locator(".sheet-actions");
  await actions.scrollIntoViewIfNeeded();
  await expect(actions).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

test("normalizes active workbench geometry and keeps catalog IDs private", async ({
  page
}) => {
  await mockWorkspace(page, true);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/tasks");

  await expect(page.locator(".resource-name-button").first()).toBeVisible();
  const geometry = await page.evaluate(() => {
    const radius = (selector: string) => {
      const element = document.querySelector(selector);
      if (!element) return 0;
      return Math.max(
        ...getComputedStyle(element)
          .borderRadius.split(/\s+/)
          .map((value) => Number.parseFloat(value) || 0)
      );
    };
    const region = document.querySelector(".table-catalog");
    const table = document.querySelector(".resource-data-table");
    const regionStyle = region ? getComputedStyle(region) : null;
    const tableStyle = table ? getComputedStyle(table) : null;
    return {
      regionBorderWidth: regionStyle ? parseFloat(regionStyle.borderTopWidth) : -1,
      regionShadow: regionStyle?.boxShadow ?? "missing",
      table: radius(".resource-data-table"),
      tableBorderWidth: tableStyle ? parseFloat(tableStyle.borderTopWidth) : -1,
      tableShadow: tableStyle?.boxShadow ?? "missing"
    };
  });
  expect(geometry.regionBorderWidth).toBe(0);
  expect(geometry.regionShadow).toBe("none");
  expect(geometry.tableBorderWidth).toBeGreaterThan(0);
  expect(geometry.table).toBeGreaterThanOrEqual(8);
  expect(geometry.table).toBeLessThanOrEqual(12);
  expect(geometry.tableShadow).not.toBe("none");

  const detailAffordance = await page.evaluate(() => {
    const button = document.querySelector(".resource-name-button");
    const label = button?.querySelector(".resource-name-button-label");
    const chevron = button?.querySelector(".resource-name-button-chevron");
    if (!button || !label || !chevron) return null;
    return chevron.getBoundingClientRect().left -
      label.getBoundingClientRect().right;
  });
  expect(detailAffordance).not.toBeNull();
  expect(detailAffordance!).toBeLessThanOrEqual(8);

  await page.goto("/datasets");
  await expect(page.getByText("data-1", { exact: true })).toHaveCount(0);
});

test("keeps resource row hover readable and free of descendant backgrounds", async ({
  page
}) => {
  await mockWorkspace(page, true);
  for (const path of [
    "/tasks",
    "/solution-templates",
    "/evaluation-templates",
    "/datasets",
    "/solutions",
    "/plans",
    "/runs"
  ]) {
    await page.goto(path);
    const row = page.locator(".resource-data-table tbody tr").first();
    await expect(row).toBeVisible();
    await row.hover();
    await page.waitForTimeout(200);

    const contextualDescription = ["/solution-templates", "/evaluation-templates", "/datasets"].includes(path);
    if (contextualDescription) {
      await expect(row.locator(".resource-cell-secondary")).toHaveCount(0);
      await expect(row.locator(".help-tooltip-trigger")).toBeVisible();
    } else await expect(row.locator(".resource-cell-secondary").first()).toBeVisible();

    const hoverState = await row.evaluate((element) => {
      const cell = element.querySelector("td");
      const name = element.querySelector(".resource-name-button");
      const secondary = element.querySelector(".resource-cell-secondary");
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      const context = canvas.getContext("2d", { willReadFrequently: true })!;
      const background = (node: Element | null) => {
        if (!node) return "";
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = getComputedStyle(node).backgroundColor;
        context.fillRect(0, 0, 1, 1);
        const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
        return alpha === 0 ? "rgba(0, 0, 0, 0)" : `rgb(${red}, ${green}, ${blue})`;
      };
      const color = (node: Element | null) =>
        node ? getComputedStyle(node).color : "";
      return {
        rowBackground: background(element),
        cellBackground: background(cell),
        nameBackground: background(name),
        secondaryBackground: background(secondary),
        primaryColor: color(element.querySelector(".resource-cell-primary")),
        secondaryColor: color(secondary)
      };
    });

    expect(hoverState).toEqual({
      rowBackground: "rgb(244, 244, 244)",
      cellBackground: "rgba(0, 0, 0, 0)",
      nameBackground: "rgba(0, 0, 0, 0)",
      secondaryBackground: contextualDescription ? "" : "rgba(0, 0, 0, 0)",
      primaryColor: "rgb(23, 23, 23)",
      secondaryColor: contextualDescription ? "" : "rgb(99, 99, 99)"
    });

    if (path.includes("templates")) {
      const sourceBadge = row.locator(".template-source-badge");
      await expect(sourceBadge).toHaveCSS("color", "rgb(54, 54, 54)");
      await expect(sourceBadge).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    }
  }

  await page.goto("/datasets");
  const row = page.locator(".resource-data-table tbody tr").first();
  await row.hover();
  await page.waitForTimeout(200);

  const datasetCheckbox = row.locator('input[type="checkbox"]');
  await expect(datasetCheckbox).toHaveAttribute("aria-label", "选择数据集 分类回归集");
  await datasetCheckbox.check({ force: true });
  await expect(row).toHaveAttribute("data-selected", "true");
  await page.waitForTimeout(200);
  const selectedState = await row.evaluate((element) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    const normalize = (node: Element) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = getComputedStyle(node).backgroundColor;
      context.fillRect(0, 0, 1, 1);
      const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
      return alpha === 0 ? "rgba(0, 0, 0, 0)" : `rgb(${red}, ${green}, ${blue})`;
    };
    return {
      rowBackground: normalize(element),
      nameBackground: normalize(
        element.querySelector(".resource-name-button")!
      ),
      boxShadow: getComputedStyle(element).boxShadow
    };
  });
  expect(selectedState).toEqual({
    rowBackground: "rgb(235, 235, 235)",
    nameBackground: "rgba(0, 0, 0, 0)",
    boxShadow: "rgb(10, 10, 10) 2px 0px 0px 0px inset"
  });
});

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 375, 320]) {
    test(`keeps hover and selected text readable ${language} ${width}`, async ({ page }) => {
      test.setTimeout(120000);
      await page.setViewportSize({ width, height: 960 });
      await mockWorkspace(page, true, { language });
      for (const path of ["/tasks", "/solution-templates", "/evaluation-templates", "/datasets", "/solutions", "/plans", "/runs"]) {
        await page.goto(path);
        const row = page.locator(".resource-data-table tbody tr").first();
        await expect(row).toBeVisible();
        await row.hover();
        await waitForStablePaint(page);
        await expectReadableText(row);
        for (const button of await page.locator(".page-header-actions button:visible").all()) {
          if (await button.isDisabled()) continue;
          await button.hover();
          await waitForStablePaint(page);
          await expectReadableText(button);
        }
      }
      const run = page.locator(".resource-data-table tbody tr").first();
      await run.locator('input[type="checkbox"]').focus();
      await page.keyboard.press("Space");
      await expect(run).toHaveAttribute("data-selected", "true");
      await run.hover();
      await waitForStablePaint(page);
      const statuses = run.locator(".status-badge:visible");
      if (await statuses.count()) {
        const status = statuses.first();
        await status.scrollIntoViewIfNeeded();
        await waitForStablePaint(page);
        await expectReadableText(status);
      }
      await expectReadableText(run);
      await page.screenshot({ path: `../../acceptance/evidence/web-hover-contrast-repair/run-${language}-${width}.png`, fullPage: true });
      for (const button of await page.locator(".selection-bar-actions button").all()) {
        await button.hover();
        await waitForStablePaint(page);
        await expectReadableText(button);
      }
      await page.goto("/solution-templates");
      await page.locator(".page-header-actions .primary-button").click();
      const dialog = routedEditor(page);
      await dialog.locator('[data-slot="select-trigger"]').first().click();
      const options = page.getByRole("option");
      expect(await options.count()).toBeGreaterThan(0);
      for (const option of await options.all()) {
        if (await option.isDisabled()) continue;
        await option.hover();
        await waitForStablePaint(page);
        await expectReadableText(option);
      }
    });
  }
}

test("keeps interactive descendant contrast readable on hover", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.goto("/overview");

  const contrast = (locator: import("@playwright/test").Locator) =>
    locator.evaluate((root) => {
      const parse = (value: string) => {
        const match = value.match(/rgba?\(([^)]+)\)/);
        if (!match) return null;
        const [red, green, blue, alpha = "1"] = match[1]
          .split(/[,\s/]+/)
          .filter(Boolean)
          .map(Number);
        return { red, green, blue, alpha };
      };
      const luminance = ({ red, green, blue }: {
        red: number;
        green: number;
        blue: number;
      }) => {
        const channels = [red, green, blue].map((value) => {
          const channel = value / 255;
          return channel <= 0.03928
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return (
          0.2126 * channels[0] +
          0.7152 * channels[1] +
          0.0722 * channels[2]
        );
      };
      const effectiveBackground = (element: Element) => {
        let current: Element | null = element;
        while (current) {
          const parsed = parse(getComputedStyle(current).backgroundColor);
          if (parsed && parsed.alpha > 0) return parsed;
          current = current.parentElement;
        }
        return { red: 255, green: 255, blue: 255, alpha: 1 };
      };
      return [root, ...root.querySelectorAll("*")]
        .filter((element) => {
          const text = element.textContent?.trim();
          return text && element.children.length === 0;
        })
        .map((element) => {
          const foreground = parse(getComputedStyle(element).color);
          if (!foreground) return 21;
          const background = effectiveBackground(element);
          const foregroundLuminance = luminance(foreground);
          const backgroundLuminance = luminance(background);
          return (
            (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
            (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
          );
        })
        .reduce((minimum, value) => Math.min(minimum, value), 21);
    });

  const navigation = page.getByRole("navigation", { name: "主导航" });
  const selectionIndicator = navigation.locator(
    '[data-slot="sidebar-selection-indicator"][data-visible="true"]'
  );
  await expect(selectionIndicator).toHaveCount(1);
  const contrastRatio = (foreground: string, background: string) => {
    const parse = (value: string) => {
      const match = value.match(/rgba?\(([^)]+)\)/);
      if (!match) throw new Error(`Unsupported color: ${value}`);
      const [red, green, blue] = match[1]
        .split(/[,\s/]+/)
        .filter(Boolean)
        .map(Number);
      return [red, green, blue];
    };
    const luminance = (value: string) => {
      const channels = parse(value).map((channel) => {
        const normalized = channel / 255;
        return normalized <= 0.04045
          ? normalized / 12.92
          : ((normalized + 0.055) / 1.055) ** 2.4;
      });
      return (
        0.2126 * channels[0] +
        0.7152 * channels[1] +
        0.0722 * channels[2]
      );
    };
    const foregroundLuminance = luminance(foreground);
    const backgroundLuminance = luminance(background);
    return (
      (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
      (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
    );
  };
  for (const item of await navigation.locator('[data-slot="sidebar-item"][data-sidebar-key]').all()) {
    await item.hover();
    await waitForStablePaint(page);
    const hovered = await item.evaluate((entry) => {
      const label = entry.querySelector<HTMLElement>('[data-slot="sidebar-item-label"]');
      const itemBox = entry.getBoundingClientRect();
      const indicator = Array.from(
        entry.ownerDocument.querySelectorAll<HTMLElement>(
          '[data-slot="sidebar-selection-indicator"][data-visible="true"]'
        )
      ).find((candidate) => {
        const box = candidate.getBoundingClientRect();
        return (
          box.width > 0 &&
          box.height > 0 &&
          box.left < itemBox.right &&
          box.right > itemBox.left &&
          box.top < itemBox.bottom &&
          box.bottom > itemBox.top
        );
      });
      return {
        current: entry.getAttribute("data-current") === "true",
        labelColor: label ? getComputedStyle(label).color : "",
        contentBackground: getComputedStyle(
          entry.querySelector<HTMLElement>('[data-slot="sidebar-item-content"]') ?? entry
        ).backgroundColor,
        indicatorOverlaps: indicator !== undefined,
        indicatorBackground: indicator
          ? getComputedStyle(indicator).backgroundColor
          : ""
      };
    });
    const background = hovered.current
      ? hovered.indicatorBackground
      : hovered.contentBackground;
    expect(contrastRatio(hovered.labelColor, background), JSON.stringify(hovered))
      .toBeGreaterThanOrEqual(4.5);
    if (hovered.current) {
      expect(hovered.indicatorOverlaps, JSON.stringify(hovered)).toBe(true);
      expect(isDarkColor(hovered.indicatorBackground), JSON.stringify(hovered)).toBe(true);
      expect(["rgb(255, 255, 255)", "rgb(250, 250, 250)"]).toContain(
        hovered.labelColor
      );
    } else {
      expect(hovered.indicatorOverlaps, JSON.stringify(hovered)).toBe(false);
      expect(hovered.labelColor, JSON.stringify(hovered)).toBe("rgb(10, 10, 10)");
      expect(["rgb(237, 237, 237)", "rgb(250, 250, 250)"]).toContain(
        hovered.contentBackground
      );
    }
  }

  await page.goto("/plans");
  await page.getByRole("button", { name: "新建计划" }).first().click();
  const dialog = routedEditor(page);
  const selectionCards = dialog.locator(".selection-card");
  for (const card of (await selectionCards.all()).slice(0, 8)) {
    if (!(await card.isVisible())) continue;
    await card.hover();
    await waitForStablePaint(page);
    await expectReadableText(card);
    expect(await contrast(card), "selection card hover contrast").toBeGreaterThanOrEqual(4.5);
  }
});

test("keeps overview sections spaced and removes catalog shells and duplicate headings", async ({
  page
}) => {
  await mockWorkspace(page, true);
  await page.goto("/overview");
  const metrics = await page.locator(".workbench-section-header").first().evaluate(
    (header) => {
      const title = header.querySelector("h2");
      const description = header.querySelector("p");
      const headerBounds = header.getBoundingClientRect();
      const titleBounds = title?.getBoundingClientRect();
      const descriptionBounds = description?.getBoundingClientRect();
      return {
        paddingBottom: Number.parseFloat(getComputedStyle(header).paddingBottom),
        titleToDescription:
          titleBounds && descriptionBounds
            ? descriptionBounds.top - titleBounds.bottom
            : null,
        descriptionToBoundary: descriptionBounds
          ? headerBounds.bottom - descriptionBounds.bottom
          : null,
        titleToBoundary: titleBounds ? headerBounds.bottom - titleBounds.bottom : 0
      };
    }
  );
  expect(metrics.paddingBottom, "overview header padding").toBeGreaterThanOrEqual(14);
  if (metrics.titleToDescription !== null) {
    expect(metrics.titleToDescription, "overview title/description gap").toBeGreaterThanOrEqual(
      4
    );
    expect(
      metrics.descriptionToBoundary,
      "overview description/boundary gap"
    ).toBeGreaterThanOrEqual(10);
  } else {
    expect(metrics.titleToBoundary, "overview title/boundary gap").toBeGreaterThanOrEqual(
      12
    );
  }

  for (const path of [
    "/tasks",
    "/solution-templates",
    "/evaluation-templates",
    "/datasets",
    "/solutions",
    "/plans",
    "/runs"
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator(".table-catalog")).toBeVisible();
    await expect(page.locator(".table-catalog > .resource-data-table")).toHaveCount(1);
    await expect(page.locator(".table-catalog .workbench-section")).toHaveCount(0);
    await expect(page.locator(".table-catalog .resource-table-shell")).toHaveCount(0);
    await expect(page.locator(".table-catalog h2")).toHaveCount(0);
  }

  await page.goto("/datasets");
  await expect(
    page.getByText("DatasetVersion 不可变，新导入只创建新版本。")
  ).toHaveCount(0);
});

test("keeps every primary route within the monochrome token palette", async ({ page }) => {
  test.setTimeout(90000);
  await mockWorkspace(page, true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "/overview",
      "/tasks",
      "/solution-templates",
      "/evaluation-templates",
      "/datasets",
      "/solutions",
      "/plans",
      "/runs"
    ]) {
      await page.goto(path);
      await expectThemePalette(page);
    }
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/overview");
  const primaryLink = await page.locator(".action-link-primary").first().evaluate(
    (element) => {
      const style = getComputedStyle(element);
      return { color: style.color, background: style.backgroundColor };
    }
  );
  expect(primaryLink).toEqual({
    color: "rgb(255, 255, 255)",
    background: "rgb(23, 23, 23)"
  });

  await page.goto("/tasks");
  const tableHeader = await page
    .locator(".resource-data-table thead th")
    .first()
    .evaluate((element) => {
      const style = getComputedStyle(element);
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      const context = canvas.getContext("2d", { willReadFrequently: true })!;
      const normalize = (value: string) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = value;
        context.fillRect(0, 0, 1, 1);
        const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
        return alpha === 0 ? "transparent" : `rgb(${red}, ${green}, ${blue})`;
      };
      return {
        color: normalize(style.color),
        background: normalize(style.backgroundColor)
      };
    });
  const channels = (color: string) =>
    color.match(/\d+/g)?.slice(0, 3).map(Number) ?? [];
  expect(tableHeader.color).toMatch(/^rgb\(/);
  expect(tableHeader.background).toMatch(/^rgb\(/);
  expect(new Set(channels(tableHeader.color)).size).toBe(1);
  expect(new Set(channels(tableHeader.background)).size).toBe(1);

  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, button] of [
      ["/tasks", "新建任务"],
      ["/solutions", "创建方案"],
      ["/plans", "新建计划"],
      ["/datasets", "新建数据集"],
      ["/solution-templates", "创建模板"],
      ["/evaluation-templates", "添加评测模板"],
      ["/schedules", "新建定时任务"]
    ]) {
      await page.goto(path);
      const action = page.getByRole("button", { name: button }).first();
      await expect(action).toBeEnabled();
      await action.click();
      await expect(routedEditor(page)).toBeVisible();
      await expectThemePalette(page);
      if (width > 860) await routedCatalogLink(page, path.slice(1)).click();
      else await page.goBack();
      await expect(routedEditor(page)).toHaveCount(0);
    }
  }
});

test("keeps narrow authoring controls readable", async ({ page }) => {
  await mockWorkspace(page);
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/evaluation-templates");
  await page.getByRole("button", { name: "添加评测模板" }).click();
  const metricDialog = routedEditor(page);
  await editorStage(metricDialog, "metrics");
  await appendTemplateMetric(metricDialog.locator(".template-metric-list"), "latency");
  const properties = templateMetricBubble(metricDialog, 1).locator(".template-metric-properties");
  const direction = properties.locator('[data-slot="select-trigger"][aria-label="优化方向"]').first();
  await direction.click();
  await page.getByRole("option", { name: "越低越好", exact: true }).click();
  await expect(direction).toContainText("越低越好");
  const directionBounds = await direction.boundingBox();
  expect(directionBounds).not.toBeNull();
  expect(directionBounds!.height).toBeLessThanOrEqual(42);
  expect(
    await direction.locator('[data-slot="select-value"]').evaluate(
      (element) => element.scrollWidth <= element.clientWidth + 1
    )
  ).toBe(true);

  await page.goto("/solution-templates");
  await page.getByRole("button", { name: "创建模板" }).click();
  const templateEditor = routedEditor(page);
  await editorStage(templateEditor, "advanced");
  await templateEditor.locator('[data-editor-section="advanced"]').getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  const codeEditor = templateEditor.locator("textarea.code-editor, .code-editor textarea").first();
  expect(await codeEditor.getAttribute("wrap")).toBe("off");
  expect(
    await codeEditor.evaluate((element) => getComputedStyle(element).whiteSpace)
  ).toBe("pre");
});

test("renders plan solution choices without undefined metadata", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.goto("/plans");
  await page.getByRole("button", { name: "新建计划" }).first().click();
  const dialog = routedEditor(page);
  await editorStage(dialog, "plan-solutions");
  await expect(dialog.getByText("分类服务")).toBeVisible();
  await expect(dialog.getByText(/undefined/)).toHaveCount(0);
});

test("uses Shenlan UI controls for every visible search and select field", async ({ page }) => {
  await mockWorkspace(page, true);
  for (const path of [
    "/tasks",
    "/solution-templates",
    "/evaluation-templates",
    "/solutions",
    "/plans",
    "/runs"
  ]) {
    await page.goto(path);
    await expect(
      page.locator('.resource-data-table [data-slot="search-field-trigger"]').first()
    ).toBeVisible();
    const visibleNativeSelects = await page.locator("select:visible").evaluateAll((elements) =>
      elements.filter(
        (element) => !element.closest('[data-testid="hidden-select-container"]')
      ).length
    );
    expect(visibleNativeSelects).toBe(0);
  }
  for (const path of ["/solution-templates", "/evaluation-templates", "/solutions"]) {
    await page.goto(path);
    await expect(
      page.locator('.resource-data-table [data-slot="table-filter-trigger"]').first()
    ).toBeVisible();
  }
  await page.goto("/solution-templates");
  await expect(page.locator(".resource-data-table tbody tr").first()).toBeVisible();
  const chrome = await page.evaluate(() => {
    const row = document.querySelector(".resource-data-table tbody tr");
    const cell = document.querySelector(".resource-data-table tbody td");
    const header = document.querySelector(".page-header");
    const headerCell = document.querySelector(".resource-data-table thead th");
    const table = document.querySelector(".resource-data-table table");
    const borderValue = (element: Element | null, property: string) =>
      element ? getComputedStyle(element)[property as never] : "";
    return {
      row: row ? getComputedStyle(row).borderBottomWidth : "",
      cell: cell ? getComputedStyle(cell).borderBottomWidth : "",
      header: header ? getComputedStyle(header).borderBottomWidth : "",
      headerTop: borderValue(headerCell, "borderTopWidth"),
      headerRight: borderValue(headerCell, "borderRightWidth"),
      headerBottom: borderValue(headerCell, "borderBottomWidth"),
      headerLeft: borderValue(headerCell, "borderLeftWidth"),
      tableTop: borderValue(table, "borderTopWidth"),
      headerSeparator: headerCell
        ? getComputedStyle(headerCell, "::after").display
        : ""
    };
  });
  expect(parseFloat(chrome.cell), "native table cell separator").toBeLessThanOrEqual(
    1
  );
  expect(chrome).toMatchObject({
    row: "0px",
    header: "0px",
    headerTop: "0px",
    headerRight: "0px",
    headerBottom: "1px",
    headerLeft: "0px",
    tableTop: "0px",
    headerSeparator: "inline"
  });

  const search = await searchTable(
    page.locator(".resource-data-table"),
    tableLabels["zh-CN"],
    "HTTP"
  );
  const clear = page.getByRole("button", { name: "清除", exact: true });
  await expect(clear).toBeVisible();
  await expect(clear).not.toHaveAttribute("aria-hidden", "true");
  await clear.click();
  await expect(search).toHaveValue("");
});

test("keeps Select values centered and ordinary structure quiet", async ({ page }) => {
  await mockWorkspace(page, true);

  for (const path of ["/solution-templates", "/evaluation-templates", "/solutions"]) {
    await page.goto(path);
    await page.locator('.resource-data-table [data-slot="table-filter-trigger"]').click();
    const draft = page.locator('[data-slot="table-filter-draft"]');
    await expect(draft).toBeVisible();
    await expectSelectValuesCentered(draft);
    await page.keyboard.press("Escape");
    await expect(draft).toHaveCount(0);
  }

  for (const width of [375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/solution-templates");
    await page.locator('.resource-data-table [data-slot="table-filter-trigger"]').click();
    const draft = page.locator('[data-slot="table-filter-draft"]');
    await expect(draft).toBeVisible();
    await expectSelectValuesCentered(draft);
    await page.keyboard.press("Escape");
    await expect(draft).toHaveCount(0);
  }
  await page.setViewportSize({ width: 1280, height: 720 });

  for (const [path, action] of [
    ["/tasks", "新建任务"],
    ["/solution-templates", "创建模板"],
    ["/evaluation-templates", "添加评测模板"],
    ["/solutions", "创建方案"],
    ["/plans", "新建计划"]
  ] as const) {
    await page.goto(path);
    await page.getByRole("button", { name: action }).first().click();
    const dialog = routedEditor(page);
    await expectSelectValuesCentered(dialog);
    await routedCatalogLink(page, path.slice(1)).click();
    await expect(routedEditor(page)).toHaveCount(0);
  }

  await page.route("**/api/v1/solution-templates", async (route) => {
    if (route.request().method() !== "GET") {
      await route.fallback();
      return;
    }
    await route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        items: [
          {
            id: "long-select",
            version: "1",
            name: "这是一个用于验证超长模板名称不会破坏下拉框文字对齐、截断和指示图标位置的模板",
            description: "Long select value",
            parameters: [],
            manifest: { provider: "http" },
            source: "user",
            content_hash: "sha256:long-select",
            created_at: "2026-10-09T00:00:00Z"
          }
        ]
      })
    });
  });
  await page.goto("/solutions");
  await page.getByRole("button", { name: "创建方案" }).first().click();
  const solutionDialog = routedEditor(page);
  const longTrigger = solutionDialog.locator('.library-combobox [data-slot="combobox-input"]').first();
  await expect(longTrigger).toBeVisible();
  const truncation = await longTrigger.evaluate((value) => {
    const trigger = value.closest('[data-slot="combobox"]')!;
    const indicator = trigger.querySelector('[data-slot="combobox-trigger"]')!;
    return {
      hasOverflow: value.scrollWidth > value.clientWidth,
      valueInsideTrigger:
        value.getBoundingClientRect().right <= trigger.getBoundingClientRect().right,
      indicatorInsideTrigger:
        indicator.getBoundingClientRect().right <= trigger.getBoundingClientRect().right
    };
  });
  expect(truncation).toEqual({
    hasOverflow: true,
    valueInsideTrigger: true,
    indicatorInsideTrigger: true
  });

  for (const path of [
    "/overview",
    "/tasks",
    "/solution-templates",
    "/evaluation-templates",
    "/datasets",
    "/solutions",
    "/plans",
    "/runs"
  ]) {
    await page.goto(path);
    await expectQuietStructure(page);
  }
});

test("keeps composite controls to one focus boundary", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.goto("/evaluation-templates");

  const table = page.locator(".resource-data-table");
  const search = await openTableSearch(table, tableLabels["zh-CN"]);
  await page.keyboard.press("Tab");
  await search.focus();
  const searchFocus = await search.evaluate((input) => {
    const group = input.closest('[data-slot="table-search"]')!;
    const inputStyle = getComputedStyle(input);
    const groupStyle = getComputedStyle(group);
    return {
      groupRing: groupStyle.boxShadow,
      groupOutlineWidth: groupStyle.outlineWidth,
      groupOutlineStyle: groupStyle.outlineStyle,
      inputOutlineWidth: inputStyle.outlineWidth,
      inputOutlineStyle: inputStyle.outlineStyle,
      inputBoxShadow: inputStyle.boxShadow,
      groupBorderWidth: groupStyle.borderTopWidth,
      inputBorderWidth: [
        inputStyle.borderTopWidth,
        inputStyle.borderRightWidth,
        inputStyle.borderBottomWidth,
        inputStyle.borderLeftWidth
      ]
    };
  });
  expect(searchFocus.inputOutlineStyle).toBe("none");
  expect(searchFocus.inputBoxShadow).toBe("none");
  expect(searchFocus.groupOutlineStyle).toBe("none");
  expect(parseFloat(searchFocus.groupBorderWidth)).toBeGreaterThan(0);
  expect(searchFocus.groupRing).not.toBe("none");
  expect(searchFocus.inputBorderWidth).toEqual(["0px", "0px", "0px", "0px"]);
  if (process.env.SB_VISUAL_AUDIT === "1") {
    await page.screenshot({
      path: test.info().outputPath("composite-control-focus-1440.png")
    });
  }

  await search.fill("OCR");
  await search.press("Enter");
  const clear = page.getByRole("button", { name: "清除", exact: true });
  await clear.evaluate((button) => button.focus());
  const clearFocus = await clear.evaluate((button) => {
    const control =
      button.matches('[data-slot="button-control"]')
        ? button
        : button.querySelector<HTMLElement>('[data-slot="button-control"]') ?? button;
    const style = getComputedStyle(control);
    const group = button.closest('[data-slot="table-search"]')!;
    return {
      outlineWidth: style.outlineWidth,
      outlineStyle: style.outlineStyle,
      boxShadow: style.boxShadow,
      groupOutlineStyle: getComputedStyle(group).outlineStyle,
      groupRing: getComputedStyle(group).boxShadow
    };
  });
  expect(clearFocus.outlineStyle).toBe("solid");
  expect(parseFloat(clearFocus.outlineWidth)).toBeGreaterThan(0);
  expect(clearFocus.boxShadow).toBe("none");
  expect(clearFocus.groupOutlineStyle).toBe("none");
  expect(clearFocus.groupRing).not.toBe("none");

  await page.goto("/solution-templates");
  const filterTable = page.locator(".resource-data-table");
  await filterTable.locator('[data-slot="table-filter-trigger"]').click();
  const selectTrigger = page
    .locator('[data-slot="table-filter-draft"] [data-slot="filter-field"] [data-slot="select-trigger"]');
  await page.keyboard.press("Tab");
  await selectTrigger.focus();
  const selectFocus = await selectTrigger.evaluate((trigger) => {
    const surface = trigger.closest('[data-slot="select-surface"]')!;
    const value = trigger.querySelector('[data-slot="select-value"]')!;
    const indicator = trigger.querySelector(":scope > svg")!;
    return {
      surfaceOutlineWidth: getComputedStyle(surface).outlineWidth,
      surfaceOutlineStyle: getComputedStyle(surface).outlineStyle,
      surfaceBoxShadow: getComputedStyle(surface).boxShadow,
      triggerOutlineWidth: getComputedStyle(trigger).outlineWidth,
      triggerOutlineStyle: getComputedStyle(trigger).outlineStyle,
      triggerBoxShadow: getComputedStyle(trigger).boxShadow,
      valueOutlineWidth: getComputedStyle(value).outlineWidth,
      valueOutlineStyle: getComputedStyle(value).outlineStyle,
      valueBoxShadow: getComputedStyle(value).boxShadow,
      indicatorOutlineWidth: getComputedStyle(indicator).outlineWidth,
      indicatorOutlineStyle: getComputedStyle(indicator).outlineStyle,
      indicatorBoxShadow: getComputedStyle(indicator).boxShadow
    };
  });
  const surfaceHasOutline =
    selectFocus.surfaceOutlineStyle !== "none" && selectFocus.surfaceOutlineWidth !== "0px";
  const triggerHasOutline =
    selectFocus.triggerOutlineStyle !== "none" && selectFocus.triggerOutlineWidth !== "0px";
  expect(Number(surfaceHasOutline) + Number(triggerHasOutline)).toBe(1);
  expect(triggerHasOutline).toBe(true);
  expect(selectFocus.valueOutlineStyle).toBe("none");
  expect(selectFocus.valueBoxShadow).toBe("none");
  expect(selectFocus.indicatorOutlineStyle).toBe("none");
  expect(selectFocus.indicatorBoxShadow).toBe("none");
});

test("preserves active catalog state across language switches", async ({ page }) => {
  await mockWorkspace(page);
  await page.goto("/solution-templates");
  await searchTable(
    page.locator(".resource-data-table"),
    tableLabels["zh-CN"],
    "HTTP"
  );

  await page.getByRole("button", { name: "切换语言" }).click();

  await expect(page).toHaveURL(/\/solution-templates$/);
  await expect(page.getByRole("searchbox", { name: "Search", exact: true })).toHaveValue("HTTP");
  await expect(page).toHaveTitle(/Solution templates · SolutionBench/);
});

test("keeps user-authored template metadata verbatim", async ({ page }) => {
  await mockWorkspace(page);
  await page.route("**/api/v1/solution-templates", async (route) => {
    if (route.request().method() !== "GET") {
      await route.fallback();
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        items: [
          {
            id: "user-http",
            version: "1",
            name: "资源总览",
            description: "工作台",
            parameters: [],
            manifest: { api_version: "solutionbench/v1", provider: "http" },
            source: "user",
            content_hash: "sha256:user",
            created_at: "2026-09-26T00:00:00Z"
          }
        ]
      })
    });
  });

  await page.goto("/solution-templates");
  await expect(page.getByRole("button", { name: "编辑 资源总览", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "切换语言" }).click();
  const row = page.locator(".resource-data-table tbody tr").filter({
    hasText: "资源总览"
  });
  await expect(row).toContainText("资源总览");
  await row.getByRole("button", { name: "Help: 资源总览", exact: true }).click();
  await expect(page.getByRole("tooltip")).toHaveText("工作台");
  await expect(row).not.toContainText("Resource overview");
  await expect(row).not.toContainText("Workbench");
});

test("waits for dependent workspace data before showing conclusions", async ({ page }) => {
  let releaseTasks!: () => void;
  const taskGate = new Promise<void>((resolve) => {
    releaseTasks = resolve;
  });
  await mockWorkspace(page, true, { taskGate });
  await page.goto("/tasks", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("status", { name: "正在加载任务", exact: true })
  ).toBeVisible();
  releaseTasks();
  await expect(page.getByRole("button", { name: /文本分类/ })).toBeVisible();
});

test("keeps catalog counts hidden until workspace data settles", async ({ page }) => {
  let releaseApi!: () => void;
  const apiGate = new Promise<void>((resolve) => {
    releaseApi = resolve;
  });
  await mockWorkspace(page, true, { apiGate });
  const catalogs = [
    { path: "/tasks", heading: "任务目录", count: "1 个不可变任务版本" },
    { path: "/plans", heading: "评测计划", count: "1 个不可变计划" },
    { path: "/runs", heading: "运行与证据", count: "1 条运行记录" },
    { path: "/solutions", heading: "方案实例", count: "1 个不可变实例" },
    { path: "/datasets", heading: "数据集与版本", count: "1 个数据集" },
    {
      path: "/solution-templates",
      heading: "方案模板",
      count: "1 个不可变模板版本"
    },
    {
      path: "/evaluation-templates",
      heading: "评测模板",
      count: "1 个模板版本"
    }
  ];

  for (const catalog of catalogs) {
    await page.goto(catalog.path, { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("heading", { level: 1, name: catalog.heading })
    ).toBeVisible();
    const meta = page.locator(".page-header-meta");
    await expect(meta).toContainText("正在加载");
    await expect(meta).not.toContainText("0 ");
  }

  releaseApi();

  for (const catalog of catalogs) {
    await page.goto(catalog.path, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".page-header-meta")).toContainText(catalog.count);
  }
});

test("synchronizes late SolutionTemplate options with the controlled value", async ({ page }) => {
  test.setTimeout(60000);
  await mockWorkspace(page, true);
  await page.route("**/api/v1/solution-templates", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.fallback();
  });
  await page.goto("/solutions");
  await page.getByRole("button", { name: "创建方案" }).click();
  const editor = routedEditor(page);
  await expect(editor.locator('.library-combobox [data-slot="combobox-input"]').first()).toHaveValue(
    "OpenAI Compatible Chat"
  );
  await editor
    .getByRole("textbox", { name: "方案实例名称", exact: true })
    .fill("Late template solution");
  await editorStage(editor, "parameters");
  await expect(editor.getByRole("textbox", { name: /^base_url/ })).toHaveValue(
    "https://api.example.com/v1"
  );
});

test("groups advanced template parameters without hiding fields", async ({ page }) => {
  test.setTimeout(60000);
  await mockWorkspace(page);
  await page.route("**/api/v1/solution-templates", (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        items: [
          {
            id: "openai-compatible-chat",
            version: "1",
            name: "OpenAI Compatible Chat",
            description: "OpenAI-compatible chat adapter",
            parameters: [
              {
                name: "base_url",
                description: "OpenAI-compatible API base URL",
                type: "string",
                required: true,
                default: "https://api.example.com/v1"
              },
              {
                name: "model",
                description: "Model identifier",
                type: "string",
                required: true,
                default: "benchmark-model"
              },
              {
                name: "temperature",
                description: "Sampling temperature",
                type: "number",
                required: false,
                advanced: true,
                default: 0
              },
              {
                name: "max_retries",
                description: "Retries after a transient failure",
                type: "integer",
                required: false,
                advanced: true,
                default: 2,
                minimum: 0,
                maximum: 10
              }
            ],
            manifest: { api_version: "solutionbench/v1", kind: "Solution", provider: "openai-compatible" },
            source: "builtin",
            content_hash: "sha256:solution",
            created_at: "2026-09-26T00:00:00Z"
          }
        ]
      })
    })
  );

  await page.goto("/solutions");
  await page.getByRole("button", { name: "创建方案" }).click();
  const editor = routedEditor(page);
  await editor
    .getByRole("textbox", { name: "方案实例名称", exact: true })
    .fill("QA name");
  await editorStage(editor, "parameters");
  await expect(editor.getByRole("textbox", { name: /^base_url/ })).toBeVisible();
  await expect(editor.getByRole("textbox", { name: /^model/ })).toBeVisible();

  const advanced = editor.locator(".parameter-advanced");
  await expect(advanced).toHaveCount(1);
  await expect(advanced.locator('[data-slot=accordion-trigger]')).toHaveCount(0);
  await expect(
    editor.getByRole("textbox", { name: "temperature", exact: true })
  ).toHaveValue("0");
  await expect(
    editor.getByRole("textbox", { name: "max_retries", exact: true })
  ).toHaveValue("2");
});

test("keeps filtered template details aligned with the visible catalog", async ({ page }) => {
  await mockWorkspace(page);
  await page.goto("/solution-templates");
  await searchTable(
    page.locator(".resource-data-table"),
    tableLabels["zh-CN"],
    "不存在的模板"
  );
  await expect(page.getByText("没有匹配的方案模板")).toBeVisible();
  await expect(page.getByText("OpenAI 兼容对话")).toHaveCount(0);
});

test("selects template rows and exports them as a batch", async ({ page }) => {
  await mockWorkspace(page);
  await page.goto("/solution-templates");

  const templateCheckbox = page.getByRole("checkbox", {
    name: "选择模板 OpenAI Compatible Chat",
    exact: true
  });
  await page
    .locator('[data-slot="checkbox"]')
    .filter({ has: templateCheckbox })
    .locator('[data-slot="checkbox-control"]')
    .click();
  await expect(templateCheckbox).toBeChecked();
  await expect(page.getByText("已选择 1 项")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "导出选中" }).click();
  expect((await download).suggestedFilename()).toBe("openai-compatible-chat-1.json");

  await page.getByRole("button", { name: "导入模板" }).click();
  await expect(page).toHaveURL(/\/solution-templates\/import$/);
  const editor = routedEditor(page);
  await editor.locator('[data-slot="file-upload-input"]').setInputFiles({
    name: "templates.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify([
      {
        id: "http-one",
        version: "1",
        name: "HTTP One",
        manifest: { api_version: "solutionbench/v1", provider: "http" }
      },
      {
        id: "http-two",
        version: "1",
        name: "HTTP Two",
        manifest: { api_version: "solutionbench/v1", provider: "http" }
      }
    ]))
  });
  await expect(editor.getByText("待导入 2 个模板版本")).toBeVisible();
  await editor.getByRole("button", { name: "导入 2 个模板" }).click();
  await expect(routedEditor(page).getByRole("textbox", { name: "名称", exact: true })).toHaveValue("HTTP Two");
});

test("imports and exports evaluation templates in batch", async ({ page }) => {
  await mockWorkspace(page);
  await page.goto("/evaluation-templates");

  const evaluationCheckbox = page.getByRole("checkbox", {
    name: "选择评测模板 分类评测",
    exact: true
  });
  await page
    .locator('[data-slot="checkbox"]')
    .filter({ has: evaluationCheckbox })
    .locator('[data-slot="checkbox-control"]')
    .click();
  await expect(evaluationCheckbox).toBeChecked();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "导出选中" }).click();
  expect((await download).suggestedFilename()).toBe("evaluation-templates-1.json");

  await page.getByRole("button", { name: "导入模板" }).click();
  await expect(page).toHaveURL(/\/evaluation-templates\/import$/);
  const editor = routedEditor(page);
  await editor.locator('[data-slot="file-upload-input"]').setInputFiles({
    name: "evaluations.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify([
      {
        id: "eval-one",
        version: "1",
        name: "Eval One",
        method_kind: "deterministic",
        reference_policy: "required",
        metrics: [{ name: "accuracy", version: "1", direction: "higher" }]
      },
      {
        id: "eval-two",
        version: "1",
        name: "Eval Two",
        method_kind: "human-review",
        reference_policy: "none",
        metrics: [{ name: "review_pass_rate", version: "1", direction: "higher" }],
        human_review: {
          review_mode: "accept-reject",
          reviewers_per_case: 1,
          output_schema: {
            type: "object",
            required: ["verdict"],
            properties: { verdict: { type: "string" } }
          }
        }
      }
    ]))
  });
  await expect(editor.getByText("待导入 2 个模板版本")).toBeVisible();
  await editor.getByRole("button", { name: "导入 2 个模板" }).click();
  await expect(page).toHaveURL(/\/evaluation-templates\/eval-two%401$/);
  await expect(
    routedEditor(page).getByRole("textbox", { name: "名称", exact: true })
  ).toHaveValue("Eval Two");
});

test("switches every visible interface string to English", async ({ page }) => {
  await mockWorkspace(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/overview");
  await page.getByRole("button", { name: "切换语言" }).click();

  await expect(page.getByRole("heading", { name: "Resource overview" })).toBeVisible();
  await expect(
    page.locator(
      '[data-slot="sidebar-item"][data-sidebar-key="/solution-templates"]'
    )
  ).toContainText("Solution templates");
  await expect(page.getByRole("link", { name: "Prepare first dataset" })).toBeVisible();
  await expect(page.getByText("资源总览")).toHaveCount(0);
  if (process.env.SB_VISUAL_AUDIT === "1") {
    await page.screenshot({ path: test.info().outputPath("1440-overview-en.png") });
  }
  await page.goto("/solution-templates");
  await page.getByRole("button", { name: "Import templates" }).click();
  await expect(page).toHaveURL(/\/solution-templates\/import$/);
  await expect(routedEditor(page).getByRole("button", { name: "Select files" })).toBeVisible();
  await expect(page.getByText("选择文件")).toHaveCount(0);
  if (process.env.SB_VISUAL_AUDIT === "1") {
    await page.screenshot({
      path: test.info().outputPath("1440-template-import-en.png"),
      fullPage: true
    });
  }
});

test("matches the routed editor composition across languages and widths", async ({ page }) => {
  test.setTimeout(60000);
  await mockWorkspace(page, true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1440, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/solution-templates/openai-compatible-chat");
    const editor = routedEditor(page);
    await expect(editor).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator('[data-slot="sheet-header"], [data-slot="sheet-scroll"], [data-slot="sheet-overlay"]')).toHaveCount(0);
    await expect(editor.getByRole("heading", { name: "编辑方案模板", exact: true })).toBeVisible();
    const bounds = await editor.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThanOrEqual(-1);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width + 1);
    if (width > 860) await expect(routedCatalogLink(page, "solution-templates")).toBeVisible();
    await expect(editor.getByRole("textbox", { name: "名称", exact: true })).toHaveValue("OpenAI Compatible Chat");
    await expect(editor.locator(".resource-editor-identity")).toContainText("v1");
    await editorStage(editor, "parameters");
    await expect(editor.locator('[data-parameter-editor="base_url"]').getByRole("textbox", { name: "默认值", exact: false })).toHaveValue("https://api.example.com/v1");
    await expect(editor.locator('[data-parameter-editor="temperature"]').getByRole("textbox", { name: "默认值", exact: false })).toHaveValue("0");
    const parameterBubbles = editor.locator(".template-parameter-editor .parameter-form-item");
    await expect(parameterBubbles.first()).toBeVisible();
    for (const bubble of await parameterBubbles.all()) {
      await expect(bubble).toHaveAttribute("data-state", "open");
      expect(await bubble.evaluate(el => parseFloat(getComputedStyle(el).borderLeftWidth))).toBe(1);
    }
    await expect(editor.locator(".template-parameter-editor table")).toHaveCount(0);
    const title = editor.locator(".page-header h1");
    const identity = editor.locator(".resource-editor-identity");
    const titleBox = await title.boundingBox();
    const identityBox = await identity.boundingBox();
    expect(titleBox).not.toBeNull();
    expect(identityBox).not.toBeNull();
    expect(titleBox!.x).toBeGreaterThanOrEqual(bounds!.x - 1);
    expect(titleBox!.x + titleBox!.width).toBeLessThanOrEqual(bounds!.x + bounds!.width + 1);
    expect(identityBox!.x).toBeGreaterThanOrEqual(bounds!.x - 1);
    expect(identityBox!.x + identityBox!.width).toBeLessThanOrEqual(bounds!.x + bounds!.width + 1);
    const parameterBubble = editor.locator(".template-parameter-editor .parameter-form-item").first();
    await expect(parameterBubble).toBeVisible();
    expect(await parameterBubble.evaluate(el => parseFloat(getComputedStyle(el).borderTopWidth))).toBe(1);
    await expect(parameterBubble.locator(".content-disclosure-trigger-icon")).toHaveCount(1);
    const step = editor.locator('.editor-step-navigation [aria-current="step"]');
    await expect(step).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.screenshot({ path: test.info().outputPath(`${width}-routed-editor-zh.png`) });
    if (width > 860) await routedCatalogLink(page, "solution-templates").click();
    else await page.goBack();
    await expect(page).toHaveURL(/\/solution-templates$/);
    await expect(routedEditor(page)).toHaveCount(0);
    const table = page.locator(".resource-data-table");
    await openTableSearch(table, tableLabels["zh-CN"]);
    const search = table.locator('[data-slot="table-search"]');
    const filter = table.locator('[data-slot="table-filter-trigger"]');
    const searchBox = await search.boundingBox();
    const filterBox = await filter.boundingBox();
    if (width > 620) expect(searchBox!.width).toBeGreaterThan(filterBox!.width);
    else {
      expect(searchBox!.x).toBeGreaterThanOrEqual(0);
      expect(filterBox!.x).toBeGreaterThanOrEqual(0);
      expect(searchBox!.x + searchBox!.width).toBeLessThanOrEqual(width + 1);
      expect(filterBox!.x + filterBox!.width).toBeLessThanOrEqual(width + 1);
      expect(
        searchBox!.x + searchBox!.width <= filterBox!.x ||
        filterBox!.x + filterBox!.width <= searchBox!.x ||
        searchBox!.y + searchBox!.height <= filterBox!.y ||
        filterBox!.y + filterBox!.height <= searchBox!.y
      ).toBe(true);
    }
    const searchInput = search.getByRole("searchbox");
    await searchInput.fill("不存在的模板");
    await searchInput.press("Enter");
    await expect(page.getByText("没有匹配的方案模板", { exact: true })).toBeVisible();
    const emptySearchBox = await search.boundingBox();
    expect(emptySearchBox!.y).toBe(searchBox!.y);
    await clearTableSearch(table, tableLabels["zh-CN"]);
    await page.getByRole("button", { name: "切换语言", exact: true }).click();
    if (width > 860) {
      await expect(
        page.locator(
          '[data-slot="sidebar-item"][data-sidebar-key="/solution-templates"] [data-slot="sidebar-item-content"]'
        )
      ).toHaveCSS("height", "36px");
      await expect(
        page.locator(
          '[data-slot="sidebar-item"][data-sidebar-key="/evaluation-templates"] [data-slot="sidebar-item-content"]'
        )
      ).toHaveCSS("height", "36px");
    }
    await page.getByRole("button", { name: "Edit OpenAI Compatible Chat", exact: true }).click();
    const englishEditor = routedEditor(page);
    await expect(englishEditor.getByRole("heading", { name: "Edit solution template", exact: true })).toBeVisible();
    await expect(englishEditor.getByRole("textbox", { name: "Name", exact: true })).toHaveValue("OpenAI Compatible Chat");
    await page.screenshot({ path: test.info().outputPath(`${width}-routed-editor-en.png`) });
    if (width > 860) await routedCatalogLink(page, "solution-templates").click();
    else await page.goBack();
    await page.getByRole("button", { name: "Switch language", exact: true }).click();
  }
});

test("keeps routed import actions clear and resolved parameter groups readable", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1440, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/solution-templates");
    await page.getByRole("button", { name: "导入模板", exact: true }).click();
    await expect(page).toHaveURL(/\/solution-templates\/import$/);
    const importEditor = routedEditor(page);
    await expect(importEditor.getByRole("heading", { name: "导入方案模板", exact: true })).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    const hint = await importEditor.locator('[data-slot="file-upload"]').boundingBox();
    const actionGroup = importEditor.locator(".sheet-actions");
    await actionGroup.scrollIntoViewIfNeeded();
    const actions = await actionGroup.boundingBox();
    expect(hint).not.toBeNull();
    expect(actions).not.toBeNull();
    expect(hint!.y + hint!.height).toBeLessThan(actions!.y);
    expect(actions!.y).toBeGreaterThanOrEqual(-1);
    expect(actions!.y + actions!.height).toBeLessThanOrEqual(901);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.screenshot({ path: test.info().outputPath(`${width}-routed-import-actions.png`), fullPage: true });
    if (width > 860) await routedCatalogLink(page, "solution-templates").click();
    else await page.goBack();
    await page.goto("/solutions/sol-1");
    const solutionEditor = routedEditor(page);
    await solutionEditor.getByRole("tab", { name: "固化快照", exact: true }).click();
    const item = solutionEditor.locator('[data-parameter-name="base_url"]');
    const term = await item.locator("dt").boundingBox();
    const value = await item.locator("dd").boundingBox();
    if (width > 620) expect(value!.x).toBeGreaterThan(term!.x + term!.width);
    else expect(value!.y).toBeGreaterThan(term!.y + term!.height);
    const advanced = page.locator(".solution-parameter-group").filter({ has: page.locator('[data-parameter-name="temperature"]') });
    await expect(page.locator(".solution-parameter-group h3").first()).toHaveCSS(
      "font-size", "20px"
    );
    await expect(page.locator(".solution-parameter-group header span").first()).toHaveCSS(
      "background-color", "rgb(235, 235, 235)"
    );
    await expect(advanced.locator("[data-slot=accordion-trigger]")).toHaveCount(0);
    await expect(advanced.locator('[data-parameter-name="temperature"] dd')).toHaveText("0");
    const zero = advanced.locator('[data-parameter-name="temperature"]');
    await expect(zero.locator("dd > code.solution-parameter-inline")).toHaveText("0");
    await waitForStablePaint(page);
    const zeroTerm = await zero.locator("dt").boundingBox();
    expect(zeroTerm!.x).toBe(term!.x);
    if (width > 620) {
      const alignment = await zero.evaluate(element => {
        const term = element.querySelector("dt")!.getBoundingClientRect();
        const value = element.querySelector("dd")!.getBoundingClientRect();
        return Math.abs(value.y - term.y);
      });
      expect(alignment).toBeLessThan(1);
    }
    await page.screenshot({ path: test.info().outputPath(`${width}-resolved-parameters.png`) });
    if (width > 860) await routedCatalogLink(page, "solutions").click();
    else await page.goto("/solutions");
    await page.goto("/datasets/data-1");
    const datasetEditor = routedEditor(page);
    await datasetEditor.getByRole("tab", { name: "数据版本", exact: true }).click();
    const casesTable = datasetEditor.locator('.dataset-cases-table [data-slot="table"]');
    await expect(
      casesTable.locator('[data-slot="table-body"] [data-slot="table-row"]')
    ).toHaveCount(10);
    await expect(casesTable).toHaveAttribute("data-page-count", "2");
    await expect(datasetEditor.getByText("该版本没有用例", { exact: false })).toHaveCount(0);
    await page.screenshot({ path: test.info().outputPath(`${width}-dataset-preview.png`) });
    if (width > 860) await routedCatalogLink(page, "datasets").click();
    else await page.goto("/datasets");
    await expect(page).toHaveURL(/\/datasets$/);
    await expect(routedEditor(page)).toHaveCount(0);
    await expect(page.locator(".dataset-catalog")).toBeVisible();
  }
});

test("renders populated resource and detail pages without errors or clipping", async ({ page }) => {
  test.setTimeout(360000);
  await mockWorkspace(page, true);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  const routes = [
    { path: "/overview", heading: "资源总览" },
    { path: "/tasks", heading: "任务目录" },
    { path: "/tasks/text-classification", heading: "编辑 Task" },
    { path: "/solution-templates", heading: "方案模板" },
    { path: "/solution-templates/openai-compatible-chat", heading: "编辑方案模板" },
    {
      path: "/evaluation-templates",
      heading: "评测模板"
    },
    {
      path: "/evaluation-templates/classification-evaluation",
      heading: "编辑评测模板"
    },
    { path: "/datasets", heading: "数据集与版本" },
    { path: "/datasets/data-1", heading: "编辑数据集" },
    { path: "/solutions", heading: "方案实例" },
    { path: "/solutions/sol-1", heading: "编辑方案" },
    { path: "/plans", heading: "评测计划" },
    { path: "/plans/plan-1", heading: "编辑评测计划" },
    { path: "/runs", heading: "运行与证据" },
    { path: "/runs/run-1", heading: "分类服务", dialog: true }
  ] as const;

  for (const width of [1440, 1024, 960, 768, 620, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const { path, heading } = route;
      await page.goto(path);
      if ("dialog" in route && route.dialog) {
        await expect(
          page.getByRole("dialog").getByRole("heading", { name: heading }).first()
        ).toBeVisible();
        await waitForDrawerSettled(page);
      } else {
        await expect(page.locator("h1").filter({ hasText: heading }).first()).toBeVisible();
      }
      await expect(page.locator(".loading-state")).toHaveCount(0);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, `${path} overflows at ${width}px`).toBeLessThanOrEqual(width + 1);
      for (const action of await page.locator(".page-header-actions > *").all()) {
        const bounds = await action.boundingBox();
        if (bounds) {
          expect(bounds.x, `${path} action starts outside ${width}px`).toBeGreaterThanOrEqual(-1);
          expect(bounds.x + bounds.width, `${path} action clips at ${width}px`).toBeLessThanOrEqual(width + 1);
        }
      }
      if (process.env.SB_VISUAL_AUDIT === "1") {
        await page.screenshot({ path: test.info().outputPath(`${width}-${path.slice(1).replaceAll("/", "-")}.png`) });
      }
    }
  }
  expect(pageErrors).toEqual([]);
});

test.describe("quiet workbench interaction evidence", () => {
  test("preserves compact summaries and stable routed editor identity", async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL,
      recordVideo: { dir: test.info().outputPath("motion"), size: { width: 375, height: 900 } }
    });
    const page = await context.newPage();
    try {
    await mockWorkspace(page, true);
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto("/plans");
    const summary = page.locator(".resource-mobile-summary").first();
    await expect(summary).toBeVisible();
    await expect(summary).toContainText("任务 文本分类");
    await expect(summary).toContainText("方案 1");

    await page.goto("/tasks");
    const row = page.locator(".resource-data-table tbody tr").first();
    await row.hover();
    const taskCheckbox = row.locator('input[type="checkbox"]');
    await expect(row.locator('[data-slot="checkbox-indicator"]')).toBeVisible();
    await expect(taskCheckbox).toHaveAttribute("aria-label", "选择任务 文本分类");
    await taskCheckbox.check({ force: true });
    await expect(row).toHaveAttribute("data-selected", "true");
    await expect(row.locator(".resource-mobile-summary")).toHaveCSS("color", "rgb(54, 54, 54)");
    await expect(row.locator(".resource-mobile-summary-label").first()).toHaveCSS("color", "rgb(54, 54, 54)");
    await expect(row.locator(".resource-name-button-chevron")).toHaveCSS("color", "rgb(99, 99, 99)");
    await expect(row.locator(".resource-name-button-chevron path")).toHaveCSS("color", "rgb(99, 99, 99)");
    await expect(page.locator(".selection-bar")).toContainText("已选择 1 项");
    if (process.env.SB_VISUAL_AUDIT === "1") {
      await page.screenshot({ path: test.info().outputPath("selected-row-375.png") });
    }

    const create = page.getByRole("button", { name: "新建任务" }).first();
    await create.click();
    await expect(page).toHaveURL(/\/tasks\/new$/);
    const editor = routedEditor(page);
    await expect(editor.getByRole("heading", { name: "新建任务", exact: true })).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator('[data-slot="sheet-header"], [data-slot="sheet-scroll"], [data-slot="sheet-overlay"]')).toHaveCount(0);
    if (process.env.SB_VISUAL_AUDIT === "1") {
      await page.screenshot({ path: test.info().outputPath("routed-editor-375.png") });
    }
    await page.goBack();
    await expect(page).toHaveURL(/\/tasks$/);
    await expect(page.getByRole("button", { name: "新建任务" }).first()).toBeVisible();

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.getByRole("button", { name: "新建任务" }).first().click();
    await expect(routedEditor(page)).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    if (process.env.SB_VISUAL_AUDIT === "1") {
      await page.screenshot({ path: test.info().outputPath("reduced-motion-routed-editor-375.png") });
    }
    } finally {
      await context.close();
      await page.video()?.saveAs(test.info().outputPath("interaction-375.webm"));
    }
  });
});

test("keeps primary routes within desktop and mobile viewports", async ({ page }) => {
  test.setTimeout(140000);
  await mockWorkspace(page);
  for (const width of [1440, 1280, 1100, 1024, 960, 860, 768, 620, 480, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "/overview",
      "/tasks",
      "/tasks/text-classification",
      "/solution-templates",
      "/evaluation-templates",
      "/datasets",
      "/solutions",
      "/plans",
      "/runs"
    ]) {
      await page.goto(path);
      const layout = await page.evaluate(() => ({
        inner: window.innerWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth
      }));
      expect(
        Math.max(layout.document, layout.body),
        `${path} should not overflow at ${width}px`
      ).toBeLessThanOrEqual(layout.inner + 1);
    }
    if (width >= 861) {
      const railBox = await page.locator('[data-slot="sidebar"]').boundingBox();
      expect(railBox?.width, `desktop rail width at ${width}px`).toBe(224);
    }
  }
});

test("keeps routed editors responsive across the breakpoint matrix", async ({ page }) => {
  test.setTimeout(240000);
  await mockWorkspace(page, true);
  const targets = [
    ["/tasks", "新建任务"],
    ["/solution-templates", "创建模板"],
    ["/evaluation-templates", "添加评测模板"],
    ["/datasets", "新建数据集"],
    ["/solutions", "创建方案"],
    ["/plans", "新建计划"],
    ["/schedules", "新建定时任务"]
  ] as const;

  for (const width of [1440, 960, 768, 620, 480, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, button] of targets) {
      await page.goto(path);
      await page.getByRole("button", { name: button }).first().click();
      const editor = routedEditor(page);
      await expect(editor).toBeVisible();
      await expect(editor.locator("h1").first()).toBeVisible();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(page.locator('[data-slot="sheet-header"], [data-slot="sheet-scroll"], [data-slot="sheet-overlay"]')).toHaveCount(0);
      const editorBox = await editor.boundingBox();
      expect(editorBox, `${button} routed editor at ${width}px`).not.toBeNull();
      expect(editorBox!.x, `${button} routed editor left at ${width}px`).toBeGreaterThanOrEqual(-1);
      expect(
        editorBox!.x + editorBox!.width,
        `${button} routed editor right at ${width}px`
      ).toBeLessThanOrEqual(width + 1);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, `${button} page overflow at ${width}px`).toBeLessThanOrEqual(
        width + 1
      );
      if (process.env.SB_VISUAL_AUDIT === "1") {
        await page.screenshot({ path: test.info().outputPath(`${width}-${path.slice(1)}-routed-editor.png`), fullPage: true });
      }
      await page.goBack();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(routedEditor(page)).toHaveCount(0);
    }
  }
});

test("uses the monochrome palette and survives 200% text scaling", async ({ page }) => {
  await mockWorkspace(page);
  await page.goto("/overview");

  const tokens = await page.evaluate(() => {
    const styles = getComputedStyle(document.documentElement);
    return {
      canvas: styles.getPropertyValue("--paper").trim(),
      surface: styles.getPropertyValue("--surface").trim(),
      text: styles.getPropertyValue("--ink").trim(),
      border: styles.getPropertyValue("--line").trim()
    };
  });
  expect(tokens).toEqual({
    canvas: "#f6f6f6",
    surface: "#ffffff",
    text: "#171717",
    border: "#e5e5e5"
  });
  await expect(page.getByRole("link", { name: "跳到主要内容" })).toHaveCount(1);

  await page.setViewportSize({ width: 375, height: 900 });
  for (const path of ["/overview", "/tasks", "/solution-templates", "/plans", "/runs"]) {
    await page.goto(path);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");
    if (process.env.SB_VISUAL_AUDIT === "1") {
      await page.screenshot({ path: test.info().outputPath(`200-percent-${path.slice(1)}.png`) });
    }
    const layout = await page.evaluate(() => ({
      inner: window.innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth
    }));
    expect(
      Math.max(layout.document, layout.body),
      `${path} should not overflow at 200% text scaling`
    ).toBeLessThanOrEqual(layout.inner + 1);
  }
});
