import fs from "node:fs/promises";
import path from "node:path";

import { expect, test, type Page } from "@playwright/test";

import { mockSchedulesAndRunCatalog } from "./fixtures";
import { searchTable, tableLabels } from "./table-controls";

const currentUrl = process.env.SHENLAN_CURRENT_URL;
const legacyUrl = process.env.SHENLAN_LEGACY_URL;
const evidenceDirectory = path.resolve(
  process.cwd(),
  "../../acceptance/evidence/assets/shenlan-ui-migration-v1"
);

test.skip(
  !currentUrl || !legacyUrl,
  "Set SHENLAN_CURRENT_URL and SHENLAN_LEGACY_URL to capture the comparison."
);

async function settle(page: Page) {
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .map(animation => animation.finished.catch(() => undefined))
    );
  });
}

async function capture(page: Page, name: string) {
  await settle(page);
  await page.screenshot({
    path: path.join(evidenceDirectory, `${name}.png`),
    fullPage: false
  });
}

test("capture matched legacy and target component library states", async ({ page }) => {
  test.setTimeout(180_000);
  await fs.mkdir(evidenceDirectory, { recursive: true });
  await mockSchedulesAndRunCatalog(page, "zh-CN");

  for (const [variant, baseUrl] of [
    ["legacy", legacyUrl],
    ["shenlan", currentUrl]
  ] as const) {
    for (const viewport of [
      { width: 1280, height: 720 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 }
    ]) {
      await page.setViewportSize(viewport);
      await page.goto(`${baseUrl}/evaluation-templates`);
      await expect(page.locator("main h1").first()).toBeVisible();
      await capture(
        page,
        `${variant}-catalog-${viewport.width}x${viewport.height}-zh-CN`
      );

      await page.goto(
        `${baseUrl}/evaluation-templates/classification-evaluation%401`
      );
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "编辑评测模板", exact: true })
      ).toBeVisible();
      await capture(
        page,
        `${variant}-drawer-${viewport.width}x${viewport.height}-zh-CN`
      );
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${baseUrl}/evaluation-templates`);
    const table = page.locator(".resource-data-table");
    await table.locator('[data-slot="table-filter-trigger"]').click();
    await page
      .locator('[data-slot="filter-field"] [data-slot="select-trigger"]')
      .click();
    await expect(page.getByRole("option").first()).toBeVisible();
    await capture(page, `${variant}-select-open-1440x900-zh-CN`);

    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await searchTable(table, tableLabels["zh-CN"], "不存在的模板与超长检索条件用于观察布局收缩");
    await expect(page.getByText("没有匹配的评测模板").first()).toBeVisible();
    await capture(page, `${variant}-search-no-match-1440x900-zh-CN`);
  }
});
