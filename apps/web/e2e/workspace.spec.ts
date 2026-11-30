import { templateCalculation } from "../src/metricVariables";
import type { MetricCalculation } from "../src/types";
import { mockWorkspace, task } from "./fixtures";
import { expect, test } from "@playwright/test";
import { expectReadableText } from "./contrast";
import fs from "node:fs/promises";
import {
  clearTableSearch,
  openTableSearch,
  searchTable,
  tableLabels
} from "./table-controls";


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

async function openSelect(trigger: import("@playwright/test").Locator) {
  await trigger.scrollIntoViewIfNeeded();
  await trigger.focus();
  await trigger.press("Enter");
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
          const saved = { ...body, source: "user" };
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
      await page.getByRole("option", { name: en ? "Evaluation method" : "评测方法", exact: true }).click();
      await filterDialog
        .locator('[data-slot="filter-value"] [data-slot="select-trigger"]')
        .click();
      await expect(page.getByRole("option")).toHaveCount(4);
      await expect(page.getByRole("option", { name: en ? "Performance and cost" : "性能与成本", exact: true })).toHaveCount(0);
      await expect(page.getByRole("option", { name: en ? "Metric plugin" : "指标插件", exact: true })).toBeVisible();
      await page.keyboard.press("Escape");
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: en ? "Add evaluation template" : "添加评测模板", exact: true }).click();
      const drawer = page.getByRole("dialog");
      await expect(drawer.getByRole("heading", { name: en ? "Basic information" : "基本信息", exact: true })).toBeVisible();
      await drawer.getByRole("textbox", { name: en ? "Unique ID" : "唯一 ID", exact: true }).fill("plugin-test");
      await drawer.getByRole("textbox", { name: en ? "Name" : "名称", exact: true }).fill("Plugin test");
      await openSelect(drawer.getByRole("button", { name: en ? /Evaluation method$/ : /评测方法$/ }));
      await expect(page.getByRole("option")).toHaveCount(4);
      await expect(page.getByRole("option", { name: /Python|Performance and cost|性能与成本/ })).toHaveCount(0);
      await page.getByRole("option", { name: en ? "Metric plugin" : "指标插件", exact: true }).click();
      await editorStage(drawer, "advanced");
      const plugin = drawer.getByRole("region", { name: en ? "Metric plugin" : "指标插件", exact: true });
      await plugin.getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑", exact: true }).click();
      const pluginValue = { artifact_id: "approved-plugin@1", entrypoint: "metrics:score", dependencies: [], runtime_image: "approved-runtime@1" };
      await plugin.getByRole("textbox").fill(JSON.stringify(pluginValue));
      await drawer.getByRole("button", { name: en ? "Save template" : "保存模板", exact: true }).click();
      await expect(page).toHaveURL(/plugin-test%401$/);
      expect(posts[0]).toMatchObject({ method_kind: "python-plugin", plugin: pluginValue });

      await page.goto("/evaluation-templates/field-test%401");
      await expect(drawer.getByRole("heading", { name: en ? "Edit evaluation template" : "编辑评测模板", exact: true })).toBeVisible();
      await editorStage(drawer, "metrics");
      await editorStage(drawer, "basics");
      await drawer.getByRole("textbox", { name: en ? "Name" : "名称", exact: true }).fill("Token usage updated");
      const method = drawer.getByRole("button", { name: en ? /Evaluation method$/ : /评测方法$/ });
      await expect(method).toContainText(en ? "Performance and cost" : "性能与成本");
      await openSelect(method);
      await expect(page.getByRole("option", { name: en ? "Performance and cost" : "性能与成本", exact: true })).toBeDisabled();
      await page.keyboard.press("Escape");
      await editorStage(drawer, "advanced");
      await drawer.getByRole("button", { name: en ? "Save new version" : "保存新版本", exact: true }).click();
      await expect(page).toHaveURL(/field-test%402$/);
      expect(posts[1]).toMatchObject({ method_kind: "performance-cost", metrics: formulaTemplate.metrics });
      await expect(drawer.getByRole("heading", { name: en ? "Edit evaluation template" : "编辑评测模板", exact: true })).toBeVisible();
      await editorStage(drawer, "metrics");
      await editorStage(drawer, "basics");
      await openSelect(method);
      await page.getByRole("option", { name: en ? "Deterministic metrics" : "确定性指标", exact: true }).click();
      await openSelect(method);
      await expect(page.getByRole("option")).toHaveCount(4);
      await expect(page.getByRole("option", { name: en ? "Performance and cost" : "性能与成本", exact: true })).toHaveCount(0);
      await page.getByRole("option", { name: en ? "Deterministic metrics" : "确定性指标", exact: true }).click();
      await expect(page.getByRole("option")).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      expect(
        await drawer
          .locator(".resource-editor-workspace")
          .evaluate(el => el.scrollWidth <= el.clientWidth + 1)
      ).toBe(true);
    });
  }
}

test("metric field types reject invalid numeric drafts and keep nested tryout isolated", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [formulaTemplate] } }));
  await page.route("**/api/v1/metrics/preview", route => route.fulfill({ json: { value: 1, evaluated: 1, skipped: 0, error_count: 0 } }));
  await page.goto("/evaluation-templates/field-test%401");
  const drawer = page.getByRole("dialog");
  await expect(drawer.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
  await editorStage(drawer, "metrics");
  const edit = drawer.getByRole("button", { name: "编辑指标 total_tokens", exact: true });
  await edit.click();
  const modal = page.getByRole("dialog", { name: "编辑指标", exact: true });
  const first = modal.locator(".template-metric-properties");
  await appendField(first.locator(":scope > .configuration-field-list"), "multiplier");
  await first.getByRole("button", { name: /multiplier的值类型$/ }).click();
  await page.getByRole("option", { name: "数值", exact: true }).click();
  const number = first.getByRole("textbox", { name: "指标字段.multiplier", exact: true });
  await number.fill("-");
  await modal.getByRole("button", { name: "完成", exact: true }).click();
  await expect(number).toHaveValue("-");
  await expect(number).toBeFocused();
  await number.fill("0");
  await number.press("Enter");
  await expect(modal).toBeVisible();
  await modal.getByRole("button", { name: "完成", exact: true }).focus();
  await page.keyboard.press("Tab");
  expect(await modal.evaluate(element => element.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Shift+Tab");
  expect(await modal.evaluate(element => element.contains(document.activeElement))).toBe(true);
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
  await expect(modal).toBeVisible();
  await modal.getByRole("button", { name: "完成", exact: true }).click();
  await expect(edit).toBeFocused();
  await expect(drawer.locator('[data-editor-target="metrics"] button')).toHaveAttribute("aria-current", "step");
  const config = drawer.getByRole("region", { name: "完整指标定义", exact: true });
  await config.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  expect(JSON.parse(await config.getByRole("textbox").inputValue())[0]).toEqual({ ...formulaTemplate.metrics[0], calculation: variableFormula, multiplier: 0 });
});

test("metric dialog validates names and discards close and Escape drafts before saving a revision", async ({ page }) => {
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
  const drawer = page.getByRole("dialog");
  await expect(drawer.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
  await editorStage(drawer, "metrics");
  const edit = drawer.getByRole("button", { name: "编辑指标 total_tokens", exact: true });
  const modal = page.getByRole("dialog", { name: "编辑指标", exact: true });
  for (const action of ["dialog-close", "Escape"]) {
    await edit.click();
    await modal.getByRole("textbox", { name: "指标字段.name", exact: true }).fill("discard");
    if (action === "Escape") await page.keyboard.press("Escape");
    else await modal.locator('[data-slot="dialog-close"]').click();
    await expect(modal).toHaveCount(0);
    await expect(edit).toBeFocused();
  }
  await edit.click();
  const name = modal.getByRole("textbox", { name: "指标字段.name", exact: true });
  await expect(name).toHaveValue("total_tokens");
  for (const invalid of ["", "other"]) {
    await name.fill(invalid);
    await modal.getByRole("button", { name: "完成", exact: true }).click();
    await expect(name).toBeFocused();
    await expect(modal.getByRole("alert")).toContainText("字段名不能为空或重复");
  }
  await name.fill("renamed_metric");
  await modal.getByRole("button", { name: "完成", exact: true }).click();
  await expect(drawer.getByRole("textbox", { name: "指标名称", exact: true }).first()).toHaveValue("renamed_metric");
  expect(posts).toHaveLength(0);
  await editorStage(drawer, "advanced");
  await drawer.getByRole("button", { name: "保存新版本", exact: true }).click();
  await expect(page).toHaveURL(/field-test%402$/);
  expect(posts).toHaveLength(1);
  expect(posts[0].metrics).toEqual([{ ...formulaTemplate.metrics[0], calculation: variableFormula, name: "renamed_metric" }, other]);
  expect(original.metrics[0].name).toBe("total_tokens");
});

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 960, 620, 375, 320]) {
    test(`inline template metric field list ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      if (width === 320) await page.emulateMedia({ reducedMotion: "reduce" });
      await mockWorkspace(page, true, { language });
      const en = language === "en";
      const metric = { ...formulaTemplate.metrics[0], unit: "token", extension: { nested: { count: 0, active: false } } };
      const other = { ...formulaTemplate.metrics[0], name: "other_metric" };
      let writes = 0;
      await page.route("**/api/v1/evaluation-templates**", route => { if (route.request().method() === "POST") writes++; return route.fulfill({ json: { items: [{ ...formulaTemplate, metrics: [metric, other] }] } }); });
      await page.goto("/evaluation-templates/field-test%401");
      const drawer = page.getByRole("dialog");
      const edit = drawer.getByRole("heading", { name: en ? "Edit evaluation template" : "编辑评测模板", exact: true });
      await expect(edit).toBeVisible();
      await editorStage(drawer, "metrics");
      const metricsList = drawer.locator(".template-metric-list");
      const metricsTable = directTable(metricsList);
      await expect(metricsTable.locator('[data-slot="table-head"] th').first()).toHaveText(en ? "Metric name" : "指标名称");
      await expect(metricsTable.locator('[data-slot="search-field-trigger"]').first()).toBeVisible();
      await expect(metricsTable.locator('[data-slot="table-filter-trigger"]').first()).toBeVisible();
      await expect(drawer.locator(".template-metric-properties")).toHaveCount(0);
      const editMetric = drawer.getByRole("button", { name: en ? "Edit metric total_tokens" : "编辑指标 total_tokens", exact: true });
      await editMetric.click();
      const modal = page.getByRole("dialog", { name: en ? "Edit metric" : "编辑指标", exact: true });
      const first = modal.locator(".template-metric-properties");
      const list = first.locator(":scope > .configuration-field-list");
      await expect(modal).toBeVisible();
      expect(
        await modal
          .locator('[data-slot="dialog-scroll"]')
          .evaluate(element => element.scrollWidth <= element.clientWidth + 1)
      ).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await expect(drawer.getByRole("button", { name: /Manage fields|管理字段/ })).toHaveCount(0);
      await expect(modal.locator('.field-list-expand[aria-expanded="false"]')).toHaveCount(0);
      const fieldTable = directTable(list);
      await expect(fieldTable.locator('[data-slot="table-head"] th').first()).toHaveText(en ? "Field name" : "字段名称");
      await expect(fieldTable.locator('[data-slot="search-field-trigger"]').first()).toBeVisible();
      for (const name of en ? ["Metric scope", "Error handling"] : ["指标范围", "异常处理方式"]) {
        const row = list.locator("[data-field-list-main-row]").filter({ has: page.getByText(name, { exact: true }) });
        await expect(row.locator(".field-list-lock")).toHaveCount(1);
        await expect(row.getByRole("button", { name: /Remove|移除/ })).toHaveCount(0);
      }
      await expectTemplateFormulaLast(first);
      await list.locator(":scope > .field-list-add-bar button").click();
      const draft = list.locator("[data-field-list-main-row] .field-list-name input").last();
      await draft.fill("name");
      await draft.press("Enter");
      await expect(draft).toHaveAttribute("aria-invalid", "true");
      await modal.getByRole("button", { name: en ? "Done" : "完成", exact: true }).click();
      await expect(draft).toBeFocused();
      await draft.press("Escape");
      await expect(modal).toBeVisible();
      await expect(draft).toHaveValue("field");
      await draft.fill("blur_field");
      await draft.press("Tab");
      await expect(list.locator('input[value="blur_field"]')).toHaveCount(1);
      await list.getByRole("button", { name: en ? "Remove blur_field" : "移除 blur_field", exact: true }).click();
      await appendField(list, "extra_note");
      const addedRow = list.locator("[data-field-list-main-row]").filter({ has: page.locator('input[value="extra_note"]') });
      const addedKey = await addedRow.getAttribute("data-key");
      const fieldName = list.locator(`tbody tr[data-key="${addedKey}"] .field-list-name input`);
      await expect(fieldName).toBeFocused();
      await fieldName.press("Tab");
      await page.keyboard.press("Shift+Tab");
      await expect(fieldName).toBeFocused();
      await first.getByRole("textbox", { name: en ? "Metric fields.extra_note" : "指标字段.extra_note", exact: true }).fill("保留 0 / false");
      await fieldName.fill("renamed_note");
      await fieldName.press("Enter");
      await expect(fieldName).toHaveValue("renamed_note");
      await first.getByRole("textbox", { name: en ? "Metric fields.renamed_note" : "指标字段.renamed_note", exact: true }).fill("revised");
      await list.getByRole("button", { name: en ? "Remove Unit" : "移除 单位", exact: true }).click();
      await expectTemplateFormulaLast(first);
      if (process.env.INLINE_FIELD_EVIDENCE) { await fs.mkdir(process.env.INLINE_FIELD_EVIDENCE, { recursive: true }); await page.screenshot({ path: `${process.env.INLINE_FIELD_EVIDENCE}/${language}-${width}-dialog.png` }); }
      await modal.getByRole("button", { name: en ? "Done" : "完成", exact: true }).click();
      await expect(editMetric).toBeFocused();
      await editMetric.click();
      const note = modal.getByRole("textbox", { name: en ? "Metric fields.renamed_note" : "指标字段.renamed_note", exact: true });
      await expect(note).toHaveValue("revised");
      await note.fill("discard this");
      await modal.getByRole("button", { name: en ? "Cancel" : "取消", exact: true }).click();
      await expect(editMetric).toBeFocused();
      await appendField(metricsList, "temporary_metric");
      const handles = metricsList.locator(".field-list-drag-handle");
      await handles.first().dragTo(metricsList.locator(".field-list-row").nth(1));
      await expect(metricsList.locator(".field-list-name input").first()).toHaveValue("other_metric");
      await handles.first().dragTo(metricsList.locator(".field-list-row").nth(1));
      await drawer.getByRole("button", { name: en ? "Remove temporary_metric" : "移除 temporary_metric", exact: true }).click();
      const config = drawer.getByRole("region", { name: en ? "Full metric definitions" : "完整指标定义", exact: true });
      await config.getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑", exact: true }).click();
      const result = JSON.parse(await config.getByRole("textbox").inputValue());
      const { unit: _unit, ...rest } = metric;
      expect(result).toEqual([{ ...rest, calculation: variableFormula, renamed_note: "revised" }, other]);
      await config.getByRole("tab", { name: en ? "Visual editor" : "可视化编辑", exact: true }).click();
      expect(await drawer.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (process.env.INLINE_FIELD_EVIDENCE) { await fs.mkdir(process.env.INLINE_FIELD_EVIDENCE, { recursive: true }); await page.screenshot({ path: `${process.env.INLINE_FIELD_EVIDENCE}/${language}-${width}-list.png` }); }
      await drawer.getByRole("button", { name: en ? "Cancel" : "取消", exact: true }).click();
      expect(writes).toBe(0);
      await page.goBack();
      await expect(edit).toBeVisible(); await editorStage(drawer, "metrics");
      await config.getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑", exact: true }).click();
      expect(JSON.parse(await config.getByRole("textbox").inputValue())).toEqual([metric, other]);
    });
  }
}

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 320]) {
    test(`inline nested array and output mapping ${language} ${width}`, async ({ page }) => {
      await mockWorkspace(page, true, { language });
      await page.setViewportSize({ width, height: 1000 });
      const en = language === "en";
      const schema = { type: "object", properties: { label: { type: "string" }, tokens: { type: "integer" } } };
      const template = { id: "openai-compatible-chat", version: "1", name: "Field template", source: "user", parameters: [{ name: "output_mapping", type: "object", description: "Mapping", default: {} }], manifest: { provider: "openai-compatible", name: "{{name}}", extra: { list: [0, false, {}, []] } } };
      const solution = { id: "sol-1", name: "分类服务", version: "1", task_id: task.id, task_version: "1", provider: "openai-compatible", solution_template_id: template.id, solution_template_version: "1", resolved_parameters: { name: "分类服务", output_mapping: { label: "$.response.label" } }, manifest: template.manifest };
      await page.route("**/api/v1/tasks", route => route.fulfill({ json: { items: [{ ...task, output_schema: schema }] } }));
      await page.route("**/api/v1/solution-templates**", route => route.fulfill({ json: { items: [template] } }));
      await page.route("**/api/v1/solutions", route => route.fulfill({ json: { items: [solution] } }));
      await page.goto("/solution-templates/openai-compatible-chat%401");
      const dialog = page.getByRole("dialog");
      await expect(dialog.getByRole("heading", { name: en ? "Edit solution template" : "编辑方案模板", exact: true })).toBeVisible();
      await editorStage(dialog, "advanced");
      const listPath = en ? "Template manifest.extra.list" : "模板清单.extra.list";
      const list = dialog.locator(`[data-field-list-label="${listPath}"]`);
      await list.locator(":scope > .field-list-add-bar button").click();
      const tail = list.getByRole("textbox", { name: `${listPath}[4]`, exact: true });
      await tail.pressSequentially("abc");
      await expect(tail).toHaveValue("abc");
      await expect(tail).toBeFocused();
      await list.locator("[data-field-list-main-row] .field-list-drag-handle").first().dragTo(list.locator("[data-field-list-main-row]").nth(1));
      await list.getByRole("button", { name: `${en ? "Remove" : "移除"} ${listPath}[2]`, exact: true }).click();
      const manifest = dialog.getByRole("region", { name: en ? "Template manifest" : "模板清单", exact: true });
      await manifest.getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑", exact: true }).click();
      expect(JSON.parse(await manifest.getByRole("textbox").inputValue()).extra.list).toEqual([false, 0, [], "abc"]);
      await dialog.getByRole("button", { name: en ? "Cancel" : "取消", exact: true }).click();
      await page.goto("/solutions/sol-1");
      await expect(dialog.getByRole("heading", { name: en ? "Edit solution" : "编辑方案", exact: true })).toBeVisible();
      await editorStage(dialog, "parameters");
      const mapping = dialog.locator(".parameter-output-mapping");
      const mappingTable = directTable(mapping);
      await expect(mappingTable.locator('[data-slot="table-head"] th').first()).toHaveText(en ? "Task output field" : "任务输出字段");
      await expect(mappingTable.locator('[data-slot="search-field-trigger"]').first()).toBeVisible();
      await mapping.getByRole("button", { name: en ? "Add output mapping" : "添加输出映射", exact: true }).click();
      await expect(mapping.getByRole("button", { name: en ? "Add output mapping" : "添加输出映射", exact: true })).toHaveCount(0);
      await mapping.getByRole("textbox", { name: en ? "Provider response path or mapping expression" : "服务响应路径或映射表达式", exact: true }).last().fill("$.response.tokens");
      const omitMissing = mapping.getByRole("checkbox", { name: en ? "Omit when missing" : "字段缺失时省略", exact: true }).last();
      await mapping.locator('.field-list-mapping-value [data-slot="checkbox-control"]').last().click();
      await expect(omitMissing).toBeChecked();
      await mapping.getByRole("button", { name: en ? "Remove label" : "移除 label", exact: true }).click();
      await dialog.getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑", exact: true }).click();
      expect(JSON.parse(await dialog.locator("textarea.code-editor, .code-editor textarea").inputValue()).output_mapping).toEqual({ tokens: "$.response.tokens | optional" });
      expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    });
  }
}

test("legacy template keeps its formula entry last without creating a calculation", async ({ page }) => {
  await mockWorkspace(page, true);
  const metric = { name: "legacy_metric", scope: "aggregate", version: "1", direction: "higher", note: "preserved" };
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [{ ...formulaTemplate, metrics: [metric] }] } }));
  await page.goto("/evaluation-templates/field-test%401");
  const drawer = page.getByRole("dialog");
  await expect(drawer.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
  await editorStage(drawer, "metrics");
  await drawer.getByRole("button", { name: "编辑指标 legacy_metric", exact: true }).click();
  const modal = page.getByRole("dialog", { name: "编辑指标", exact: true });
  const first = modal.locator(".template-metric-properties");
  await expectTemplateFormulaLast(first);
  await expect(first.getByRole("button", { name: "配置字段公式", exact: true })).toBeVisible();
  await modal.getByRole("button", { name: "完成", exact: true }).click();
  const config = drawer.getByRole("region", { name: "完整指标定义", exact: true });
  await config.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  expect(JSON.parse(await config.getByRole("textbox").inputValue())).toEqual([metric]);
});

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
      const dialog = page.getByRole("dialog");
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
      expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await dialog.getByRole("button", { name: en ? "Cancel" : "取消", exact: true }).click();
      expect(writes).toBe(0);
    });

    test(`refined sidebar editors ${language} ${width}`, async ({ page }) => {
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
        const dialog = page.getByRole("dialog");
        await expect(dialog.getByRole("heading", { name: entry.edit, exact: true })).toBeVisible();
        await waitForStablePaint(page);
        await expect(page.locator(".editor-drawer")).toHaveCount(1);
        if (width === 320) {
          expect(await dialog.locator(".editor-section").evaluateAll(sections => sections.every(section =>
            parseFloat(getComputedStyle(section).animationDuration) <= 0.001
          ))).toBe(true);
        }
        const actions = dialog.locator(".sheet-actions");
        await expect(actions.getByRole("button").last()).toBeInViewport();
        expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        if (width <= 620) expect(Math.round((await dialog.boundingBox())!.width)).toBe(width);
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
        expect(box.y + box.height).toBeLessThanOrEqual(footer.y + 1);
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
  const dialog = page.getByRole("dialog");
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
  const dialog = page.getByRole("dialog");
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
  const calculation = { engine: "metric-formula/v1", expression: "max(char_length(normalize(expected)) - char_errors(normalize(expected), normalize(actual)), 0)", denominator: "char_length(normalize(expected))", bindings: { expected: "answer.text", actual: "output.text" }, aggregation: "ratio-of-sums", missing: "skip", extension: { preserved: true } };
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [{ ...formulaTemplate, metrics: [{ name: "character_accuracy", calculation }] }] } }));
  const previews: Record<string, unknown>[] = [];
  await page.route("**/api/v1/metrics/preview", route => {
    previews.push(route.request().postDataJSON());
    return route.fulfill({ json: { value: 0.5, numerator: 1, denominator: 2, evaluated: 1, skipped: 0, error_count: 0 } });
  });
  await page.goto("/evaluation-templates/field-test%401");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
      await editorStage(dialog, "metrics");
  const modal = page.getByRole("dialog", { name: "编辑指标", exact: true });
  await dialog.getByRole("button", { name: /编辑指标 / }).first().click();
  const editor = modal.locator(".metric-calculation-form");
  const expression = editor.getByRole("combobox", { name: "计算公式", exact: true });
  await expect(expression).toHaveValue(/ratio_of_sums\(max\(char_length\(normalize\(\[answer_text\]\)\)/);
  await expect(editor).not.toContainText("字段绑定");
  await expect(editor).not.toContainText("汇总与缺失");
  const configuration = dialog.getByRole("region", { name: "完整指标定义", exact: true });
  await modal.getByRole("button", { name: "完成", exact: true }).click();
  await configuration.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  expect(JSON.parse(await configuration.getByRole("textbox").inputValue())[0].calculation).toEqual(templateCalculation(calculation as MetricCalculation));
  await configuration.getByRole("tab", { name: "可视化编辑", exact: true }).click();
  await dialog.getByRole("button", { name: /编辑指标 / }).first().click();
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
  await expression.fill("mean(equal([answer_text], [output_text]))");
  await editor.getByRole("button", { name: "试算公式", exact: true }).click();
  await expect(tryout.locator(".metric-preview-result")).toHaveCount(0);
  await tryout
    .locator('[data-slot="dialog-actions"]')
    .getByRole("button", { name: "关闭", exact: true })
    .click();
  await modal.getByRole("button", { name: "完成", exact: true }).click();
  await configuration.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  expect(JSON.parse(await configuration.getByRole("textbox").inputValue())[0].calculation).toMatchObject({ engine: "metric-formula/v3", expression: "mean(equal([answer_text], [output_text]))", missing: "skip", extension: { preserved: true } });
});

test("field and function suggestions insert at the formula caret", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/tasks", route => route.fulfill({ json: { items: [{ ...task, output_schema: { type: "object", properties: { total_tokens: { type: "number", title: "Token total" } } } }] } }));
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [formulaTemplate] } }));
  await page.route("**/api/v1/metrics/preview", route => route.fulfill({ json: { value: null, evaluated: 0, skipped: 1, error_count: 0 } }));
  await page.goto("/evaluation-templates/field-test%401");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
      await editorStage(dialog, "metrics");
  await expect(dialog.getByText("参考任务字段", { exact: true })).toHaveCount(0);
  const modal = page.getByRole("dialog", { name: "编辑指标", exact: true });
  await dialog.getByRole("button", { name: /编辑指标 / }).first().click();
  const editor = modal.locator(".metric-calculation-form");
  const expression = editor.getByRole("combobox", { name: "计算公式", exact: true });
  await expression.fill("sum");
  await expect(editor.locator(".formula-candidate").first()).toContainText("sum(value)");
  await expression.press("Enter");
  await expect(expression).toHaveValue("sum()");
  expect(await expression.evaluate(element => (element as HTMLTextAreaElement).selectionStart)).toBe(4);
  await expression.type("[output_total");
  await expect(editor.locator(".formula-candidate").first()).toContainText("output_total_tokens");
  await expression.press("Enter");
  await expect(expression).toHaveValue(/sum\(\[output_total_tokens/);
  await expression.press("End");
  await expression.type(" / count()");
  const configuration = dialog.getByRole("region", { name: "完整指标定义", exact: true });
  await modal.getByRole("button", { name: "完成", exact: true }).click();
  await configuration.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  expect(JSON.parse(await configuration.getByRole("textbox").inputValue())[0].calculation).toMatchObject({ engine: "metric-formula/v3", expression: "sum([output_total_tokens]) / count()" });
  await configuration.getByRole("tab", { name: "可视化编辑", exact: true }).click();
  await dialog.getByRole("button", { name: /编辑指标 / }).first().click();
  await expression.fill("mean([output_total");
  await editor.locator(".formula-candidate").first().click();
  await expect(expression).toHaveValue(/mean\(\[output_total_tokens/);
  await expression.fill("mean([output_total");
  await expression.press("Escape");
  await expect(editor.locator(".formula-completions")).toHaveCount(0);
  await expect(modal).toBeVisible();
});

test("custom formulas survive visual JSON round trips", async ({ page }) => {
  await mockWorkspace(page, true);
  const calculation = { ...fieldFormula, expression: "value * 0.002", denominator: "value + 1", aggregation: "ratio-of-sums", extension: { future: [1, false] } };
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [{ ...formulaTemplate, metrics: [{ name: "custom_cost", calculation }] }] } }));
  await page.goto("/evaluation-templates/field-test%401");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
      await editorStage(dialog, "metrics");
  const modal = page.getByRole("dialog", { name: "编辑指标", exact: true });
  await dialog.getByRole("button", { name: "编辑指标 custom_cost", exact: true }).click();
  const expression = modal.getByRole("combobox", { name: "计算公式", exact: true });
  await expect(expression).toHaveValue("ratio_of_sums([output_total_tokens] * 0.002, [output_total_tokens] + 1)");
  const configuration = dialog.getByRole("region", { name: "完整指标定义", exact: true });
  for (let i = 0; i < 2; i++) {
    await modal.getByRole("button", { name: "完成", exact: true }).click();
  await configuration.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
    expect(JSON.parse(await configuration.getByRole("textbox").inputValue())[0].calculation).toEqual(templateCalculation(calculation as MetricCalculation));
    await configuration.getByRole("tab", { name: "可视化编辑", exact: true }).click();
  await dialog.getByRole("button", { name: /编辑指标 / }).first().click();
  }
});

test("field sample preview submits typed values and hides stale results", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/tasks", route => route.fulfill({ json: { items: [{ ...task, output_schema: { type: "object", properties: { total_tokens: { type: "integer", title: "Token total" } } } }] } }));
  await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [formulaTemplate] } }));
  const requests: Record<string, unknown>[] = [];
  await page.route("**/api/v1/metrics/preview", route => { requests.push(route.request().postDataJSON()); return route.fulfill({ json: { value: 10, evaluated: 1, skipped: 0, error_count: 0 } }); });
  await page.goto("/evaluation-templates/field-test%401");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
      await editorStage(dialog, "metrics");
  await expect(dialog.getByText("参考任务字段", { exact: true })).toHaveCount(0);
  const modal = page.getByRole("dialog", { name: "编辑指标", exact: true });
  await dialog.getByRole("button", { name: /编辑指标 / }).first().click();
  const editor = modal.locator(".metric-calculation-form");
  await editor.getByRole("button", { name: "试算公式", exact: true }).click();
  const tryout = page.getByRole("dialog", { name: "试算公式", exact: true });
  await tryout.locator('[data-slot="select-trigger"][aria-label="样例值类型 output_total_tokens"]').click();
  await page.getByRole("option", { name: "数值", exact: true }).click();
  const input = tryout.getByRole("textbox", { name: "output_total_tokens", exact: true });
  await input.fill("10");
  await tryout.getByRole("button", { name: "预览计算", exact: true }).click();
  await expect(tryout.locator(".metric-preview-result")).toContainText("10");
  expect(requests.some(item => JSON.stringify(item).includes('"output_total_tokens":10'))).toBe(true);
  await input.fill("");
  await expect(tryout.locator(".metric-preview-result")).toHaveCount(0);
});
for (const language of ["zh-CN", "en"] as const) {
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
      const dialog = page.getByRole("dialog");
      await expect(dialog.getByRole("heading", { name: label("编辑评测模板", "Edit evaluation template"), exact: true })).toBeVisible();
      await editorStage(dialog, "metrics");
      await expect(dialog.getByText(label("参考任务字段", "Task fields for reference"), { exact: true })).toHaveCount(0);
      await expect(dialog.getByRole("button", { name: label("帮助：参考任务字段", "Help: Task fields for reference"), exact: true })).toHaveCount(0);
      if (process.env.SOLUTIONBENCH_CAPTURE_REFERENCE_REMOVAL === "true") {
        await expect.poll(() => page.evaluate(() => document.getAnimations().filter(animation => animation.playState === "running" && animation.effect?.getComputedTiming().iterations !== Infinity).length)).toBe(0);
        await page.screenshot({ path: `../../acceptance/evidence/remove-template-reference-task-field-v1/${language}-${width}.png` });
      }
      await dialog.getByRole("button", { name: label("编辑指标 total_tokens", "Edit metric total_tokens"), exact: true }).click();
      const modal = page.getByRole("dialog", { name: label("编辑指标", "Edit metric"), exact: true });
      const editor = modal.locator(".metric-calculation-form");
      const expression = editor.getByRole("combobox", { name: label("计算公式", "Calculation formula"), exact: true });
      await expect(expression).toBeVisible();
      await expect(editor.locator(".metric-formula-label")).toHaveText(label("计算公式", "Calculation formula"));
      await expect(editor).not.toContainText(label("字段绑定", "Field bindings"));
      const help = editor.getByRole("button", { name: label("帮助：计算公式", "Help: Calculation formula"), exact: true });
      await help.click();
      const tooltip = page.locator(".help-tooltip-content");
      await expect(tooltip).toBeVisible();
      await expect(tooltip).toContainText("mean()");
      const tip = await tooltip.boundingBox();
      expect(tip).not.toBeNull();
      expect(tip!.x).toBeGreaterThanOrEqual(0);
      expect(tip!.x + tip!.width).toBeLessThanOrEqual(width + 1);
      await page.keyboard.press("Escape");
      await expect(tooltip).toBeHidden();
      await expression.fill("mean([output_total");
      await expect(editor.locator(".formula-completions")).toBeVisible();
      const suggestion = await editor.locator(".formula-completions").boundingBox();
      expect(suggestion).not.toBeNull();
      expect(suggestion!.x).toBeGreaterThanOrEqual(0);
      expect(suggestion!.x + suggestion!.width).toBeLessThanOrEqual(width + 1);
      await expression.press("Enter");
      await expression.press("End");
      await expression.type(") / 1000");
      await expect(expression).toHaveValue(/mean\(\[.+\]\) \/ 1000/);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const configuration = dialog.getByRole("region", { name: label("完整指标定义", "Full metric definitions"), exact: true });
      await modal.getByRole("button", { name: label("完成", "Done"), exact: true }).click();
      await configuration.getByRole("tab", { name: label("JSON 编辑", "JSON editor"), exact: true }).click();
      const json = configuration.getByRole("textbox");
      expect(JSON.parse(await json.inputValue())[0].calculation).toMatchObject({ engine: "metric-formula/v3", expression: "mean([output_total_tokens]) / 1000" });
      await configuration.getByRole("tab", { name: label("可视化编辑", "Visual editor"), exact: true }).click();
      await dialog.getByRole("button", { name: label("编辑指标 total_tokens", "Edit metric total_tokens"), exact: true }).click();
      await expect(expression).toHaveValue(/mean\(\[.+\]\) \/ 1000/);
      await editor.getByRole("button", { name: label("试算公式", "Try formula"), exact: true }).click();
      const tryout = page.getByRole("dialog", { name: label("试算公式", "Try formula"), exact: true });
      await tryout.getByRole("button", { name: label("预览计算", "Preview calculation"), exact: true }).click();
      await expect(tryout.locator(".metric-preview-result")).toContainText("1.5");
      await tryout
        .locator('[data-slot="dialog-actions"]')
        .getByRole("button", { name: label("关闭", "Close"), exact: true })
        .click();
      await expression.fill("sum([output_total_tokens])");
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
}
for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 375, 320]) {
    test(`readable Task schema labels ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await mockWorkspace(page, true, { language });
      await page.goto("/tasks/text-classification");
      const dialog = page.getByRole("dialog");
      const en = language === "en";
      const reference = en ? "Reference output schema" : "参考输出结构";
      const attachment = en ? "Attachment schema" : "资源附件结构";
      await editorStage(dialog, "contract");
      await expect(dialog.getByText(reference, { exact: true }).first()).toBeVisible();
      await expect(dialog.getByText(attachment, { exact: true }).first()).toBeVisible();
      await dialog.getByRole("button", { name: en ? `Help: ${reference}` : "帮助：参考输出结构", exact: true }).click();
      await expect(page.locator(".help-tooltip-content")).toContainText(en ? /Actual reference outputs belong/ : /实际参考输出保存在数据集中/);
      await page.keyboard.press("Escape");
      await expect(page.locator(".help-tooltip-content")).toBeHidden();
      await dialog.getByRole("button", { name: en ? `Help: ${attachment}` : "帮助：资源附件结构", exact: true }).click();
      await expect(page.locator(".help-tooltip-content").filter({ hasText: en ? /Files are linked through/ : /此处不上传文件/ })).toContainText(en ? /Files are linked through/ : /此处不上传文件/);
      await page.keyboard.press("Escape");
      await expect(page.locator(".help-tooltip-content")).toBeHidden();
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
      const dialog = page.getByRole("dialog");
      await expect(dialog.getByRole("heading", { name: en ? "Edit solution template" : "编辑方案模板", exact: true })).toBeVisible();
      await expect(dialog.getByRole("textbox", { name: en ? "Version" : "版本", exact: true })).toHaveValue("3");
      await expect(dialog.locator(".parameter-reference-row").first()).toHaveAttribute("data-parameter-name", "name");
      await editorStage(dialog, "parameters");
      await expect(dialog.locator('[data-parameter-editor="name"]')).toHaveCount(0);
      const parameterList = dialog.locator(".parameter-editor-list");
      const parameterTable = directTable(parameterList);
      await expect(parameterTable.locator('[data-slot="table-head"] th').first()).toHaveText(en ? "Parameter name" : "参数名称");
      await expect(parameterTable.locator('[data-slot="search-field-trigger"]').first()).toBeVisible();
      const row = (name: string) => dialog.locator(`[data-parameter-editor="${name}"]`);
      const label = (zh: string, english: string) => en ? english : zh;
      const header = (name: string) => row(name).locator("xpath=ancestor::*[@data-field-list-main-row][1]");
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
      await openSelect(row("temperature").locator('.library-select [data-slot="select-trigger"]').first());
      await page.getByRole("option", { name: "integer", exact: true }).click();
      await row("temperature").getByRole("textbox", { name: label("默认值", "Default value"), exact: false }).fill("2");
      await row("temperature").locator(".parameter-constraints .content-disclosure-trigger button").click();
      await row("temperature").getByRole("textbox", { name: label("最大值", "Maximum"), exact: false }).fill("10");
      await openSelect(row("enabled").locator('.library-select [data-slot="select-trigger"]').last());
      await page.getByRole("option", { name: "true", exact: true }).click();
      await row("labels").getByRole("tab", { name: label("JSON 编辑", "JSON editor"), exact: true }).click();
      await row("labels").getByRole("textbox", { name: label("默认值", "Default value"), exact: false }).fill('["prod"]');
      await row("labels").locator(".parameter-constraints .content-disclosure-trigger button").click();
      await row("labels").getByRole("textbox", { name: label("最小项数", "Minimum items"), exact: false }).fill("1");
      await row("settings").getByRole("tab", { name: label("JSON 编辑", "JSON editor"), exact: true }).click();
      await row("settings").getByRole("textbox", { name: label("默认值", "Default value"), exact: false }).fill('{"nested":{"enabled":false}}');
      await appendField(dialog.locator(".parameter-editor-list"), "parameter_1");
      await row("parameter_1").getByRole("textbox", { name: label("参数说明", "Parameter description"), exact: true }).fill("Temporary");
      await header("parameter_1").locator(".field-list-drag-handle").dragTo(header("settings"));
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
      await expect(selectedFlag.locator('[data-slot="checkbox-control"]')).toHaveCSS("background-color", "rgb(23, 23, 23)");
      await expect(selectedFlag.locator("svg")).toHaveCSS("color", "rgb(255, 255, 255)");
      await expect(row("endpoint").locator('.parameter-editor-flag:not(:has(input:checked)) [data-slot="checkbox-control"]').first()).toHaveCSS("border-top-color", "rgb(153, 153, 153)");
      await dialog.evaluate(host => {
        const body = host.querySelector<HTMLElement>('[data-slot="sheet-scroll"]')!;
        const flag = host.querySelector<HTMLElement>('[data-parameter-editor="settings"] .parameter-editor-flag:has(input:checked)')!;
        const footer = host.querySelector<HTMLElement>(".sheet-actions")!;
        if (!body || !flag || !footer) {
          throw new Error(
            `Missing sheet geometry element: body=${Boolean(body)} flag=${Boolean(flag)} footer=${Boolean(footer)}`
          );
        }
        body.scrollTop += flag.getBoundingClientRect().y - footer.getBoundingClientRect().y - 20;
      });
      const covered = await dialog.locator('.parameter-editor-flag:has(input:checked) svg').evaluateAll(icons => {
        const footer = icons[0].closest<HTMLElement>('[data-slot="sheet"]')!.querySelector<HTMLElement>(".sheet-actions")!;
        const bounds = footer.getBoundingClientRect();
        return icons.map(icon => icon.getBoundingClientRect()).filter(rect => rect.width && rect.y >= bounds.y && rect.bottom <= bounds.bottom)
          .map(rect => footer.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)));
      });
      expect(covered.length).toBeGreaterThan(0);
      expect(covered.every(Boolean)).toBe(true);
      const endpoint = header("endpoint").getByRole("textbox", { name: label("参数名称", "Parameter name"), exact: true });
      await endpoint.click();
      await endpoint.press("Tab");
      await page.keyboard.press("Shift+Tab");
      await expect(endpoint).toBeFocused();
      await waitForStablePaint(page);
      expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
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
      const dialog = page.getByRole("dialog");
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
        await dialog.locator('.library-select [data-slot="select-trigger"]').first().click();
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
      expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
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
      const dialog = page.getByRole("dialog");
      const first = dialog.locator(".parameter-reference-row").first();
      await expect(first).toHaveAttribute("data-parameter-name", "name");
      await expect(first).toContainText(en ? "Required" : "必填");
      await expect(dialog.getByRole("heading", { name: en ? "Edit solution template" : "编辑方案模板", exact: true })).toBeVisible();
      await expect(first).toHaveAttribute("data-parameter-name", "name");
      await editorStage(dialog, "parameters");
      await dialog.getByRole("button", { name: en ? "Edit parameter JSON" : "编辑参数 JSON", exact: true }).click();
      expect(JSON.parse(await dialog.locator("textarea.code-editor, .code-editor textarea").first().inputValue()).some((parameter: { name: string }) => parameter.name === "name")).toBe(false);
      await editorStage(dialog, "advanced");
      await dialog.getByRole("button", { name: en ? "Save template revision" : "另存模板版本", exact: true }).click();
      await expect.poll(() => writes.length).toBe(1);
      const parameters = writes[0].parameters as Record<string, unknown>[];
      expect(parameters[0]).toMatchObject({ name: "name", type: "string", required: true });
      expect(parameters.filter(parameter => parameter.name === "name")).toHaveLength(1);
      expect((writes[0].manifest as Record<string, unknown>).name).toBe("{{name}}");
      await page.goto("/solution-templates");
      await page.getByRole("button", { name: en ? "Create template" : "创建模板", exact: true }).click();
      await expect(dialog.locator(".parameter-reference-row").first()).toHaveAttribute("data-parameter-name", "name");
      await dialog.getByRole("textbox", { name: en ? "Unique ID" : "唯一 ID", exact: true }).fill(`named-${language}-${width}`);
      await dialog.getByRole("textbox", { name: en ? "Name" : "名称", exact: true }).fill("Template title");
      await editorStage(dialog, "advanced");
      await dialog.getByRole("button", { name: en ? "Save template" : "保存模板", exact: true }).click();
      await expect.poll(() => writes.length).toBe(2);
      expect((writes[1].parameters as Record<string, unknown>[])[0]).toMatchObject({ name: "name", type: "string", required: true });
      expect((writes[1].manifest as Record<string, unknown>).name).toBe("{{name}}");
      await waitForStablePaint(page);
      expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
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
        const drawer = page.getByRole("dialog");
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

test("resource deletion cancellation restores focus when parent dialog refocuses during exit", async ({ page }) => {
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
    await page.evaluate(() => {
      const observer = new MutationObserver(() => {
        if (!document.querySelector('[role="alertdialog"]')) {
          observer.disconnect();
          // Reproduce the parent React Aria Dialog's delayed refocus during child exit.
          (document.querySelector('[role="dialog"]') as HTMLElement).focus();
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    });
    if (action === "escape") await page.keyboard.press("Escape");
    else await popup.getByRole("button", { name: "取消", exact: true }).click();
    await expect(popup).not.toBeVisible();
    await expect(trigger).toBeFocused();
  }
});

test("successful resource deletion moves focus from the removed drawer to the catalog heading", async ({ page }) => {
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
  await page.getByRole("dialog").getByRole("tab", { name: "执行与结果", exact: true }).click();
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
      test(`unified drawer editing ${kind} ${language} ${width}`, async ({ page }) => {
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
        const dialog = page.getByRole("dialog");
        const labels = {
          datasets: [en ? "Edit dataset" : "编辑数据集", en ? "Save dataset" : "保存数据集"],
          solutions: [en ? "Edit solution" : "编辑方案", en ? "Save solution revision" : "另存方案修订"],
          plans: [en ? "Edit benchmark plan" : "编辑评测计划", en ? "Save plan revision" : "另存计划修订"],
          "solution-templates": [en ? "Edit solution template" : "编辑方案模板", en ? "Save template revision" : "另存模板版本"]
        }[kind];
        await expect(dialog.getByRole("heading", { name: labels[0], exact: true })).toBeVisible();
        await waitForStablePaint(page);
        const titleBox = await dialog.locator(".drawer-title").boundingBox();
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
          expect(Math.abs(actionsBox!.y + actionsBox!.height - 1000)).toBeLessThanOrEqual(1);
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
        await expect(dialog.getByRole("button", { name: en ? "Close" : "关闭", exact: true })).toBeDisabled();
        await expect(dialog.getByRole("button", { name: en ? "Cancel" : "取消", exact: true })).toBeDisabled();
        await page.keyboard.press("Escape");
        await expect(dialog).toBeVisible();
        await dialog.getByRole("button", { name: labels[1], exact: true }).scrollIntoViewIfNeeded();
        await waitForStablePaint(page);
        expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
        await expect(dialog.getByRole("button", { name: en ? "Close" : "关闭", exact: true })).toBeInViewport();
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
        await expect(page.getByRole("dialog").getByRole("heading", { name: labels[0], exact: true })).toBeVisible();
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
    const dialog = page.getByRole("dialog");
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
    test(`edits immutable resources in their drawers ${language} ${width}`, async ({ page }) => {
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
          const created = { ...payload, kind: payload.task_kind };
          tasks.push(created);
          return route.fulfill({ status: 201, json: created });
        }
        const path = new URL(route.request().url()).pathname;
        return route.fulfill({ json: path.endsWith("/tasks") ? { items: tasks } : tasks.find(item => item.id === decodeURIComponent(path.split("/").at(-1)!)) });
      });
      await page.goto("/tasks/text-classification");
      let dialog = page.getByRole("dialog");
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
      await expect(dialog.getByRole("button", { name: en ? "Close" : "关闭", exact: true })).toBeDisabled();
      await expect(dialog.getByRole("button", { name: en ? "Cancel" : "取消", exact: true })).toBeDisabled();
      await expect(editor).toBeDisabled();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeVisible();
      releaseTask!();
      await expect(page).toHaveURL(/text-classification-revision$/);
      expect(taskPosts.at(-1)).toMatchObject({ id: "text-classification-revision", ...contract });
      expect(taskPosts.at(-1)).not.toHaveProperty("metric_config");
      expect(tasks[0]).toEqual(original);
      await page.reload();
      await expect(page.getByRole("dialog").getByRole("heading", { name: editTask, exact: true })).toBeVisible();

      let evaluationPost: Record<string, unknown> | undefined;
      page.on("request", request => { if (request.method() === "POST" && request.url().endsWith("/evaluation-templates")) evaluationPost = request.postDataJSON(); });
      await page.goto("/evaluation-templates/classification-evaluation%401");
      dialog = page.getByRole("dialog");
      await expect(dialog.getByRole("heading", { name: en ? "Edit evaluation template" : "编辑评测模板", exact: true })).toBeVisible();
      await expect(dialog.getByRole("textbox", { name: en ? "Version" : "版本", exact: true })).toHaveValue("2");
      await expect(dialog.getByRole("textbox", { name: en ? "Name" : "名称", exact: true })).toHaveValue("分类评测");
      await editorStage(dialog, "metrics");
      await expect(dialog.getByRole("textbox", { name: en ? "Metric name" : "指标名称", exact: true })).toHaveValue("accuracy");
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
      await expect(dialog.getByRole("button", { name: en ? "Close" : "关闭", exact: true })).toBeInViewport();
      expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      if (process.env.DRAWER_EDIT_EVIDENCE) {
        await fs.mkdir(process.env.DRAWER_EDIT_EVIDENCE, { recursive: true });
        await page.screenshot({ path: `${process.env.DRAWER_EDIT_EVIDENCE}/${language}-${width}-template-edit.png` });
      }
      await saveTemplate.click();
      await expect(page).toHaveURL(/classification-evaluation%402$/);
      expect(evaluationPost).toMatchObject({ id: "classification-evaluation", version: "2", metrics: [expect.objectContaining({ name: "accuracy", version: "1", description: "准确率" })] });
      for (const key of ["source", "content_hash", "created_at"]) expect(evaluationPost).not.toHaveProperty(key);
      await page.reload();
      await expect(page.getByRole("dialog").getByRole("heading", { name: en ? "Edit evaluation template" : "编辑评测模板", exact: true })).toBeVisible();
      await expect(page.getByRole("dialog").getByRole("textbox", { name: en ? "Version" : "版本", exact: true })).toHaveValue("3");
    });
  }
}

for (const method of ["python-plugin", "human-review"] as const) {
  test(`preserves complete ${method} definitions when revising a drawer`, async ({ page }) => {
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
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "编辑评测模板", exact: true })).toBeVisible();
    const version = dialog.getByRole("textbox", { name: "版本", exact: true });
    await expect(version).toHaveValue("v1-revision");
    const name = dialog.getByRole("textbox", { name: "名称", exact: true });
    await name.fill("Revised evaluation");
    await editorStage(dialog, "metrics");
    const metricsConfiguration = dialog.getByRole("region", { name: "完整指标定义", exact: true });
    await metricsConfiguration.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
    const metricEditor = metricsConfiguration.getByRole("textbox");
    expect(JSON.parse(await metricEditor.inputValue())).toEqual([metric]);
    await metricEditor.fill("{");
    await metricsConfiguration.getByRole("tab", { name: "可视化编辑", exact: true }).click();
    await expect(metricEditor).toHaveValue("{");
    await expect(dialog.locator(".inline-error").filter({ visible: true })).toBeVisible();
    await metricsConfiguration.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
    const revisedMetric = { ...metric, unit: "ratio", evaluator: { ...metric.evaluator, output_path: "label" } };
    await metricEditor.fill(JSON.stringify([revisedMetric], null, 2));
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
  expect(await renderedFonts(".app-navigation .nav-link > span:last-child")).toContain("MiSans VF");
  expect(
    await renderedFonts(
      '.resource-data-table thead th:nth-child(2) [data-slot="table-sort"] [data-slot="button-label"]'
    )
  ).toContain("MiSans VF");
  await page.getByRole("button", { name: "创建模板", exact: true }).click();
  await waitForStablePaint(page);
  await page.evaluate(() => document.fonts.ready);
  expect(await renderedFonts(".drawer-title")).toContain("MiSans VF");
  await editorStage(page.getByRole("dialog"), "advanced");
  await page.getByRole("dialog").locator('[data-editor-section="advanced"]').getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  expect(await renderedFonts("textarea.code-editor, .code-editor textarea", true)).toContain("IBM Plex Mono");
  await editorStage(page.getByRole("dialog"), "basics");
  await page.getByRole("dialog").locator(".library-select button").first().click();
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
    test(`keeps drawer content readable and contained ${language} ${width}`, async ({ page }) => {
      await mockWorkspace(page, true, { language });
      await page.setViewportSize({ width, height: 1000 });
      await page.goto("/solution-templates/openai-compatible-chat");
      await editorStage(page.getByRole("dialog"), "parameters");
      await waitForStablePaint(page);
      const rows = page.getByRole("dialog").locator(".parameter-reference-row");
      await expect(rows.first()).toBeVisible();
      for (const row of await rows.all()) {
        const geometry = await row.evaluate(el => {
          const box = el.getBoundingClientRect();
          const list = el.parentElement!.getBoundingClientRect();
          return { width: box.width, listWidth: list.width };
        });
        expect(geometry.width, "each parameter occupies a complete reference row").toBeCloseTo(geometry.listWidth, 0);
      }
      await page.goto("/datasets/data-1");
      await page.getByRole("dialog").getByRole("tab", { name: language === "en" ? "Dataset version" : "数据版本", exact: true }).click();
      const toolbar = page.getByRole("dialog").locator(".import-toolbar");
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
      await editorStage(page.getByRole("dialog"), "contract");
      for (const row of await page.getByRole("dialog").locator(".schema-row").all()) {
        expect(await row.evaluate(el => {
          const box = el.getBoundingClientRect();
          return Array.from(el.children).every(child => {
            const control = child.getBoundingClientRect();
            return control.width === 0 || (control.left >= box.left && control.right <= box.right + 1);
          });
        }), "schema controls remain inside the row").toBe(true);
      }
      await editorStage(page.getByRole("dialog"), "basics");
      const headerGap = await page.getByRole("dialog").evaluate(el => {
        const description = el.querySelector('.drawer-header, [data-slot="sheet-header"]')!.getBoundingClientRect();
        const firstField = el.querySelector('.sheet-form .field-label')!.getBoundingClientRect();
        return firstField.top - description.bottom;
      });
      expect(headerGap).toBeGreaterThanOrEqual(16);
      await page.goto("/plans");
      await expect(page.locator(".loading-state")).toHaveCount(0);
      await page.locator(".page-header-actions button").first().click();
      await waitForStablePaint(page);
      for (const select of await page.getByRole("dialog").locator(".form-grid .library-select:visible").all()) {
        expect(await select.evaluate(el => {
          const control = el.getBoundingClientRect();
          const field = el.closest('.field-label')!.getBoundingClientRect();
          return control.left >= field.left && control.right <= field.right + 1;
        }), "plan dropdown respects the field column").toBe(true);
      }
      await page.goto("/solutions");
      await page.locator(".page-header-actions button").first().click();
      await page
        .getByRole("dialog")
        .getByRole("textbox", {
          name: language === "en" ? "Solution instance name" : "方案实例名称",
          exact: true
        })
        .fill("QA name");
      await editorStage(page.getByRole("dialog"), "parameters");
      await page.getByRole("dialog").locator(".parameter-grid input").first().fill("");
      const parameterError = page.getByRole("dialog").locator(".workbench-field-error");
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
            const style = getComputedStyle(el);
            const control = el.querySelector('[data-slot="checkbox-control"]');
            const range = document.createRange();
            range.selectNodeContents(el);
            const content = control ? control.getBoundingClientRect() : range.getBoundingClientRect();
            return {
              text: el.textContent,
              paddingTop: parseFloat(style.paddingTop),
              paddingBottom: parseFloat(style.paddingBottom),
              top: content.top - box.top,
              bottom: box.bottom - content.bottom,
              centerOffset: Math.abs(content.top + content.height / 2 - box.top - box.height / 2)
            };
          });
          expect(geometry.paddingTop, `${path} ${geometry.text} padding`).toBeGreaterThanOrEqual(8);
          expect(geometry.paddingBottom).toBeGreaterThanOrEqual(8);
          expect(geometry.top, `${path} ${geometry.text} top space`).toBeGreaterThanOrEqual(7);
          expect(geometry.bottom).toBeGreaterThanOrEqual(7);
          expect(geometry.centerOffset, `${path} ${geometry.text} center`).toBeLessThanOrEqual(2);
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
        await expect(page.locator(".workbench-section").first()).toBeVisible();
        await expect(page.locator(".loading-state")).toHaveCount(0);
        const toolbar = await page.locator(".app-toolbar").boundingBox();
        const main = await page.locator(".app-main").boundingBox();
        expect(toolbar!.width, `${path} toolbar spans main`).toBeCloseTo(main!.width, 0);
        expect(toolbar!.height, `${path} toolbar remains one row`).toBeLessThanOrEqual(64.5);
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
        if (path === "overview") {
          await waitForStablePaint(page);
          const workflow = await page.locator(".overview-workflow").boundingBox();
          const recent = await page.locator(".overview-recent").boundingBox();
          const gap = recent!.y - workflow!.y - workflow!.height;
          expect(gap).toBeGreaterThanOrEqual(20);
          expect(gap).toBeLessThanOrEqual(24);
        } else {
          const search = page
            .locator('.resource-data-table [data-slot="table-toolbar-actions"]')
            .first();
          if (await search.count()) {
            const searchBox = await search.boundingBox();
            const sectionBox = await page.locator(".workbench-section").first().boundingBox();
            expect(searchBox!.x - sectionBox!.x, `${path} search inset`).toBeGreaterThanOrEqual(inset - 1);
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

test("renders the metric authoring list through one native SlTable surface", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/tasks");
  await page.getByRole("button", { name: "新建任务", exact: true }).first().click();
  await waitForDrawerSettled(page);
  await waitForStablePaint(page);
  const fields = page.getByRole("dialog").locator(".form-grid > .field-label input");
  const offsets = await fields.evaluateAll(inputs => inputs.slice(0, 2).map(input => input.getBoundingClientRect().top - input.closest(".field-label")!.getBoundingClientRect().top));
  expect(Math.abs(offsets[0] - offsets[1]), "question mark preserves the label-to-input alignment").toBeLessThanOrEqual(1);
  await page.keyboard.press("Escape");
  await page.goto("/evaluation-templates");
  await page.getByRole("button", { name: "添加评测模板", exact: true }).click();
  await waitForDrawerSettled(page);
  await waitForStablePaint(page);
  await editorStage(page.getByRole("dialog"), "metrics");
  const list = page.getByRole("dialog").locator(".template-metric-list");
  const table = directTable(list);
  await expect(table.locator('[data-slot="table-head"] th').first()).toHaveText("指标名称");
  await expect(list.locator("table")).toHaveCount(1);
  await expect(table.locator('[data-slot="search-field-trigger"]').first()).toBeVisible();
  await expect(table.locator('[data-slot="table-filter-trigger"]').first()).toBeVisible();
});

test("keeps one plan title with metadata and execution action", async ({ page }) => {
  await mockWorkspace(page, true);
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/plans/plan-1");
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "编辑评测计划", exact: true })).toHaveCount(1);
    await expect(dialog.locator(".resource-editor-identity")).toContainText("分类服务对比");
    await dialog.getByRole("tab", { name: "执行与结果", exact: true }).click();
    await expect(dialog.locator(".embedded-plan-actions").getByText("v1", { exact: true })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "执行计划", exact: true })).toBeVisible();
    await waitForDrawerSettled(page);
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
  await expect(page.getByRole("dialog").getByRole("textbox", { name: "名称", exact: true })).toHaveValue("独立深链任务");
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
      const dialog = page.getByRole("dialog");
      const evidence = dialog.locator("section").filter({ has: page.getByRole("heading", { name: language === "en" ? "Decision evidence" : "决策证据", exact: true }) });
      await dialog.getByRole("tab", { name: language === "en" ? "Execution and results" : "执行与结果", exact: true }).click();
      await expect(evidence.getByText(language === "en" ? "Insufficient successful samples: 1 available, 10 required" : "成功样本不足：已有 1，至少需要 10").filter({ visible: true }).first()).toBeVisible();
      await expect(evidence.getByText(language === "en" ? "Insufficient samples" : "样本不足", { exact: false }).filter({ visible: true }).first()).toBeVisible();
      await expect(evidence.getByText("Pareto", { exact: false }).filter({ visible: true }).first()).toBeVisible();
      await expect(evidence.getByText("0.100–0.900", { exact: false }).filter({ visible: true }).first()).toBeVisible();
      await evidence.scrollIntoViewIfNeeded();
      await waitForDrawerSettled(page);
      const candidate = evidence.locator(".resource-data-table tbody tr").first();
      await expect(candidate).toHaveCSS("opacity", "1");
      await expect(candidate).toHaveCSS("transform", "none");
      await candidate.hover();
      await waitForStablePaint(page);
      const hoverText = await expectReadableText(candidate);
      expect(hoverText.some(entry => entry.className?.includes("resource-name-button-label"))).toBe(true);
      if (width === 1440) {
        expect(hoverText.some(entry => entry.text.includes(language === "en" ? "Insufficient samples" : "样本不足"))).toBe(true);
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
  const evidence=page.getByRole("dialog").locator("section").filter({has:page.getByRole("heading",{name:"决策证据",exact:true})});
  await page.getByRole("dialog").getByRole("tab", { name: "执行与结果", exact: true }).click();
  await expect(evidence.getByText("没有候选证据")).toBeVisible();
  await expect(evidence.getByText("NaN")).toHaveCount(0);
  await page.route("**/api/v1/plan-executions/execution-empty/decision-report",(route)=>route.fulfill({status:503,json:{error:{code:"unavailable",message:"Decision unavailable"}}}));
  await page.reload();
  await page.getByRole("dialog").getByRole("tab", { name: "执行与结果", exact: true }).click();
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
  await page.getByRole("dialog").getByRole("tab", { name: "执行与结果", exact: true }).click();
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
  await expect(triggers.first()).toBeVisible();
  const count = await triggers.count();
  expect(count).toBeGreaterThan(0);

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
      ".brand-lockup",
      ".nav-group + .nav-group"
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
      "--danger-soft"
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
        "#000000",
        "#ffffff",
        ...tokenNames.map((name) => root.getPropertyValue(name).trim())
      ]
        .filter(Boolean)
        .map(hexRgb)
    );

    const allowed = (value: string) => {
      if (value === "transparent") return true;
      const match = value.match(/rgba?\(([^)]+)\)/);
      if (!match) return true;
      const [red, green, blue, alpha = "1"] = match[1]
        .split(/[,\s/]+/)
        .filter(Boolean)
        .map(Number);
      if (alpha === 0) return true;
      return allowedRgb.has(`${red},${green},${blue}`);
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
  for (const label of [
    "方案模板",
    "评测模板",
    "数据集",
    "任务",
    "方案",
    "评测计划",
    "运行结果"
  ]) {
    await expect(page.getByRole("link", { name: label, exact: true })).toBeVisible();
  }
  await expect(page.getByRole("link", { name: "Provider" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Stage Kit" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Rubric" })).toHaveCount(0);

  await page.getByRole("link", { name: "方案模板", exact: true }).click();
  await expect(page.getByText("OpenAI 兼容对话").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "创建方案" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "导入模板" })).toBeVisible();

  await page.getByRole("link", { name: "评测模板", exact: true }).click();
  await expect(page.getByText("分类评测").first()).toBeVisible();
  await page.getByRole("button", { name: "编辑 分类评测", exact:true }).click();
  await editorStage(page.getByRole("dialog"), "metrics");
  await expect(page.getByRole("button", { name: "编辑指标 accuracy", exact: true })).toBeVisible();
});

test("browses, exports and imports a Solution template without creating a Solution", async ({ page }) => {
  await mockWorkspace(page);
  await page.goto("/solution-templates");
  await expect(page.getByRole("heading", { name: "方案模板" })).toBeVisible();
  await page.getByRole("button", { name: "编辑 OpenAI 兼容对话", exact:true }).click();
  const detailDialog = page.getByRole("dialog");
  await expect(detailDialog.getByRole("heading", { name: "编辑方案模板" })).toBeVisible();
  const dialogBox = await detailDialog.boundingBox();
  const viewport = page.viewportSize();
  expect(dialogBox).not.toBeNull();
  expect(viewport).not.toBeNull();
  expect(dialogBox!.x).toBeGreaterThan(0);
  expect(dialogBox!.x + dialogBox!.width).toBeGreaterThanOrEqual(viewport!.width - 1);
  await expect(detailDialog.locator(".resource-editor-toolbar")).toBeVisible();
  await expect(detailDialog.locator(".resource-editor-identity")).toContainText("OpenAI 兼容对话");
  await expect(detailDialog.locator(".detail-ledger")).toHaveCount(0);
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
  await waitForDrawerSettled(page);
  expect(await detailDialog.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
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

  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "导入模板" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "选择文件" })).toBeVisible();
  await expect(dialog.getByText("Choose File")).toHaveCount(0);
  await dialog.getByLabel("模板 JSON 文件", { exact: true }).setInputFiles({
    name: "broken.json", mimeType: "application/json", buffer: Buffer.from("[]")
  });
  await expect(dialog.getByText("模板文件至少需要一个 JSON 对象")).toBeVisible();
  await dialog.getByLabel("模板 JSON 文件", { exact: true }).setInputFiles({
    name: "legacy-kind.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({
      id: "legacy-kind", version: "1", name: "Legacy Kind", kind: "http", manifest: { provider: "http" }
    }))
  });
  await expect(dialog.getByText(/模板不支持顶层 kind/)).toBeVisible();
  await dialog.getByLabel("模板 JSON 文件", { exact: true }).setInputFiles({
    name: "duplicate.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({
      id: "openai-compatible-chat", version: "1", name: "OpenAI Compatible Chat",
      manifest: { provider: "openai-compatible" }
    }))
  });
  await expect(dialog.getByText(/以下 ID 与版本已存在/)).toBeVisible();
  await expect(dialog.getByRole("button", { name: "导入 1 个模板" })).toBeDisabled();
  await dialog.getByLabel("模板 JSON 文件", { exact: true }).setInputFiles({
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
  await expect(page.getByRole("dialog").getByRole("heading", { name: "编辑方案模板" })).toBeVisible();
  await expect(page.getByRole("dialog").getByRole("textbox", { name: "名称", exact: true })).toHaveValue("HTTP Copy");
  await expect(page.getByRole("heading", { name: "创建方案" })).toHaveCount(0);
});

test("shows a Solution source, parameters, and fixed execution configuration", async ({
  page
}) => {
  await mockWorkspace(page, true);
  await page.goto("/solutions/sol-1");
  const dialog = page.getByRole("dialog");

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
  const dialog = page.getByRole("dialog");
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
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("textbox", { name: "唯一 ID" }).fill("custom-http");
  await dialog.getByRole("textbox", { name: "名称", exact: true }).fill("Custom HTTP");
  await editorStage(dialog, "advanced");
  await dialog.getByRole("tab", {name:"JSON 编辑",exact:true}).click();
  await expect(dialog.getByRole("textbox", { name: "模板清单", exact: true })).toHaveValue(/solutionbench\/mapping\/v1/);
  await dialog.getByRole("button", { name: "保存模板" }).click();
  await expect(dialog.getByRole("heading", { name: "编辑方案模板" })).toBeVisible();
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

  await expect(page.getByRole("dialog").getByRole("heading", { name: "编辑 Task", exact: true })).toBeVisible();
  await editorStage(page.getByRole("dialog"), "contract");
  await expect(page.getByRole("dialog").getByRole("heading", { name: "数据契约", exact: true })).toBeVisible();
  await expect(page.getByRole("dialog").getByText("参考输出结构", { exact: true })).toBeVisible();
  await expect(page.getByRole("dialog").getByText("资源附件结构", { exact: true })).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "帮助：参考输出结构", exact: true }).click();
  await expect(page.getByRole("tooltip")).toContainText(/实际参考输出保存在数据集中/);
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").getByRole("button", { name: "帮助：资源附件结构", exact: true }).click();
  await expect(page.getByRole("tooltip").filter({ hasText: /此处不上传文件/ })).toBeVisible();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "指标配置" })).toHaveCount(0);
});

test("opens and closes the resource navigation on mobile", async ({ page }) => {
  await mockWorkspace(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/overview");

  await page.getByRole("button", { name: "打开导航" }).click();
  const navigation = page.getByRole("navigation", { name: "主导航" });
  await expect(navigation.getByRole("link", { name: "评测计划" })).toBeVisible();
  await navigation.getByRole("link", { name: "任务", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "任务目录" })).toBeVisible();
  await expect(page.getByRole("button", { name: "打开导航" })).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: "新建任务" }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "新建任务" })).toBeVisible();
  const taskType = dialog.locator('.library-select [data-slot="select-trigger"]').first();
  await expect(taskType).toContainText("OCR");
  await taskType.click();
  await expect(page.getByRole("listbox").getByRole("option")).toHaveCount(4);
  await page.keyboard.press("Escape");
  if (process.env.SB_VISUAL_AUDIT === "1") {
    await waitForDrawerSettled(page);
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

  const link = page
    .getByRole("navigation", { name: "主导航" })
    .getByRole("link", { name: "方案模板" });
  await link.hover();
  await page.waitForTimeout(500);

  await expect(page.locator('[role="tooltip"]:visible')).toHaveCount(0);
  await expect(link).toContainText("方案模板");
});

test("keeps the desktop sidebar compact without duplicated summary content", async ({
  page
}) => {
  await mockWorkspace(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/overview");

  await expect(page.locator(".rail-status")).toHaveCount(0);
  const rail = page.locator(".app-rail");
  const railBox = await rail.boundingBox();
  expect(railBox).not.toBeNull();
  expect(railBox!.width).toBe(200);
  await expect(rail.locator(".brand-lockup small")).toHaveCount(0);
  await expect(rail.locator(".brand-lockup strong")).toHaveText("SolutionBench");
  await expect(rail.locator(".nav-group h2")).toHaveCount(0);
  await expect(rail.locator(".nav-link")).toHaveCount(9);
  await expect(rail.locator(".nav-link").first()).toHaveCSS("height", "36px");
  const linkRows = await rail.locator(".nav-link").evaluateAll((links) =>
    links.map((link) => ({ top: link.getBoundingClientRect().top, height: link.getBoundingClientRect().height }))
  );
  expect(linkRows[1].top - (linkRows[0].top + linkRows[0].height)).toBe(2);
});

test("collapses desktop navigation to accessible icon tabs and remembers the choice", async ({ page }) => {
  await mockWorkspace(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/overview");

  const rail = page.locator(".app-rail");
  const collapse = page.getByRole("button", { name: "收起导航" });
  await collapse.click();
  await expect(page.locator(".app-shell")).toHaveClass(/app-shell-collapsed/);
  await expect(rail).toHaveCSS("width", "72px");
  const overview = rail.getByRole("link", { name: "总览", exact: true });
  await overview.focus();
  const tooltipSurface = page
    .getByRole("tooltip")
    .locator('[data-slot="tooltip"]');
  await expect(page.getByRole("tooltip")).toHaveText("总览");
  await expect(tooltipSurface).toHaveCSS("background-color", "rgb(23, 23, 23)");
  await expect(tooltipSurface).toHaveCSS("color", "rgb(255, 255, 255)");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  const activeMarker = await overview.evaluate((link) => {
    const marker = getComputedStyle(link, "::before");
    return { width: marker.width, height: marker.height, background: marker.backgroundColor };
  });
  expect(activeMarker).toEqual({ width: "2px", height: "14px", background: "rgb(23, 23, 23)" });
  await expect(rail.getByRole("link", { name: "数据集" })).toBeVisible();
  await rail.getByRole("link", { name: "数据集" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "数据集" })).toBeVisible();
  await expect(page.locator(".app-shell")).toHaveClass(/app-shell-collapsed/);
  await page.reload();
  await expect(page.locator(".app-shell")).toHaveClass(/app-shell-collapsed/);
  await page.getByRole("button", { name: "展开导航" }).click();
  await expect(rail).toHaveCSS("width", "200px");
  await expect(rail.getByRole("link", { name: "数据集" }).locator("span").last()).toBeVisible();
});

for (const language of ["zh-CN", "en"] as const) {
  test(`aligns sidebar branding, controls and active tabs in ${language}`, async ({ page }) => {
    await mockWorkspace(page, false, { language });
    await page.goto("/solution-templates");
    const rail = page.locator(".app-rail");
    await page.evaluate(() => document.fonts.ready);
    await waitForStablePaint(page);
    for (const width of [1440, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(rail).toHaveCSS("width", "200px");
      const brand = await rail.locator(".brand-lockup strong").boundingBox();
      const toggle = await rail.locator(".rail-collapse-toggle").boundingBox();
      expect(brand!.x + brand!.width).toBeLessThanOrEqual(toggle!.x - 2);
      const links = rail.locator(".nav-link");
      await expect(links).toHaveCount(9);
      const layout = await links.evaluateAll((items) => items.map((item) => {
        const rect = item.getBoundingClientRect();
        const icon = item.querySelector(".nav-link-icon")!.getBoundingClientRect();
        return { top: rect.top, height: rect.height, icon: icon.x + icon.width / 2 };
      }));
      layout.forEach((row, index) => {
        expect(row.height).toBe(36);
        expect(Math.abs(row.icon - layout[0].icon)).toBeLessThan(1.5);
        if (index) expect(row.top - layout[index - 1].top - layout[index - 1].height).toBe(2);
      });
      await expect(links.locator("span").last()).toBeVisible();
      await expect(rail.locator(".nav-link-active")).toHaveAttribute("aria-current", "page");
      const marker = await rail.locator(".nav-link-active").evaluate((link) => getComputedStyle(link, "::before").width);
      expect(marker).toBe("2px");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      expect(overflow).toBe(false);
    }
  });
}

test("keeps mobile navigation labels and touch targets after desktop collapse", async ({ page }) => {
  await mockWorkspace(page);
  await page.goto("/solution-templates");
  await page.getByRole("button", { name: "收起导航" }).click();
  await expect(page.locator(".app-rail")).toHaveCSS("width", "72px");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "打开导航" }).click();
  const rail = page.locator(".app-rail");
  await expect(rail.locator(".brand-lockup strong")).toBeVisible();
  for (const link of await rail.locator(".nav-link").all()) {
    await expect(link.locator("span").last()).toBeVisible();
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await rail.getByRole("link", { name: "方案模板" }).hover();
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  const close = rail.getByRole("button", { name: "关闭导航" });
  const bounds = await close.boundingBox();
  expect(bounds!.width).toBeGreaterThanOrEqual(44);
  expect(bounds!.height).toBeGreaterThanOrEqual(44);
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
  const dialog = page.getByRole("dialog");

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
  await expect(properties.locator('input[value="photo"]')).toBeVisible();
  await dialog.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  expect(JSON.parse(await jsonEditor.inputValue()).input_schema).toMatchObject({ required: ["photo"], properties: { photo: { type: "string" } } });
});

test("does not substitute unrelated resources for unknown detail URLs", async ({ page }) => {
  await mockWorkspace(page, true);
  for (const [path, catalogHeading] of [
    ["/solution-templates/missing", "方案模板"],
    ["/evaluation-templates/missing", "评测模板"],
    ["/datasets/missing", "数据集与版本"]
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: catalogHeading })).toBeVisible();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("alert")).toContainText(/资源不存在|加载失败/);
    await expect(dialog.getByRole("form")).toHaveCount(0);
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
    await expect(page.getByRole("dialog")).toBeVisible({ timeout: 10000 });
    await page.getByRole("button", { name: "关闭" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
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
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${detail.replaceAll("/", "\\/")}$`));

    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`${catalog.replaceAll("/", "\\/")}$`));
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await page.goForward();
    await expect(page.getByRole("dialog")).toBeVisible();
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
    page.getByRole("dialog").getByRole("textbox", { name: "名称", exact: true })
  ).toHaveValue("OpenAI Compatible Chat v1");

  await page.goto("/solution-templates/openai-compatible-chat@2");
  await expect(
    page.getByRole("dialog").getByRole("textbox", { name: "名称", exact: true })
  ).toHaveValue("OpenAI Compatible Chat v2");

  await page.goto("/solution-templates/openai-compatible-chat");
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("links recent overview resources to their exact details", async ({ page }) => {
  await mockWorkspace(page, true);

  await page.goto("/overview");
  await page.getByRole("link", { name: /^分类服务对比/ }).click();
  await expect(page).toHaveURL(/\/plans\/plan-1$/);
  await expect(page.getByRole("dialog")).toBeVisible();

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
  await page.getByRole("dialog").getByRole("tab", { name: "数据版本", exact: true }).click();
  await expect(page.getByText("已确认", { exact: true })).toBeVisible();
  await expect(page.getByText("confirmed", { exact: true })).toHaveCount(0);
});

test("keeps drawer actions outside the scrollable form layer", async ({ page }) => {
  await mockWorkspace(page);
  await page.setViewportSize({ width: 320, height: 812 });
  await page.goto("/tasks");
  await page.getByRole("button", { name: "新建任务" }).first().click();
  const dialog = page.getByRole("dialog");
  await waitForDrawerSettled(page);
  await dialog.locator('[data-slot="sheet-scroll"]').evaluate((element) => {
    element.scrollTop = 460;
  });

  const overlappingTargets = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"]');
    const close = dialog?.querySelector('[data-slot="sheet-close"]');
    const body = dialog?.querySelector('[data-slot="sheet-scroll"]');
    if (!dialog || !close || !body) return ["missing drawer close action"];
    const closeBounds = close.getBoundingClientRect();
    const bodyBounds = body.getBoundingClientRect();
    return Array.from(
      dialog.querySelectorAll("input, textarea, button, [role='button']")
    )
      .filter((element) => element !== close)
      .filter((element) => {
        const bounds = element.getBoundingClientRect();
        return (
          bounds.bottom > bodyBounds.top &&
          bounds.top < bodyBounds.bottom &&
          bounds.bottom > closeBounds.top &&
          bounds.top < closeBounds.bottom &&
          bounds.right > closeBounds.left &&
          bounds.left < closeBounds.right
        );
      })
      .map((element) => element.getAttribute("aria-label") ?? element.tagName);
  });

  expect(overlappingTargets).toEqual([]);

  const closePlacement = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"]');
    const topbar = dialog?.querySelector('[data-slot="sheet-header"]');
    const close = dialog?.querySelector('[data-slot="sheet-close"]');
    const body = dialog?.querySelector('[data-slot="sheet-scroll"]');
    if (!dialog || !topbar || !close || !body) return null;
    const closeBounds = close.getBoundingClientRect();
    const bodyBounds = body.getBoundingClientRect();
    return {
      aboveBody: closeBounds.bottom <= bodyBounds.top + 1
    };
  });
  expect(closePlacement).toEqual({ aboveBody: true });
  const header = dialog.locator('[data-slot="sheet-header"]');
  await expect(header).toBeVisible();
  expect(await header.evaluate((element) =>
    element.getBoundingClientRect().bottom <=
      element.closest('[role="dialog"]')!.querySelector('[data-slot="sheet-scroll"]')!
        .getBoundingClientRect().top + 1
  )).toBe(true);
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
    const section = document.querySelector(".workbench-section");
    return {
      table: radius(".resource-data-table"),
      header: radius(".resource-data-table th"),
      cell: radius(".resource-data-table td"),
      sectionShadow: section ? getComputedStyle(section).boxShadow : "missing"
    };
  });
  expect(Math.max(geometry.table, geometry.header, geometry.cell)).toBeLessThanOrEqual(8);
  expect(geometry.sectionShadow).toBe("none");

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
      const background = (node: Element | null) =>
        node ? getComputedStyle(node).backgroundColor : "";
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
      rowBackground: "rgb(243, 243, 243)",
      cellBackground: "rgba(0, 0, 0, 0)",
      nameBackground: "rgba(0, 0, 0, 0)",
      secondaryBackground: contextualDescription ? "" : "rgba(0, 0, 0, 0)",
      primaryColor: "rgb(23, 23, 23)",
      secondaryColor: contextualDescription ? "" : "rgb(99, 99, 99)"
    });

    if (path.includes("templates")) {
      const sourceBadge = row.locator(".template-source-badge");
      await expect(sourceBadge).toHaveCSS("color", "rgb(23, 23, 23)");
      await expect(sourceBadge).toHaveCSS("background-color", "rgb(255, 255, 255)");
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
  const selectedState = await row.evaluate((element) => ({
    rowBackground: getComputedStyle(element).backgroundColor,
    nameBackground: getComputedStyle(
      element.querySelector(".resource-name-button")!
    ).backgroundColor,
    boxShadow: getComputedStyle(element).boxShadow
  }));
  expect(selectedState).toEqual({
    rowBackground: "rgb(235, 235, 235)",
    nameBackground: "rgba(0, 0, 0, 0)",
    boxShadow: "rgb(23, 23, 23) 3px 0px 0px 0px inset"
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
      const dialog = page.getByRole("dialog");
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
  for (const link of await navigation.getByRole("link").all()) {
    await link.hover();
    await waitForStablePaint(page);
    await expectReadableText(link);
    expect(await contrast(link), "navigation hover contrast").toBeGreaterThanOrEqual(4.5);
  }

  await page.goto("/plans");
  await page.getByRole("button", { name: "新建计划" }).first().click();
  const dialog = page.getByRole("dialog");
  const selectionCards = dialog.locator(".selection-card");
  for (const card of (await selectionCards.all()).slice(0, 8)) {
    if (!(await card.isVisible())) continue;
    await card.hover();
    await waitForStablePaint(page);
    await expectReadableText(card);
    expect(await contrast(card), "selection card hover contrast").toBeGreaterThanOrEqual(4.5);
  }
});

test("keeps section headers spaced and removes redundant catalog explanations", async ({
  page
}) => {
  await mockWorkspace(page, true);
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
    const metrics = await page.locator(".workbench-section-header").first().evaluate(
      (header) => {
        const title = header.querySelector("h2");
        const description = header.querySelector("p");
        let clippedContainer: Element | null = null;
        for (let container = title as Element | null; container && header.contains(container); container = container.parentElement) {
          if (getComputedStyle(container).clipPath === "inset(50%)") { clippedContainer = container; break; }
        }
        const headerBounds = header.getBoundingClientRect();
        const titleBounds = title?.getBoundingClientRect();
        const descriptionBounds = description?.getBoundingClientRect();
        return {
          clippedTitle: clippedContainer ? {
            clipPath: getComputedStyle(clippedContainer).clipPath,
            position: getComputedStyle(clippedContainer).position
          } : null,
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
    if (metrics.clippedTitle) {
      expect(metrics.clippedTitle.clipPath, `${path} accessible catalog title`).toBe("inset(50%)");
      expect(metrics.clippedTitle.position, `${path} redundant title leaves flow`).toBe("absolute");
      await expect(page.locator(".workbench-section").first()).toHaveCSS("border-top-width", "0px");
      await expect(page.locator(".workbench-section-body").first()).toHaveCSS("padding-top", "0px");
      continue;
    }
    expect(metrics.paddingBottom, `${path} header padding`).toBeGreaterThanOrEqual(14);
    if (metrics.titleToDescription !== null) {
      expect(metrics.titleToDescription, `${path} title/description gap`).toBeGreaterThanOrEqual(
        4
      );
      expect(
        metrics.descriptionToBoundary,
        `${path} description/boundary gap`
      ).toBeGreaterThanOrEqual(10);
    } else {
      expect(metrics.titleToBoundary, `${path} title/boundary gap`).toBeGreaterThanOrEqual(
        12
      );
    }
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
      return { color: style.color, background: style.backgroundColor };
    });
  expect(tableHeader).toEqual({
    color: "rgb(99, 99, 99)",
    background: "rgb(243, 243, 243)"
  });

  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, button] of [
      ["/tasks", "新建任务"],
      ["/solutions", "创建方案"],
      ["/plans", "新建计划"],
      ["/datasets", "新建数据集"],
      ["/solution-templates", "创建模板"],
      ["/evaluation-templates", "添加评测模板"]
    ]) {
      await page.goto(path);
      const action = page.getByRole("button", { name: button }).first();
      await expect(action).toBeEnabled();
      await action.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expectThemePalette(page);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
  }
});

test("keeps narrow authoring controls readable", async ({ page }) => {
  await mockWorkspace(page);
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/evaluation-templates");
  await page.getByRole("button", { name: "添加评测模板" }).click();
  const metricDialog = page.getByRole("dialog");
  await editorStage(metricDialog, "metrics");
  await appendField(metricDialog.locator(".template-metric-list"), "latency");
  await metricDialog.getByRole("button", { name: "编辑指标 latency", exact: true }).click();
  const direction = page.getByRole("dialog", { name: "编辑指标", exact: true }).locator('[data-slot="select-trigger"][aria-label="指标字段.direction"]').first();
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
  await editorStage(page.getByRole("dialog"), "advanced");
  await page.getByRole("dialog").locator('[data-editor-section="advanced"]').getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  const codeEditor = page.getByRole("dialog").locator("textarea.code-editor, .code-editor textarea").first();
  expect(await codeEditor.getAttribute("wrap")).toBe("off");
  expect(
    await codeEditor.evaluate((element) => getComputedStyle(element).whiteSpace)
  ).toBe("pre");
});

test("renders plan solution choices without undefined metadata", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.goto("/plans");
  await page.getByRole("button", { name: "新建计划" }).first().click();
  const dialog = page.getByRole("dialog");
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
  expect(chrome).toEqual({
    row: "0px",
    cell: "0px",
    header: "0px",
    headerTop: "0px",
    headerRight: "0px",
    headerBottom: "1px",
    headerLeft: "0px",
    tableTop: "0px",
    headerSeparator: "none"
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
    await expectSelectValuesCentered(page.getByRole("dialog"));
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  }

  for (const width of [375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/solution-templates");
    await page.locator('.resource-data-table [data-slot="table-filter-trigger"]').click();
    await expectSelectValuesCentered(page.getByRole("dialog"));
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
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
    const dialog = page.getByRole("dialog");
    await expectSelectValuesCentered(dialog);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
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
  const solutionDialog = page.getByRole("dialog");
  const longTrigger = solutionDialog.locator('.library-select [data-slot="select-trigger"]').first();
  await expect(longTrigger).toBeVisible();
  const truncation = await longTrigger.evaluate((trigger) => {
    const value = trigger.querySelector('[data-slot="select-value"]') as HTMLElement;
    const indicator = trigger.querySelector(":scope > svg")!;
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
      inputOutlineWidth: inputStyle.outlineWidth,
      inputOutlineStyle: inputStyle.outlineStyle,
      inputBoxShadow: inputStyle.boxShadow,
      inputBorderWidth: [
        inputStyle.borderTopWidth,
        inputStyle.borderRightWidth,
        inputStyle.borderBottomWidth,
        inputStyle.borderLeftWidth
      ]
    };
  });
  expect(searchFocus.groupRing).not.toBe("none");
  expect(searchFocus.inputOutlineWidth).toBe("0px");
  expect(searchFocus.inputOutlineStyle).toBe("none");
  expect(searchFocus.inputBoxShadow).toBe("none");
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
    const style = getComputedStyle(button);
    const group = button.closest('[data-slot="table-search"]')!;
    return {
      outlineWidth: style.outlineWidth,
      outlineStyle: style.outlineStyle,
      boxShadow: style.boxShadow,
      groupRing: getComputedStyle(group).boxShadow
    };
  });
  expect(clearFocus.outlineWidth).toBe("0px");
  expect(clearFocus.outlineStyle).toBe("none");
  expect(clearFocus.boxShadow).toBe("none");
  expect(clearFocus.groupRing).not.toBe("none");

  await page.goto("/solution-templates");
  const filterTable = page.locator(".resource-data-table");
  await filterTable.locator('[data-slot="table-filter-trigger"]').click();
  const selectTrigger = page
    .getByRole("dialog")
    .locator('[data-slot="filter-field"] [data-slot="select-trigger"]');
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
  const surfaceHasBoxShadow = selectFocus.surfaceBoxShadow !== "none";
  expect(Number(surfaceHasOutline) + Number(surfaceHasBoxShadow)).toBe(1);
  expect(selectFocus.triggerOutlineStyle).toBe("none");
  expect(selectFocus.triggerBoxShadow).toBe("none");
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
  await expect(page.getByRole("status")).toContainText("正在加载");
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
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator('.library-select [data-slot="select-trigger"]').first()).toContainText(
    "OpenAI Compatible Chat"
  );
  await dialog.getByLabel("方案实例名称", { exact: true }).fill("Late template solution");
  await editorStage(dialog, "parameters");
  await expect(dialog.getByLabel("base_url", { exact: true })).toHaveValue(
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
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("方案实例名称", {exact:true}).fill("QA name");
  await editorStage(dialog, "parameters");
  await expect(dialog.getByRole("textbox", { name: /^base_url/ })).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: /^model/ })).toBeVisible();

  const advanced = dialog.locator(".parameter-advanced");
  await expect(advanced).toHaveCount(1);
  await expect(advanced.locator('[data-slot=accordion-trigger]')).toHaveCount(0);
  await expect(dialog.getByLabel("temperature", { exact: true })).toBeVisible();
  await expect(dialog.getByLabel("max_retries", { exact: true })).toHaveAttribute("max", "10");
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
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("模板 JSON 文件", { exact: true }).setInputFiles({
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
  await expect(dialog.getByText("待导入 2 个模板版本")).toBeVisible();
  await dialog.getByRole("button", { name: "导入 2 个模板" }).click();
  await expect(page.getByRole("dialog").getByRole("textbox", { name: "名称", exact: true })).toHaveValue("HTTP Two");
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
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("模板 JSON 文件", { exact: true }).setInputFiles({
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
  await expect(dialog.getByText("待导入 2 个模板版本")).toBeVisible();
  await dialog.getByRole("button", { name: "导入 2 个模板" }).click();
  await expect(page).toHaveURL(/\/evaluation-templates\/eval-two%401$/);
  await expect(
    page.getByRole("dialog").getByRole("textbox", { name: "名称", exact: true })
  ).toHaveValue("Eval Two");
});

test("switches every visible interface string to English", async ({ page }) => {
  await mockWorkspace(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/overview");
  await page.getByRole("button", { name: "切换语言" }).click();

  await expect(page.getByRole("heading", { name: "Resource overview" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Solution templates" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Prepare first dataset" })).toBeVisible();
  await expect(page.getByText("资源总览")).toHaveCount(0);
  if (process.env.SB_VISUAL_AUDIT === "1") {
    await page.screenshot({ path: test.info().outputPath("1440-overview-en.png") });
  }
  await page.goto("/solution-templates");
  await page.getByRole("button", { name: "Import templates" }).click();
  await expect(page.getByRole("button", { name: "Choose file" })).toBeVisible();
  await expect(page.getByText("选择文件")).toHaveCount(0);
  await waitForDrawerSettled(page);
  if (process.env.SB_VISUAL_AUDIT === "1") {
    await page.screenshot({
      path: test.info().outputPath("1440-template-import-en.png"),
      fullPage: true
    });
  }
});

test("matches the inspected SaaS drawer composition across languages and widths", async ({ page }) => {
  test.setTimeout(60000);
  await mockWorkspace(page, true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1440, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/solution-templates/openai-compatible-chat");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await waitForDrawerSettled(page);
    const bounds = await dialog.boundingBox();
    expect(bounds!.width).toBe(width > 620 ? 760 : width);
    await expect(dialog.locator('[data-slot="sheet-header"] .drawer-title')).toHaveCSS(
      "font-size", width > 620 ? "24px" : "22px"
    );
    await expect(dialog.locator('[data-slot="sheet-header"]')).toHaveCSS("border-bottom-width", "0px");
    await expect(dialog.getByRole("textbox", { name: "名称", exact: true })).toHaveValue("OpenAI Compatible Chat");
    await expect(dialog.locator(".resource-editor-identity")).toContainText("v1");
    await editorStage(dialog, "parameters");
    await expect(dialog.locator('[data-parameter-editor="base_url"]').getByRole("textbox", { name: "默认值", exact: false })).toHaveValue("https://api.example.com/v1");
    await expect(dialog.locator('[data-parameter-editor="temperature"]').getByRole("textbox", { name: "默认值", exact: false })).toHaveValue("0");
    const columns = dialog.locator(".parameter-reference-columns").first();
    if (width > 620) await expect(columns).toBeVisible();
    else await expect(columns).toBeHidden();
    const titleLeft = await dialog.locator(".drawer-title").boundingBox();
    const identityLeft = await dialog.locator(".resource-editor-identity").boundingBox();
    expect(Math.abs(titleLeft!.x - identityLeft!.x)).toBeLessThan(1);
    await expect(page.locator('[data-slot="sheet-overlay"]')).toHaveCSS("backdrop-filter", "none");
    const referenceRow = dialog.locator(".parameter-reference-row").first();
    await expect(referenceRow).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(referenceRow).toHaveCSS("border-top-width", "0px");
    const step = dialog.locator('.editor-step-navigation [aria-current="step"]');
    await expect(step).toBeVisible();
    const titleBefore = await dialog.locator(".drawer-title").boundingBox();
    await dialog.locator('[data-slot="sheet-scroll"]').evaluate(element => { element.scrollTop = element.scrollHeight; });
    const titleAfter = await dialog.locator(".drawer-title").boundingBox();
    expect(titleAfter!.y).toBe(titleBefore!.y);
    await page.screenshot({ path: test.info().outputPath(`${width}-saas-drawer-zh.png`) });
    await dialog.getByRole("button", { name: "关闭", exact: true }).click();
    await expect(page).toHaveURL(/\/solution-templates$/);
    const table = page.locator(".resource-data-table");
    await openTableSearch(table, tableLabels["zh-CN"]);
    const search = table.locator('[data-slot="table-search"]');
    const filter = table.locator('[data-slot="table-filter-trigger"]');
    const searchBox = await search.boundingBox();
    const filterBox = await filter.boundingBox();
    if (width > 620) expect(searchBox!.width).toBeGreaterThan(filterBox!.width);
    else expect(filterBox!.y).toBeGreaterThanOrEqual(searchBox!.y + searchBox!.height);
    const searchInput = search.getByRole("searchbox");
    await searchInput.fill("不存在的模板");
    await searchInput.press("Enter");
    await expect(page.getByText("没有匹配的方案模板", { exact: true })).toBeVisible();
    const emptySearchBox = await search.boundingBox();
    expect(emptySearchBox!.y).toBe(searchBox!.y);
    await clearTableSearch(table, tableLabels["zh-CN"]);
    await page.getByRole("button", { name: "切换语言", exact: true }).click();
    if (width > 860) {
      await expect(page.getByRole("link", { name: "Solution templates", exact: true })).toHaveCSS("height", "36px");
      await expect(page.getByRole("link", { name: "Evaluation templates", exact: true })).toHaveCSS("height", "36px");
    }
    await page.getByRole("button", { name: "Edit OpenAI Compatible Chat", exact: true }).click();
    await waitForDrawerSettled(page);
    await expect(page.getByRole("dialog").getByRole("heading", { name: "Edit solution template", exact: true })).toBeVisible();
    await expect(page.getByRole("dialog").getByRole("textbox", { name: "Name", exact: true })).toHaveValue("OpenAI Compatible Chat");
    await page.screenshot({ path: test.info().outputPath(`${width}-saas-drawer-en.png`) });
    await page.getByRole("dialog").getByRole("button", { name: "Close", exact: true }).click();
    await page.getByRole("button", { name: "Switch language", exact: true }).click();
  }
});

test("keeps short import actions clear and resolved parameter groups readable", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1440, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/solution-templates");
    await page.getByRole("button", { name: "导入模板", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await waitForDrawerSettled(page);
    const hint = await dialog.locator(".file-picker-label").boundingBox();
    const actions = await dialog.locator(".sheet-actions").boundingBox();
    expect(hint).not.toBeNull();
    expect(actions).not.toBeNull();
    expect(hint!.y + hint!.height).toBeLessThan(actions!.y);
    expect(actions!.y + actions!.height).toBeLessThanOrEqual(901);
    expect(actions!.y + actions!.height).toBeGreaterThanOrEqual(899);
    await page.screenshot({ path: test.info().outputPath(`${width}-import-actions.png`) });
    await dialog.getByRole("button", { name: "关闭", exact: true }).click();
    await page.goto("/solutions/sol-1");
    await page.getByRole("dialog").getByRole("tab", { name: "固化快照", exact: true }).click();
    await waitForDrawerSettled(page);
    const item = page.getByRole("dialog").locator('[data-parameter-name="base_url"]');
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
    await page.getByRole("dialog").getByRole("button", { name: "关闭", exact: true }).click();
    await page.goto("/datasets/data-1");
    await page.getByRole("dialog").getByRole("tab", { name: "数据版本", exact: true }).click();
    await waitForDrawerSettled(page);
    const casesTable = page
      .getByRole("dialog")
      .locator('.dataset-cases-table [data-slot="table"]');
    await expect(
      casesTable.locator('[data-slot="table-body"] [data-slot="table-row"]')
    ).toHaveCount(10);
    await expect(casesTable).toHaveAttribute("data-page-count", "2");
    await expect(page.getByRole("dialog").getByText("该版本没有用例", { exact: false })).toHaveCount(0);
    await page.screenshot({ path: test.info().outputPath(`${width}-dataset-preview.png`) });
    await page.getByRole("dialog").getByRole("button", { name: "关闭", exact: true }).click();
    await expect(page).toHaveURL(/\/datasets$/);
    await expect(page.getByRole("dialog")).toHaveCount(0);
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
    { path: "/tasks/text-classification", heading: "编辑 Task", dialog: true },
    { path: "/solution-templates", heading: "方案模板" },
    { path: "/solution-templates/openai-compatible-chat", heading: "编辑方案模板", dialog: true },
    {
      path: "/evaluation-templates",
      heading: "评测模板"
    },
    {
      path: "/evaluation-templates/classification-evaluation",
      heading: "编辑评测模板",
      dialog: true
    },
    { path: "/datasets", heading: "数据集与版本" },
    { path: "/datasets/data-1", heading: "编辑数据集", dialog: true },
    { path: "/solutions", heading: "方案实例" },
    { path: "/solutions/sol-1", heading: "编辑方案", dialog: true },
    { path: "/plans", heading: "评测计划" },
    { path: "/plans/plan-1", heading: "编辑评测计划", dialog: true },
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
  test("preserves compact summaries and fixed drawer identity", async ({ browser, baseURL }) => {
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
    await waitForDrawerSettled(page);
    const dialog = page.getByRole("dialog");
    const title = dialog.locator('[data-slot="sheet-header"] .drawer-title');
    await expect(title).toBeVisible();
    const before = await title.boundingBox();
    await dialog.locator('[data-slot="sheet-scroll"]').evaluate((element) => {
      element.scrollTop = 500;
    });
    const after = await title.boundingBox();
    expect(before).not.toBeNull();
    expect(after).not.toBeNull();
    expect(Math.abs(after!.y - before!.y)).toBeLessThan(1);
    expect(Math.abs(after!.height - before!.height)).toBeLessThan(1);
    if (process.env.SB_VISUAL_AUDIT === "1") {
      await page.screenshot({ path: test.info().outputPath("fixed-authoring-header-375.png") });
    }
    await dialog.getByRole("button", { name: "关闭", exact: true }).click();
    await expect(dialog).toHaveCount(0);
    await expect(create).toBeFocused();

    await page.emulateMedia({ reducedMotion: "reduce" });
    await create.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    if (process.env.SB_VISUAL_AUDIT === "1") {
      await page.screenshot({ path: test.info().outputPath("reduced-motion-authoring-375.png") });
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
      const railBox = await page.locator(".app-rail").boundingBox();
      expect(railBox?.width, `desktop rail width at ${width}px`).toBe(200);
    }
  }
});

test("keeps authoring sheets responsive across the breakpoint matrix", async ({ page }) => {
  test.setTimeout(240000);
  await mockWorkspace(page, true);
  const targets = [
    ["/tasks", "新建任务"],
    ["/solution-templates", "创建模板"],
    ["/evaluation-templates", "添加评测模板"],
    ["/datasets", "新建数据集"],
    ["/solutions", "创建方案"],
    ["/plans", "新建计划"]
  ] as const;

  for (const width of [1440, 960, 768, 620, 480, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, button] of targets) {
      await page.goto(path);
      await page.getByRole("button", { name: button }).first().click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await waitForDrawerSettled(page);
      const dialogBox = await dialog.boundingBox();
      expect(dialogBox, `${button} dialog at ${width}px`).not.toBeNull();
      expect(dialogBox!.x, `${button} dialog left at ${width}px`).toBeGreaterThanOrEqual(-1);
      expect(
        dialogBox!.x + dialogBox!.width,
        `${button} dialog right at ${width}px`
      ).toBeLessThanOrEqual(width + 1);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, `${button} page overflow at ${width}px`).toBeLessThanOrEqual(
        width + 1
      );
      if (process.env.SB_VISUAL_AUDIT === "1") {
        await page.screenshot({ path: test.info().outputPath(`${width}-${path.slice(1)}-authoring.png`) });
      }
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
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
