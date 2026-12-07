import { expect, test } from "@playwright/test";
import fs from "node:fs/promises";

import { mockWorkspace } from "./fixtures";
import { routedEditor } from "./routed-editor";

const viewports = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
] as const;

for (const language of ["zh-CN", "en"] as const) {
  test(`evaluation method copy action is an icon-only peer of delete (${language})`, async ({ page }) => {
    const evidenceDirectory = process.env.PLAN_EVALUATION_METHOD_ACTIONS_EVIDENCE;
    if (evidenceDirectory) await fs.mkdir(evidenceDirectory, { recursive: true });
    await mockWorkspace(page, true, { language });
    const copyLabel = language === "zh-CN" ? "复制评测方法 1" : "Duplicate evaluation method 1";
    const deleteLabel = language === "zh-CN" ? "移除评测方法 1" : "Remove evaluation method 1";

    for (const { width, height } of viewports) {
      await page.setViewportSize({ width, height });
      await page.goto("/plans/plan-1");

      const editor = routedEditor(page);
      await expect(editor.getByRole("heading", {
        name: language === "zh-CN" ? "编辑评测计划" : "Edit benchmark plan",
        exact: true
      })).toBeVisible();
      await editor.locator('[data-editor-target="plan-evaluations"] button').click();

      const row = editor.locator(".business-reorder-list > article").first();
      const copyButton = row.getByRole("button", { name: copyLabel, exact: true });
      const deleteButton = row.getByRole("button", { name: deleteLabel, exact: true });
      await expect(copyButton).toBeVisible();
      await expect(deleteButton).toBeVisible();
      await expect(copyButton).toHaveAccessibleName(copyLabel);
      await expect(copyButton.locator("svg")).toBeVisible();
      await expect(copyButton.locator('[data-slot="button-label"]')).toHaveCount(0);
      expect((await copyButton.innerText()).trim()).toBe("");

      const [copyBox, deleteBox, overflow] = await Promise.all([
        copyButton.boundingBox(),
        deleteButton.boundingBox(),
        page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      ]);
      if (!copyBox || !deleteBox) {
        throw new Error(`Missing evaluation method action geometry at ${language} ${width}px`);
      }
      expect(Math.abs(copyBox.width - deleteBox.width)).toBeLessThanOrEqual(1);
      expect(Math.abs(copyBox.height - deleteBox.height)).toBeLessThanOrEqual(1);
      expect(overflow).toBeLessThanOrEqual(1);

      if (evidenceDirectory) {
        const stem = `${language}-${width}x${height}`;
        await page.screenshot({ path: `${evidenceDirectory}/${stem}.png`, fullPage: true });
        await fs.writeFile(
          `${evidenceDirectory}/${stem}.json`,
          JSON.stringify({
            language,
            viewport: { width, height },
            copyLabel,
            deleteLabel,
            copyBox,
            deleteBox,
            overflow,
            copyText: (await copyButton.innerText()).trim()
          }, null, 2)
        );
      }
    }
  });
}
