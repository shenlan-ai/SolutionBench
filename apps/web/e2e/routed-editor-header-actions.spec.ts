import { expect, test } from "@playwright/test";
import fs from "node:fs/promises";

import { mockWorkspace } from "./fixtures";
import { routedEditor } from "./routed-editor";

const widths = [574, 621, 860, 1280, 1440, 1920] as const;

for (const language of ["zh-CN", "en"] as const) {
  test(`routed editor header actions stay beside the title on one line (${language})`, async ({ page }) => {
    const evidenceDirectory = process.env.ROUTED_EDITOR_HEADER_ACTIONS_EVIDENCE;
    if (evidenceDirectory) await fs.mkdir(evidenceDirectory, { recursive: true });
    await mockWorkspace(page, true, { language });
    const heading = language === "zh-CN" ? "编辑评测计划" : "Edit benchmark plan";
    const deleteLabel = language === "zh-CN" ? "删除" : "Delete";

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/plans/plan-1");

      const editor = routedEditor(page);
      const header = editor.locator(":scope > .page-header");
      const copy = header.locator(":scope > .page-header-copy");
      const actions = header.locator(":scope > .page-header-actions");
      const deleteButton = actions.getByRole("button", { name: deleteLabel, exact: true });
      await expect(header.getByRole("heading", { name: heading, exact: true })).toBeVisible();
      await expect(deleteButton).toBeVisible();

      const label = deleteButton.locator('[data-slot="button-label"]');
      const icon = deleteButton.locator('[data-slot="button-icon-start"]');
      await expect(label).toHaveText(deleteLabel);
      await expect(label).toHaveCSS("white-space", "nowrap");
      await expect(icon).toBeVisible();

      const [headerBox, copyBox, actionsBox, buttonBox, labelBox, iconBox] = await Promise.all([
        header.boundingBox(),
        copy.boundingBox(),
        actions.boundingBox(),
        deleteButton.boundingBox(),
        label.boundingBox(),
        icon.boundingBox()
      ]);
      if (!headerBox || !copyBox || !actionsBox || !buttonBox || !labelBox || !iconBox) {
        throw new Error(`Missing routed editor header geometry at ${language} ${width}px`);
      }

      const layout = await header.evaluate(element => ({
        direction: getComputedStyle(element).flexDirection,
        overflow: document.documentElement.scrollWidth - innerWidth
      }));
      expect(layout.direction).toBe("row");
      expect(layout.overflow).toBeLessThanOrEqual(1);
      expect(actionsBox.x).toBeGreaterThanOrEqual(copyBox.x + copyBox.width - 1);
      expect(actionsBox.x + actionsBox.width).toBeLessThanOrEqual(
        headerBox.x + headerBox.width + 1
      );
      expect(Math.abs((iconBox.y + iconBox.height / 2) - (labelBox.y + labelBox.height / 2))).toBeLessThanOrEqual(1);
      expect(labelBox.height).toBeLessThanOrEqual(22);

      if (evidenceDirectory) {
        const stem = `${language}-${width}x900`;
        await page.screenshot({
          path: `${evidenceDirectory}/${stem}.png`,
          fullPage: true
        });
        await fs.writeFile(
          `${evidenceDirectory}/${stem}.json`,
          JSON.stringify({
            language,
            viewport: { width, height: 900 },
            heading,
            deleteLabel,
            layout,
            headerBox,
            copyBox,
            actionsBox,
            buttonBox,
            labelBox,
            iconBox
          }, null, 2)
        );
      }
    }
  });
}
