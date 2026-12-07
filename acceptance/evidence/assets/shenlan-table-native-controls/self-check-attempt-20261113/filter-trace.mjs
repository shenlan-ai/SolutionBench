import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const evidenceDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(evidenceDir, "../../../../../");
const require = createRequire(path.join(root, "apps/web/package.json"));
const { chromium } = require("@playwright/test");

const apiBaseURL = "http://127.0.0.1:8080";
const taskRows = Array.from({ length: 26 }, (_, index) => ({
  id: `trace-task-${String(index + 1).padStart(2, "0")}`,
  name: `Trace task ${String(index + 1).padStart(2, "0")}`,
  version: String((index % 3) + 1),
  kind: ["ocr", "tts", "asr", "text-classification"][index % 4],
  labels: ["trace"],
  input_schema: { type: "object", properties: { text: { type: "string" } } },
  output_schema: { type: "object", properties: { label: { type: "string" } } },
  reference_schema: { type: "object" },
  asset_schema: {},
  created_at: "2026-11-13T00:00:00Z"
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

function summarizeTrace(events) {
  const durationEvents = events
    .filter(
      event =>
        event.ph === "X" &&
        typeof event.dur === "number"
    )
    .map(event => ({
      name: event.name,
      category: event.cat,
      startUs: event.ts,
      durationMs: event.dur / 1000,
      args: event.args
    }))
    .sort((left, right) => right.durationMs - left.durationMs);
  const totals = new Map();
  for (const event of durationEvents) {
    const current = totals.get(event.name) ?? { name: event.name, count: 0, durationMs: 0 };
    current.count += 1;
    current.durationMs += event.durationMs;
    totals.set(event.name, current);
  }
  return {
    topEvents: durationEvents.slice(0, 80),
    totals: [...totals.values()]
      .sort((left, right) => right.durationMs - left.durationMs)
      .slice(0, 40)
  };
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  locale: "zh-CN",
  timezoneId: "Asia/Shanghai"
});
const page = await context.newPage();
await page.addInitScript(() => {
  window.localStorage.setItem("solutionbench.language", "zh-CN");
});
await page.route("**/api/v1/**", fulfillAPIRoute);
const cdp = await context.newCDPSession(page);
const traceChunks = [];
cdp.on("Tracing.dataCollected", ({ value }) => {
  traceChunks.push(...value);
});
const tracingComplete = new Promise(resolve => cdp.once("Tracing.tracingComplete", resolve));

try {
  await page.goto(`${process.env.BASE_URL ?? "http://127.0.0.1:4188"}/tasks`, {
    waitUntil: "domcontentloaded"
  });
  const table = page.locator(".resource-data-table").first();
  await table.locator("tbody tr").first().waitFor({ timeout: 30_000 });
  await page.evaluate(async () => {
    await Promise.all(
      document.getAnimations().map(animation => animation.finished.catch(() => undefined))
    );
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  await cdp.send("Tracing.start", {
    categories:
      "devtools.timeline,disabled-by-default-devtools.timeline,blink,cc,gpu,loading,v8",
    options: "record-as-much-as-possible",
    transferMode: "ReportEvents"
  });
  await table.getByRole("button", { name: "筛选条件", exact: true }).click();
  const filter = page.locator('[role="dialog"]:has([data-slot="table-filter-draft"])');
  await filter.waitFor({ state: "visible" });
  await page.waitForTimeout(500);
  await cdp.send("Tracing.end");
  await tracingComplete;
  const summary = summarizeTrace(traceChunks);
  const output = path.join(evidenceDir, "filter-trace-summary.json");
  await fs.writeFile(
    output,
    JSON.stringify(
      {
        output,
        eventCount: traceChunks.length,
        ...summary
      },
      null,
      2
    )
  );
  console.log(JSON.stringify({ output, eventCount: traceChunks.length }, null, 2));
} finally {
  await context.close();
  await browser.close();
}
