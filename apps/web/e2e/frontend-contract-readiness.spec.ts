import fs from "node:fs/promises";

import { expect, test } from "@playwright/test";

import { expectReadableText } from "./contrast";
import { mockSchedulesAndRunCatalog } from "./fixtures";

const evidenceDirectory = "../../acceptance/evidence/frontend-contract-readiness-v1";

test("shared action pending preserves its name, blocks repeats and recovers", async ({ page }) => {
  test.setTimeout(45000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockSchedulesAndRunCatalog(page, "zh-CN");

  let releaseRequest!: () => void;
  const requestGate = new Promise<void>((resolve) => {
    releaseRequest = resolve;
  });
  let triggerRequests = 0;
  await page.route("**/api/v1/regression-schedules/schedule-1/trigger**", async (route) => {
    triggerRequests += 1;
    await requestGate;
    await route.fulfill({
      status: 202,
      contentType: "application/json",
      body: JSON.stringify({
        executed: true,
        reused: true,
        execution: {
          id: "execution-readiness",
          plan_id: "plan-1",
          plan_version: "1",
          run_group_id: "run-group-readiness",
          status: "queued",
          item_count: 1,
          created_at: "2026-11-09T00:00:00Z"
        }
      })
    });
  });

  await page.goto("/schedules");
  const run = page.getByRole("button", { name: "立即运行 每日分类回归", exact: true });
  const runRoot = run.locator('xpath=ancestor::*[@data-slot="button"][1]');
  await expect(runRoot).not.toHaveAttribute("data-pending", "true");
  await expect(run).not.toHaveAttribute("aria-busy", "true");
  await run.click();

  await expect(run).toHaveAttribute("aria-busy", "true");
  await expect(runRoot).toHaveAttribute("data-pending", "true");
  await expect(run).toBeDisabled();
  await expect(run).toHaveAccessibleName("立即运行 每日分类回归");
  await expect(run).toContainText("运行");
  await expect(run.locator('[data-slot="button-loading-indicator"]')).toBeVisible();
  await run.evaluate((button: HTMLButtonElement) => button.click());
  await page.waitForTimeout(100);
  expect(triggerRequests).toBe(1);
  await saveEvidence(page, "pending-1440x900.png");

  releaseRequest();
  await expect(runRoot).not.toHaveAttribute("data-pending", "true");
  await expect(run).not.toHaveAttribute("aria-busy", "true");
  await expect(run).toBeEnabled();
  await expect(run.locator('[data-slot="button-loading-indicator"]')).toHaveCount(0);
  await expect(page.getByRole("status")).toContainText("已复用现有 Plan 执行 execution-readiness");
  expect(triggerRequests).toBe(1);
  await saveEvidence(page, "recovered-1440x900.png");
});

test("semantic status text remains readable in the desktop run catalog", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockSchedulesAndRunCatalog(page, "zh-CN");
  await page.goto("/runs");

  const succeeded = page.locator(".status-badge.status-succeeded").first();
  const warning = page.locator(".status-badge.status-queued").first();
  const danger = page.locator(".status-badge.status-failed").first();
  await expect(succeeded).toBeVisible();
  await expect(warning).toBeVisible();
  await expect(danger).toBeVisible();
  for (const status of [succeeded, warning, danger]) {
    await expect(status.locator("xpath=ancestor::*[@data-slot='table-row'][1]")).toHaveCSS("opacity", "1");
  }

  await expectReadableText(succeeded);
  await expectReadableText(warning);
  await expectReadableText(danger);
  await saveEvidence(page, "semantic-status-1440x900.png");
});

async function saveEvidence(page: import("@playwright/test").Page, name: string) {
  if (process.env.FRONTEND_CONTRACT_EVIDENCE !== "1") return;
  await fs.mkdir(evidenceDirectory, { recursive: true });
  await page.screenshot({ path: `${evidenceDirectory}/${name}`, fullPage: true });
}
