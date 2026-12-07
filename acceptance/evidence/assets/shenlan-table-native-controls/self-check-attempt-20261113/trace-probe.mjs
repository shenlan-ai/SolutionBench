import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const evidenceDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(evidenceDir, "../../../../../");
const require = createRequire(path.join(root, "apps/web/package.json"));
const { chromium } = require("@playwright/test");

const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:4188";
const action = process.env.TRACE_ACTION ?? "filter";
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
  if (url.pathname === "/api/v1/tasks") return fulfillJSON(route, { items: taskRows });
  if (request.method() !== "GET") return route.abort();
  const response = await fetch(`http://127.0.0.1:8080${url.pathname}${url.search}`);
  return route.fulfill({
    status: response.status,
    headers: Object.fromEntries(response.headers.entries()),
    body: Buffer.from(await response.arrayBuffer())
  });
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1920, height: 1080 },
  locale: "zh-CN",
  timezoneId: "Asia/Shanghai"
});
const page = await context.newPage();
await page.addInitScript(() => {
  window.localStorage.setItem("solutionbench.language", "zh-CN");
});
await page.route("**/api/v1/**", fulfillAPIRoute);
await page.goto(`${baseURL}/tasks`, { waitUntil: "domcontentloaded" });
const table = page.locator(".resource-data-table").first();
await table.locator("tbody tr").first().waitFor({ timeout: 30_000 });
await page.evaluate(async () => {
  await Promise.all(document.getAnimations().map(animation => animation.finished.catch(() => undefined)));
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
});

const cdp = await context.newCDPSession(page);
const tracePath = path.join(evidenceDir, `trace-${action}.json`);
const traceChunks = [];
cdp.on("Tracing.dataCollected", ({ value }) => traceChunks.push(...value));
const tracingComplete = new Promise(resolve => cdp.once("Tracing.tracingComplete", resolve));
await cdp.send("Tracing.start", {
  categories: [
    "devtools.timeline",
    "devtools.timeline.frame",
    "blink.user_timing",
    "disabled-by-default-devtools.timeline",
    "disabled-by-default-devtools.timeline.frame",
    "disabled-by-default-devtools.timeline.stack",
    "v8.execute",
    "v8.gc",
    "toplevel"
  ].join(","),
  options: "sampling-frequency=10000"
});

if (action === "filter") {
  await table.getByRole("button", { name: "筛选条件", exact: true }).click();
  const filter = page.locator('[role="dialog"]:has([data-slot="table-filter-draft"])');
  await filter.waitFor({ state: "visible" });
} else {
  await table.getByRole("button", { name: "搜索", exact: true }).click();
  const search = page.getByRole("searchbox", { name: "搜索", exact: true });
  await search.fill("zzzz-no-transition-match");
  await search.press("Enter");
  await table.getByText("没有匹配的任务", { exact: true }).waitFor();
}
await page.waitForTimeout(1_000);
await cdp.send("Tracing.end");
await tracingComplete;
await fs.writeFile(tracePath, JSON.stringify(traceChunks));

const threadMain = traceChunks.find(event => event.name === "thread_name" && event.args?.name === "CrRendererMain");
const mainThread = threadMain?.pid && threadMain?.tid ? { pid: threadMain.pid, tid: threadMain.tid } : null;
const complete = traceChunks.filter(
  event =>
    event.ph === "X" &&
    event.dur &&
    mainThread &&
    event.pid === mainThread.pid &&
    event.tid === mainThread.tid
);
const longTasks = complete
  .filter(event => ["RunTask", "ThreadControllerImpl::RunTask"].includes(event.name) && event.dur >= 50_000)
  .sort((left, right) => right.dur - left.dur)
  .slice(0, 10)
  .map(task => ({
    name: task.name,
    durationMs: task.dur / 1_000,
    start: task.ts,
    children: complete
      .filter(event => event !== task && event.ts >= task.ts && event.ts + event.dur <= task.ts + task.dur)
      .sort((left, right) => right.dur - left.dur)
      .slice(0, 18)
      .map(child => ({
        name: child.name,
        durationMs: child.dur / 1_000,
        args: child.args
      }))
  }));

console.log(JSON.stringify({ tracePath, mainThread, longTasks }, null, 2));
await context.close();
await browser.close();
