import { expect, test, type Locator, type Page } from "@playwright/test";
import * as fs from "node:fs/promises";
import path from "node:path";

import { expectReadableText } from "./contrast";
import {
  forbiddenConfigurationTableSelector,
  inspectConfigurationSurfaces
} from "./configuration-surfaces";
import { mockWorkspace } from "./fixtures";
import { routedEditor } from "./routed-editor";

const languages = ["zh-CN", "en"] as const;
const viewports = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
] as const;
const evidenceDirectory =
  "../../acceptance/evidence/assets/sync-latest-sltable-native-search/task-contract-form-real";

const formulasTask = {
  id: "text-classification-formulas",
  name: "文本分类 · 多字段输出",
  version: "2",
  kind: "text-classification",
  labels: ["positive", "negative"],
  input_schema: {
    type: "object",
    required: ["text"],
    properties: { text: { type: "string" } }
  },
  output_schema: {
    type: "object",
    required: ["label"],
    properties: {
      label: { type: "string", enum: ["positive", "negative"] },
      input_tokens: {
        type: "integer",
        title: "输入 Token",
        "x-unit": "token",
        minimum: 0,
        description: "服务实际返回时记录；缺失时省略。"
      },
      total_tokens: {
        type: "integer",
        title: "总 Token",
        "x-unit": "token",
        minimum: 0,
        description: "服务实际返回时记录；缺失时省略。"
      },
      cached_tokens: {
        type: "integer",
        title: "缓存 Token",
        "x-unit": "token",
        minimum: 0,
        description: "服务实际返回时记录；缺失时省略。"
      },
      output_tokens: {
        type: "integer",
        title: "输出 Token",
        "x-unit": "token",
        minimum: 0,
        description: "服务实际返回时记录；缺失时省略。"
      },
      reasoning_tokens: {
        type: "integer",
        title: "推理 Token",
        "x-unit": "token",
        minimum: 0,
        description: "服务实际返回时记录；缺失时省略。"
      }
    }
  },
  reference_schema: {
    type: "object",
    required: ["label"],
    properties: { label: { type: "string", enum: ["positive", "negative"] } }
  },
  asset_schema: {},
  metric_config: {
    version: "media-metrics/v3",
    text_normalization: "unicode-default",
    confidence_threshold: 0.8
  },
  created_at: "2026-10-19T13:20:19.494338Z",
  schema_version: 2
};

function labels(language: "zh-CN" | "en") {
  const en = language === "en";
  return {
    contract: en ? "Input contract" : "输入契约",
    output: en ? "Output contract" : "输出契约",
    reference: en ? "Reference output schema" : "参考输出结构",
    advanced: en ? "Advanced constraints" : "高级约束",
    minimum: en ? "Minimum" : "最小值",
    unit: (name: string) => en ? `${name} unit` : `${name}的单位`,
    description: (name: string) => en ? `${name} description` : `${name}的说明`,
    dataType: (name: string) => en ? `${name} data type` : `${name}的数据类型`,
    expand: (name: string) => en ? `Expand ${name}` : `展开 ${name}`,
    collapse: (name: string) => en ? `Collapse ${name}` : `收起 ${name}`
  };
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

async function editorStage(editor: Locator, key: string) {
  const target = editor.locator(`[data-editor-target="${key}"]`).getByRole("button");
  await expect(target).toBeVisible({ timeout: 30_000 });
  await target.click();
  await expect(target).toHaveAttribute("aria-current", "step");
}

function fieldBubble(root: Locator, suffix: string) {
  return root
    .locator(`[data-schema-field-bubble][data-field-list-name-text$="${suffix}"]`)
    .first();
}

async function openFormulasTask(page: Page, language: "zh-CN" | "en") {
  await mockWorkspace(page, true, { language });
  // The catalog fixture only ships a simple task; return the real production
  // structure for the formulas route instead of relying on live backend state.
  await page.route("**/api/v1/tasks/text-classification-formulas", route =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(formulasTask) })
  );
  await page.goto("/tasks/text-classification-formulas");
  const editor = routedEditor(page);
  await editorStage(editor, "contract");
  const contract = editor.locator("[data-task-contract-editor]");
  await expect(contract).toBeVisible({ timeout: 30_000 });
  return { editor, contract };
}

for (const language of languages) {
  for (const viewport of viewports) {
    test(`real formulas task contract renders field bubbles ${language} ${viewport.width}x${viewport.height}`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize(viewport);
      await fs.mkdir(evidenceDirectory, { recursive: true });
      const text = labels(language);

      const { editor, contract } = await openFormulasTask(page, language);
      const bubbles = contract.locator(":scope > .task-contract-bubble");
      await expect(bubbles).toHaveCount(4);
      await expect(contract.locator(":scope > .task-contract-bubble").nth(0)).toHaveAttribute(
        "data-task-contract-key",
        "input_schema"
      );

      const inputBubble = contract.locator('[data-task-contract-key="input_schema"]');
      const outputBubble = contract.locator('[data-task-contract-key="output_schema"]');
      const referenceBubble = contract.locator('[data-task-contract-key="reference_schema"]');
      const assetBubble = contract.locator('[data-task-contract-key="asset_schema"]');
      await expect(inputBubble).toHaveAttribute("data-state", "open");
      await expect(outputBubble).toHaveAttribute("data-state", "open");
      await expect(referenceBubble).toHaveAttribute("data-state", "closed");
      await expect(assetBubble).toHaveAttribute("data-state", "closed");

      // Input contract: one readable field bubble instead of a nested table.
      const inputFields = inputBubble.locator(
        '[data-field-list-label$=".input_schema.properties"] [data-schema-field-bubble]'
      );
      await expect(inputFields).toHaveCount(1);
      await expect(inputFields.first()).toHaveAttribute("data-schema-field-type", "string");

      // Output contract: label + five token fields, each an independent bubble.
      const outputFields = outputBubble.locator(
        '[data-field-list-label$=".output_schema.properties"] [data-schema-field-bubble]'
      );
      await expect(outputFields).toHaveCount(6);

      const token = fieldBubble(outputBubble, ".output_schema.properties.input_tokens");
      await expect(token).toHaveAttribute("data-schema-field-type", "integer");
      await expect(token.locator(".task-schema-property-title")).toHaveText("输入 Token");
      await expect(token.locator(".schema-type-badge")).toHaveText("integer");

      const tokenDisclosure = token.locator(":scope > .content-disclosure").first();
      await expect(tokenDisclosure).toHaveAttribute("data-state", "closed");
      await token.locator(".content-disclosure-trigger-icon").first().click();
      await expect(tokenDisclosure).toHaveAttribute("data-state", "open");

      const tokenPath = (await token.getAttribute("data-field-list-name-text")) ?? "";
      expect(tokenPath.endsWith(".output_schema.properties.input_tokens")).toBe(true);
      await expect(
        token.getByRole("textbox", { name: text.unit(tokenPath), exact: true })
      ).toHaveValue("token");
      await expect(
        token.getByRole("textbox", { name: text.description(tokenPath), exact: true })
      ).toHaveValue("服务实际返回时记录；缺失时省略。");

      const advanced = token.locator("[data-task-schema-advanced]").first();
      await expect(advanced).toHaveAttribute("data-state", "closed");
      await advanced.locator(".content-disclosure-trigger").first().click();
      await expect(advanced).toHaveAttribute("data-state", "open");
      const minimum = advanced.locator('[data-task-schema-constraint="minimum"]');
      await expect(minimum).toHaveCount(1);
      await expect(minimum.locator(`input[aria-label="${text.minimum}"]`)).toHaveCount(1);
      await expect(minimum.locator(`input[aria-label="${text.minimum}"]`)).toHaveValue("0");

      // Label field: enum values use ordinary input rows, never a table.
      const labelField = fieldBubble(outputBubble, ".output_schema.properties.label");
      await labelField.locator(".content-disclosure-trigger-icon").first().click();
      const enumSection = labelField.locator("[data-task-schema-enum]").first();
      await expect(enumSection).toBeVisible();
      await expect(enumSection.locator(".task-schema-enum-row")).toHaveCount(2);
      await expect(enumSection.locator(".task-schema-enum-row table")).toHaveCount(0);
      const enumValues = await enumSection
        .locator(".task-schema-enum-row input")
        .evaluateAll(nodes => nodes.map(node => (node as HTMLInputElement).value));
      expect(enumValues).toEqual(["positive", "negative"]);

      // Reference contract only carries the label schema; expanding it keeps the
      // same bubble structure instead of falling back to the legacy table editor.
      await referenceBubble.getByRole("button", { name: text.expand(text.reference), exact: true }).click();
      await expect(referenceBubble).toHaveAttribute("data-state", "open");
      const referenceFields = referenceBubble.locator(
        '[data-field-list-label$=".reference_schema.properties"] [data-schema-field-bubble]'
      );
      await expect(referenceFields).toHaveCount(1);

      // Structural guard: no table, no legacy schema editor, no nested tables.
      await expect(contract.locator(forbiddenConfigurationTableSelector)).toHaveCount(0);
      await expect(contract.locator(".schema-editor")).toHaveCount(0);
      await expect(contract.locator("[data-schema-settings]")).toHaveCount(0);
      await expect(contract.locator("table table")).toHaveCount(0);

      const audit = await inspectConfigurationSurfaces(page);
      expect(audit.missingCounts).toEqual([]);
      expect(audit.mismatches).toEqual([]);
      expect(audit.violations).toEqual([]);
      expect(audit.roots.some(root => root.kinds.includes("task-contract"))).toBe(true);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);

      await settle(page);
      await expectReadableText(outputBubble);

      // Pointer activation must not add a focus ring or halo.
      const tokenToggle = token.locator(".content-disclosure-trigger-icon").first();
      await tokenToggle.click();
      await settle(page);
      const pointerFocus = await focusedVisual(page);
      expect(pointerFocus?.modality).toBe("pointer");
      expect(pointerFocus?.outlineStyle === "none" || pointerFocus?.outlineWidth === "0px").toBe(true);

      // Keyboard navigation keeps one visible focus indicator.
      await tokenToggle.focus();
      await page.keyboard.press("Tab");
      const keyboardFocus = await focusedVisual(page);
      expect(keyboardFocus?.modality).toBe("keyboard");
      expect(keyboardFocus?.focusVisible).toBe(true);
      expect(keyboardFocus?.decorated).toBe(true);

      // Reduced motion should not change the rendered structure.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await settle(page);
      await expect(contract.locator("[data-task-schema-field-bubble]").first()).toBeVisible();

      await page.screenshot({
        path: path.join(evidenceDirectory, `${language}-${viewport.width}x${viewport.height}.png`),
        fullPage: true
      });
      await fs.writeFile(
        path.join(evidenceDirectory, `${language}-${viewport.width}x${viewport.height}.json`),
        `${JSON.stringify({
          language,
          viewport,
          contractBubbles: 4,
          inputFields: 1,
          outputFields: 6,
          referenceFields: 1,
          enumValues,
          audit,
          overflow,
          pointerFocus,
          keyboardFocus
        }, null, 2)}\n`,
        "utf8"
      );
    });
  }
}