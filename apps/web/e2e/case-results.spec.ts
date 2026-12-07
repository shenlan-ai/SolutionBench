import { expect, test } from "@playwright/test";
import { mockWorkspace } from "./fixtures";
import {
  applyTableFilter,
  clearTableConditions,
  searchTable,
  tableLabels
} from "./table-controls";

for (const { language, width } of [{ language: "zh-CN", width: 1440 }, { language: "en", width: 320 }] as const) {
  test(`case result table pagination, evidence and narrow content ${language} ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 960 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockWorkspace(page, true, { language });
    const longText = "业务输出 with long unbroken content_".repeat(100);
    const first = { id: "result-1", case_id: "internal-case-id-hidden", status: "succeeded", normalized_output: { text: longText, count: 0, enabled: false }, latency_ms: 0, cost_usd: 0, created_at: "2026-10-22T00:00:00Z" };
    const second = { ...first, id: "result-2", case_id: "case-2", status: "failed", normalized_output: { duration_seconds: 2, sample_rate: 24000, mime_type: "audio/wav" }, error: { class: "provider", code: "timeout", message: "Second case timed out" } };
    let detailRequests = 0;
    let listState: "ready" | "error" = "ready";
    await page.route("**/api/v1/runs/run-1/results?*", route => {
      const params = new URL(route.request().url()).searchParams;
      return listState === "error"
        ? route.fulfill({ status: 503, json: { error: { message: "Result list unavailable" } } })
        : route.fulfill({ json: params.has("status") ? { items: [] } : params.has("cursor") ? { items: [second] } : { items: [first], next_cursor: "next-page" } });
    });
    await page.route("**/api/v1/runs/run-1/results/result-*", route => {
      detailRequests += 1;
      const result = route.request().url().endsWith("result-2") ? second : first;
      return route.fulfill({ json: { result, case: { id: result.case_id, external_id: result.id === "result-1" ? "业务用例 A" : "业务用例 B", input: { text: longText, count: 0, enabled: false }, reference_output: { label: "positive" } } } });
    });
    const casesTab = page.getByRole("tab", { name: language === "en" ? "Case results" : "个案结果", exact: true });
    const table = page.locator(".case-results-table");
    const opener = (position: number) => table.getByRole("button", { name: `${language === "en" ? "Case details" : "用例详情"} ${position}`, exact: true });
    await page.goto("/runs/run-1");
    await casesTab.click();
    await expect(table.locator("tbody tr")).toHaveCount(1);
    expect(detailRequests).toBe(0);
    await expect(table).not.toContainText("internal-case-id-hidden");
    await expect(table.getByRole("columnheader")).toHaveText(language === "en" ? ["No.", "Status", "Output or error", "Latency"] : ["序号", "状态", "输出或错误", "延迟"]);
    await expect(table).toContainText("0 ms");
    expect(
      await table.locator("th, td").evaluateAll(cells => [
        ...new Set(cells.map(cell => getComputedStyle(cell).textAlign))
      ])
    ).toEqual(["left"]);
    const scrollContainer = table.locator('[data-slot="table-scroller"]');
    await expect(scrollContainer).toHaveCSS("overflow-x", "auto");
    expect(await table.locator("th").evaluateAll(cells => cells.every(cell => cell.getBoundingClientRect().width >= 70))).toBe(true);
    if (width === 320) {
      expect(await scrollContainer.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
      await scrollContainer.hover();
      await page.mouse.wheel(600, 0);
      await expect.poll(() => scrollContainer.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
      await page.mouse.wheel(-600, 0);
      await expect.poll(() => scrollContainer.evaluate(el => el.scrollLeft)).toBe(0);
    }
    await page.getByRole("button", { name: language === "en" ? "Load more" : "加载更多", exact: true }).click();
    await expect(table.locator("tbody tr")).toHaveCount(2);
    await expect(table).toContainText("24000 Hz");
    await expect(table).toContainText("timeout");
    // Scroll stays within the shared table; the document and drawer never expand.
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await opener(2).click();
    const drawer = page.locator(".case-detail-drawer");
    await expect(drawer.getByRole("heading", { name: "业务用例 B", exact: true })).toBeVisible();
    await expect(drawer).toContainText("Second case timed out");
    await expect(drawer).toContainText('"count": 0');
    await expect(drawer).toContainText('"enabled": false');
    const dimensions = await drawer.evaluate(el => ({ width: el.getBoundingClientRect().width, scroll: el.scrollWidth, viewport: innerWidth, children: Array.from(el.querySelectorAll('[role="dialog"], .drawer-content-body, .case-evidence-panel, .case-detail, pre')).map(child => ({ class: child.className, width: child.getBoundingClientRect().width, scroll: child.scrollWidth })) }));
    expect(dimensions.scroll, JSON.stringify(dimensions)).toBeLessThanOrEqual(width + 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await drawer.getByRole("button", { name: language === "en" ? "Close" : "关闭", exact: true }).click();
    await expect(drawer).not.toBeVisible();
    await expect(table.locator("tbody tr")).toHaveCount(2);
    await opener(1).click();
    await expect(drawer.getByRole("heading", { name: "业务用例 A", exact: true })).toBeVisible();
    await expect(drawer).not.toContainText("Second case timed out");
    await drawer.getByRole("button", { name: language === "en" ? "Close" : "关闭", exact: true }).click();
    const labels = tableLabels[language];
    await applyTableFilter(table, labels, {
      field: language === "en" ? "Status" : "状态",
      value: language === "en" ? "Failed" : "失败"
    });
    await expect(table.locator("tbody tr")).toHaveCount(1);
    await clearTableConditions(table, labels);
    await searchTable(table, labels, "no matching case result");
    const noResults = page.getByText(language === "en" ? "No matching case results" : "没有符合条件的个案结果", { exact: true });
    await expect(noResults).toBeVisible();
    listState = "error";
    await page.reload();
    await casesTab.click();
    await expect(page.getByText(/Result list unavailable/)).toBeVisible({ timeout: 15000 });
    await expect(table).toHaveCount(0);
  });
}
