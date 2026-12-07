import { expect, test } from "@playwright/test";
import fs from "node:fs/promises";

import { mockWorkspace } from "./fixtures";
import { routedEditor } from "./routed-editor";

const viewports = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
] as const;

const metricTemplate = {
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
      calculation: {
        engine: "metric-formula/v3",
        expression: "rate(equal([answer_label], [output_label]))",
        variables: [
          { name: "answer_label", description: "答案标签" },
          { name: "output_label", description: "输出标签" }
        ],
        missing: "skip"
      }
    },
    {
      name: "macro_precision",
      version: "1",
      description: "宏平均精确率",
      direction: "higher",
      scope: "aggregate",
      calculation: {
        engine: "metric-formula/v3",
        expression: "rate(equal([answer_label], [output_label]))",
        variables: [
          { name: "answer_label", description: "答案标签" },
          { name: "output_label", description: "输出标签" }
        ],
        missing: "skip"
      }
    }
  ],
  source: "builtin",
  content_hash: "sha256:evaluation",
  created_at: "2026-09-26T00:00:00Z"
};

for (const language of ["zh-CN", "en"] as const) {
  test(`plan evaluation indicators render as isolated bubbles (${language})`, async ({ page }) => {
    const evidenceDirectory = process.env.METRIC_BUBBLE_SURFACES_EVIDENCE;
    if (evidenceDirectory) await fs.mkdir(evidenceDirectory, { recursive: true });
    await mockWorkspace(page, true, { language });
    await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [metricTemplate] } }));

    for (const { width, height } of viewports) {
      await page.setViewportSize({ width, height });
      await page.goto("/plans/plan-1");

      const editor = routedEditor(page);
      await expect(editor.getByRole("heading", {
        name: language === "zh-CN" ? "编辑评测计划" : "Edit benchmark plan",
        exact: true
      })).toBeVisible();
      await editor.locator('[data-editor-target="plan-evaluations"] button').click();

      const bubbles = editor.locator(".plan-metric-definitions > .metric-definition");
      await expect(bubbles).toHaveCount(2);

      const surfaces = await bubbles.evaluateAll(nodes => nodes.map(node => {
        const style = getComputedStyle(node);
        const rect = node.getBoundingClientRect();
        const heading = node.querySelector<HTMLElement>(".content-disclosure-heading");
        const headingStyle = heading ? getComputedStyle(heading) : null;
        const headingRect = heading?.getBoundingClientRect();
        const header = node.querySelector<HTMLElement>(".content-disclosure-header");
        const body = node.querySelector<HTMLElement>(".content-disclosure-body");
        const bodyStyle = body ? getComputedStyle(body) : null;
        const title = node.querySelector<HTMLElement>(".content-disclosure-title");
        const titleRect = title?.getBoundingClientRect();
        const checkbox = node.querySelector<HTMLElement>(".metric-enabled-control");
        const checkboxRect = checkbox?.getBoundingClientRect();
        const iconTrigger = node.querySelector<HTMLElement>(".content-disclosure-trigger-icon");
        const iconTriggerButton = iconTrigger?.querySelector<HTMLButtonElement>("button");
        const iconTriggerRect = iconTriggerButton?.getBoundingClientRect();
        const iconTriggerWrapperRect = iconTrigger?.getBoundingClientRect();
        return {
          borderTopWidth: style.borderTopWidth,
          borderBottomWidth: style.borderBottomWidth,
          borderInlineWidth: style.borderInlineWidth,
          borderTopColor: style.borderTopColor,
          borderBottomColor: style.borderBottomColor,
          borderRadius: style.borderTopLeftRadius,
          backgroundColor: style.backgroundColor,
          boxShadow: style.boxShadow,
          rect: { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right, width: rect.width, height: rect.height },
          heading: headingStyle && headingRect ? {
            left: headingRect.left,
            right: headingRect.right,
            backgroundColor: headingStyle.backgroundColor,
            boxShadow: headingStyle.boxShadow,
            borderBottomWidth: headingStyle.borderBottomWidth,
            paddingTop: headingStyle.paddingTop,
            paddingInline: headingStyle.paddingInlineStart
          } : null,
          bodyPaddingInline: bodyStyle?.paddingInlineStart ?? "",
          titleHeight: title?.getBoundingClientRect().height ?? 0,
          checkboxBeforeTitle: Boolean(checkboxRect && titleRect && checkboxRect.right <= titleRect.left + 1),
          checkboxInlineOffset: headingRect && checkboxRect ? checkboxRect.left - headingRect.left : -1,
          checkboxTitleGap: checkboxRect && titleRect ? titleRect.left - checkboxRect.right : -1,
          titleInsideTrigger: Boolean(header?.querySelector(".content-disclosure-trigger")),
          titleWrappedInButton: Boolean(title?.closest("button")),
          iconTrigger: iconTrigger ? {
            text: (iconTrigger.textContent ?? "").trim(),
            labelSlots: iconTrigger.querySelectorAll('[data-slot="button-label"]').length,
            chevrons: iconTrigger.querySelectorAll("svg").length,
            ariaLabel: iconTriggerButton?.getAttribute("aria-label") ?? "",
            ariaExpanded: iconTriggerButton?.getAttribute("aria-expanded") ?? "",
            buttonWidth: iconTriggerRect?.width ?? 0,
            buttonHeight: iconTriggerRect?.height ?? 0,
            wrapperWidth: iconTriggerWrapperRect?.width ?? 0,
            wrapperHeight: iconTriggerWrapperRect?.height ?? 0
          } : null
        };
      }));

      expect(surfaces).toHaveLength(2);
      for (const surface of surfaces) {
        expect(surface.borderTopWidth).toBe("1px");
        expect(surface.borderBottomWidth).toBe("1px");
        expect(surface.borderInlineWidth).toBe("1px");
        expect(surface.borderTopColor).toBe(surface.borderBottomColor);
        expect(parseFloat(surface.borderRadius)).toBeGreaterThanOrEqual(10);
        expect(surface.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
        expect(surface.boxShadow).not.toBe("none");
        expect(surface.heading).not.toBeNull();
        expect(surface.heading?.backgroundColor).toBe("rgba(0, 0, 0, 0)");
        expect(surface.heading?.boxShadow).toBe("none");
        expect(surface.heading?.borderBottomWidth).toBe("1px");
        expect(parseFloat(surface.heading?.paddingTop ?? "0")).toBeGreaterThanOrEqual(8);
        expect(parseFloat(surface.heading?.paddingInline ?? "0")).toBeGreaterThanOrEqual(16);
        expect(parseFloat(surface.bodyPaddingInline)).toBeGreaterThanOrEqual(16);
        expect(surface.titleHeight).toBeLessThanOrEqual(32);
        expect(surface.checkboxBeforeTitle).toBe(true);
        expect(surface.checkboxInlineOffset).toBeGreaterThan(8);
        expect(surface.checkboxInlineOffset).toBeLessThan(16);
        expect(surface.checkboxTitleGap).toBeGreaterThanOrEqual(6);
        expect(surface.titleInsideTrigger).toBe(false);
        expect(surface.titleWrappedInButton).toBe(false);
        expect(surface.iconTrigger).not.toBeNull();
        expect(surface.iconTrigger?.text).toBe("");
        expect(surface.iconTrigger?.labelSlots).toBe(0);
        expect(surface.iconTrigger?.chevrons).toBe(1);
        expect(surface.iconTrigger?.ariaExpanded).toBe("true");
        expect(surface.iconTrigger?.ariaLabel.length).toBeGreaterThan(0);
        expect(surface.iconTrigger?.wrapperWidth ?? 0).toBeGreaterThanOrEqual(28);
        expect(surface.iconTrigger?.wrapperWidth ?? 0).toBeLessThanOrEqual(36);
        expect(surface.iconTrigger?.buttonHeight ?? 0).toBeGreaterThanOrEqual(28);
        expect(surface.iconTrigger?.buttonHeight ?? 0).toBeLessThanOrEqual(40);
        expect(Math.abs((surface.heading?.left ?? 0) - surface.rect.left)).toBeLessThanOrEqual(2);
        expect(Math.abs(surface.rect.right - (surface.heading?.right ?? 0))).toBeLessThanOrEqual(2);
      }

      const [first, second] = surfaces;
      expect(second.rect.top - first.rect.bottom).toBeGreaterThanOrEqual(15);
      expect(Math.abs(first.rect.left - second.rect.left)).toBeLessThanOrEqual(1);
      expect(Math.abs(first.rect.right - second.rect.right)).toBeLessThanOrEqual(1);
      expect(Math.abs(first.rect.width - second.rect.width)).toBeLessThanOrEqual(1);

      const firstBubble = bubbles.first();
      const disclosure = firstBubble.locator(
        ":scope > .metric-config-details > .content-disclosure"
      );
      const trigger = disclosure.locator(
        ":scope > .content-disclosure-heading .content-disclosure-trigger-icon"
      );
      const body = disclosure.locator(":scope > .content-disclosure-body");
      const openHeight = (await firstBubble.boundingBox())?.height ?? 0;
      await trigger.click();
      await expect(disclosure).toHaveAttribute("data-state", "closed");
      await expect(trigger.locator("button")).toHaveAttribute("aria-expanded", "false");
      await expect(body).toBeHidden();
      await expect(body.locator(".metric-formula-surface")).toBeHidden();
      await expect(body.locator(".metric-variable-mappings")).toBeHidden();
      await expect(disclosure.locator(":scope > .content-disclosure-heading .metric-enabled-control")).toBeVisible();
      await expect(disclosure.locator(":scope > .content-disclosure-heading .metric-enabled-control input")).toBeEnabled();
      await expect(body.locator(".metric-config-hint")).toBeHidden();
      await expect(disclosure.locator(":scope > .content-disclosure-heading")).toHaveCSS("border-bottom-width", "0px");
      await expect(disclosure.locator(":scope > .content-disclosure-heading .content-disclosure-title")).toBeVisible();
      await expect(trigger).toBeVisible();
      const collapsedSurface = await firstBubble.evaluate(node => {
        const style = getComputedStyle(node);
        const heading = node.querySelector<HTMLElement>(".content-disclosure-heading");
        const headingRect = heading?.getBoundingClientRect();
        const checkbox = node.querySelector<HTMLElement>(".metric-enabled-control")?.getBoundingClientRect();
        const title = node.querySelector<HTMLElement>(".content-disclosure-title")?.getBoundingClientRect();
        return {
          borderTopWidth: style.borderTopWidth,
          borderRightWidth: style.borderRightWidth,
          borderBottomWidth: style.borderBottomWidth,
          borderLeftWidth: style.borderLeftWidth,
          borderTopColor: style.borderTopColor,
          borderRightColor: style.borderRightColor,
          borderBottomColor: style.borderBottomColor,
          borderLeftColor: style.borderLeftColor,
          backgroundColor: style.backgroundColor,
          boxShadow: style.boxShadow,
          headingBorderBottomWidth: heading ? getComputedStyle(heading).borderBottomWidth : "",
          titleText: (node.querySelector<HTMLElement>(".content-disclosure-title")?.textContent ?? "").trim(),
          checkboxBeforeTitle: Boolean(checkbox && title && checkbox.right <= title.left + 1),
          checkboxInlineOffset: headingRect && checkbox ? checkbox.left - headingRect.left : -1,
          checkboxTitleGap: checkbox && title ? title.left - checkbox.right : -1
        };
      });
      expect(collapsedSurface.borderTopWidth).toBe("1px");
      expect(collapsedSurface.borderRightWidth).toBe("1px");
      expect(collapsedSurface.borderBottomWidth).toBe("1px");
      expect(collapsedSurface.borderLeftWidth).toBe("1px");
      expect(collapsedSurface.borderTopColor).not.toBe("rgba(0, 0, 0, 0)");
      expect(collapsedSurface.borderRightColor).toBe(collapsedSurface.borderTopColor);
      expect(collapsedSurface.borderBottomColor).toBe(collapsedSurface.borderTopColor);
      expect(collapsedSurface.borderLeftColor).toBe(collapsedSurface.borderTopColor);
      expect(collapsedSurface.backgroundColor).toBe(surfaces[0].backgroundColor);
      expect(collapsedSurface.boxShadow).not.toBe("none");
      expect(collapsedSurface.headingBorderBottomWidth).toBe("0px");
      expect(collapsedSurface.titleText.length).toBeGreaterThan(0);
      expect(collapsedSurface.checkboxBeforeTitle).toBe(true);
      expect(collapsedSurface.checkboxInlineOffset).toBeGreaterThan(8);
      expect(collapsedSurface.checkboxInlineOffset).toBeLessThan(16);
      expect(collapsedSurface.checkboxTitleGap).toBeGreaterThanOrEqual(6);
      const collapsedHeight = (await firstBubble.boundingBox())?.height ?? 0;
      expect(collapsedHeight).toBeLessThan(openHeight - 40);
      if (evidenceDirectory) {
        await page.screenshot({ path: `${evidenceDirectory}/${language}-${width}x${height}-collapsed.png`, fullPage: true });
      }
      await trigger.click();
      await expect(disclosure).toHaveAttribute("data-state", "open");
      await expect(firstBubble.locator(".metric-formula-surface")).toBeVisible();
      const restoredSurface = await firstBubble.evaluate(node => {
        const style = getComputedStyle(node);
        return { borderTopColor: style.borderTopColor, backgroundColor: style.backgroundColor, boxShadow: style.boxShadow };
      });
      expect(restoredSurface.borderTopColor).not.toBe("rgba(0, 0, 0, 0)");
      expect(restoredSurface.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
      expect(restoredSurface.boxShadow).not.toBe("none");

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);

      if (evidenceDirectory) {
        const stem = `${language}-${width}x${height}`;
        await page.screenshot({ path: `${evidenceDirectory}/${stem}.png`, fullPage: true });
        await fs.writeFile(
          `${evidenceDirectory}/${stem}.json`,
          JSON.stringify({ language, viewport: { width, height }, surfaces, collapsedSurface, restoredSurface, collapse: { openHeight, collapsedHeight }, overflow }, null, 2)
        );
      }
    }
  });
}
