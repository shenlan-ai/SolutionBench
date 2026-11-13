import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const evidenceDir = path.dirname(fileURLToPath(import.meta.url));
const screenshotsDir = path.join(evidenceDir, "screenshots");
const root = path.resolve(evidenceDir, "../../../../../");
const require = createRequire(path.join(root, "apps/web/package.json"));
const { chromium } = require("@playwright/test");

const webBaseURL = "http://127.0.0.1:4188";
const apiBaseURL = "http://127.0.0.1:8080";
const viewports = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
];
const createdAt = "2026-11-13T00:00:00Z";
const noMatchQuery = "zzzz-real-keyboard-no-match";
const taskRows = Array.from({ length: 26 }, (_, index) => ({
  id: `real-input-task-${String(index + 1).padStart(2, "0")}`,
  name: `Real input task ${String(index + 1).padStart(2, "0")}`,
  version: String((index % 3) + 1),
  kind: ["ocr", "tts", "asr", "text-classification"][index % 4],
  labels: ["independent", "real-input"],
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
  if (request.method() !== "GET") return route.abort();
  const response = await fetch(`${apiBaseURL}${url.pathname}${url.search}`);
  return route.fulfill({
    status: response.status,
    headers: Object.fromEntries(response.headers.entries()),
    body: Buffer.from(await response.arrayBuffer())
  });
}

async function settle(page) {
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .map(animation => animation.finished.catch(() => undefined))
    );
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function resetPerformanceObservers(page) {
  await page.evaluate(() => {
    window.__realInputObservers?.forEach(observer => observer.disconnect());
    window.__realInputEntries = {
      event: [],
      layoutShift: [],
      longTask: []
    };
    const push = (type, mapper) => list => {
      window.__realInputEntries[type].push(...list.getEntries().map(mapper));
    };
    const observers = [
      new PerformanceObserver(
        push("longTask", entry => ({
          duration: entry.duration,
          entryType: entry.entryType,
          startTime: entry.startTime
        }))
      ),
      new PerformanceObserver(
        push("layoutShift", entry => ({
          duration: entry.duration,
          entryType: entry.entryType,
          hadRecentInput: entry.hadRecentInput,
          startTime: entry.startTime,
          value: entry.value
        }))
      )
    ];
    observers[0].observe({ type: "longtask", buffered: false });
    observers[1].observe({ type: "layout-shift", buffered: false });
    if (PerformanceObserver.supportedEntryTypes.includes("event")) {
      const eventObserver = new PerformanceObserver(
        push("event", entry => ({
          duration: entry.duration,
          entryType: entry.entryType,
          name: entry.name,
          processingEnd: entry.processingEnd,
          processingStart: entry.processingStart,
          startTime: entry.startTime
        }))
      );
      eventObserver.observe({ type: "event", buffered: false, durationThreshold: 0 });
      observers.push(eventObserver);
    }
    window.__realInputObservers = observers;
  });
}

async function installInteractionMarker(page, eventType) {
  await page.evaluate(type => {
    window.__realInputStart = null;
    window.__realInputStartEvent = null;
    const capture = event => {
      window.__realInputStart = performance.now();
      window.__realInputStartEvent = {
        eventType: event.type,
        target:
          event.target instanceof Element
            ? event.target.closest("button, input, [role='button'], [role='searchbox']")
            : null
      };
      document.removeEventListener(type, capture, true);
    };
    document.addEventListener(type, capture, true);
  }, eventType);
}

async function collect(page, settleMs = 800) {
  await page.waitForTimeout(settleMs);
  return page.evaluate(() => {
    const entries = window.__realInputEntries ?? {
      event: [],
      layoutShift: [],
      longTask: []
    };
    const totalCLS = entries.layoutShift.reduce((sum, entry) => sum + entry.value, 0);
    const inputExcludedCLS = entries.layoutShift
      .filter(entry => !entry.hadRecentInput)
      .reduce((sum, entry) => sum + entry.value, 0);
    return {
      cls: Number(totalCLS.toFixed(6)),
      clsInputExcluded: Number(inputExcludedCLS.toFixed(6)),
      eventEntries: entries.event,
      latestEventDuration: entries.event.at(-1)?.duration ?? null,
      layoutShiftEntries: entries.layoutShift,
      longTasks: entries.longTask,
      maxLongTaskMs: Math.max(0, ...entries.longTask.map(entry => entry.duration)),
      over50ms: entries.longTask.filter(entry => entry.duration > 50).length
    };
  });
}

async function clickLocatorWithMouse(page, locator, markerType = "pointerdown") {
  const box = await locator.boundingBox();
  if (!box) throw new Error("Unable to resolve click target bounds.");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.evaluate(type => {
    window.__realInputStart = null;
    window.__realInputStartEvent = null;
    const capture = event => {
      window.__realInputStart = performance.now();
      window.__realInputStartEvent = {
        eventType: event.type,
        target:
          event.target instanceof Element
            ? event.target.closest("button, input, [role='button'], [role='searchbox']")
            : null
      };
      document.removeEventListener(type, capture, true);
    };
    document.addEventListener(type, capture, true);
  }, markerType);
  await page.mouse.down();
  await page.mouse.up();
}

async function scrollLocatorIntoView(locator) {
  await locator.scrollIntoViewIfNeeded();
  await locator.page().evaluate(
    () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  );
}

async function actionDuration(page) {
  return page.evaluate(async () => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return {
      durationMs:
        window.__realInputStart === null
          ? null
          : Number((performance.now() - window.__realInputStart).toFixed(2)),
      startEvent: window.__realInputStartEvent
    };
  });
}

async function installFilterUsableWatcher(page) {
  await page.evaluate(() => {
    window.__filterUsableAt = null;
    window.__filterUsablePromise = new Promise(resolve => {
      const startedAt = performance.now();
      const check = () => {
        const trigger = document.querySelector(
          '[role="dialog"] [data-slot="table-filter-draft"] [data-slot="filter-field"] [data-slot="select-trigger"]'
        );
        if (trigger instanceof HTMLElement) {
          const rect = trigger.getBoundingClientRect();
          const style = getComputedStyle(trigger);
          const usable =
            rect.width > 0 &&
            rect.height > 0 &&
            style.visibility !== "hidden" &&
            style.display !== "none" &&
            !trigger.matches(":disabled, [aria-disabled='true']");
          if (usable) {
            window.__filterUsableAt = performance.now();
            resolve({
              elapsedMs: Number((window.__filterUsableAt - startedAt).toFixed(2)),
              present: true
            });
            return;
          }
        }
        requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    });
  });
}

async function measureFilter(page, viewport, trial) {
  const table = page.locator(".resource-data-table").first();
  const trigger = table.getByRole("button", { name: "筛选条件", exact: true });
  await scrollLocatorIntoView(trigger);
  await installFilterUsableWatcher(page);
  await resetPerformanceObservers(page);
  await clickLocatorWithMouse(page, trigger);
  const usable = await page.evaluate(() => window.__filterUsablePromise);
  const dialog = page.locator('[role="dialog"]:has([data-slot="table-filter-draft"])');
  await dialog.waitFor({ state: "visible" });
  const duration = await actionDuration(page);
  const performance = await collect(page);
  const visual = await dialog.evaluate(element => {
    const animations = element.getAnimations({ subtree: true });
    return {
      animations: animations.map(animation => {
        const timing = animation.effect?.getComputedTiming();
        return {
          duration: timing?.duration,
          easing: timing?.easing,
          playState: animation.playState
        };
      }),
      box: (() => {
        const rect = element.getBoundingClientRect();
        return {
          bottom: rect.bottom,
          height: rect.height,
          left: rect.left,
          right: rect.right,
          top: rect.top,
          width: rect.width
        };
      })()
    };
  });
  if (trial === 1) {
    await page.screenshot({
      path: path.join(
        screenshotsDir,
        `real-input-filter-open-${viewport.width}x${viewport.height}.png`
      )
    });
  }
  const filterField = dialog.locator(
    '[data-slot="filter-field"] [data-slot="select-trigger"]'
  );
  await filterField.click();
  const firstOption = page.getByRole("option").first();
  await firstOption.waitFor({ state: "visible" });
  const usableInteraction = {
    firstOptionVisible: await firstOption.isVisible(),
    triggerClicked: true
  };
  await page.keyboard.press("Escape");
  await page.waitForFunction(
    () => document.querySelectorAll('[role="listbox"]').length === 0
  );
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  return { duration, performance, usable, usableInteraction, visual };
}

async function measurePagination(page) {
  const table = page.locator(".resource-data-table").first();
  const next = table.getByRole("button", { name: "下一页", exact: true });
  await scrollLocatorIntoView(next);
  await resetPerformanceObservers(page);
  await clickLocatorWithMouse(page, next);
  await page.waitForFunction(
    () => document.querySelector(".resource-data-table")?.getAttribute("data-page") === "2"
  );
  const duration = await actionDuration(page);
  const performance = await collect(page);
  return {
    duration,
    page: await table.getAttribute("data-page"),
    performance
  };
}

async function measureSearch(page, viewport, trial) {
  const table = page.locator(".resource-data-table").first();
  const trigger = table.getByRole("button", { name: "搜索", exact: true });
  await scrollLocatorIntoView(trigger);
  await resetPerformanceObservers(page);
  await clickLocatorWithMouse(page, trigger);
  const search = page.getByRole("searchbox", { name: "搜索", exact: true });
  await search.waitFor({ state: "visible" });
  const openPerformance = await collect(page, 250);

  await search.click();
  await resetPerformanceObservers(page);
  await installInteractionMarker(page, "input");
  await page.keyboard.type(noMatchQuery, { delay: 8 });
  const typingDuration = await actionDuration(page);
  const typingPerformance = await collect(page, 250);

  await resetPerformanceObservers(page);
  await installInteractionMarker(page, "keydown");
  await page.keyboard.press("Enter");
  await table.getByText("没有匹配的任务", { exact: true }).waitFor();
  const submitDuration = await actionDuration(page);
  const submitPerformance = await collect(page);
  if (trial === 1) {
    await page.screenshot({
      path: path.join(
        screenshotsDir,
        `real-input-search-no-results-${viewport.width}x${viewport.height}.png`
      )
    });
  }
  return {
    openPerformance,
    submitDuration,
    submitPerformance,
    typingDuration,
    typingPerformance
  };
}

async function measureFillInjection(page) {
  const table = page.locator(".resource-data-table").first();
  const input = table.getByRole("searchbox", { name: "搜索", exact: true });
  await scrollLocatorIntoView(input);
  await input.waitFor({ state: "visible" });
  await input.fill("");
  await resetPerformanceObservers(page);
  await installInteractionMarker(page, "input");
  const startedAt = Date.now();
  await input.fill("zzzz-playwright-fill-instrumentation");
  const wallClockMs = Date.now() - startedAt;
  const duration = await actionDuration(page);
  const performance = await collect(page, 250);
  await input.press("Control+A");
  await input.press("Backspace");
  return {
    duration,
    performance,
    wallClockMs
  };
}

async function runTrial(browser, viewport, trial) {
  const context = await browser.newContext({
    viewport,
    locale: "zh-CN",
    timezoneId: "Asia/Shanghai"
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
    await page.goto(`${webBaseURL}/tasks`, { waitUntil: "domcontentloaded" });
    const table = page.locator(".resource-data-table").first();
    await table.locator("tbody tr").first().waitFor({ timeout: 30_000 });
    await settle(page);

    const pagination = await measurePagination(page);
    const filter = await measureFilter(page, viewport, trial);
    const search = await measureSearch(page, viewport, trial);

    let fillInjection = null;
    if (trial === 1) {
      await table.getByRole("button", { name: "清除", exact: true }).click();
      await table.locator("tbody tr").first().waitFor();
      await table.getByRole("button", { name: "搜索", exact: true }).click();
      fillInjection = await measureFillInjection(page);
    }

    return {
      consoleErrors,
      fillInjection,
      filter,
      pageErrors,
      pagination,
      search,
      trial,
      viewport
    };
  } finally {
    await context.close();
  }
}

await fs.mkdir(screenshotsDir, { recursive: true });
const browser = await chromium.launch({ headless: true });
const results = [];
try {
  for (const viewport of viewports) {
    for (let trial = 1; trial <= 3; trial += 1) {
      results.push(await runTrial(browser, viewport, trial));
    }
  }
  const summary = {
    definition: {
      fill:
        "Playwright fill() is recorded only as separate instrumentation overhead and is not a product-transition verdict.",
      filter:
        "Primary action is a real mouse pointerdown/up on the native filter trigger; usability is timed in-page until the staged field control is visible and enabled.",
      pagination:
        "Primary action is a real mouse pointerdown/up on the native next-page button.",
      search:
        "Primary action is a real keyboard Enter after typing the query with real keydown/input events; fill() is not used for the verdict.",
      thresholdMs: 50
    },
    generatedAt: new Date().toISOString(),
    results
  };
  const output = path.join(evidenceDir, "real-input-table-performance-probe.json");
  await fs.writeFile(output, `${JSON.stringify(summary, null, 2)}\n`);
  console.log(JSON.stringify({ output, summary }, null, 2));
} finally {
  await browser.close();
}
