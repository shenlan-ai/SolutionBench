import { expect, test, type Locator, type Page } from "@playwright/test";
import fs from "node:fs/promises";

import { forbiddenConfigurationTableSelector } from "./configuration-surfaces";
import { mockWorkspace, task } from "./fixtures";
import { routedEditor } from "./routed-editor";

const viewports = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
] as const;

async function openParameterStage(page: Page) {
  await page.goto("/solutions/sol-1");
  const editor = routedEditor(page);
  await expect(editor).toBeVisible();
  const stage = editor.locator('[data-editor-target="parameters"]').getByRole("button");
  await expect(stage).toBeVisible();
  await stage.click();
  await expect(stage).toHaveAttribute("aria-current", "step");
  return editor;
}

async function waitForStablePaint(page: Page) {
  await page.waitForFunction(() => document.getAnimations().every(animation =>
    animation.playState !== "running" || animation.effect?.getComputedTiming().iterations === Infinity
  ));
  await page.evaluate(() => new Promise<void>(resolve => {
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()));
  }));
}

async function objectFieldBubbleEvidence(field: Locator) {
  return field.evaluate((scope, forbiddenSelector) => {
    const bubbles = Array.from(
      scope.querySelectorAll<HTMLElement>(
        ":scope > .editable-field-list > .field-list-bubbles > .field-list-bubble"
      )
    ).map(bubble => {
      const value = bubble.querySelector<HTMLElement>("[data-field-list-value]");
      const detail = bubble.querySelector<HTMLElement>("[data-field-list-detail]");
      const control = value?.querySelector<HTMLElement>(
        'input:not([type="hidden"]), textarea, [data-slot="select-trigger"], [data-slot="checkbox-control"]'
      );
      return {
        name: bubble.getAttribute("data-field-list-name-text"),
        value: value?.getBoundingClientRect().toJSON() ?? null,
        detail: detail?.getBoundingClientRect().toJSON() ?? null,
        control: control?.getBoundingClientRect().toJSON() ?? null
      };
    });
    return {
      surface: scope.getAttribute("data-configuration-object-fields"),
      bubbleCount: bubbles.length,
      bubbles,
      violations: Array.from(scope.querySelectorAll(forbiddenSelector)).map(node => ({
        tag: node.tagName.toLowerCase(),
        slot: node.getAttribute("data-slot"),
        className: node.getAttribute("class")
      })),
      root: scope.getBoundingClientRect().toJSON(),
      pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  }, forbiddenConfigurationTableSelector);
}

for (const language of ["zh-CN", "en"] as const) {
  for (const viewport of viewports) {
    test(`compact object parameters use collapsible field bubbles ${language} ${viewport.width}x${viewport.height}`, async ({
      page
    }) => {
      await page.setViewportSize(viewport);
      await mockWorkspace(page, true, { language });
      const en = language === "en";
      const template = {
        id: "openai-compatible-chat",
        version: "1",
        name: "Structured parameter template",
        source: "user",
        parameters: [
          {
            name: "response_format",
            description: "Response format",
            type: "object",
            required: false,
            default: { type: "json_object" }
          },
          {
            name: "labels",
            description: "Labels",
            type: "string-list",
            required: false,
            default: ["production"]
          }
        ],
        manifest: { provider: "openai-compatible", name: "{{name}}" }
      };
      const solution = {
        id: "sol-1",
        name: "分类服务",
        version: "1",
        task_id: task.id,
        task_version: "1",
        provider: "openai-compatible",
        solution_template_id: template.id,
        solution_template_version: template.version,
        resolved_parameters: {
          name: "分类服务",
          response_format: { type: "json_object" },
          labels: ["production"]
        },
        manifest: template.manifest
      };
      await page.route("**/api/v1/tasks", route => route.fulfill({ json: { items: [task] } }));
      await page.route("**/api/v1/solution-templates**", route =>
        route.fulfill({ json: { items: [template] } })
      );
      await page.route("**/api/v1/solutions", route =>
        route.fulfill({ json: { items: [solution] } })
      );

      const editor = await openParameterStage(page);
      const objectField = editor.locator('[data-configuration-parameter="response_format"]');
      const fields = objectField.locator('[data-configuration-object-fields="bubble"]');
      await expect(fields).toBeVisible();
      await expect(
        fields.locator(forbiddenConfigurationTableSelector)
      ).toHaveCount(0);

      const typeBubble = fields.locator(
        '[data-field-list-name-text="response_format.type"]'
      );
      await expect(typeBubble).toBeVisible();
      const value = typeBubble
        .locator("[data-field-list-value]")
        .getByRole("textbox", { name: "response_format.type" });
      await expect(value).toHaveValue("json_object");
      await value.fill("json_schema");

      await typeBubble
        .getByRole("button", { name: en ? "Edit: Field name" : "编辑: 字段名称" })
        .click();
      const nameInput = typeBubble.getByRole("textbox", {
        name: en ? "Field name" : "字段名称"
      });
      await nameInput.fill("format");
      await nameInput.press("Enter");

      const formatBubble = fields.locator(
        '[data-field-list-name-text="response_format.format"]'
      );
      await expect(formatBubble).toBeVisible();
      const removeFormat = formatBubble.getByRole("button", {
        name: en ? "Remove response_format.format" : "移除 response_format.format"
      });
      const removeEvidence = await removeFormat.evaluate(button => {
        const root = button.closest<HTMLElement>('[data-slot="button"]') ?? button;
        const control = button;
        const icon = button.querySelector<SVGElement>('[data-slot="button-icon-start"] svg');
        const label = button.querySelector<HTMLElement>('[data-slot="button-label"]');
        const iconRect = icon?.getBoundingClientRect();
        const controlRect = control.getBoundingClientRect();
        const rootRect = root.getBoundingClientRect();
        return {
          accessibleName: button.getAttribute("aria-label"),
          title: button.getAttribute("title"),
          iconOnly: root.getAttribute("data-icon-only"),
          variant: root.getAttribute("data-variant"),
          labelPresent: Boolean(label),
          iconPresent: Boolean(icon),
          iconRect: iconRect?.toJSON() ?? null,
          controlRect: controlRect.toJSON(),
          rootRect: rootRect.toJSON(),
          background: getComputedStyle(root).backgroundColor
        };
      });
      expect(removeEvidence).toMatchObject({
        accessibleName: en ? "Remove response_format.format" : "移除 response_format.format",
        title: en ? "Remove response_format.format" : "移除 response_format.format",
        iconOnly: "true",
        variant: "ghost",
        labelPresent: false,
        iconPresent: true,
        background: "rgba(0, 0, 0, 0)"
      });
      expect(removeEvidence.rootRect.width).toBeGreaterThanOrEqual(31.5);
      expect(removeEvidence.rootRect.width).toBeLessThanOrEqual(32.5);
      expect(removeEvidence.rootRect.height).toBeGreaterThanOrEqual(31.5);
      expect(removeEvidence.rootRect.height).toBeLessThanOrEqual(32.5);
      expect(removeEvidence.controlRect.width).toBeGreaterThanOrEqual(29.5);
      expect(removeEvidence.controlRect.width).toBeLessThanOrEqual(30.5);
      expect(removeEvidence.controlRect.height).toBeGreaterThanOrEqual(29.5);
      expect(removeEvidence.controlRect.height).toBeLessThanOrEqual(30.5);
      expect(removeEvidence.controlRect.bottom).toBeLessThanOrEqual(
        removeEvidence.rootRect.bottom + 0.5
      );
      expect(removeEvidence.iconRect?.width).toBeGreaterThanOrEqual(13.5);
      expect(removeEvidence.iconRect?.width).toBeLessThanOrEqual(14.5);
      expect(removeEvidence.iconRect?.height).toBeGreaterThanOrEqual(13.5);
      expect(removeEvidence.iconRect?.height).toBeLessThanOrEqual(14.5);

      await formatBubble
        .locator('[data-field-list-value] [data-slot="select-trigger"]')
        .focus();
      await page.keyboard.press("Shift+Tab");
      await expect(removeFormat).toBeFocused();
      const focusEvidence = await removeFormat.evaluate(button => {
        const root = button.closest<HTMLElement>('[data-slot="button"]') ?? button;
        const rootStyle = getComputedStyle(root);
        const controlStyle = getComputedStyle(button);
        return {
          rootBorderWidth: rootStyle.borderTopWidth,
          rootBorderColor: rootStyle.borderTopColor,
          controlOutlineStyle: controlStyle.outlineStyle,
          controlOutlineWidth: controlStyle.outlineWidth,
          controlOutlineOffset: controlStyle.outlineOffset,
          focusVisible: button.getAttribute("data-focus-visible")
        };
      });
      expect(focusEvidence).toMatchObject({
        rootBorderWidth: "1px",
        controlOutlineStyle: "none",
        controlOutlineOffset: "0px",
        focusVisible: "true"
      });
      const focusEvidenceDir = process.env.STRUCTURED_OBJECT_FIELDS_EVIDENCE;
      if (focusEvidenceDir) {
        await fs.mkdir(focusEvidenceDir, { recursive: true });
        await page.screenshot({
          path: `${focusEvidenceDir}/${language}-${viewport.width}x${viewport.height}-remove-focus.png`
        });
        await fs.writeFile(
          `${focusEvidenceDir}/${language}-${viewport.width}x${viewport.height}-remove-focus.json`,
          JSON.stringify({ viewport, removeEvidence, focusEvidence }, null, 2)
        );
      }

      await formatBubble.locator('[data-field-list-value] [data-slot="select-trigger"]').click();
      await page.getByRole("option", { name: en ? "Boolean" : "布尔值" }).click();
      const booleanValue = formatBubble.getByRole("checkbox", { name: "response_format.format" });
      await formatBubble.locator('[data-field-list-value] [data-slot="checkbox-control"]').click();
      await expect(booleanValue).toBeChecked();

      await fields.getByRole("button", { name: en ? "Add field" : "添加字段" }).click();
      const newBubble = fields
        .locator(":scope > .editable-field-list > .field-list-bubbles > .field-list-bubble")
        .last();
      const newName = newBubble.getByRole("textbox", {
        name: en ? "Field name" : "字段名称"
      });
      await expect(newName).toBeFocused();
      await newName.fill("detail");
      await newName.press("Enter");
      const detailBubble = fields.locator(
        '[data-field-list-name-text="response_format.detail"]'
      );
      await expect(detailBubble).toBeVisible();
      await detailBubble
        .getByRole("button", { name: en ? "Remove response_format.detail" : "移除 response_format.detail" })
        .click();
      await expect(detailBubble).toHaveCount(0);

      const evidence = await objectFieldBubbleEvidence(fields);
      expect(evidence).toMatchObject({
        surface: "bubble",
        bubbleCount: 1,
        violations: [],
        pageOverflow: 0
      });
      expect(evidence.bubbles.map(bubble => bubble.name)).toEqual([
        "response_format.format"
      ]);
      expect(evidence.bubbles[0]?.value).not.toBeNull();
      expect(evidence.bubbles[0]?.control).not.toBeNull();

      const labels = editor.locator('[data-configuration-parameter="labels"]');
      const labelFields = labels.locator('[data-configuration-array-fields="bubble"]');
      await expect(labelFields).toBeVisible();
      await expect(
        labelFields.locator(
          ":scope > .editable-field-list > .field-list-bubbles > .field-list-bubble"
        )
      ).toHaveCount(1);
      await expect(
        labelFields.locator(forbiddenConfigurationTableSelector)
      ).toHaveCount(0);

      const configuration = editor.locator("[data-configuration-editor]");
      await configuration.getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑" }).click();
      const json = configuration.getByRole("textbox", {
        name: en ? "Full solution parameters JSON" : "完整方案参数 JSON"
      });
      const parsed = JSON.parse(await json.inputValue());
      expect(parsed.response_format).toEqual({ format: true });
      expect(parsed.labels).toEqual(["production"]);

      await configuration
        .getByRole("tab", { name: en ? "Visual editor" : "可视化编辑" })
        .click();
      await waitForStablePaint(page);
      const evidenceDir = process.env.STRUCTURED_OBJECT_FIELDS_EVIDENCE;
      if (evidenceDir) {
        await fs.mkdir(evidenceDir, { recursive: true });
        const stem = `${language}-${viewport.width}x${viewport.height}`;
        await page.screenshot({ path: `${evidenceDir}/${stem}-field-bubbles.png` });
        await fs.writeFile(
          `${evidenceDir}/${stem}-field-bubbles.json`,
          JSON.stringify(
            {
              viewport,
              evidence,
              removeAction: removeEvidence,
              removeFocus: focusEvidence,
              responseFormat: parsed.response_format
            },
            null,
            2
          )
        );
        await removeFormat.screenshot({ path: `${evidenceDir}/${stem}-remove-action.png` });
      }
    });
  }
}
