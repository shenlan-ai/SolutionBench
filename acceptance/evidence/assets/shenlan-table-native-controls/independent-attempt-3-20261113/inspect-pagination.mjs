import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const evidenceDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(evidenceDir, "../../../../../");
const require = createRequire(path.join(root, "apps/web/package.json"));
const { chromium } = require("@playwright/test");

const tasks = Array.from({ length: 26 }, (_, index) => ({
  id: `inspect-task-${index + 1}`,
  name: `Inspect task ${String(index + 1).padStart(2, "0")}`,
  version: "1",
  kind: ["ocr", "tts", "asr", "text-classification"][index % 4],
  labels: ["inspection"],
  input_schema: { type: "object" },
  output_schema: { type: "object" },
  reference_schema: { type: "object" },
  asset_schema: {},
  created_at: "2026-11-13T00:00:00Z"
}));

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  locale: "zh-CN",
  timezoneId: "Asia/Shanghai"
});
const page = await context.newPage();
await page.addInitScript(() => window.localStorage.setItem("solutionbench.language", "zh-CN"));
await page.route("**/api/v1/**", route => {
  const url = new URL(route.request().url());
  if (url.pathname.endsWith("/events")) {
    return route.fulfill({ status: 200, contentType: "text/event-stream", body: "" });
  }
  if (url.pathname === "/api/v1/tasks") {
    return route.fulfill({ json: { items: tasks } });
  }
  return route.fulfill({ json: { items: [] } });
});
await page.goto("http://127.0.0.1:4188/tasks", { waitUntil: "domcontentloaded" });
const table = page.locator(".resource-data-table").first();
await table.locator("tbody tr").first().waitFor({ timeout: 30_000 });
await page.waitForTimeout(1_000);
const before = await table.evaluate(element => ({
  attributes: Object.fromEntries(Array.from(element.attributes).map(attribute => [attribute.name, attribute.value])),
  buttons: Array.from(element.querySelectorAll("button")).map(button => ({
    ariaLabel: button.getAttribute("aria-label"),
    disabled: button.disabled,
    text: button.textContent?.trim()
  })),
  rowCount: element.querySelectorAll("tbody tr").length,
  text: element.innerText.slice(-1000)
}));
const next = table.getByRole("button", { name: "下一页", exact: true });
const nextBox = await next.boundingBox();
if (nextBox) {
  await page.mouse.click(nextBox.x + nextBox.width / 2, nextBox.y + nextBox.height / 2);
}
await page.waitForTimeout(1_000);
const after = await table.evaluate(element => ({
  attributes: Object.fromEntries(Array.from(element.attributes).map(attribute => [attribute.name, attribute.value])),
  rowCount: element.querySelectorAll("tbody tr").length,
  text: element.innerText.slice(-1000)
}));
console.log(JSON.stringify({ after, before, nextBox }, null, 2));
await browser.close();
