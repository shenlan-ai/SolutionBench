import { expect, test } from "@playwright/test";
import fs from "node:fs/promises";

const evidenceDirectory = "../../acceptance/evidence/assets/schedules-and-run-sorting/real-stack";

test("real stack read-only schedules and runs desktop QA", async ({ page }) => {
  test.setTimeout(120_000);
  test.skip(
    process.env.SOLUTIONBENCH_REAL_STACK !== "1",
    "Set SOLUTIONBENCH_REAL_STACK=1 to run against the local real API.",
  );

  await page.addInitScript(() => {
    window.localStorage.setItem("solutionbench.language", "zh-CN");
  });
  await fs.mkdir(evidenceDirectory, { recursive: true });

  const browserErrors: string[] = [];
  page.on("pageerror", error => browserErrors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") browserErrors.push(message.text());
  });

  for (const width of [1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/schedules");
    await expect(page.getByRole("heading", { name: "定时任务", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "调度目录", exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `${evidenceDirectory}/schedules-zh-CN-${width}.png`, fullPage: true });

    await page.getByRole("button", { name: "新建定时任务", exact: true }).first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("新建定时任务");
    await dialog.getByRole("button", { name: "保存定时任务", exact: true }).click();
    await expect(dialog.getByText("请填写任务名称。")).toBeVisible();
    await expect(dialog.getByText("请选择 BenchmarkPlan。")).toBeVisible();
    await expect(dialog.getByLabel("任务名称", { exact: true })).toBeFocused();
    await page.screenshot({
      path: `${evidenceDirectory}/schedule-validation-focus-zh-CN-${width}.png`,
      fullPage: true,
    });

    await dialog.getByRole("button", { name: /选择已保存的 Plan/ }).click();
    expect(await page.getByRole("option").count()).toBeGreaterThanOrEqual(6);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${evidenceDirectory}/schedule-editor-zh-CN-${width}.png`, fullPage: true });
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/schedules$/);

    await page.goto("/runs");
    await expect(page.getByRole("heading", { name: "运行与证据", exact: true })).toBeVisible();
    const rows = page.locator(".resource-data-table tbody tr");
    await expect(rows.first()).toBeVisible();
  const planFilter = page.locator('.filter-row [data-slot="select-trigger"][aria-label="按评测计划筛选"]');
  const sort = page.locator('.filter-row [data-slot="select-trigger"][aria-label="运行排序"]');
    await expect(planFilter).toBeVisible();
    await expect(sort).toContainText("创建时间：最新在前");

    await planFilter.click();
    await page.getByRole("option", { name: /gpt 分组/ }).click();
    await expect(rows).toHaveCount(10);

    const sortModes = [
      ["created_desc", "创建时间：最新在前"],
      ["created_asc", "创建时间：最早在前"],
      ["duration_desc", "运行耗时：最长在前"],
      ["success_rate_desc", "执行成功率：最高在前"],
      ["latency_mean_asc", "平均调用耗时：最低在前"],
    ] as const;
    for (const [key, label] of sortModes) {
      await sort.click();
      await page.getByRole("option", { name: label, exact: true }).click();
      await expect(sort).toContainText(label);
      await expect(rows).toHaveCount(10);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({
        path: `${evidenceDirectory}/runs-sort-${key}-zh-CN-${width}.png`,
        fullPage: true,
      });
    }

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(rows.first()).toBeVisible();
    expect(await page.locator(".workbench-motion-section").first().evaluate(element => {
      const style = getComputedStyle(element);
      return style.opacity === "1" && style.transform === "none";
    })).toBe(true);
    await page.screenshot({
      path: `${evidenceDirectory}/runs-reduced-motion-zh-CN-${width}.png`,
      fullPage: true,
    });
  }

  expect(browserErrors).toEqual([]);
});
