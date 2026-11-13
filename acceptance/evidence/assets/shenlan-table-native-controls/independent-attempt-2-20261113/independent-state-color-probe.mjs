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

async function colorState(page, locator) {
  return locator.evaluate((target) => {
    const parseColor = (raw) => {
      if (!raw || raw === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
      if (raw.startsWith("color(srgb")) {
        const match = raw.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)/);
        if (match) {
          return {
            r: Number(match[1]) * 255,
            g: Number(match[2]) * 255,
            b: Number(match[3]) * 255,
            a: match[4] === undefined ? 1 : Number(match[4])
          };
        }
      }
      const match = raw.match(/rgba?\(([^)]+)\)/);
      if (!match) return { r: 0, g: 0, b: 0, a: 0 };
      const values = match[1].split(/[,\s/]+/).filter(Boolean).map(Number);
      return {
        r: values[0] ?? 0,
        g: values[1] ?? 0,
        b: values[2] ?? 0,
        a: values[3] === undefined ? 1 : values[3]
      };
    };
    const over = (foreground, background) => {
      const alpha = foreground.a + background.a * (1 - foreground.a);
      if (alpha <= 0) return { r: 255, g: 255, b: 255, a: 1 };
      return {
        r: (foreground.r * foreground.a + background.r * background.a * (1 - foreground.a)) / alpha,
        g: (foreground.g * foreground.a + background.g * background.a * (1 - foreground.a)) / alpha,
        b: (foreground.b * foreground.a + background.b * background.a * (1 - foreground.a)) / alpha,
        a: alpha
      };
    };
    const effectiveBackground = (element) => {
      const layers = [];
      let node = element;
      while (node) {
        const color = parseColor(getComputedStyle(node).backgroundColor);
        if (color.a > 0) {
          layers.push(color);
          if (color.a >= 0.999) break;
        }
        node = node.parentElement;
      }
      let result = { r: 255, g: 255, b: 255, a: 1 };
      for (let index = layers.length - 1; index >= 0; index--) {
        result = over(layers[index], result);
      }
      return result;
    };
    const luminance = (color) => {
      const channel = (value) => {
        const normalized = value / 255;
        return normalized <= 0.03928
          ? normalized / 12.92
          : ((normalized + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
    };
    const contrast = (left, right) => {
      const first = luminance(left);
      const second = luminance(right);
      return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
    };

    const style = getComputedStyle(target);
    const background = effectiveBackground(target);
    const foreground = over(parseColor(style.color), background);
    return {
      text: (target.textContent ?? "").trim().slice(0, 100),
      color: style.color,
      backgroundColor: style.backgroundColor,
      effectiveBackground: `rgb(${Math.round(background.r)}, ${Math.round(background.g)}, ${Math.round(background.b)})`,
      ratio: Number(contrast(foreground, background).toFixed(2)),
      border: style.border,
      outline: style.outline,
      boxShadow: style.boxShadow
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
    const row = table.locator("tbody tr").first();
    await row.waitFor({ timeout: 30_000 });
    const primaryText = row.locator(".resource-cell-primary").first();
    const filterTrigger = table.getByRole("button", { name: /^筛选条件/ });

    const defaultRow = await colorState(page, primaryText);
    await row.hover();
    await page.waitForTimeout(220);
    const hoverRow = await colorState(page, primaryText);
    await row.locator('[data-slot="checkbox-control"]').click();
    await page.waitForTimeout(220);
    const selectedRow = await colorState(page, primaryText);

    const defaultFilter = await colorState(page, filterTrigger);
    await filterTrigger.hover();
    await page.waitForTimeout(220);
    const hoverFilter = await colorState(page, filterTrigger);
    await page.screenshot({
      path: path.join(evidenceDir, `independent-state-colors-${viewport.width}x${viewport.height}.png`),
      fullPage: true
    });

    observations.push({
      viewport,
      defaultRow,
      hoverRow,
      selectedRow,
      defaultFilter,
      hoverFilter
    });
    await context.close();
  }
} finally {
  await browser.close();
}

const output = path.join(evidenceDir, "independent-state-color-probe.json");
await fs.writeFile(output, JSON.stringify(observations, null, 2));
console.log(JSON.stringify({ output, observations }, null, 2));
