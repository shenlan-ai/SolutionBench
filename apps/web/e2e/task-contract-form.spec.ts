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
  "../../acceptance/evidence/assets/sync-latest-sltable-native-search/task-contract-form";

function labels(language: "zh-CN" | "en") {
  const en = language === "en";
  return {
    newTask: en ? "New Task" : "新建任务",
    contract: en ? "Input contract" : "输入契约",
    output: en ? "Output contract" : "输出契约",
    reference: en ? "Reference output schema" : "参考输出结构",
    asset: en ? "Attachment schema" : "资源附件结构",
    collapse: (name: string) => en ? `Collapse ${name}` : `收起 ${name}`,
    expand: (name: string) => en ? `Expand ${name}` : `展开 ${name}`,
    structureSettings: en ? "Structure settings" : "结构设置",
    emptyContract: en ? "This contract has not been configured." : "尚未配置此契约。",
    addFirstField: en ? "Add first field" : "添加第一个字段",
    jsonEditor: en ? "JSON editor" : "JSON 编辑",
    visualEditor: en ? "Visual editor" : "可视化编辑"
  };
}

async function editorStage(editor: Locator, key: string) {
  const target = editor.locator(`[data-editor-target="${key}"]`).getByRole("button");
  await expect(target).toBeVisible({ timeout: 30_000 });
  await target.click();
  await expect(target).toHaveAttribute("aria-current", "step");
}

async function openContract(page: Page, language: "zh-CN" | "en") {
  const text = labels(language);
  await mockWorkspace(page, true, { language });
  await page.goto("/tasks");
  await page.getByRole("button", { name: text.newTask }).first().click();
  const editor = routedEditor(page);
  await editorStage(editor, "contract");
  const contract = editor.locator("[data-task-contract-editor]");
  await expect(contract).toBeVisible();
  return { editor, contract, text };
}

async function appendField(list: Locator, name: string) {
  await list.locator(":scope > .field-list-add-bar button").click();
  const input = list.locator("[data-field-list-main-row] .field-list-name input").last();
  await expect(input).toBeFocused();
  await input.fill(name);
  await input.press("Enter");
}

for (const language of languages) {
  for (const viewport of viewports) {
    test(`Task contract renders as four full-width form bubbles ${language} ${viewport.width}x${viewport.height}`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await fs.mkdir(evidenceDirectory, { recursive: true });

      const { editor, contract, text } = await openContract(page, language);
      const bubbles = contract.locator(":scope > .task-contract-bubble");
      await expect(bubbles).toHaveCount(4);

      const bubbleSnapshot = await bubbles.evaluateAll((nodes) =>
        nodes.map((node) => {
          const rect = node.getBoundingClientRect();
          return {
            key: node.getAttribute("data-task-contract-key"),
            state: node.getAttribute("data-state"),
            left: rect.left,
            width: rect.width,
            top: rect.top,
            title: node.querySelector<HTMLElement>(".content-disclosure-title")?.textContent?.trim() ?? ""
          };
        })
      );
      expect(bubbleSnapshot.map((bubble) => bubble.key)).toEqual([
        "input_schema",
        "output_schema",
        "reference_schema",
        "asset_schema"
      ]);
      expect(bubbleSnapshot.map((bubble) => bubble.state)).toEqual([
        "open",
        "open",
        "closed",
        "closed"
      ]);
      expect(bubbleSnapshot.map((bubble) => bubble.title)).toEqual([
        text.contract,
        text.output,
        text.reference,
        text.asset
      ]);

      const contractWidth = (await contract.boundingBox())?.width ?? 0;
      expect(contractWidth).toBeGreaterThan(0);
      for (const bubble of bubbleSnapshot) {
        expect(Math.abs(bubble.width - contractWidth)).toBeLessThanOrEqual(1);
      }
      for (let index = 1; index < bubbleSnapshot.length; index += 1) {
        expect(bubbleSnapshot[index].top).toBeGreaterThan(bubbleSnapshot[index - 1].top);
      }

      const inputBubble = contract.locator('[data-task-contract-key="input_schema"]');
      const outputBubble = contract.locator('[data-task-contract-key="output_schema"]');
      const referenceBubble = contract.locator('[data-task-contract-key="reference_schema"]');
      await expect(inputBubble.locator("[data-task-schema-form]").first()).toBeVisible();
      await expect(outputBubble.locator("[data-task-schema-form]").first()).toBeVisible();
      await expect(contract.locator(".schema-editor")).toHaveCount(0);
      await expect(contract.locator("[data-schema-settings]")).toHaveCount(0);
      await expect(contract.locator("table")).toHaveCount(0);
      await expect(contract.locator("table table")).toHaveCount(0);

      await expect(referenceBubble).toHaveAttribute("data-state", "closed");
      await referenceBubble.getByRole("button", { name: text.expand(text.reference) }).click();
      await expect(referenceBubble).toHaveAttribute("data-state", "open");
      await expect(referenceBubble.getByText(text.emptyContract, { exact: true })).toBeVisible();
      await expect(referenceBubble.getByRole("button", { name: text.addFirstField })).toBeVisible();

      await outputBubble.getByRole("button", { name: text.collapse(text.output) }).click();
      await expect(outputBubble).toHaveAttribute("data-state", "closed");
      await expect(inputBubble).toHaveAttribute("data-state", "open");

      const inputProperties = inputBubble.locator('[data-field-list-label$=".input_schema.properties"]');
      await appendField(inputProperties, "attachment");

      await editor.getByRole("tab", { name: text.jsonEditor, exact: true }).click();
      const jsonEditor = editor.locator(".sheet-form textarea.code-editor, .sheet-form .code-editor textarea");
      await expect(jsonEditor).toHaveValue(/"attachment"/);
      await editor.getByRole("tab", { name: text.visualEditor, exact: true }).click();
      await expect(contract).toBeVisible();

      await expect(contract.locator(forbiddenConfigurationTableSelector)).toHaveCount(0);
      const audit = await inspectConfigurationSurfaces(page);
      expect(audit.missingCounts).toEqual([]);
      expect(audit.mismatches).toEqual([]);
      expect(audit.violations).toEqual([]);
      expect(audit.roots.some((root) => root.kinds.includes("task-contract"))).toBe(true);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);

      await expectReadableText(inputBubble);

      await page.screenshot({
        path: path.join(evidenceDirectory, `${language}-${viewport.width}x${viewport.height}.png`),
        fullPage: true
      });
      await fs.writeFile(
        path.join(evidenceDirectory, `${language}-${viewport.width}x${viewport.height}.json`),
        `${JSON.stringify({ language, viewport, bubbleSnapshot, contractWidth, audit, overflow }, null, 2)}\n`,
        "utf8"
      );
    });
  }
}




