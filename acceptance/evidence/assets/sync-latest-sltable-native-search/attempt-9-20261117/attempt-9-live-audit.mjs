import { createRequire } from "node:module";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(
  "file:///D:/MyProject/shenlan-ai/SolutionBench/apps/web/package.json"
);
const { chromium } = require("@playwright/test");

const evidenceDirectory = path.dirname(fileURLToPath(import.meta.url));
const webBaseURL = "http://127.0.0.1:5173";
const apiBaseURL = "http://127.0.0.1:8080/api/v1";
const viewports = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
];

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: viewports[1],
  locale: "zh-CN",
  colorScheme: "light"
});
await context.addInitScript(() => {
  localStorage.setItem("solutionbench.language", "zh-CN");
});

const page = await context.newPage();
const consoleErrors = [];
const pageErrors = [];
const failedRequests = [];
page.on("console", message => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", error => pageErrors.push(error.message));
page.on("requestfailed", request => {
  failedRequests.push({
    failure: request.failure()?.errorText ?? null,
    method: request.method(),
    resourceType: request.resourceType(),
    url: request.url()
  });
});

const report = {
  apiBaseURL,
  browser: await browser.version(),
  evidenceDirectory: "acceptance/evidence/assets/sync-latest-sltable-native-search/attempt-9-20261117",
  generatedAt: new Date().toISOString(),
  viewportMatrix: viewports,
  webBaseURL
};

try {
  report.viewportAudits = [];
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await gotoAndSettle(page, "/tasks", ".resource-data-table");

    const baseline = await inspectTablePage(page);
    const performanceTrials = [];
    for (let trial = 1; trial <= 3; trial += 1) {
      performanceTrials.push(await measureSearchDisclosure(page, trial));
    }

    report.viewportAudits.push({
      baseline,
      performanceTrials,
      viewport
    });

    await screenshot(page, `tasks-native-collapsed-${viewport.width}x${viewport.height}.png`);
  }

  await page.setViewportSize(viewports[1]);
  await gotoAndSettle(page, "/tasks", ".resource-data-table");
  report.tasksNativeInteractions = await inspectNativeInteractions(page);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoAndSettle(page, "/tasks", ".resource-data-table");
  report.reducedMotion = await inspectReducedMotion(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });

  const datasets = await fetchJSON(`${apiBaseURL}/datasets?page=1&page_size=1`);
  const datasetID = datasets.items?.[0]?.id;
  if (datasetID) {
    await gotoAndSettle(page, `/datasets/${encodeURIComponent(datasetID)}`, "[role=dialog]");
    report.datasetEditor = await inspectEditorSurface(page, "dataset");
    await screenshot(page, "dataset-editor-native-tables-1440x900.png");
  }

  const tasks = await fetchJSON(`${apiBaseURL}/tasks?page=1&page_size=1`);
  const taskID = tasks.items?.[0]?.id;
  if (taskID) {
    await gotoAndSettle(page, `/tasks/${encodeURIComponent(taskID)}`, "[role=dialog]");
    report.taskEditor = await inspectEditorSurface(page, "task");
    await screenshot(page, "task-editor-native-controls-1440x900.png");

    const inlineEditButton = page
      .locator("[role=dialog] [data-slot=inline-edit] button")
      .first();
    if (await inlineEditButton.isVisible().catch(() => false)) {
      await inlineEditButton.click();
      await page.waitForTimeout(220);
      report.taskEditor.inlineEditActive = await page
        .locator("[role=dialog] [data-slot=inline-edit]")
        .first()
        .evaluate(element => ({
          activeElementTag: document.activeElement?.tagName ?? null,
          inputCount: element.querySelectorAll("input").length,
          state: element.getAttribute("data-state")
        }));
      await screenshot(page, "task-editor-inline-edit-1440x900.png");
      await page.keyboard.press("Escape");
    }
  }

  await gotoAndSettle(page, "/schedules", ".page-header");
  const createSchedule = page
    .getByRole("button", { name: "\u65b0\u5efa\u5b9a\u65f6\u4efb\u52a1", exact: true })
    .first();
  if (await createSchedule.isVisible().catch(() => false)) {
    await createSchedule.click();
    await page.locator("[role=dialog]").waitFor({ state: "visible" });
    await settleAnimations(page);
    report.scheduleEditor = await inspectScheduleSurface(page);
    await screenshot(page, "schedule-native-form-1440x900.png");

    const dateTrigger = page
      .locator("[role=dialog] [data-slot=date-picker-trigger]")
      .first();
    if (await dateTrigger.isVisible().catch(() => false)) {
      await dateTrigger.click();
      await page.waitForTimeout(220);
      report.scheduleEditor.datePicker = await inspectDatePicker(page);
      await screenshot(page, "schedule-native-date-picker-1440x900.png");
    }
  }

  report.runtimeErrors = {
    consoleErrors,
    failedRequests,
    pageErrors
  };

  await fs.writeFile(
    path.join(evidenceDirectory, "attempt-9-live-audit.json"),
    `${JSON.stringify(report, null, 2)}\n`,
    "utf8"
  );
} finally {
  await context.close();
  await browser.close();
}

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

async function gotoAndSettle(page, route, selector) {
  await page.goto(`${webBaseURL}${route}`, {
    waitUntil: "domcontentloaded",
    timeout: 30_000
  });
  await page.locator(selector).first().waitFor({ state: "visible", timeout: 30_000 });
  await page.waitForTimeout(650);
  await settleAnimations(page);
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

async function screenshot(page, name) {
  await settleAnimations(page);
  await page.screenshot({
    path: path.join(evidenceDirectory, name),
    fullPage: true
  });
}

async function inspectTablePage(page) {
  return page.evaluate(() => {
    const table = document.querySelector(".resource-data-table");
    if (!(table instanceof HTMLElement)) throw new Error("Native table is unavailable");

    const region = document.querySelector(".table-catalog");
    const rect = element => {
      const box = element.getBoundingClientRect();
      return {
        bottom: box.bottom,
        height: box.height,
        left: box.left,
        right: box.right,
        top: box.top,
        width: box.width
      };
    };
    const visible = element => {
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return box.width > 1 && box.height > 1 && style.visibility !== "hidden";
    };
    const searchRoot = table.querySelector('[data-slot="table-search"]');
    const searchTrigger = table.querySelector('[data-slot="search-field-trigger"]');
    const tableStyle = getComputedStyle(table);
    const regionStyle = region ? getComputedStyle(region) : null;
    const searchStyle = searchRoot ? getComputedStyle(searchRoot) : null;

    return {
      checkboxIndicators: table.querySelectorAll(
        '[data-slot="checkbox-indicator"]'
      ).length,
      checkboxRoots: table.querySelectorAll('[data-slot="checkbox"]').length,
      documentGeometry: {
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth
      },
      filterBarCount: document.querySelectorAll('[data-slot="filter-bar"]').length,
      h1VisibleCount: Array.from(document.querySelectorAll("h1")).filter(visible).length,
      legacySearchSlots: table.querySelectorAll(
        [
          '[data-slot="table-search-form"]',
          '[data-slot="table-search-trigger"]',
          '[data-slot="table-search-submit"]',
          '[data-slot="table-search-clear"]'
        ].join(",")
      ).length,
      region: region
        ? {
            ...rect(region),
            backgroundColor: regionStyle?.backgroundColor,
            borderWidth: parseFloat(regionStyle?.borderTopWidth ?? "0"),
            boxShadow: regionStyle?.boxShadow,
            visibleH2Count: Array.from(region.querySelectorAll("h2")).filter(visible).length
          }
        : null,
      search: {
        centerDelta:
          searchRoot && searchTrigger
            ? {
                x:
                  Math.abs(
                    searchRoot.getBoundingClientRect().left +
                      searchRoot.getBoundingClientRect().width / 2 -
                      (searchTrigger.getBoundingClientRect().left +
                        searchTrigger.getBoundingClientRect().width / 2)
                  ),
                y:
                  Math.abs(
                    searchRoot.getBoundingClientRect().top +
                      searchRoot.getBoundingClientRect().height / 2 -
                      (searchTrigger.getBoundingClientRect().top +
                        searchTrigger.getBoundingClientRect().height / 2)
                  )
              }
            : null,
        rootCount: table.querySelectorAll('[data-slot="table-search"]').length,
        state: searchRoot?.getAttribute("data-state") ?? null,
        style: searchStyle
          ? {
              backgroundColor: searchStyle.backgroundColor,
              borderStyle: searchStyle.borderTopStyle,
              borderWidth: parseFloat(searchStyle.borderTopWidth),
              boxShadow: searchStyle.boxShadow,
              outlineStyle: searchStyle.outlineStyle
            }
          : null,
        triggerCount: table.querySelectorAll('[data-slot="search-field-trigger"]').length
      },
      sort: Array.from(table.querySelectorAll('[data-slot="table-sort"]')).map(element => {
        const label = element.querySelector(
          ':scope > [data-slot="motion-content"] > [data-slot="button-control"] > [data-slot="button-label"]'
        );
        const icon = label?.querySelector("svg");
        const textRects = [];
        if (label) {
          for (const node of label.childNodes) {
            if (node === icon || (node instanceof Element && node.contains(icon))) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            const textRect = range.getBoundingClientRect();
            if (textRect.width > 0 && textRect.height > 0) textRects.push(textRect);
          }
        }
        const textRect =
          textRects.length > 0
            ? textRects.reduce((result, current) => {
                const left = Math.min(result.left, current.left);
                const top = Math.min(result.top, current.top);
                const right = Math.max(result.right, current.right);
                const bottom = Math.max(result.bottom, current.bottom);
                return new DOMRect(left, top, right - left, bottom - top);
              })
            : null;
        const labelStyle = label ? getComputedStyle(label) : null;
        const iconRect = icon?.getBoundingClientRect() ?? null;
        const sortStyle = getComputedStyle(element);
        return {
          ariaSort: element.closest("th")?.getAttribute("aria-sort") ?? null,
          iconCenterY:
            iconRect ? iconRect.top + iconRect.height / 2 : null,
          iconLeft: iconRect?.left ?? null,
          labelDisplay: labelStyle?.display ?? null,
          labelGap: labelStyle ? parseFloat(labelStyle.gap) : null,
          svgCount: label?.querySelectorAll("svg").length ?? 0,
          surface: {
            backgroundColor: sortStyle.backgroundColor,
            borderRadius: parseFloat(sortStyle.borderTopLeftRadius),
            borderStyle: sortStyle.borderTopStyle,
            borderWidth: parseFloat(sortStyle.borderTopWidth),
            color: sortStyle.color
          },
          textCenterY: textRect ? textRect.top + textRect.height / 2 : null,
          textRight: textRect?.right ?? null
        };
      }),
      table: {
        ...rect(table),
        ...{
          backgroundColor: tableStyle.backgroundColor,
          borderStyle: tableStyle.borderTopStyle,
          borderWidth: parseFloat(tableStyle.borderTopWidth),
          borderRadius: parseFloat(tableStyle.borderTopLeftRadius),
          boxShadow: tableStyle.boxShadow,
          overflow: tableStyle.overflow
        }
      },
      tableSortCount: table.querySelectorAll('[data-slot="table-sort"]').length,
      toolbarCount: table.querySelectorAll('[data-slot="table-toolbar"]').length
    };
  });
}

async function measureSearchDisclosure(page, trial) {
  const table = page.locator(".resource-data-table");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(120);
  await table.locator('[data-slot="search-field-trigger"]').scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    window.__attempt9LongTasks = [];
    window.__attempt9LayoutShifts = [];
    new PerformanceObserver(list => {
      window.__attempt9LongTasks.push(...list.getEntries().map(entry => entry.duration));
    }).observe({ type: "longtask", buffered: false });
    new PerformanceObserver(list => {
      window.__attempt9LayoutShifts.push(...list.getEntries().map(entry => entry.value));
    }).observe({ type: "layout-shift", buffered: false });
  });

  const trigger = table.locator('[data-slot="search-field-trigger"]');
  const box = await trigger.boundingBox();
  if (!box) throw new Error("Search trigger bounds unavailable");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const input = table.locator(
    '[data-slot="table-search"] input[data-slot="input-control"]'
  );
  await input.waitFor({ state: "visible" });
  await page.waitForTimeout(500);

  const result = await page.evaluate(() => {
    const longTasks = window.__attempt9LongTasks ?? [];
    const layoutShifts = window.__attempt9LayoutShifts ?? [];
    const searchRoot = document.querySelector('[data-slot="table-search"]');
    const style = searchRoot ? getComputedStyle(searchRoot) : null;
    return {
      cls: Number(layoutShifts.reduce((sum, value) => sum + value, 0).toFixed(6)),
      inputFocused:
        document.activeElement instanceof HTMLInputElement &&
        document.activeElement.matches(
          '[data-slot="table-search"] input[data-slot="input-control"]'
        ),
      longTasks: longTasks.map(duration => Number(duration.toFixed(2))),
      maxLongTaskMs: Number(Math.max(0, ...longTasks).toFixed(2)),
      overBudgetLongTaskCount: longTasks.filter(duration => duration > 50).length,
      transitionDuration: style?.transitionDuration ?? null,
      transitionProperty: style?.transitionProperty ?? null
    };
  });
  await page.keyboard.press("Escape");
  return { ...result, trial };
}

async function inspectNativeInteractions(page) {
  const table = page.locator(".resource-data-table");
  const trigger = table.locator('[data-slot="search-field-trigger"]');
  await trigger.click();
  const input = table.locator(
    '[data-slot="table-search"] input[data-slot="input-control"]'
  );
  await input.waitFor({ state: "visible" });
  await input.click();
  await page.waitForTimeout(180);

  const pointerFocus = await inspectSearchFocus(table);
  await screenshot(page, "tasks-native-search-expanded-1440x900.png");

  await page.keyboard.press("Escape");
  await trigger.focus();
  await page.keyboard.press("Enter");
  await input.waitFor({ state: "visible" });
  await page.waitForTimeout(180);
  const keyboardFocus = await inspectSearchFocus(table);
  await screenshot(page, "tasks-native-search-keyboard-focus-1440x900.png");

  await input.fill("zzzz-no-matching-task-attempt-9");
  await input.press("Enter");
  await table.locator('[data-slot="table-no-results"]').waitFor({ state: "visible" });
  await screenshot(page, "tasks-native-search-no-results-1440x900.png");

  const clear = table.locator('[data-slot="search-field-clear"]');
  if (await clear.isVisible().catch(() => false)) await clear.click();
  await page.keyboard.press("Escape");

  const sort = table.locator('[data-slot="table-sort"]').first();
  const sortHeader = sort.locator("xpath=ancestor::th");
  const sortBefore = await sortHeader.getAttribute("aria-sort");
  await sort.click();
  const sortAfter = await sortHeader.getAttribute("aria-sort");
  await page.mouse.move(4, 4);
  await screenshot(page, "tasks-native-sort-1440x900.png");

  const filterTrigger = table.locator('[data-slot="table-filter-trigger"]');
  await filterTrigger.click();
  const filterDialog = page.locator('[role="dialog"]:has([data-slot="filter-bar"])');
  await filterDialog.waitFor({ state: "visible" });
  const filterDisabled = await inspectFilterBar(filterDialog);
  await screenshot(page, "tasks-native-filter-disabled-1440x900.png");

  await filterDialog
    .locator('[data-slot="filter-field"] [data-slot="select-trigger"]')
    .click();
  const firstOption = page.getByRole("option").first();
  await firstOption.waitFor({ state: "visible" });
  await firstOption.click();
  await page.waitForTimeout(180);
  const filterEditing = await inspectFilterBar(filterDialog);
  await screenshot(page, "tasks-native-filter-editing-1440x900.png");
  await page.keyboard.press("Escape");
  if (await filterDialog.isVisible().catch(() => false)) {
    await page.keyboard.press("Escape");
  }
  await filterDialog.waitFor({ state: "hidden" });

  const row = table.locator("tbody tr").first();
  const rowCheckbox = row.locator('input[type="checkbox"]');
  const rowCheckboxControl = row.locator('[data-slot="checkbox-control"]');
  if (await rowCheckbox.isVisible().catch(() => false)) {
    await rowCheckboxControl.click();
    await page.mouse.move(4, 4);
    await page.waitForTimeout(180);
    await screenshot(page, "tasks-native-row-selected-1440x900.png");
    await rowCheckboxControl.click();
  }

  const collapseButton = page
    .getByRole("button", { name: /收起侧边栏|收起导航|Collapse sidebar/ })
    .first();
  let sidebar = null;
  if (await collapseButton.isVisible().catch(() => false)) {
    const before = await inspectSidebar(page);
    await collapseButton.click();
    await page.waitForTimeout(260);
    const after = await inspectSidebar(page);
    await screenshot(page, "sidebar-collapsed-1440x900.png");
    const expandButton = page
      .getByRole("button", { name: /展开侧边栏|展开导航|Expand sidebar/ })
      .first();
    if (await expandButton.isVisible().catch(() => false)) {
      await expandButton.focus();
      sidebar = {
        after,
        before,
        keyboardFocus: await inspectElement(collapseOrExpandFocused(expandButton))
      };
      await expandButton.click();
    }
  }

  return {
    filter: {
      disabled: filterDisabled,
      editing: filterEditing
    },
    keyboardFocus,
    pointerFocus,
    rowSelection: await table
      .locator('[data-slot="checkbox"]')
      .first()
      .evaluate(element => {
        const control = element.querySelector('[data-slot="checkbox-control"]');
        const indicator = control?.querySelector('[data-slot="checkbox-indicator"]');
        const controlStyle = control ? getComputedStyle(control) : null;
        return {
          indicatorCount: control?.querySelectorAll('[data-slot="checkbox-indicator"]').length ?? 0,
          indicatorHeight: indicator?.getBoundingClientRect().height ?? null,
          indicatorWidth: indicator?.getBoundingClientRect().width ?? null,
          wrapperBackgroundColor: controlStyle?.backgroundColor ?? null,
          wrapperBorderWidths: controlStyle
            ? [
                controlStyle.borderTopWidth,
                controlStyle.borderRightWidth,
                controlStyle.borderBottomWidth,
                controlStyle.borderLeftWidth
              ].map(parseFloat)
            : null,
          wrapperBoxShadow: controlStyle?.boxShadow ?? null
        };
      }),
    sidebar,
    sort: {
      after: sortAfter,
      before: sortBefore
    }
  };
}

function collapseOrExpandFocused(locator) {
  return locator;
}

async function inspectSearchFocus(table) {
  return Promise.all([
    table.locator('[data-slot="table-search"]').evaluate(inspectElementData),
    table
      .locator('[data-slot="table-search"] input[data-slot="input-control"]')
      .evaluate(inspectElementData)
  ]).then(([root, input]) => ({ input, root }));
}

async function inspectElement(locator) {
  return locator.evaluate(inspectElementData);
}

function inspectElementData(element) {
  const style = getComputedStyle(element);
  const opacity = Number(style.opacity);
  return {
    borderColor: style.borderTopColor,
    borderStyle: style.borderTopStyle,
    borderWidth: parseFloat(style.borderTopWidth),
    boxShadow: style.boxShadow,
    inputModality: document.documentElement.dataset.inputModality ?? null,
    opacity: Number.isFinite(opacity) ? opacity : 1,
    outlineColor: style.outlineColor,
    outlineStyle: style.outlineStyle,
    outlineWidth: parseFloat(style.outlineWidth)
  };
}

async function inspectFilterBar(dialog) {
  return dialog.evaluate(element => {
    const root = element.querySelector('[data-slot="filter-bar"]');
    if (!(root instanceof HTMLElement)) throw new Error("Native FilterBar unavailable");
    const valueInput = root.querySelector(
      '[data-slot="filter-value"] input[data-slot="input-control"]'
    );
    const valueSurface = root.querySelector(
      '[data-slot="filter-value"] [data-slot="input-surface"]'
    );
    const styleOf = target => {
      if (!target) return null;
      const style = getComputedStyle(target);
      return {
        backgroundColor: style.backgroundColor,
        borderStyle: style.borderTopStyle,
        borderWidth: parseFloat(style.borderTopWidth),
        boxShadow: style.boxShadow,
        color: style.color,
        paddingLeft: style.paddingLeft
      };
    };
    return {
      addCount: root.querySelectorAll('[data-slot="filter-add"]').length,
      applyCount: root.querySelectorAll('[data-slot="filter-apply"]').length,
      clearCount: root.querySelectorAll('[data-slot="filter-clear"]').length,
      fieldSelectCount: root.querySelectorAll(
        '[data-slot="filter-field"] [data-slot="select-trigger"]'
      ).length,
      filterBarCount: element.querySelectorAll('[data-slot="filter-bar"]').length,
      operatorSelectCount: root.querySelectorAll(
        '[data-slot="filter-operator"] [data-slot="select-trigger"]'
      ).length,
      removeCount: root.querySelectorAll('[data-slot="filter-condition-remove"]').length,
      resetCount: root.querySelectorAll('[data-slot="filter-reset"]').length,
      valueInput: valueInput
        ? {
            ...styleOf(valueInput),
            disabled: valueInput.disabled
          }
        : null,
      valueSurface: styleOf(valueSurface)
    };
  });
}

async function inspectEditorSurface(page, kind) {
  return page.locator("[role=dialog]").evaluate((element, editorKind) => {
    const visible = target => {
      const box = target.getBoundingClientRect();
      const style = getComputedStyle(target);
      return box.width > 1 && box.height > 1 && style.visibility !== "hidden";
    };
    const labelMap = new Map();
    for (const label of element.querySelectorAll(
      "label, [data-slot$='-label'], [data-slot$='-description']"
    )) {
      if (!visible(label)) continue;
      const text = (label.textContent ?? "").trim().replace(/\s+/g, " ");
      if (!text) continue;
      if (!labelMap.has(text)) labelMap.set(text, []);
      labelMap.get(text).push({
        height: label.getBoundingClientRect().height,
        slot: label.getAttribute("data-slot"),
        width: label.getBoundingClientRect().width
      });
    }
    return {
      checkboxCount: element.querySelectorAll('[data-slot="checkbox"]').length,
      comboBoxInputCount: element.querySelectorAll('[data-slot="combobox-input"]').length,
      datePickerCount: element.querySelectorAll('[data-slot="date-picker-surface"]').length,
      duplicateVisibleLabels: Array.from(labelMap.entries())
        .filter(([, entries]) => entries.length > 1)
        .map(([text, entries]) => ({ entries, text })),
      fieldCount: element.querySelectorAll(
        "[data-slot=field], [data-slot=input-label], [data-slot=combobox-label]"
      ).length,
      formCount: element.querySelectorAll("[data-slot=form]").length,
      inlineEditCount: element.querySelectorAll("[data-slot=inline-edit]").length,
      kind: editorKind,
      nativeSelectCount: element.querySelectorAll(
        "select:not(.resource-data-table *):not([data-slot='table-filter-draft'] *)"
      ).length,
      numberFieldCount: element.querySelectorAll("[data-slot=number-field]").length,
      resourceTableCount: element.querySelectorAll(".resource-data-table").length,
      tableCount: element.querySelectorAll("[data-slot=table]").length,
      textareaCount: element.querySelectorAll("textarea").length
    };
  }, kind);
}

async function inspectScheduleSurface(page) {
  return page.locator("[role=dialog]").evaluate(element => {
    const visible = target => {
      const box = target.getBoundingClientRect();
      return box.width > 1 && box.height > 1 && getComputedStyle(target).visibility !== "hidden";
    };
    const taskName = "\u4efb\u52a1\u540d\u79f0";
    const visibleLabels = Array.from(
      element.querySelectorAll("label, [data-slot$='-label']")
    )
      .filter(visible)
      .filter(label => (label.textContent ?? "").trim() === taskName);
    return {
      comboBoxInputCount: element.querySelectorAll("[data-slot=combobox-input]").length,
      datePickerCount: element.querySelectorAll("[data-slot=date-picker-surface]").length,
      formCount: element.querySelectorAll("[data-slot=form]").length,
      formSectionCount: element.querySelectorAll("[data-slot=form-section]").length,
      numberFieldCount: element.querySelectorAll("[data-slot=number-field]").length,
      taskNameVisibleLabelCount: visibleLabels.length,
      taskNameVisibleLabels: visibleLabels.map(label => ({
        height: label.getBoundingClientRect().height,
        slot: label.getAttribute("data-slot"),
        width: label.getBoundingClientRect().width
      }))
    };
  });
}

async function inspectDatePicker(page) {
  return page.evaluate(() => {
    const visible = target => {
      const box = target.getBoundingClientRect();
      return box.width > 1 && box.height > 1 && getComputedStyle(target).visibility !== "hidden";
    };
    const dayCells = Array.from(document.querySelectorAll("[data-slot=calendar-cell]")).filter(
      visible
    );
    const dialogs = Array.from(document.querySelectorAll("[role=dialog]")).filter(visible);
    return {
      calendarDayCellCount: dayCells.length,
      popoverDialogCount: dialogs.length,
      reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches
    };
  });
}

async function inspectSidebar(page) {
  return page.evaluate(() => {
    const sidebar = document.querySelector("[data-slot=sidebar]");
    if (!(sidebar instanceof HTMLElement)) throw new Error("Native sidebar unavailable");
    const rect = sidebar.getBoundingClientRect();
    const collapse = sidebar.querySelector(
      "button[aria-label*='侧边栏'], button[aria-label*='导航'], button[aria-label*='sidebar']"
    );
    const style = collapse ? getComputedStyle(collapse) : null;
    return {
      collapseButton: collapse
        ? {
            height: collapse.getBoundingClientRect().height,
            width: collapse.getBoundingClientRect().width
          }
        : null,
      style: style
        ? {
            backgroundColor: style.backgroundColor,
            borderStyle: style.borderTopStyle,
            borderWidth: parseFloat(style.borderTopWidth),
            boxShadow: style.boxShadow,
            outlineStyle: style.outlineStyle
          }
        : null,
      width: rect.width
    };
  });
}

async function inspectReducedMotion(page) {
  const table = page.locator(".resource-data-table");
  const trigger = table.locator('[data-slot="search-field-trigger"]');
  const before = await table.locator('[data-slot="table-search"]').evaluate(element => {
    const style = getComputedStyle(element);
    return {
      animationDuration: style.animationDuration,
      transitionDuration: style.transitionDuration
    };
  });
  await trigger.click();
  const input = table.locator(
    '[data-slot="table-search"] input[data-slot="input-control"]'
  );
  await input.waitFor({ state: "visible" });
  const after = await table.locator('[data-slot="table-search"]').evaluate(element => {
    const style = getComputedStyle(element);
    return {
      animationDuration: style.animationDuration,
      inputFocused: document.activeElement === element.querySelector("input"),
      transitionDuration: style.transitionDuration
    };
  });
  await page.keyboard.press("Escape");
  return { after, before };
}
