import fs from "node:fs/promises";

import { expect, test } from "@playwright/test";

import { mockSchedulesAndRunCatalog } from "./fixtures";

const evidenceDirectory =
  "../../acceptance/evidence/assets/sync-latest-sltable-native-search/task-name-placeholder";

const copy = {
  "zh-CN": {
    label: "任务名称",
    example: "例如：每日回归检查"
  },
  en: {
    label: "Task name",
    example: "For example: daily regression check"
  }
} as const;

for (const language of ["zh-CN", "en"] as const) {
  for (const viewport of [
    { width: 1280, height: 720 },
    { width: 1440, height: 900 },
    { width: 1920, height: 1080 }
  ]) {
    test(`task name uses its label without example copy ${language} ${viewport.width}x${viewport.height}`, async ({
      page
    }) => {
      await page.setViewportSize(viewport);
      await mockSchedulesAndRunCatalog(page, language);
      await page.goto("/schedules/new");

      const labels = copy[language];
      const input = page.getByLabel(labels.label, { exact: true });
      await expect(input).toBeVisible();
      await expect(input).toHaveAccessibleName(labels.label);
      await expect(input).toHaveValue("");
      expect(await input.getAttribute("placeholder")).toBeNull();
      await expect(page.getByText(labels.example, { exact: true })).toHaveCount(0);

      const evidence = await input.evaluate((element) => {
        const field = element.closest('[data-slot="field"]');
        const label = field?.querySelector('[data-slot="field-label"]');
        const labelledBy = element.getAttribute("aria-labelledby");
        return {
          value: (element as HTMLInputElement).value,
          placeholder: element.getAttribute("placeholder"),
          ariaLabel: element.getAttribute("aria-label"),
          ariaLabelledBy: labelledBy,
          accessibleLabelText: labelledBy
            ? document.getElementById(labelledBy)?.textContent?.trim() ?? ""
            : "",
          visibleLabel: label?.textContent?.trim() ?? "",
          pageOverflow:
            document.documentElement.scrollWidth > document.documentElement.clientWidth
        };
      });

      expect(evidence).toMatchObject({
        value: "",
        placeholder: null,
        accessibleLabelText: labels.label,
        visibleLabel: labels.label,
        pageOverflow: false
      });

      await fs.mkdir(evidenceDirectory, { recursive: true });
      await page.screenshot({
        path: `${evidenceDirectory}/${language}-${viewport.width}x${viewport.height}.png`
      });
      await fs.writeFile(
        `${evidenceDirectory}/${language}-${viewport.width}x${viewport.height}.json`,
        JSON.stringify({ language, viewport, ...evidence }, null, 2)
      );
    });
  }
}
