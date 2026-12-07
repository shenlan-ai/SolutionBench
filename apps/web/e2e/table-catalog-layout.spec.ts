import fs from "node:fs/promises";
import path from "node:path";

import { expect, test, type Page } from "@playwright/test";

import { mockSchedulesAndRunCatalog } from "./fixtures";

const evidenceDirectory = path.resolve(
  process.cwd(),
  "../../acceptance/evidence/assets/sync-latest-sltable-native-search"
);

const catalogs = [
  { path: "/tasks", region: "数据契约", title: "数据契约", titleEn: "Data contract" },
  { path: "/solution-templates", region: "模板目录", title: "模板目录", titleEn: "Template catalog" },
  { path: "/evaluation-templates", region: "评测方法", title: "评测方法", titleEn: "Evaluation method" },
  { path: "/datasets", region: "数据集目录", title: "数据集目录", titleEn: "Dataset catalog" },
  { path: "/solutions", region: "实例目录", title: "实例目录", titleEn: "Instance catalog" },
  { path: "/plans", region: "实验计划", title: "实验计划", titleEn: "Experiment plans" },
  { path: "/runs", region: "运行记录", title: "运行记录", titleEn: "Run records" },
  { path: "/schedules", region: "调度目录", title: "调度目录", titleEn: "Schedule catalog" }
] as const;

const viewports = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
] as const;

for (const viewport of viewports) {
  test(`primary catalogs use the full native table workspace ${viewport.width}x${viewport.height}`, async ({
    page
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    await mockSchedulesAndRunCatalog(page, "zh-CN");
    await inspectCatalogs(page, viewport, "zh-CN");
  });
}

test("primary catalogs use the full native table workspace in English", async ({
  page
}) => {
  test.setTimeout(120_000);
  const viewport = { width: 1440, height: 900 };
  await page.setViewportSize(viewport);
  await mockSchedulesAndRunCatalog(page, "en");
  await inspectCatalogs(page, viewport, "en");
});

async function inspectCatalogs(
  page: Page,
  viewport: { readonly width: number; readonly height: number },
  language: "zh-CN" | "en"
) {
  const observations = [];

  for (const catalog of catalogs) {
    await page.goto(catalog.path);
    const expectedTitle =
      language === "zh-CN" ? catalog.region : catalog.titleEn;
    const region = page.locator(".table-catalog");
    const tableRegion = page.getByRole("region", {
      name: expectedTitle,
      exact: true
    });
    const table = region.locator(":scope > .resource-data-table");

    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(region).toHaveCount(1);
    await expect(region).toHaveAttribute("data-catalog-label", expectedTitle);
    await expect(tableRegion).toHaveCount(1);
    await expect(tableRegion).toBeVisible();
    await expect(table).toHaveCount(1);
    await expect(region.locator(".workbench-section")).toHaveCount(0);
    await expect(region.locator(".resource-table-shell")).toHaveCount(0);
    await expect(region.locator("h2")).toHaveCount(0);
    await expect(table.locator('[data-slot="table-caption"]')).toHaveText(expectedTitle);
    await expect(table.locator('[data-slot="table-toolbar"]')).toBeVisible();
    await expect(table.locator('[data-slot="search-field-trigger"]')).toBeVisible();
    await expect(table.locator('[data-slot="table-sort"]').first()).toBeVisible();
    await expect(table.locator('[data-slot="table-head"] .help-tooltip-trigger')).toHaveCount(0);

    const rowLayout = await table.evaluate((element) => {
      const cells = Array.from(
        element.querySelectorAll<HTMLElement>(
          'tbody td, tbody [data-slot="table-cell"]'
        )
      );
      const rows = Array.from(element.querySelectorAll<HTMLElement>("tbody tr"));
      const columnHeaders = Array.from(
        element.querySelectorAll<HTMLElement>('thead th[data-column-id]')
      );
      const allHeaders = Array.from(
        element.querySelectorAll<HTMLElement>("thead th")
      );
      const dataCells = cells.filter(cell => cell.dataset.columnId);
      const textLineCount = (cell: HTMLElement) => {
        const range = document.createRange();
        range.selectNodeContents(cell);
        const rects = Array.from(range.getClientRects())
          .filter(rect => rect.width > 1 && rect.height > 1)
          .sort((left, right) => left.top - right.top);
        const bands: Array<{ top: number; bottom: number }> = [];
        for (const rect of rects) {
          const band = bands.find(
            candidate => rect.top < candidate.bottom && rect.bottom > candidate.top
          );
          if (band) {
            band.top = Math.min(band.top, rect.top);
            band.bottom = Math.max(band.bottom, rect.bottom);
          } else {
            bands.push({ top: rect.top, bottom: rect.bottom });
          }
        }
        return bands.length;
      };
      const lineCounts = cells.map(textLineCount);
      const worstIndex = lineCounts.indexOf(Math.max(0, ...lineCounts));
      const worstRange = document.createRange();
      if (cells[worstIndex]) worstRange.selectNodeContents(cells[worstIndex]);
      return {
        cells: cells.length,
        headerIntegrity: {
          bodyCellCount: rows[0]?.querySelectorAll("td").length ?? 0,
          headerCount: allHeaders.length,
          invalidHeaders: allHeaders
            .map((header, index) => ({
              index,
              text: header.textContent?.trim() ?? "",
              checkboxLabel: header
                .querySelector<HTMLInputElement>('input[type="checkbox"]')
                ?.getAttribute("aria-label") ?? ""
            }))
            .filter(header => !header.text && !header.checkboxLabel)
            .map(header => header.index)
        },
        maxRowHeight: Math.max(
          0,
          ...rows.map(row => row.getBoundingClientRect().height)
        ),
        maxTextLines: Math.max(0, ...lineCounts),
        nonNowrapCells: cells.filter(
          cell => getComputedStyle(cell).whiteSpace !== "nowrap"
        ).length,
        alignment: {
          headers: columnHeaders.map(header => header.dataset.align ?? ""),
          cells: dataCells.map(cell => cell.dataset.align ?? "")
        },
        worstCell: cells[worstIndex]?.outerHTML.slice(0, 800) ?? "",
        worstRects: cells[worstIndex]
          ? Array.from(worstRange.getClientRects())
              .filter(rect => rect.width > 1 && rect.height > 1)
              .map(rect => ({ height: Math.round(rect.height), left: Math.round(rect.left), top: Math.round(rect.top), width: Math.round(rect.width) }))
          : [],
        worstText: cells[worstIndex]?.textContent?.trim().slice(0, 200) ?? ""
      };
    });

    expect(rowLayout.cells, catalog.path).toBeGreaterThan(0);
    expect(rowLayout.headerIntegrity.headerCount, catalog.path).toBeGreaterThan(0);
    expect(rowLayout.headerIntegrity.headerCount, catalog.path).toBe(
      rowLayout.headerIntegrity.bodyCellCount
    );
    expect(rowLayout.headerIntegrity.invalidHeaders, catalog.path).toEqual([]);
    expect(rowLayout.nonNowrapCells, catalog.path).toBe(0);
    expect(rowLayout.maxTextLines, `${catalog.path} ${JSON.stringify(rowLayout.worstRects)} ${rowLayout.worstCell}`).toBeLessThanOrEqual(1);
    expect(rowLayout.maxRowHeight, catalog.path).toBeLessThanOrEqual(72);
    expect(rowLayout.alignment.headers.length, catalog.path).toBeGreaterThan(0);
    expect(
      rowLayout.alignment.headers.every(align => align === "center"),
      `${catalog.path} headers ${rowLayout.alignment.headers.join(",")}`
    ).toBe(true);
    expect(rowLayout.alignment.cells.length, catalog.path).toBeGreaterThan(0);
    expect(
      rowLayout.alignment.cells.every(align => align === "center"),
      `${catalog.path} cells ${rowLayout.alignment.cells.join(",")}`
    ).toBe(true);

    if (catalog.path !== "/datasets") {
      await expect(table.locator('[data-slot="table-filter-trigger"]')).toBeVisible();
    }

    const geometry = await region.evaluate((element) => {
      const tableElement = element.querySelector<HTMLElement>(
        ":scope > .resource-data-table"
      );
      if (!tableElement) throw new Error("Direct native table is unavailable");
      const regionRect = element.getBoundingClientRect();
      const tableRect = tableElement.getBoundingClientRect();
      const regionStyle = getComputedStyle(element);
      const tableStyle = getComputedStyle(tableElement);
      const rect = (value: DOMRect) => ({
        height: value.height,
        width: value.width,
        x: value.x,
        y: value.y
      });

      return {
        documentOverflow:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
        region: {
          ...rect(regionRect),
          backgroundColor: regionStyle.backgroundColor,
          borderWidth: parseFloat(regionStyle.borderTopWidth),
          boxShadow: regionStyle.boxShadow
        },
        table: {
          ...rect(tableRect),
          backgroundColor: tableStyle.backgroundColor,
          borderStyle: tableStyle.borderTopStyle,
          borderWidth: parseFloat(tableStyle.borderTopWidth),
          borderRadius: parseFloat(tableStyle.borderTopLeftRadius),
          boxShadow: tableStyle.boxShadow,
          overflow: tableStyle.overflow
        }
      };
    });

    expect(geometry.region.backgroundColor, catalog.path).toBe(
      "rgba(0, 0, 0, 0)"
    );
    expect(geometry.region.borderWidth, catalog.path).toBe(0);
    expect(geometry.region.boxShadow, catalog.path).toBe("none");
    expect(geometry.table.borderStyle, catalog.path).not.toBe("none");
    expect(geometry.table.borderWidth, catalog.path).toBeGreaterThan(0);
    expect(geometry.table.borderRadius, catalog.path).toBeGreaterThanOrEqual(8);
    expect(geometry.table.borderRadius, catalog.path).toBeLessThanOrEqual(12);
    expect(geometry.table.boxShadow, catalog.path).not.toBe("none");
    expect(geometry.table.overflow, catalog.path).toBe("hidden");
    expect(geometry.documentOverflow, catalog.path).toBeLessThanOrEqual(0);
    for (const key of ["height", "width", "x", "y"] as const) {
      expect(
        Math.abs(geometry.region[key] - geometry.table[key]),
        `${catalog.path} ${key}`
      ).toBeLessThanOrEqual(1);
    }

    observations.push({
      path: catalog.path,
      ...geometry,
      singleLine: {
        cells: rowLayout.cells,
        maxRowHeight: rowLayout.maxRowHeight,
        maxTextLines: rowLayout.maxTextLines,
        nonNowrapCells: rowLayout.nonNowrapCells
      },
      headerIntegrity: rowLayout.headerIntegrity,
      alignment: rowLayout.alignment
    });

    if (evidenceEnabled() && language === "zh-CN") {
      await fs.mkdir(evidenceDirectory, { recursive: true });
      await page.screenshot({
        path: path.join(
          evidenceDirectory,
          `table-catalog-${catalog.path.slice(1)}-${viewport.width}x${viewport.height}.png`
        ),
        fullPage: true
      });
    }
  }

  if (evidenceEnabled()) {
    await fs.mkdir(evidenceDirectory, { recursive: true });
    await fs.writeFile(
      path.join(
        evidenceDirectory,
        `table-catalog-layout-${language}-${viewport.width}x${viewport.height}.json`
      ),
      `${JSON.stringify(
        {
          browser: "Chromium",
          catalogs: observations,
          language,
          viewport
        },
        null,
        2
      )}\n`
    );
  }
}

function evidenceEnabled() {
  return process.env.TABLE_CATALOG_LAYOUT_EVIDENCE === "1";
}
