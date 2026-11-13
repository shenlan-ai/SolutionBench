import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const evidenceDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(evidenceDir, "../../../../../");
const require = createRequire(path.join(root, "apps/web/package.json"));
const { chromium } = require("@playwright/test");

const baseURL = "http://127.0.0.1:4188";
const viewport = { width: 1280, height: 720 };

async function animationSnapshot(page, rootLocator) {
  return rootLocator.evaluate((root) => ({
    animations: root.getAnimations({ subtree: true }).map((animation) => {
      const timing = animation.effect?.getComputedTiming();
      const target = animation.effect?.target;
      const style = target ? getComputedStyle(target) : undefined;
      return {
        playState: animation.playState,
        currentTime: animation.currentTime,
        duration: timing?.duration,
        easing: timing?.easing,
        targetTag: target?.tagName ?? "",
        targetClass: typeof target?.className === "string" ? target.className : "",
        animationName: style?.animationName ?? "",
        transitionDuration: style?.transitionDuration ?? ""
      };
    })
  }));
}

async function openPage(reducedMotion) {
  const context = await browser.newContext({
    viewport,
    locale: "zh-CN",
    timezoneId: "Asia/Shanghai",
    reducedMotion
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.localStorage.setItem("solutionbench.language", "zh-CN");
  });
  await page.goto(`${baseURL}/tasks`, { waitUntil: "domcontentloaded" });
  const table = page.locator(".resource-data-table").first();
  await table.waitFor({ timeout: 30_000 });
  await table.locator("tbody tr").first().waitFor({ timeout: 30_000 });
  return { context, page, table };
}

const browser = await chromium.launch({ headless: true });
let regular;
let reduced;
try {
  regular = await openPage("no-preference");
  const regularSamples = [];
  await regular.table.getByRole("button", { name: /^(筛选条件|Filters?)/ }).click();
  let regularElapsed = 0;
  for (const delta of [0, 60, 180, 460]) {
    if (delta) {
      await regular.page.waitForTimeout(delta);
      regularElapsed += delta;
    }
    regularSamples.push({
      elapsedSampleMs: regularElapsed,
      dialogVisible: await regular.page
        .locator('[role="dialog"]:has([data-slot="table-filter-draft"])')
        .isVisible(),
      ...(await animationSnapshot(regular.page, regular.page.locator("body")))
    });
  }
  await regular.page.screenshot({
    path: path.join(evidenceDir, "independent-motion-regular-1280x720.png"),
    fullPage: true
  });

  reduced = await openPage("reduce");
  const reducedSamples = [];
  await reduced.table.getByRole("button", { name: /^(筛选条件|Filters?)/ }).click();
  let reducedElapsed = 0;
  for (const delta of [0, 60, 180, 460]) {
    if (delta) {
      await reduced.page.waitForTimeout(delta);
      reducedElapsed += delta;
    }
    reducedSamples.push({
      elapsedSampleMs: reducedElapsed,
      dialogVisible: await reduced.page
        .locator('[role="dialog"]:has([data-slot="table-filter-draft"])')
        .isVisible(),
      ...(await animationSnapshot(reduced.page, reduced.page.locator("body")))
    });
  }
  await reduced.page.screenshot({
    path: path.join(evidenceDir, "independent-motion-reduced-1280x720.png"),
    fullPage: true
  });

  const output = path.join(evidenceDir, "independent-motion-probe.json");
  const result = { regularSamples, reducedSamples };
  await fs.writeFile(output, JSON.stringify(result, null, 2));
  console.log(JSON.stringify({ output, result }, null, 2));
} finally {
  await regular?.context.close();
  await reduced?.context.close();
  await browser.close();
}
