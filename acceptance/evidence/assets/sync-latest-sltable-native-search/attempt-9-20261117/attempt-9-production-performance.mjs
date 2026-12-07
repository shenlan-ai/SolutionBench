import { createRequire } from "node:module";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(
  "file:///D:/MyProject/shenlan-ai/SolutionBench/apps/web/package.json"
);
const { chromium } = require("@playwright/test");

const evidenceDirectory = path.dirname(fileURLToPath(import.meta.url));
const baseURL = process.env.ATTEMPT9_PREVIEW_URL ?? "http://127.0.0.1:4188";
const viewports = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
];

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: viewports[1],
  locale: "zh-CN",
  colorScheme: "light"
});
await context.addInitScript(() => {
  localStorage.setItem("solutionbench.language", "zh-CN");
});

const page = await context.newPage();
const report = {
  baseURL,
  browser: await browser.version(),
  generatedAt: new Date().toISOString(),
  route: "/tasks",
  samplingEnvironment: "production preview",
  thresholdMs: 50,
  viewportAudits: []
};

try {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const trials = [];
    for (let trial = 1; trial <= 3; trial += 1) {
      trials.push(await measureSearchDisclosure(page, trial));
    }
    report.viewportAudits.push({ trials, viewport });
  }
} finally {
  await fs.writeFile(
    path.join(evidenceDirectory, "attempt-9-production-performance.json"),
    `${JSON.stringify(report, null, 2)}\n`,
    "utf8"
  );
  await context.close();
  await browser.close();
}

const failures = report.viewportAudits.flatMap(viewportAudit =>
  viewportAudit.trials.filter(
    trial => trial.overBudgetLongTaskCount > 0 || trial.cls > 0.1 || !trial.inputFocused
  )
);
if (failures.length > 0) {
  console.error(JSON.stringify({ failures }, null, 2));
  process.exitCode = 1;
} else {
  console.log("9/9 production preview samples passed");
}

async function measureSearchDisclosure(page, trial) {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`${baseURL}/tasks`, {
    waitUntil: "domcontentloaded",
    timeout: 30_000
  });
  const table = page.locator(".resource-data-table");
  const trigger = table.locator('[data-slot="search-field-trigger"]');
  await table.waitFor({ state: "visible", timeout: 30_000 });
  await trigger.waitFor({ state: "visible", timeout: 30_000 });
  await page.waitForTimeout(3_000);
  await settleAnimations(page);
  await trigger.scrollIntoViewIfNeeded();

  await page.evaluate(() => {
    window.__attempt9LongTasks = [];
    window.__attempt9LayoutShifts = [];
    new PerformanceObserver(list => {
      window.__attempt9LongTasks.push(...list.getEntries().map(entry => entry.duration));
    }).observe({ type: "longtask", buffered: false });
    new PerformanceObserver(list => {
      window.__attempt9LayoutShifts.push(...list.getEntries().map(entry => entry.value));
    }).observe({ type: "layout-shift", buffered: false });
  });

  const box = await trigger.boundingBox();
  if (!box) throw new Error("Native search trigger bounds unavailable");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);

  const input = table.locator(
    '[data-slot="table-search"] input[data-slot="input-control"]'
  );
  await input.waitFor({ state: "visible", timeout: 15_000 });
  await page.waitForTimeout(500);
  const result = await page.evaluate(() => {
    const longTasks = window.__attempt9LongTasks ?? [];
    const layoutShifts = window.__attempt9LayoutShifts ?? [];
    const searchRoot = document.querySelector('[data-slot="table-search"]');
    const style = searchRoot ? getComputedStyle(searchRoot) : null;
    return {
      cls: Number(layoutShifts.reduce((sum, value) => sum + value, 0).toFixed(6)),
      inputFocused: document.activeElement?.matches(
        '[data-slot="table-search"] input[data-slot="input-control"]'
      ) ?? false,
      longTasks: longTasks.map(duration => Number(duration.toFixed(2))),
      maxLongTaskMs: Number(Math.max(0, ...longTasks).toFixed(2)),
      overBudgetLongTaskCount: longTasks.filter(duration => duration > 50).length,
      transitionDuration: style?.transitionDuration ?? null,
      transitionProperty: style?.transitionProperty ?? null
    };
  });
  await page.keyboard.press("Escape");
  return { ...result, trial };
}

async function settleAnimations(page) {
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .map(animation => animation.finished.catch(() => undefined))
    );
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}
