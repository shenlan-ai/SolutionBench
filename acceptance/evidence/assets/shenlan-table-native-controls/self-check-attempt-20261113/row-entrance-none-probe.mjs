import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const evidenceDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(evidenceDir, "../../../../../");
const require = createRequire(path.join(root, "apps/web/package.json"));
const { chromium } = require("@playwright/test");

const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:4188";
const apiBaseURL = "http://127.0.0.1:8080";
const probeVariant = process.env.PROBE_VARIANT ?? "baseline";
const viewports = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
];
const createdAt = "2026-11-13T00:00:00Z";
const taskRows = Array.from({ length: 26 }, (_, index) => ({
  id: `transition-task-${String(index + 1).padStart(2, "0")}`,
  name: `Transition task ${String(index + 1).padStart(2, "0")}`,
  version: String((index % 3) + 1),
  kind: ["ocr", "tts", "asr", "text-classification"][index % 4],
  labels: ["independent"],
  input_schema: { type: "object", properties: { text: { type: "string" } } },
  output_schema: { type: "object", properties: { label: { type: "string" } } },
  reference_schema: { type: "object" },
  asset_schema: {},
  created_at: createdAt
}));

async function fulfillJSON(route, payload) {
  await route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify(payload)
  });
}

async function fulfillAPIRoute(route) {
  const request = route.request();
  const url = new URL(request.url());
  if (url.pathname.endsWith("/events")) {
    return route.fulfill({ status: 200, contentType: "text/event-stream", body: "" });
  }
  if (url.pathname === "/api/v1/tasks") {
    return fulfillJSON(route, { items: taskRows });
  }
  if (request.method() !== "GET") {
    return route.abort();
  }
  const response = await fetch(`${apiBaseURL}${url.pathname}${url.search}`);
  return route.fulfill({
    status: response.status,
    headers: Object.fromEntries(response.headers.entries()),
    body: Buffer.from(await response.arrayBuffer())
  });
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

async function startLongTaskObserver(page) {
  await page.evaluate(() => {
    window.__tableTransitionObserver?.disconnect();
    window.__tableTransitionLongTasks = [];
    window.__tableTransitionObserver = new PerformanceObserver(list => {
      window.__tableTransitionLongTasks.push(
        ...list.getEntries().map(entry => ({
          startTime: entry.startTime,
          duration: entry.duration
        }))
      );
    }).observe({ type: "longtask", buffered: false });
  });
}

async function collectLongTasks(page) {
  await page.waitForTimeout(800);
  return page.evaluate(() => {
    const entries = window.__tableTransitionLongTasks ?? [];
    return {
      entries,
      maxDuration: Math.max(0, ...entries.map(entry => entry.duration)),
      over50ms: entries.filter(entry => entry.duration > 50).length
    };
  });
}

async function runTrial(browser, viewport, trial) {
  const context = await browser.newContext({
    viewport,
    locale: "zh-CN",
    timezoneId: "Asia/Shanghai",
    ...(probeVariant === "reduce-motion" ? { reducedMotion: "reduce" } : {})
  });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.addInitScript(() => {
    window.localStorage.setItem("solutionbench.language", "zh-CN");
  });
  await page.route("**/api/v1/**", fulfillAPIRoute);

  try {
    await page.goto(`${baseURL}/tasks`, { waitUntil: "domcontentloaded" });
    if (probeVariant === "no-popover-shadow") {
      await page.addStyleTag({
        content: `
          [data-slot="popover"],
          [data-slot="popover"] [data-slot="motion-content"] {
            box-shadow: none !important;
          }
        `
      });
    }
    if (probeVariant === "contain-filter") {
      await page.addStyleTag({
        content: `
          [data-slot="table-filter-draft"],
          [data-slot="table-filter-draft"] [data-slot="filter-bar"] {
            contain: layout paint style;
          }
        `
      });
    }
    if (probeVariant === "instant-filter-motion") {
      await page.addStyleTag({
        content: `
          [data-slot="table-filter-draft"],
          [data-slot="table-filter-draft"] * {
            animation-duration: 1ms !important;
            transition-duration: 1ms !important;
          }
        `
      });
    }
    if (probeVariant === "contain-table") {
      await page.addStyleTag({
        content: `
          .resource-data-table,
          .resource-data-table [data-slot="table-scroller"] {
            contain: layout paint style;
          }
        `
      });
    }
    if (probeVariant === "contain-workspace-section") {
      await page.addStyleTag({
        content: `
          .workbench-motion-section {
            contain: layout paint style;
          }
        `
      });
    }
    if (probeVariant === "disable-filter-motion") {
      await page.addStyleTag({
        content: `
          [data-slot="popover"],
          [data-slot="popover"] *,
          [data-slot="table-filter-draft"],
          [data-slot="table-filter-draft"] * {
            animation: none !important;
            transition: none !important;
          }
        `
      });
    }
    const table = page.locator(".resource-data-table").first();
    await table.waitFor({ timeout: 30_000 });
    await table.locator("tbody tr").first().waitFor({ timeout: 30_000 });
    await settleAnimations(page);

    await startLongTaskObserver(page);
    const click = async (locator) => {
      if (process.env.DIRECT_CLICK === "1") {
        await locator.evaluate(element => element.click());
      } else if (process.env.MOUSE_CLICK === "1") {
        const box = await locator.boundingBox();
        if (!box) throw new Error("Unable to resolve click target bounds.");
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      } else {
        await locator.click();
      }
    };
    await click(table.getByRole("button", { name: "下一页", exact: true }));
    await page.waitForFunction(
      () => document.querySelector(".resource-data-table")?.getAttribute("data-page") === "2"
    );
    const pagination = await collectLongTasks(page);

    await startLongTaskObserver(page);
    await click(table.getByRole("button", { name: "筛选条件", exact: true }));
    const filter = page.locator('[role="dialog"]:has([data-slot="table-filter-draft"])');
    await filter.waitFor({ state: "visible" });
    const filterOpen = await collectLongTasks(page);
    await page.keyboard.press("Escape");
    await filter.waitFor({ state: "hidden" });

    await startLongTaskObserver(page);
    await click(table.getByRole("button", { name: "搜索", exact: true }));
    const search = page.getByRole("searchbox", { name: "搜索", exact: true });
    if (process.env.DIRECT_CLICK === "1") {
      await search.evaluate((element, value) => {
        const input = element;
        const valueSetter = Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value"
        )?.set;
        valueSetter?.call(input, value);
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.form?.requestSubmit();
      }, "zzzz-no-transition-match");
    } else {
      await search.fill("zzzz-no-transition-match");
      await search.press("Enter");
    }
    await table.getByText("没有匹配的任务", { exact: true }).waitFor();
    const searchTransition = await collectLongTasks(page);

    return {
      viewport,
      trial,
      pagination,
      filterOpen,
      searchTransition,
      consoleErrors,
      pageErrors
    };
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch({ headless: true });
const results = [];
try {
  for (const viewport of viewports) {
    for (let trial = 1; trial <= 3; trial += 1) {
      results.push(await runTrial(browser, viewport, trial));
    }
  }
  const output = path.join(evidenceDir, `row-entrance-none-${probeVariant}.json`);
  await fs.writeFile(output, JSON.stringify(results, null, 2));
  console.log(JSON.stringify({ output, results }, null, 2));
} finally {
  await browser.close();
}
