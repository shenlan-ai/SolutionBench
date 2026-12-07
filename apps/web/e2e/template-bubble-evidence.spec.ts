import { expect, test, type Locator, type Page } from "@playwright/test";
import fs from "node:fs/promises";

import { expectReadableText } from "./contrast";
import { mockWorkspace } from "./fixtures";
import { routedEditor } from "./routed-editor";

const languages = ["zh-CN", "en"] as const;
const viewports = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
] as const;

const parameterEvidence = "../../acceptance/evidence/assets/sync-latest-sltable-native-search/template-parameter-form";
const metricEvidence = "../../acceptance/evidence/assets/sync-latest-sltable-native-search/evaluation-template-metric-bubbles";

const solutionTemplate = {
  id: "openai-compatible-chat",
  version: "2",
  name: "OpenAI Compatible Chat",
  source: "builtin",
  parameters: [
    {
      name: "base_url",
      description: "Endpoint",
      type: "string",
      required: true,
      default: "https://old.example/v1"
    },
    {
      name: "temperature",
      description: "Sampling",
      type: "number",
      required: false,
      advanced: true,
      default: 0
    }
  ],
  manifest: {
    provider: "openai-compatible",
    name: "{{name}}",
    config: {
      base_url: "{{base_url}}",
      temperature: "{{temperature}}"
    }
  }
};

const calculation = {
  engine: "metric-formula/v3",
  expression: "rate(equal([answer_label], [output_label]))",
  variables: [
    { name: "answer_label", description: "答案标签" },
    { name: "output_label", description: "输出标签" }
  ],
  missing: "skip"
};

const evaluationTemplate = {
  id: "classification-evaluation",
  version: "1",
  name: "分类评测",
  description: "Compare labels",
  method_kind: "deterministic",
  reference_policy: "required",
  metrics: [
    {
      name: "accuracy",
      version: "1",
      description: "准确率",
      direction: "higher",
      scope: "aggregate",
      calculation
    },
    {
      name: "macro_precision",
      version: "1",
      description: "宏平均精确率",
      direction: "higher",
      scope: "aggregate",
      calculation
    }
  ],
  source: "builtin",
  content_hash: "sha256:evaluation",
  created_at: "2026-09-26T00:00:00Z"
};

function labels(language: "zh-CN" | "en") {
  const en = language === "en";
  return {
    collapse: (name: string) => en ? `Collapse ${name}` : `收起 ${name}`,
    expand: (name: string) => en ? `Expand ${name}` : `展开 ${name}`,
    addParameter: en ? "Add parameter" : "添加参数",
    deleteParameter: en ? "Delete parameter" : "删除参数",
    parameterName: en ? "Parameter name" : "参数名称",
    editParameterName: en ? "Edit: Parameter name" : "编辑: 参数名称",
    parameterDescription: en ? "Parameter description" : "参数说明",
    defaultValue: en ? "Default value" : "默认值",
    addMetric: en ? "Add metric" : "添加指标",
    editMetricName: en ? "Edit: Metric name" : "编辑: 指标名称",
    metricName: en ? "Metric name" : "指标名称",
    description: en ? "Description" : "说明",
    formula: en ? "Calculation formula" : "计算公式",
    otherMetricFields: en ? "Other metric fields" : "其他指标字段",
    saveTemplate: en ? "Save template revision" : "另存模板版本",
    saveMetric: en ? "Save new version" : "保存新版本"
  };
}

async function editorStage(editor: Locator, key: string) {
  const target = editor.locator(`[data-editor-target="${key}"]`).getByRole("button");
  await expect(target).toBeVisible({ timeout: 30_000 });
  await target.click();
  await expect(target).toHaveAttribute("aria-current", "step");
}

async function settle(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const animations = document.getAnimations().filter(animation => {
      const timing = animation.effect?.getComputedTiming();
      return typeof timing?.endTime === "number" && Number.isFinite(timing.endTime);
    });
    await Promise.all(animations.map(animation => animation.finished.catch(() => undefined)));
  });
}

async function routeSolutionTemplates(page: Page, writes: Record<string, unknown>[]) {
  const items: Record<string, unknown>[] = [solutionTemplate];
  await page.route("**/api/v1/solution-templates**", async route => {
    if (route.request().method() === "POST") {
      const body = route.request().postDataJSON() as Record<string, unknown>;
      writes.push(body);
      const saved = { ...body, id: solutionTemplate.id, source: "user", content_hash: "sha256:solution-revision", created_at: "2026-11-25T00:00:00Z" };
      items.push(saved);
      return route.fulfill({ status: 201, json: saved });
    }
    return route.fulfill({ json: { items } });
  });
}

async function routeEvaluationTemplates(page: Page, writes: Record<string, unknown>[]) {
  const items: Record<string, unknown>[] = [evaluationTemplate];
  await page.route("**/api/v1/evaluation-templates**", async route => {
    if (route.request().method() === "POST") {
      const body = route.request().postDataJSON() as Record<string, unknown>;
      writes.push(body);
      const saved = { ...body, id: evaluationTemplate.id, source: "user", content_hash: "sha256:evaluation-revision", created_at: "2026-11-25T00:00:00Z" };
      items.push(saved);
      return route.fulfill({ status: 201, json: saved });
    }
    return route.fulfill({ json: { items } });
  });
}

async function bubbleSurface(locator: Locator) {
  return locator.evaluate(node => {
    const disclosure = node.matches(".content-disclosure") ? node : node.querySelector<HTMLElement>(".content-disclosure");
    const heading = node.querySelector<HTMLElement>(".content-disclosure-heading");
    const body = node.querySelector<HTMLElement>(".content-disclosure-body");
    const title = node.querySelector<HTMLElement>(".content-disclosure-title");
    const style = getComputedStyle(node);
    return {
      state: disclosure?.dataset.state ?? "",
      title: (title?.textContent ?? "").trim(),
      borderTopWidth: style.borderTopWidth,
      borderRightWidth: style.borderRightWidth,
      borderBottomWidth: style.borderBottomWidth,
      borderLeftWidth: style.borderLeftWidth,
      borderColor: style.borderTopColor,
      borderRadius: style.borderTopLeftRadius,
      backgroundColor: style.backgroundColor,
      boxShadow: style.boxShadow,
      headingBorderBottomWidth: heading ? getComputedStyle(heading).borderBottomWidth : "",
      bodyHidden: body?.hidden ?? false
    };
  });
}

async function contrastOf(page: Page, locator: Locator) {
  await locator.scrollIntoViewIfNeeded();
  await settle(page);
  const entries = await expectReadableText(locator);
  return Math.min(...entries.map(entry => entry.ratio));
}

async function focusedVisual(page: Page) {
  return page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    if (!active) return null;
    const chain: HTMLElement[] = [];
    for (let node: HTMLElement | null = active; node; node = node.parentElement) chain.push(node);
    const styles = chain.map(node => {
      const style = getComputedStyle(node);
      return {
        tag: node.tagName,
        className: node.getAttribute("class"),
        outlineWidth: style.outlineWidth,
        outlineStyle: style.outlineStyle,
        boxShadow: style.boxShadow,
        borderColor: style.borderColor,
        borderWidth: style.borderWidth
      };
    });
    return {
      modality: document.documentElement.dataset.inputModality ?? "",
      activeTag: active.tagName,
      activeClass: active.getAttribute("class"),
      focusVisible: active.matches(":focus-visible"),
      focusVisibleData: active.dataset.focusVisible === "true",
      outlineWidth: styles[0]?.outlineWidth ?? "",
      outlineStyle: styles[0]?.outlineStyle ?? "",
      boxShadow: styles[0]?.boxShadow ?? "",
      decorated: styles.some(style =>
        (style.outlineStyle !== "none" && Number.parseFloat(style.outlineWidth) > 0) ||
        (style.boxShadow !== "none" && !/^rgba?\([^)]*,\s*0\)\s+0px 0px 0px 0px/.test(style.boxShadow))
      ) || active.dataset.focusVisible === "true"
    };
  });
}

async function noOuterTable(list: Locator) {
  return list.evaluate(node => node.querySelectorAll("table, [role='table']").length);
}

async function parameterBubble(list: Locator, page: Page, name: string) {
  const target = list
    .locator(".parameter-bubble")
    .filter({ has: page.locator(`[data-parameter-editor="${name}"]`) })
    .first();
  const index = await target.evaluate(node => Array.from(node.parentElement?.children ?? []).indexOf(node));
  return list.locator(":scope > .parameter-form-item").nth(index);
}

for (const language of languages) {
  test(`template parameter bubbles visual evidence ${language}`, async ({ page }) => {
    test.slow();
    await mockWorkspace(page, true, { language });
    const writes: Record<string, unknown>[] = [];
    await routeSolutionTemplates(page, writes);
    const text = labels(language);
    await fs.mkdir(parameterEvidence, { recursive: true });

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto("/solution-templates/openai-compatible-chat%402");
      const editor = routedEditor(page);
      await expect(editor.getByRole("heading", { name: language === "en" ? "Edit solution template" : "编辑方案模板", exact: true })).toBeVisible({ timeout: 15_000 });
      await editorStage(editor, "parameters");

      const list = editor.locator(".parameter-form-list");
      const builtin = editor.locator('[data-builtin-parameter="name"]');
      await expect(list).toHaveAttribute("role", "group");
      await expect(builtin).toHaveAttribute("data-state", "open");
      await expect(list.locator(":scope > .parameter-form-item")).toHaveCount(2);
      const base = await parameterBubble(list, page, "base_url");
      const temperature = await parameterBubble(list, page, "temperature");
      await expect(base).toHaveAttribute("data-state", "open");
      await expect(temperature).toHaveAttribute("data-state", "open");

      const description = base.getByRole("textbox", { name: text.parameterDescription, exact: true });
      const defaultValue = base.getByRole("textbox", { name: text.defaultValue, exact: false }).first();
      await description.fill("Endpoint draft");
      await defaultValue.fill("https://draft.example/v1");
      const openContrast = Math.min(await contrastOf(page, builtin), await contrastOf(page, base), await contrastOf(page, temperature));
      await settle(page);
      await page.screenshot({ path: `${parameterEvidence}/${language}-${viewport.width}x${viewport.height}-expanded.png`, fullPage: true });

      const collapse = base.getByRole("button", { name: text.collapse("base_url"), exact: true });
      await collapse.click();
      await expect(base).toHaveAttribute("data-state", "closed");
      await expect(temperature).toHaveAttribute("data-state", "open");
      await expect(base.locator(":scope > .content-disclosure-body")).toBeHidden();
      await expect(base.locator(":scope > .content-disclosure-heading .field-list-drag-handle button")).toBeVisible();
      await expect(base.locator(":scope > .content-disclosure-heading .content-disclosure-trigger-icon button").first()).toBeVisible();
      await expect(base.locator(":scope > .content-disclosure-heading > .field-list-remove")).toBeVisible();
      const collapsed = await bubbleSurface(base);
      expect(collapsed.state).toBe("closed");
      expect(collapsed.borderTopWidth).toBe("1px");
      expect(collapsed.borderRightWidth).toBe("1px");
      expect(collapsed.borderBottomWidth).toBe("1px");
      expect(collapsed.borderLeftWidth).toBe("1px");
      expect(collapsed.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
      expect(collapsed.boxShadow).not.toBe("none");
      expect(collapsed.borderRadius).not.toBe("0px");
      expect(collapsed.headingBorderBottomWidth).toBe("0px");
      const collapsedContrast = Math.min(await contrastOf(page, base), await contrastOf(page, temperature));
      await settle(page);
      await page.screenshot({ path: `${parameterEvidence}/${language}-${viewport.width}x${viewport.height}-collapsed.png`, fullPage: true });

      const pointerFocus = await focusedVisual(page);
      expect(pointerFocus?.modality).toBe("pointer");
      expect(pointerFocus?.outlineStyle === "none" || pointerFocus?.outlineWidth === "0px").toBe(true);

      const expand = base.getByRole("button", { name: text.expand("base_url"), exact: true });
      await expand.focus();
      await page.keyboard.press("Tab");
      const keyboardFocus = await focusedVisual(page);
      expect(keyboardFocus?.modality).toBe("keyboard");
      expect(keyboardFocus?.focusVisible).toBe(true);
      expect(keyboardFocus?.decorated).toBe(true);

      await expand.click();
      await expect(base).toHaveAttribute("data-state", "open");
      await expect(description).toHaveValue("Endpoint draft");
      await expect(defaultValue).toHaveValue("https://draft.example/v1");

      await base.getByRole("button", { name: text.editParameterName, exact: true }).click();
      const nameInput = base.getByRole("textbox", { name: text.parameterName, exact: true });
      await nameInput.fill("temperature");
      await nameInput.press("Enter");
      await expect(nameInput).toHaveAttribute("aria-invalid", "true");
      await nameInput.press("Escape");

      await list.getByRole("button", { name: text.addParameter, exact: true }).click();
      await expect(list.locator(":scope > .parameter-form-item")).toHaveCount(3);
      const added = list.locator(":scope > .parameter-form-item").last();
      const addedName = added.locator(".field-list-name-editor input");
      await expect(addedName).toBeFocused();
      await addedName.fill("custom_parameter");
      await addedName.press("Enter");

      const firstHandle = list.locator(":scope > .parameter-form-item").first().locator(":scope > .content-disclosure-heading .field-list-drag-handle button");
      await firstHandle.focus();
      await page.keyboard.press("Space");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      const displayedNames = list.locator(":scope > .parameter-form-item > .content-disclosure-heading .content-disclosure-title [data-slot='inline-edit-value']");
      await expect.poll(async () => displayedNames.allTextContents()).toEqual(["temperature", "base_url", "custom_parameter"]);

      await list.locator(":scope > .parameter-form-item").nth(2).getByRole("button", { name: text.deleteParameter, exact: true }).click();
      await expect(list.locator(":scope > .parameter-form-item")).toHaveCount(2);

      const outerTableCount = await noOuterTable(list);
      expect(outerTableCount).toBe(0);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
      const expanded = { builtin: await bubbleSurface(builtin), base: await bubbleSurface(base), temperature: await bubbleSurface(temperature) };
      await fs.writeFile(
        `${parameterEvidence}/${language}-${viewport.width}x${viewport.height}.json`,
        JSON.stringify({
          language,
          viewport,
          bubbleCount: 2,
          defaultOpen: true,
          independentCollapse: true,
          draftRestored: true,
          duplicateNameInvalid: true,
          addAutoFocus: true,
          keyboardReorder: true,
          deleteAddedParameter: true,
          outerTableCount,
          overflow,
          contrast: { open: openContrast, collapsed: collapsedContrast },
          pointerFocus,
          keyboardFocus,
          expanded,
          collapsed
        }, null, 2)
      );
    }
  });

  test(`evaluation template metric bubbles visual evidence ${language}`, async ({ page }) => {
    test.slow();
    await mockWorkspace(page, true, { language });
    const writes: Record<string, unknown>[] = [];
    await routeEvaluationTemplates(page, writes);
    const text = labels(language);
    await fs.mkdir(metricEvidence, { recursive: true });

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto("/evaluation-templates/classification-evaluation%401");
      const editor = routedEditor(page);
      await expect(editor.getByRole("heading", { name: language === "en" ? "Edit evaluation template" : "编辑评测模板", exact: true })).toBeVisible({ timeout: 15_000 });
      await editorStage(editor, "metrics");

      const list = editor.locator(".template-metric-list");
      await expect(list).toHaveAttribute("role", "group");
      const bubbles = list.locator(":scope > .template-metric-bubble");
      await expect(bubbles).toHaveCount(2);
      const first = bubbles.nth(0);
      const second = bubbles.nth(1);
      await expect(first.locator(":scope > .content-disclosure")).toHaveAttribute("data-state", "open");
      await expect(second.locator(":scope > .content-disclosure")).toHaveAttribute("data-state", "open");

      const description = first.getByRole("textbox", { name: text.description, exact: true });
      const formula = first.getByRole("combobox", { name: text.formula, exact: true });
      const variableDescription = first.locator(".editable-field-list .field-list-bubble").first().getByRole("textbox").first();
      await description.fill("Accuracy draft");
      await formula.fill("sum([output_label])");
      await variableDescription.fill("Answer label draft");
      const openContrast = Math.min(await contrastOf(page, first), await contrastOf(page, second));
      await settle(page);
      await page.screenshot({ path: `${metricEvidence}/${language}-${viewport.width}x${viewport.height}-expanded.png`, fullPage: true });

      const collapse = first.getByRole("button", { name: text.collapse("accuracy"), exact: true });
      await collapse.click();
      await expect(first.locator(":scope > .content-disclosure")).toHaveAttribute("data-state", "closed");
      await expect(second.locator(":scope > .content-disclosure")).toHaveAttribute("data-state", "open");
      await expect(first.locator(".template-metric-properties")).toBeHidden();
      await expect(first.locator(":scope > .content-disclosure > .content-disclosure-heading .field-list-drag-handle button")).toBeVisible();
      await expect(first.locator(":scope > .content-disclosure > .content-disclosure-heading .content-disclosure-trigger-icon button").first()).toBeVisible();
      await expect(first.locator(":scope > .content-disclosure > .content-disclosure-heading > .field-list-remove")).toBeVisible();
      const collapsed = await bubbleSurface(first);
      expect(collapsed.state).toBe("closed");
      expect(collapsed.borderTopWidth).toBe("1px");
      expect(collapsed.borderRightWidth).toBe("1px");
      expect(collapsed.borderBottomWidth).toBe("1px");
      expect(collapsed.borderLeftWidth).toBe("1px");
      expect(collapsed.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
      expect(collapsed.boxShadow).not.toBe("none");
      expect(collapsed.borderRadius).not.toBe("0px");
      expect(collapsed.headingBorderBottomWidth).toBe("0px");
      const collapsedContrast = Math.min(await contrastOf(page, first), await contrastOf(page, second));
      await settle(page);
      await page.screenshot({ path: `${metricEvidence}/${language}-${viewport.width}x${viewport.height}-collapsed.png`, fullPage: true });

      const pointerFocus = await focusedVisual(page);
      expect(pointerFocus?.modality).toBe("pointer");
      expect(pointerFocus?.outlineStyle === "none" || pointerFocus?.outlineWidth === "0px").toBe(true);

      const expand = first.getByRole("button", { name: text.expand("accuracy"), exact: true });
      await expand.focus();
      await page.keyboard.press("Tab");
      const keyboardFocus = await focusedVisual(page);
      expect(keyboardFocus?.modality).toBe("keyboard");
      expect(keyboardFocus?.focusVisible).toBe(true);
      expect(keyboardFocus?.decorated).toBe(true);

      await expand.click();
      await expect(first.locator(":scope > .content-disclosure")).toHaveAttribute("data-state", "open");
      await expect(description).toHaveValue("Accuracy draft");
      await expect(formula).toHaveValue("sum([output_label])");
      await expect(variableDescription).toHaveValue("Answer label draft");

      const jsonDisclosure = editor.locator(".template-metric-json-disclosure");
      const validMetricsJSON = await jsonDisclosure.locator("textarea").inputValue();
      await jsonDisclosure.locator(".content-disclosure-trigger button").click();
      const json = jsonDisclosure.locator("textarea");
      await json.fill("[");
      await expect(json).toHaveAttribute("aria-invalid", "true");
      await expect(editor.locator(".template-metric-list")).toHaveCount(0);
      await expect(editor.locator(".inline-error").filter({ visible: true })).toContainText("JSON");
      await json.fill(validMetricsJSON);
      await expect(editor.locator(".template-metric-list")).toHaveCount(1);
      await expect(first.getByRole("textbox", { name: text.description, exact: true })).toHaveValue("Accuracy draft");
      await expect(first.getByRole("combobox", { name: text.formula, exact: true })).toHaveValue("sum([output_label])");

      await list.getByRole("button", { name: text.addMetric, exact: true }).click();
      await expect(bubbles).toHaveCount(3);
      const added = bubbles.last();
      const addedName = added.locator(".field-list-name-editor input");
      await expect(addedName).toBeFocused();
      await addedName.fill("accuracy");
      await addedName.press("Enter");
      await expect(addedName).toHaveAttribute("aria-invalid", "true");
      await addedName.press("Escape");
      await expect(added.locator(".field-list-name-editor input")).toHaveCount(0);
      await expect(added.locator(":scope > .content-disclosure > .content-disclosure-heading .content-disclosure-title")).toContainText("metric");
      await added.getByRole("button", { name: text.editMetricName, exact: true }).click();
      const correctedName = added.locator(".field-list-name-editor input");
      await correctedName.fill("temporary_metric");
      await correctedName.press("Enter");
      await expect(added.locator(".field-list-name-editor input")).toHaveCount(0);
      await expect(added.locator(":scope > .content-disclosure > .content-disclosure-heading .content-disclosure-title")).toContainText("temporary_metric");

      const addedHandle = added.locator(":scope > .content-disclosure > .content-disclosure-heading .field-list-drag-handle button");
      await addedHandle.focus();
      await page.keyboard.press("Space");
      await page.keyboard.press("ArrowUp");
      await page.keyboard.press("Enter");
      const displayedNames = list.locator(":scope > .template-metric-bubble > .content-disclosure > .content-disclosure-heading .content-disclosure-title [data-slot='inline-edit-value']");
      await expect.poll(async () => displayedNames.allTextContents()).toEqual(["accuracy", "temporary_metric", "macro_precision"]);
      const removeAddedMetric = bubbles.nth(1).getByRole("button", { name: language === "en" ? "Remove temporary_metric" : "移除 temporary_metric", exact: true });
      await removeAddedMetric.click();
      await expect(bubbles).toHaveCount(2);

      const outerTableCount = await noOuterTable(list);
      expect(outerTableCount).toBe(0);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
      const expanded = { accuracy: await bubbleSurface(bubbles.nth(0)), macroPrecision: await bubbleSurface(bubbles.nth(1)) };
      await fs.writeFile(
        `${metricEvidence}/${language}-${viewport.width}x${viewport.height}.json`,
        JSON.stringify({
          language,
          viewport,
          bubbleCount: 2,
          defaultOpen: true,
          independentCollapse: true,
          draftRestored: true,
          advancedJSONInvalidKeepsDraft: true,
          duplicateNameInvalid: true,
          addAutoFocus: true,
          keyboardReorder: true,
          deleteAddedMetric: true,
          outerTableCount,
          overflow,
          contrast: { open: openContrast, collapsed: collapsedContrast },
          pointerFocus,
          keyboardFocus,
          expanded,
          collapsed
        }, null, 2)
      );
    }
  });

  test(`solution template parameter save payload ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await mockWorkspace(page, true, { language });
    const writes: Record<string, unknown>[] = [];
    await routeSolutionTemplates(page, writes);
    const text = labels(language);
    await page.goto("/solution-templates/openai-compatible-chat%402");
    const editor = routedEditor(page);
    await expect(editor.getByRole("heading", { name: language === "en" ? "Edit solution template" : "编辑方案模板", exact: true })).toBeVisible({ timeout: 15_000 });
    await editorStage(editor, "parameters");
    const list = editor.locator(".parameter-form-list");
    const base = await parameterBubble(list, page, "base_url");
    await base.getByRole("button", { name: text.editParameterName, exact: true }).click();
    const nameInput = base.getByRole("textbox", { name: text.parameterName, exact: true });
    await nameInput.fill("endpoint");
    await nameInput.press("Enter");
    await base.getByRole("textbox", { name: text.parameterDescription, exact: true }).fill("Endpoint");
    await base.getByRole("textbox", { name: text.defaultValue, exact: false }).first().fill("https://api.example/v1");
    await editorStage(editor, "advanced");
    await editor.getByRole("button", { name: text.saveTemplate, exact: true }).click();
    await expect.poll(() => writes.length).toBe(1);
    const body = writes[0];
    const parameters = body.parameters as Record<string, unknown>[];
    expect(body.version).toBe("3");
    expect(parameters.some(parameter => parameter.name === "name")).toBe(true);
    expect(parameters.some(parameter => parameter.name === "endpoint")).toBe(true);
    expect(parameters.some(parameter => parameter.name === "base_url")).toBe(false);
    expect(body.manifest).toMatchObject({ config: { base_url: "{{endpoint}}" } });
    await expect(page).toHaveURL(/openai-compatible-chat%403$/);
    await fs.mkdir(parameterEvidence, { recursive: true });
    await fs.writeFile(`${parameterEvidence}/${language}-save-payload.json`, JSON.stringify(body, null, 2));
  });

  test(`evaluation template metric save payload ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await mockWorkspace(page, true, { language });
    const writes: Record<string, unknown>[] = [];
    await routeEvaluationTemplates(page, writes);
    const text = labels(language);
    await page.goto("/evaluation-templates/classification-evaluation%401");
    const editor = routedEditor(page);
    await expect(editor.getByRole("heading", { name: language === "en" ? "Edit evaluation template" : "编辑评测模板", exact: true })).toBeVisible({ timeout: 15_000 });
    await editorStage(editor, "metrics");
    const first = editor.locator(".template-metric-list > .template-metric-bubble").first();
    const nameEditor = first.locator(".content-disclosure-heading .field-list-name-editor");
    await nameEditor.getByRole("button", { name: text.editMetricName, exact: true }).click();
    const metricName = nameEditor.getByRole("textbox", { name: text.metricName, exact: true });
    await metricName.fill("accuracy_rate");
    await metricName.press("Enter");
    await first.getByRole("textbox", { name: text.description, exact: true }).fill("Accuracy rate");
    await first.getByRole("combobox", { name: text.formula, exact: true }).fill("sum([output_label])");
    await first.locator(".editable-field-list .field-list-bubble").first().getByRole("textbox").first().fill("Answer label");
    await editorStage(editor, "advanced");
    await editor.getByRole("button", { name: text.saveMetric, exact: true }).click();
    await expect.poll(() => writes.length).toBe(1);
    const body = writes[0];
    const metrics = body.metrics as Record<string, unknown>[];
    expect(body.version).toBe("2");
    expect(metrics[0]).toMatchObject({
      name: "accuracy_rate",
      description: "Accuracy rate"
    });
    const savedCalculation = metrics[0].calculation as Record<string, unknown>;
    expect(savedCalculation).toMatchObject({ expression: "sum([output_label])" });
    expect(savedCalculation.variables).toMatchObject([
      { name: "answer_label", description: "Answer label" },
      { name: "output_label" }
    ]);
    expect(body).not.toHaveProperty("source");
    expect(body).not.toHaveProperty("content_hash");
    expect(body).not.toHaveProperty("created_at");
    await expect(page).toHaveURL(/classification-evaluation%402$/);
    await fs.mkdir(metricEvidence, { recursive: true });
    await fs.writeFile(`${metricEvidence}/${language}-save-payload.json`, JSON.stringify(body, null, 2));
  });
}
