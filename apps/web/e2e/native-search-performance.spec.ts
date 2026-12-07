import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";

import { mockWorkspace } from "./fixtures";

const evidenceDirectory = path.resolve(
  process.cwd(),
  "../../acceptance/evidence/assets/sync-latest-sltable-native-search"
);

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
]) {
  test(`native table search stays within the performance budget at ${viewport.width}x${viewport.height}`, async ({
    page
  }) => {
    test.skip(!process.env.PLAYWRIGHT_BASE_URL, "Production preview URL is required.");
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    await mockWorkspace(page, true, { language: "zh-CN" });

    const trials = [];
    for (let trial = 1; trial <= 3; trial += 1) {
      trials.push(await measureSearchDisclosure(page, trial));
    }

    await fs.mkdir(evidenceDirectory, { recursive: true });
    await fs.writeFile(
      path.join(
        evidenceDirectory,
        `native-search-performance-${viewport.width}x${viewport.height}.json`
      ),
      `${JSON.stringify(
        {
          browser: "Chromium",
          route: "/tasks",
          samplingEnvironment: "production preview",
          thresholdMs: 50,
          trials,
          viewport
        },
        null,
        2
      )}\n`
    );
  });
}

async function measureSearchDisclosure(page: Page, trial: number) {
  await page.goto("/tasks");
  const table = page.locator(".resource-data-table");
  const trigger = table.locator('[data-slot="search-field-trigger"]');
  await expect(table).toBeVisible();
  await expect(trigger).toBeVisible();
  await page.waitForTimeout(3_000);
  await settleAnimations(page);
  await trigger.scrollIntoViewIfNeeded();

  await page.evaluate(() => {
    const target = window as Window & {
      __nativeSearchLayoutShifts?: number[];
      __nativeSearchLongTasks?: number[];
    };
    target.__nativeSearchLongTasks = [];
    target.__nativeSearchLayoutShifts = [];
    new PerformanceObserver((list) => {
      target.__nativeSearchLongTasks?.push(
        ...list.getEntries().map((entry) => entry.duration)
      );
    }).observe({ type: "longtask", buffered: false });
    new PerformanceObserver((list) => {
      target.__nativeSearchLayoutShifts?.push(
        ...list.getEntries().map((entry) => entry.value)
      );
    }).observe({ type: "layout-shift", buffered: false });
  });

  const box = await trigger.boundingBox();
  if (!box) throw new Error("Native table search trigger bounds are unavailable.");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.up();

  const input = table.getByRole("searchbox", { name: "搜索", exact: true });
  await expect(input).toBeVisible();
  await expect(input).toBeFocused();
  await page.waitForTimeout(500);

  const result = await page.evaluate(() => {
    const target = window as Window & {
      __nativeSearchLayoutShifts?: number[];
      __nativeSearchLongTasks?: number[];
    };
    const longTasks = target.__nativeSearchLongTasks ?? [];
    const layoutShifts = target.__nativeSearchLayoutShifts ?? [];
    const searchRoot = document.querySelector('[data-slot="table-search"]');
    const style = searchRoot ? getComputedStyle(searchRoot) : null;
    const overBudgetLongTasks = longTasks.filter((duration) => duration > 50);
    return {
      cls: Number(layoutShifts.reduce((sum, value) => sum + value, 0).toFixed(6)),
      longTasks: longTasks.map((duration) => Number(duration.toFixed(2))),
      maxLongTaskMs: Number(Math.max(0, ...longTasks).toFixed(2)),
      overBudgetLongTasks: overBudgetLongTasks.map((duration) =>
        Number(duration.toFixed(3))
      ),
      transitionDuration: style?.transitionDuration ?? null,
      transitionProperty: style?.transitionProperty ?? null
    };
  });

  expect(
    result.overBudgetLongTasks,
    `trial ${trial}: ${JSON.stringify(result)}`
  ).toEqual([]);
  expect(result.cls, `trial ${trial}: ${JSON.stringify(result)}`).toBeLessThanOrEqual(
    0.1
  );
  await page.keyboard.press("Escape");
  return { ...result, trial };
}

async function settleAnimations(page: Page) {
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .map((animation) => animation.finished.catch(() => undefined))
    );
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
  });
}
