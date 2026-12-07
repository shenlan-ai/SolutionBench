import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
import { mockWorkspace } from "./fixtures";
import { routedCatalogLink, routedEditor } from "./routed-editor";
import {
  clearTableConditions,
  clearTableSearch,
  openTableSearch,
  searchTable,
  tableLabels
} from "./table-controls";

const evidence = path.resolve("../../.codex-artifacts/uiux-review-20261023/06-dataset-catalog-r2");
const created = "2026-10-23T00:00:00Z";
const catalog = [
  { id: "data-1", name: "分类回归集", description: "文本分类样本", created_at: created },
  { id: "data-2", name: "OCR Production · 公开中英文发票识别回归数据集（含长名称与标点）", description: "Invoice documents regression", created_at: created },
  { id: "data-3", name: "尚未导入", description: "No import", created_at: created },
  { id: "data-4", name: "零用例版本", description: "Zero cases", created_at: created }
];
const version = (id: string, number: number, count: number) => ({ id: `${id}-v${number}`, dataset_id: id, version: number, case_count: count, status: "confirmed", content_hash: "test-only", created_at: created });

async function setup(page: Page, language: "zh-CN" | "en" = "zh-CN") {
  await mockWorkspace(page, true, { language });
  const state = {
    datasets: catalog.map(item => ({ ...item })),
    versions: new Map(catalog.map((item, i) => [item.id, i === 2 ? [] : [version(item.id, 1, i === 3 ? 0 : 12)]])),
    reads: [] as string[], writes: [] as string[], errors: [] as string[]
  };
  page.on("pageerror", error => state.errors.push(error.message));
  page.on("request", request => {
    if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method())) state.writes.push(`${request.method()} ${new URL(request.url()).pathname}`);
  });
  await page.route("**/api/v1/datasets", route => {
    if (route.request().method() !== "GET") return route.abort();
    return route.fulfill({ json: { items: state.datasets } });
  });
  await page.route("**/api/v1/datasets/*/versions**", route => {
    const url = new URL(route.request().url());
    state.reads.push(url.pathname + url.search);
    const id = url.pathname.split("/").at(-2)!;
    return route.fulfill({ json: { items: state.versions.get(id) ?? [] } });
  });
  return state;
}

const rows = (page: Page) => page.locator(".dataset-catalog .resource-data-table tbody tr");
const summaryRow = (page: Page, name: string) => rows(page).filter({ has: page.locator(".resource-cell-primary", { hasText: name }) });

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1280, 1440, 1920]) {
    test(`catalog layout and keyboard ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      if (width === 1280) await page.emulateMedia({ reducedMotion: "reduce" });
      const state = await setup(page, language);
      const en = language === "en";
      const labels = tableLabels[language];
      await page.goto("/datasets");
      const catalogRegion = page.getByRole("region", {
        name: en ? "Dataset catalog" : "数据集目录",
        exact: true
      });
      const pageHeading = page.getByRole("heading", {
        level: 1,
        name: en ? "Datasets and versions" : "数据集与版本",
        exact: true
      });
      const dataTable = page.locator(".dataset-catalog .resource-data-table");
      await expect(catalogRegion).toBeVisible();
      await expect(pageHeading).toBeVisible();
      await expect(catalogRegion.locator("h2")).toHaveCount(0);
      await expect(rows(page)).toHaveCount(4);
      await expect(summaryRow(page, "分类回归集").locator(".dataset-catalog-count")).toHaveText("12");
      const search = await searchTable(dataTable, labels, "  iNVOICE ");
      await expect(rows(page)).toHaveCount(1);
      await expect(rows(page).first()).toContainText("OCR Production");
      await expect(search).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(search).not.toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(search).toBeFocused();
      await fs.mkdir(evidence, { recursive: true });
      await page.screenshot({ path: `${evidence}/search-focus-${language}-${width}.png` });
      await clearTableSearch(dataTable, labels);
      await expect(rows(page)).toHaveCount(4);
      await page.locator(".dataset-catalog .resource-data-table").evaluate(async table => {
        await Promise.all(table.getAnimations({ subtree: true }).map(animation => animation.finished.catch(() => {})));
        table.removeAttribute("data-motion-enter");
        table.setAttribute("data-row-replays", "0");
        table.addEventListener("animationstart", event => {
          if ((event.target as HTMLElement).matches("tbody tr")) table.setAttribute("data-row-replays", String(Number(table.getAttribute("data-row-replays")) + 1));
        });
      });
      await page.locator(".dataset-catalog").evaluate(section => {
        section.setAttribute("data-row-replays", "0");
      });
      await expect(page.locator('[data-slot="table-head"] .help-tooltip-trigger')).toHaveCount(0);
      await openTableSearch(dataTable, labels);
      await expect(page.locator(".dataset-catalog")).toHaveAttribute("data-row-replays", "0");
      const style = await page.locator(".dataset-catalog").evaluate(section => {
        const heading = section.ownerDocument.querySelector("h1")!;
        const input = section.querySelector("input[type=search]")!;
        const th = section.querySelector("th.dataset-catalog-name")!;
        const td = section.querySelector("td.dataset-catalog-name")!;
        const css = (el: Element) => ({ size: parseFloat(getComputedStyle(el).fontSize), align: getComputedStyle(el).textAlign });
        const icon = section.querySelector('th button[aria-label^="Help"], th button[aria-label^="帮助"]')!.querySelector("svg")!;
        return {
          heading: css(heading), header: css(th), cell: css(td), searchWidth: input.closest('[data-slot="table-search"]')!.getBoundingClientRect().width,
          tableWidth: section.querySelector("table")!.getBoundingClientRect().width,
          headerHelpCount: section.querySelectorAll('[data-slot="table-head"] .help-tooltip-trigger').length,
          overflow: document.documentElement.scrollWidth > innerWidth,
          alignments: [...section.querySelectorAll("th,td")].map(el => ({
            align: getComputedStyle(el).textAlign,
            column: el.getAttribute("data-column-id"),
            tag: el.tagName
          })),
          namesUnclipped: [...section.querySelectorAll<HTMLElement>(".resource-cell-primary")].every(el => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1),
          animations: [...section.querySelectorAll("tbody tr")].map(el => getComputedStyle(el).animationName)
        };
      });
      expect(style.heading.size).toBeGreaterThan(style.cell.size);
      expect(style.header.size).toBeGreaterThanOrEqual(12);
      expect(style.header.size).toBeLessThanOrEqual(style.cell.size);
      expect(style.searchWidth).toBeLessThanOrEqual(380);
      expect(style.searchWidth).toBeLessThan(style.tableWidth * .6);
      expect(style.headerHelpCount).toBe(0);
      expect(
        style.alignments
          .filter(alignment => alignment.column !== null)
          .every(alignment => alignment.align !== "center"),
        JSON.stringify(style.alignments)
      ).toBe(true);
      expect(style.namesUnclipped).toBe(true);
      expect(style.overflow).toBe(false);
      if (width === 1280) expect(style.animations.every(name => name === "none")).toBe(true);
      expect(state.writes).toEqual([]);
      expect(state.errors).toEqual([]);
      await fs.writeFile(`${evidence}/layout-${language}-${width}.json`, JSON.stringify(style, null, 2));
    });
  }
}

test("maximum numeric version comes from all pages and is not a sum", async ({ page }) => {
  const state = await setup(page);
  await page.route("**/api/v1/datasets/data-1/versions**", route => {
    const last = new URL(route.request().url()).searchParams.get("cursor") === "second";
    state.reads.push(route.request().url());
    return route.fulfill({ json: last
      ? { items: [version("data-1", 12, 15), version("data-1", 3, 2)] }
      : { items: [version("data-1", 2, 4), version("data-1", 1, 7)], next_cursor: "second" } });
  });
  await page.goto("/datasets");
  await expect(summaryRow(page, "分类回归集").locator(".dataset-catalog-version")).toHaveText("v12");
  await expect(summaryRow(page, "分类回归集").locator(".dataset-catalog-count")).toHaveText("15");
  await expect(summaryRow(page, "尚未导入").locator(".dataset-catalog-version")).toHaveText("暂无版本");
  await expect(summaryRow(page, "尚未导入").locator(".dataset-catalog-count")).toHaveText("—");
  await expect(summaryRow(page, "零用例版本").locator(".dataset-catalog-count")).toHaveText("0");
  expect(state.reads.some(url => url.includes("cursor=second"))).toBe(true);
  expect(state.writes).toEqual([]);
  expect(state.errors).toEqual([]);
});

test("version loading, failure and retry are independent and use the library button", async ({ page }) => {
  const state = await setup(page);
  let release: () => void = () => {};
  let fail = true;
  let gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/v1/datasets/data-1/versions", async route => {
    await gate;
    return fail ? route.fulfill({ status: 503, json: { error: { message: "internal-password-do-not-show" } } })
      : route.fulfill({ json: { items: [version("data-1", 2, 0)] } });
  });
  await page.goto("/datasets");
  const row = summaryRow(page, "分类回归集");
  await expect(row.locator(".dataset-catalog-version")).toContainText("加载中");
  await expect(row.locator(".dataset-catalog-count")).toHaveText("—");
  await expect(summaryRow(page, "OCR Production").locator(".dataset-catalog-count")).toHaveText("12");
  await page.screenshot({ path: `${evidence}/metadata-loading.png` });
  release();
  const retry = row.getByRole("button", { name: "重试读取 分类回归集 的版本" });
  await expect(retry).toBeVisible();
  await expect(retry).toHaveAttribute("data-slot", "button-control");
  await expect(row).toContainText("加载失败");
  await expect(page.locator("body")).not.toContainText("internal-password");
  await retry.focus();
  await page.screenshot({ path: `${evidence}/metadata-error-focused.png` });
  fail = false;
  gate = new Promise<void>(resolve => { release = resolve; });
  await retry.click();
  await expect(retry).toBeDisabled();
  await expect(retry).toHaveAttribute("aria-busy", "true");
  await expect(retry.locator('[data-slot="button-loading-indicator"]')).toBeVisible();
  await expect(retry).toContainText("重试");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  release();
  await expect(row.locator(".dataset-catalog-version")).toHaveText("v2");
  await expect(row.locator(".dataset-catalog-count")).toHaveText("0");
  expect(page.url()).toMatch(/\/datasets$/);
  expect(state.writes).toEqual([]);
  expect(state.errors).toEqual([]);
});

test("selection and export survive search, empty results and editor navigation", async ({ page }) => {
  const state = await setup(page);
  const labels = tableLabels["zh-CN"];
  const dataTable = page.locator(".dataset-catalog .resource-data-table");
  await page.goto("/datasets");
  const row = summaryRow(page, "分类回归集");
  await row.getByRole("checkbox").focus();
  await page.keyboard.press("Space");
  await expect(row.getByRole("checkbox")).toBeChecked();
  let search = await searchTable(dataTable, labels, "invoice");
  await expect(page.getByText("已选择 1 项", { exact: true })).toBeVisible();
  await summaryRow(page, "OCR Production").getByRole("checkbox").focus();
  await page.keyboard.press("Space");
  await expect(page.getByText("已选择 2 项", { exact: true })).toBeVisible();
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "导出选中", exact: true }).click();
  const download = await downloading;
  const saved = `${evidence}/mock-selected-datasets.json`;
  await download.saveAs(saved);
  expect(JSON.parse(await fs.readFile(saved, "utf8")).map((item: { id: string }) => item.id)).toEqual(["data-1", "data-2"]);
  await search.fill("xxx-no-matches");
  await search.press("Enter");
  await expect(page.getByText("没有匹配的数据集", { exact: true })).toBeVisible();
  await clearTableConditions(dataTable, labels);
  search = await searchTable(dataTable, labels, "invoice");
  const open = summaryRow(page, "OCR Production").getByRole("button", { name: /编辑 OCR Production/ });
  await open.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/datasets\/data-2$/);
  const editor = routedEditor(page);
  await expect(editor.getByRole("heading", { name: "编辑数据集", exact: true })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(editor.getByRole("button", { name: "保存数据集", exact: true })).toBeDisabled();
  await routedCatalogLink(page, "datasets").click();
  await expect(page).toHaveURL(/\/datasets$/);
  await expect(rows(page)).toHaveCount(1);
  const restoredSearch = await openTableSearch(dataTable, labels);
  await expect(restoredSearch).toHaveValue("invoice");
  await expect(page.getByText("已选择 2 项", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "清除选择" }).click();
  await expect(page.locator(".selection-bar")).toHaveCount(0);
  expect(state.writes).toEqual([]);
  expect(state.errors).toEqual([]);
});

test("an empty catalog differs from filtered empty results", async ({ page }) => {
  const state = await setup(page);
  state.datasets = [];
  await page.goto("/datasets");
  await expect(page.getByText("还没有数据集", { exact: true })).toBeVisible();
  await expect(page.locator(".dataset-catalog .resource-data-table")).toHaveCount(0);
  await expect(page.getByText("还没有数据集", { exact: true })).toBeVisible();
  await expect(page.getByText("没有匹配的数据集", { exact: true })).toHaveCount(0);
  expect(state.writes).toEqual([]);
});

test("search typing reuses cached queries and a late response cannot change row identity", async ({ page }) => {
  const state = await setup(page);
  let release: () => void = () => {};
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/v1/datasets/data-1/versions", async route => {
    state.reads.push("delayed"); await gate;
    return route.fulfill({ json: { items: [version("data-1", 9, 900)] } });
  });
  await page.goto("/datasets");
  await expect(rows(page)).toHaveCount(4);
  await expect(summaryRow(page, "零用例版本").locator(".dataset-catalog-count")).toHaveText("0");
  const reads = state.reads.length;
  const dataTable = page.locator(".dataset-catalog .resource-data-table");
  const search = await searchTable(dataTable, tableLabels["zh-CN"], "invoice");
  release();
  await expect(summaryRow(page, "OCR Production").locator(".dataset-catalog-count")).toHaveText("12");
  await search.fill("xxx");
  await search.press("Enter");
  await search.fill("");
  await search.press("Enter");
  await expect(summaryRow(page, "分类回归集").locator(".dataset-catalog-count")).toHaveText("900");
  expect(state.reads.length).toBe(reads);
  expect(state.writes).toEqual([]);
  expect(state.errors).toEqual([]);
});

test("mock creation refreshes catalog summaries without a page reload", async ({ page }) => {
  const state = await setup(page);
  await page.route("**/api/v1/datasets", async route => {
    if (route.request().method() === "POST") {
      const item = { id: "new-data", ...route.request().postDataJSON(), created_at: created };
      state.datasets.push(item);
      state.versions.set(item.id, []);
      return route.fulfill({ status: 201, json: item });
    }
    return route.fulfill({ json: { items: state.datasets } });
  });
  await page.goto("/datasets");
  await page.getByRole("button", { name: "新建数据集", exact: true }).click();
  const editor = routedEditor(page);
  await editor.getByRole("textbox", { name: "名称", exact: true }).fill("新建回归数据集");
  await editor.getByRole("button", { name: "创建数据集", exact: true }).click();
  await expect(page).toHaveURL(/\/datasets\/new-data$/);
  await expect(editor.getByRole("textbox", { name: "名称", exact: true })).toHaveValue("新建回归数据集");
  await expect(editor.getByRole("button", { name: "保存数据集", exact: true })).toBeDisabled();
  await editor.getByRole("button", { name: "取消", exact: true }).click();
  await expect(page).toHaveURL(/\/datasets$/);
  await expect(summaryRow(page, "新建回归数据集").locator(".dataset-catalog-version")).toHaveText("暂无版本");
  expect(state.writes).toEqual(["POST /api/v1/datasets"]);
  expect(state.errors).toEqual([]);
});

test("mock save updates the searchable dataset and preserves the version summary", async ({ page }) => {
  const state = await setup(page);
  await page.route("**/api/v1/datasets/data-1", route => {
    const next = { ...state.datasets[0], ...route.request().postDataJSON() };
    state.datasets[0] = next;
    return route.fulfill({ json: next });
  });
  await page.goto("/datasets");
  await summaryRow(page, "分类回归集").locator(".resource-name-button").click();
  const editor = routedEditor(page);
  await editor.getByRole("textbox", { name: "名称", exact: true }).fill("已保存检索名称");
  await editor.getByRole("button", { name: "保存数据集", exact: true }).click();
  await expect(editor.getByRole("button", { name: "保存数据集", exact: true })).toBeDisabled();
  await editor.getByRole("button", { name: "取消", exact: true }).click();
  await expect(page).toHaveURL(/\/datasets$/);
  await searchTable(
    page.locator(".dataset-catalog .resource-data-table"),
    tableLabels["zh-CN"],
    "已保存"
  );
  await expect(summaryRow(page, "已保存检索名称").locator(".dataset-catalog-version")).toHaveText("v1");
  expect(state.writes).toEqual(["PUT /api/v1/datasets/data-1"]);
  expect(state.errors).toEqual([]);
});

test("mock import invalidates the catalog and shows the newly confirmed version only", async ({ page }) => {
  const state = await setup(page);
  const schema = { id_field: "id", fields: [{ name: "text", type: "string", nullable: false, distinct: 1 }], confirmed: false };
  await page.route("**/api/v1/datasets/data-1/imports", route => route.fulfill({ json: {
    id: "import-test", dataset_id: "data-1", status: "preview", format: "csv", filename: "review.csv", artifact_id: "mock", schema,
    case_count: 1, errors: [], preview: [{ id: "one", text: "hello" }], created_at: created
  } }));
  await page.route("**/api/v1/import-sessions/import-test/confirm", route => {
    const next = version("data-1", 2, 1);
    state.versions.set("data-1", [...state.versions.get("data-1")!, next]);
    return route.fulfill({ json: next });
  });
  await page.goto("/datasets");
  await expect(summaryRow(page, "分类回归集").locator(".dataset-catalog-count")).toHaveText("12");
  await summaryRow(page, "分类回归集").locator(".resource-name-button").click();
  const editor = routedEditor(page);
  await editor.getByRole("tab", { name: "数据版本", exact: true }).click();
  await editor.locator('[data-slot="file-upload-input"]').setInputFiles({ name: "review.csv", mimeType: "text/csv", buffer: Buffer.from("id,text\none,hello\n") });
  await editor.getByRole("button", { name: "上传并预览", exact: true }).click();
  await editor.getByRole("button", { name: "确认并生成版本", exact: true }).click();
  await expect(editor.locator('[data-slot="description-list"]')).toContainText("v2");
  await routedCatalogLink(page, "datasets").click();
  await expect(page).toHaveURL(/\/datasets$/);
  await expect(summaryRow(page, "分类回归集").locator(".dataset-catalog-version")).toHaveText("v2");
  await expect(summaryRow(page, "分类回归集").locator(".dataset-catalog-count")).toHaveText("1");
  expect(state.writes).toEqual(["POST /api/v1/datasets/data-1/imports", "POST /api/v1/import-sessions/import-test/confirm"]);
  expect(state.errors).toEqual([]);
});
