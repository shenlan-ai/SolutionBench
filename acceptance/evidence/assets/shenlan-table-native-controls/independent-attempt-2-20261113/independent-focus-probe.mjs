import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const evidenceDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(evidenceDir, "../../../../../");
const require = createRequire(path.join(root, "apps/web/package.json"));
const { chromium } = require("@playwright/test");

const baseURL = "http://127.0.0.1:4188";
const viewports = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
];
const observations = [];

async function decoration(element) {
  return element.evaluate((target) => {
    const indicators = [];
    let node = target;
    while (node) {
      const style = getComputedStyle(node);
      const outlineVisible =
        style.outlineStyle !== "none" &&
        Number.parseFloat(style.outlineWidth || "0") > 0 &&
        style.outlineColor !== "rgba(0, 0, 0, 0)";
      const shadowVisible =
        style.boxShadow !== "none" &&
        style.boxShadow !== "rgba(0, 0, 0, 0) 0px 0px 0px 0px";
      if (outlineVisible || shadowVisible) {
        indicators.push({
          tag: node.tagName,
          slot: node.getAttribute("data-slot") ?? "",
          outline: style.outline,
          boxShadow: style.boxShadow
        });
      }
      node = node.parentElement;
    }
    return {
      modality: document.documentElement.dataset.inputModality ?? "",
      activeName: document.activeElement?.getAttribute("aria-label") ?? "",
      indicators
    };
  });
}

async function activeElement(page) {
  return page.evaluate(() => {
    const element = document.activeElement;
    return {
      tag: element?.tagName ?? "",
      label:
        element?.getAttribute("aria-label") ??
        element?.getAttribute("title") ??
        element?.textContent?.trim().slice(0, 120) ??
        "",
      slot: element?.getAttribute("data-slot") ?? ""
    };
  });
}

const browser = await chromium.launch({ headless: true });
try {
  for (const viewport of viewports) {
    const context = await browser.newContext({
      viewport,
      locale: "zh-CN",
      timezoneId: "Asia/Shanghai"
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      window.localStorage.setItem("solutionbench.language", "zh-CN");
    });

    await page.goto(`${baseURL}/tasks`, { waitUntil: "domcontentloaded" });
    const table = page.locator(".resource-data-table").first();
    await table.waitFor({ timeout: 30_000 });
    await table.locator("tbody tr").first().waitFor({ timeout: 30_000 });

    const pointerTrigger = table.getByRole("button", { name: "搜索", exact: true });
    await pointerTrigger.click();
    const pointerInput = page.getByRole("searchbox", { name: "搜索", exact: true });
    await pointerInput.click();
    const pointerFocus = await decoration(pointerInput);
    await page.screenshot({
      path: path.join(evidenceDir, `independent-focus-pointer-${viewport.width}x${viewport.height}.png`),
      fullPage: true
    });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);

    const keyboardTrigger = table.getByRole("button", { name: "搜索", exact: true });
    await keyboardTrigger.focus();
    await page.keyboard.press("Enter");
    const keyboardInput = page.getByRole("searchbox", { name: "搜索", exact: true });
    await keyboardInput.waitFor();
    const keyboardFocus = await decoration(keyboardInput);
    await page.screenshot({
      path: path.join(evidenceDir, `independent-focus-keyboard-${viewport.width}x${viewport.height}.png`),
      fullPage: true
    });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);

    const filterTrigger = table.getByRole("button", { name: /^筛选条件/ });
    await filterTrigger.focus();
    await page.keyboard.press("Enter");
    const filterDialog = page.locator('[role="dialog"]:has([data-slot="table-filter-draft"])');
    await filterDialog.waitFor();
    await page.keyboard.press("Escape");
    await filterDialog.waitFor({ state: "hidden" });
    await page.waitForTimeout(400);
    const filterReturn = await activeElement(page);

    const drawerOpener = table.getByRole("button", { name: /^编辑 / }).first();
    await drawerOpener.focus();
    await page.keyboard.press("Enter");
    const drawer = page.getByRole("dialog").filter({
      has: page.getByRole("heading", { name: "编辑 Task", exact: true })
    });
    await drawer.waitFor({ timeout: 20_000 });
    await page.keyboard.press("Escape");
    await drawer.waitFor({ state: "hidden", timeout: 10_000 });
    await page.waitForTimeout(500);
    const drawerReturn = await activeElement(page);
    await page.screenshot({
      path: path.join(evidenceDir, `independent-focus-drawer-return-${viewport.width}x${viewport.height}.png`),
      fullPage: true
    });

    observations.push({
      viewport,
      pointerFocus,
      keyboardFocus,
      filterReturn,
      drawerReturn
    });
    await context.close();
  }
} finally {
  await browser.close();
}

const output = path.join(evidenceDir, "independent-focus-probe.json");
await fs.writeFile(output, JSON.stringify(observations, null, 2));
console.log(JSON.stringify({ output, observations }, null, 2));
