import { expect, test } from "@playwright/test";
import { mockWorkspace, task } from "./fixtures";
import fs from "node:fs/promises";

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 960, 320]) {
    test(`system run statistics independent of metrics ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await mockWorkspace(page, true, { language });
      const en = language === "en";
      const runs = [
        { id: "mixed", status: "succeeded", total_cases: 4, completed_cases: 4, failed_cases: 1, summary: { execution: { completed_cases: 4, succeeded_cases: 3, failed_cases: 1, success_rate: 0.75, latency_mean_ms: 1234 } } },
        { id: "failed", status: "succeeded", total_cases: 1, completed_cases: 1, failed_cases: 1, summary: { execution: { completed_cases: 1, succeeded_cases: 0, failed_cases: 1, success_rate: 0, latency_mean_ms: 321 } } },
        { id: "empty", status: "queued", total_cases: 10, completed_cases: 0, failed_cases: 0, summary: { execution: { completed_cases: 0, succeeded_cases: 0, failed_cases: 0, success_rate: null, latency_mean_ms: null } } },
        { id: "partial", status: "running", total_cases: 10, completed_cases: 2, failed_cases: 0, summary: { execution: { completed_cases: 2, succeeded_cases: 2, failed_cases: 0, success_rate: 1, latency_mean_ms: 0 } } }
      ].map((run, index, items) => ({ ...run, task_id: task.id, dataset_version_id: "version-1", solution_id: "sol-1", baseline: false, created_at: new Date(Date.UTC(2026, 9, 23, 0, items.length - index)).toISOString(), started_at: run.id === "empty" ? undefined : "2026-10-23T00:00:05Z", completed_at: run.status === "succeeded" ? "2026-10-23T00:00:08Z" : undefined,
        summary: { ...run.summary, metrics: [{ name: "success_rate", version: "user/v1", value: 0.99, sample_count: 4 }], usage: {}, cost: {} }
      }));
      await page.route("**/api/v1/runs**", async route => {
        const path = new URL(route.request().url()).pathname;
        if (path === "/api/v1/runs") return route.fulfill({ json: { items: runs } });
        const run = runs.find(run => path === `/api/v1/runs/${run.id}`);
        return route.fulfill({ json: run ?? { items: [], total: 0 } });
      });
      await page.goto("/runs");
      const rows = page.locator(".resource-data-table tbody tr");
      await expect(rows).toHaveCount(4);
      if (width > 620) {
        await expect(rows.nth(0).locator("td").nth(2)).toHaveText("75%");
        await expect(rows.nth(0).locator("td").nth(3)).toHaveText("1.23 s");
        await expect(rows.nth(0).locator("td").nth(4)).toHaveText("3 / 1");
        await expect(rows.nth(0).locator("td").nth(5)).toHaveText("3 s");
        await expect(page.getByRole("columnheader", { name: /P95/ })).toHaveCount(0);
        await expect(rows.nth(1).locator("td").nth(2)).toHaveText("0%");
        await expect(rows.nth(2).locator("td").nth(2)).toHaveText("—");
        await expect(rows.nth(3).locator("td").nth(2)).toHaveText("100%");
        await expect(rows.nth(3).locator("td").nth(3)).toHaveText("0 ms");
        const help = page.getByRole("button", { name: en ? "Help: Execution success rate" : "帮助：执行成功率", exact: true });
        expect(await help.evaluate(el => getComputedStyle(el).color)).toBe("rgb(99, 99, 99)");
        expect(await help.locator("svg").evaluate(el => getComputedStyle(el).color)).toBe("rgb(99, 99, 99)");
        await help.focus();
        await expect(page.getByRole("tooltip")).toContainText(en ? "pending cases are excluded" : "待处理个案不计入分母");
        await page.keyboard.press("Escape");
        await expect(page.getByRole("tooltip")).toBeHidden();
      } else {
        await expect(rows.nth(0).locator(".resource-mobile-summary")).toContainText("75%");
        await expect(rows.nth(0).locator(".resource-mobile-summary")).toContainText("1.23 s");
        const summary = await rows.nth(0).locator(".resource-mobile-summary").boundingBox();
        expect(summary!.x + summary!.width).toBeLessThanOrEqual(width);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const output = "../../acceptance/evidence/assets/run-system-statistics";
      await fs.mkdir(output, { recursive: true });
      await page.screenshot({ path: `${output}/list-${language}-${width}.png`, fullPage: true });
      await rows.nth(1).locator(".resource-name-button").click();
      const statistics = page.getByRole("region", { name: en ? "System execution statistics" : "系统执行统计" });
      await expect(statistics).toBeVisible();
      await expect(statistics).toContainText("0%");
      await expect(statistics).toContainText("0 / 1");
      await expect(statistics).toContainText("321 ms");
      await expect(statistics).not.toContainText("P95");
      await expect(page.getByRole("dialog")).toContainText(en ? "Completed" : "已完成");
      await expect(page.getByRole("dialog")).toContainText("99.00%");
      await page.screenshot({ path: `${output}/detail-${language}-${width}.png`, fullPage: true });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.keyboard.press("Escape");
      await expect(page).toHaveURL(/\/runs$/);
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await rows.nth(0).locator(".resource-name-button").getByRole("button").press("Enter");
      await expect(page.getByRole("region", { name: en ? "System execution statistics" : "系统执行统计" })).toContainText("75%");
    });
  }
}
