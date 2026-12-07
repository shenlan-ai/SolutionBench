import fs from "node:fs/promises";
import path from "node:path";

import { expect, test, type Locator, type Page } from "@playwright/test";

import { mockWorkspace } from "./fixtures";

const evidenceDirectory = path.resolve(
  process.cwd(),
  "../../acceptance/evidence/assets/sync-latest-sltable-native-search"
);

test("sortable headers preserve the native surface and horizontal icon at 750x413", async ({
  page
}) => {
  await page.setViewportSize({ width: 750, height: 413 });
  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.goto("/tasks");

  const table = page.locator(".resource-data-table");
  await expect(table).toBeVisible();
  await settleVisualState(page);
  const geometry = await inspectSortContents(table);

  const header = table.locator('th:has([data-slot="table-sort"])').first();
  const sort = header.locator('[data-slot="table-sort"]');
  const initialSort = await header.getAttribute("aria-sort");
  await sort.click();
  await expect(header).not.toHaveAttribute("aria-sort", initialSort ?? "none");
  await page.mouse.move(4, 4);
  await settleVisualState(page);
  await inspectSortContents(table);

  if (evidenceEnabled()) {
    await capture(page, "tasks-sort-header-750x413.png");
    await fs.mkdir(evidenceDirectory, { recursive: true });
    await fs.writeFile(
      path.join(evidenceDirectory, "sort-header-observations-750x413.json"),
      `${JSON.stringify(
        {
          browser: "Chromium",
          geometry,
          route: "/tasks",
          viewport: { width: 750, height: 413 }
        },
        null,
        2
      )}\n`
    );
  }
});

test("row selection exposes one native checkbox surface at 750x413", async ({
  page
}) => {
  await page.setViewportSize({ width: 750, height: 413 });
  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.goto("/tasks");

  const table = page.locator(".resource-data-table");
  await expect(table).toBeVisible();
  await settleVisualState(page);

  const selectionRoot = table.locator('tbody [data-slot="checkbox"]').first();
  const control = selectionRoot.locator('[data-slot="checkbox-control"]');
  const input = selectionRoot.locator('input[type="checkbox"]');
  const selectedRow = selectionRoot.locator("xpath=ancestor::tr");
  const unselected = await inspectSelectionControls(table);

  await control.click();
  await expect(input).toBeChecked();
  await expect(selectedRow).toHaveAttribute("data-selected", "true");
  await page.mouse.move(4, 4);
  const selected = await inspectSelectionControls(table);

  if (evidenceEnabled()) {
    await capture(page, "tasks-row-selection-native-750x413.png");
  }

  await input.focus();
  await page.keyboard.press("Space");
  await expect(input).not.toBeChecked();
  await expect(selectedRow).not.toHaveAttribute("data-selected", "true");
  await expect(control).toHaveAttribute("data-focus-visible", "true");
  expect(
    await page.evaluate(() => document.documentElement.dataset.inputModality)
  ).toBe("keyboard");

  if (evidenceEnabled()) {
    const keyboard = await inspectSelectionControls(table);
    await capture(page, "tasks-row-selection-keyboard-750x413.png");
    await fs.mkdir(evidenceDirectory, { recursive: true });
    await fs.writeFile(
      path.join(evidenceDirectory, "checkbox-selection-observations-750x413.json"),
      `${JSON.stringify(
        {
          browser: "Chromium",
          keyboard,
          route: "/tasks",
          selected,
          unselected,
          viewport: { width: 750, height: 413 }
        },
        null,
        2
      )}\n`
    );
  }
});

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
]) {
  test(`latest native SlTable search and surfaces at ${viewport.width}x${viewport.height}`, async ({
    page
  }) => {
    test.setTimeout(90_000);
    await page.setViewportSize(viewport);
    await mockWorkspace(page, true, { language: "zh-CN" });
    await page.goto("/tasks");

    const table = page.locator(".resource-data-table");
    const searchRoot = table.locator('[data-slot="table-search"]');
    const trigger = table.locator('[data-slot="search-field-trigger"]');
    const oldSearchSlots = table.locator(
      [
        '[data-slot="table-search-form"]',
        '[data-slot="table-search-trigger"]',
        '[data-slot="table-search-submit"]',
        '[data-slot="table-search-clear"]'
      ].join(",")
    );
    await expect(table).toBeVisible();
    await expect(searchRoot).toHaveAttribute("data-state", "collapsed");
    await expect(trigger).toBeVisible();
    await expect(oldSearchSlots).toHaveCount(0);
    await settleVisualState(page);

    const collapsed = await Promise.all([
      inspectElement(searchRoot),
      inspectElement(trigger)
    ]).then(([root, button]) => ({
      root,
      trigger: button,
      centered:
        Math.abs(root.centerX - button.centerX) <= 1 &&
        Math.abs(root.centerY - button.centerY) <= 1
    }));
    expect(collapsed.centered, JSON.stringify(collapsed)).toBe(true);

    const header = table.locator('th:has([data-slot="table-sort"])').first();
    const sort = header.locator('[data-slot="table-sort"]');
    await expect(header).toBeVisible();
    await expect(sort).toBeVisible();
    const headerGeometry = await inspectHeaderGeometry(header, sort);
    expect(headerGeometry.sortInsideHeader, JSON.stringify(headerGeometry)).toBe(true);
    expect(headerGeometry.sortWidth).toBeGreaterThan(0);
    expect(headerGeometry.sortHeight).toBeGreaterThan(0);
    const sortGeometry = await inspectSortContents(table);
    const selectionGeometry = await inspectSelectionControls(table);

    if (evidenceEnabled()) {
      await capture(
        page,
        `tasks-native-collapsed-${viewport.width}x${viewport.height}.png`
      );
    }

    await trigger.click();
    const input = table.getByRole("searchbox", { name: "搜索", exact: true });
    const submit = searchRoot.locator('[data-slot="search-field-submit"]');
    await expect(input).toBeVisible();
    await expect(searchRoot).toHaveAttribute("data-state", "expanded");
    await expect(submit).toBeVisible();
    await expect(searchRoot.locator('[data-slot="search-field-clear"]')).toHaveCount(0);
    await expect(oldSearchSlots).toHaveCount(0);
    await expect(input).toBeFocused();
    await settleVisualState(page);

    const pointerBefore = await inspectElement(searchRoot);
    await input.click();
    await settleVisualState(page);
    const pointerState = {
      root: await inspectElement(searchRoot),
      input: await inspectElement(input)
    };
    expect(pointerState.root.inputModality, JSON.stringify(pointerState)).toBe("pointer");
    expect(pointerState.root.outlineVisible, JSON.stringify(pointerState)).toBe(false);
    expect(pointerState.root.boxShadow, JSON.stringify(pointerState)).toBe(
      pointerBefore.boxShadow
    );
    expect(pointerState.input.outlineVisible, JSON.stringify(pointerState)).toBe(false);
    expect(pointerState.input.boxShadow, JSON.stringify(pointerState)).toBe("none");

    await input.fill("文本");
    const clear = searchRoot.locator('[data-slot="search-field-clear"]');
    await expect(clear).toBeVisible();
    await input.press("Enter");
    await expect(table.getByText("文本分类", { exact: true })).toBeVisible();

    await clear.click();
    await expect(searchRoot.locator('[data-slot="search-field-clear"]')).toHaveCount(0);
    await expect(table.getByText("文本分类", { exact: true })).toBeVisible();

    await input.fill("zz-no-matching-task");
    await input.press("Enter");
    await expect(table.locator('[data-slot="table-no-results"]')).toBeVisible();
    await expect(table.getByText("没有匹配的任务", { exact: true })).toBeVisible();
    if (evidenceEnabled()) {
      await capture(
        page,
        `tasks-native-search-no-results-${viewport.width}x${viewport.height}.png`
      );
    }

    await input.press("Escape");
    await expect(searchRoot).toHaveAttribute("data-state", "collapsed");
    await expect(trigger).toBeVisible();
    await expect
      .poll(() => trigger.evaluate(element => element.contains(document.activeElement)))
      .toBe(true);

    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(input).toBeVisible();
    await expect(input).toBeFocused();
    await settleVisualState(page);
    const keyboardState = {
      root: await inspectElement(searchRoot),
      input: await inspectElement(input)
    };
    expect(keyboardState.root.inputModality, JSON.stringify(keyboardState)).toBe(
      "keyboard"
    );
    expect(keyboardState.root.borderVisible, JSON.stringify(keyboardState)).toBe(true);
    expect(keyboardState.root.borderColor, JSON.stringify(keyboardState)).not.toBe(
      pointerState.root.borderColor
    );
    expect(keyboardState.root.outlineVisible, JSON.stringify(keyboardState)).toBe(false);
    expect(keyboardState.input.outlineVisible, JSON.stringify(keyboardState)).toBe(false);
    expect(keyboardState.input.boxShadow, JSON.stringify(keyboardState)).toBe("none");
    if (evidenceEnabled()) {
      await capture(
        page,
        `tasks-native-search-keyboard-${viewport.width}x${viewport.height}.png`
      );
    }

    await input.press("Escape");
    const sortHeader = table.getByRole("columnheader", { name: "名称", exact: true });
    const sortButton = sortHeader.locator('[data-slot="table-sort"]');
    const initialSort = await sortHeader.getAttribute("aria-sort");
    await sortButton.click();
    await expect(sortHeader).not.toHaveAttribute("aria-sort", initialSort ?? "none");
    await page.mouse.move(4, 4);
    await settleVisualState(page);
    await inspectSortContents(table);

    await table.getByRole("button", { name: /^筛选条件/ }).click();
    const filterDialog = page.locator(
      '[role="dialog"]:has([data-slot="table-filter-draft"])'
    );
    await expect(filterDialog).toBeVisible();
    await expect(filterDialog.locator('[data-slot="filter-add"]')).toBeVisible();
    await expect(filterDialog.locator('[data-slot="filter-reset"]')).toBeVisible();
    await expect(filterDialog.locator('[data-slot="filter-apply"]')).toBeVisible();
    await settleVisualState(page);
    const filterDisabled = await inspectNativeFilterBar(filterDialog);
    expect(filterDisabled.projectSelectorMatches, JSON.stringify(filterDisabled)).toBe(0);
    expect(filterDisabled.filterBarCount, JSON.stringify(filterDisabled)).toBe(1);
    expect(filterDisabled.fieldTriggerCount, JSON.stringify(filterDisabled)).toBe(1);
    expect(filterDisabled.operatorTriggerCount, JSON.stringify(filterDisabled)).toBe(1);
    expect(filterDisabled.removeCount, JSON.stringify(filterDisabled)).toBe(1);
    expect(filterDisabled.addCount, JSON.stringify(filterDisabled)).toBe(1);
    expect(filterDisabled.resetCount, JSON.stringify(filterDisabled)).toBe(1);
    expect(filterDisabled.applyCount, JSON.stringify(filterDisabled)).toBe(1);
    expect(filterDisabled.clearCount, JSON.stringify(filterDisabled)).toBe(1);
    expect(filterDisabled.valueInput, JSON.stringify(filterDisabled)).not.toBeNull();
    expect(filterDisabled.valueInput?.disabled, JSON.stringify(filterDisabled)).toBe(true);
    expect(
      filterDisabled.valueInput?.backgroundColor,
      JSON.stringify(filterDisabled)
    ).toBe("rgba(0, 0, 0, 0)");
    expect(filterDisabled.valueInput?.borderStyle, JSON.stringify(filterDisabled)).toBe(
      "none"
    );
    expect(filterDisabled.valueInput?.borderWidth, JSON.stringify(filterDisabled)).toBe(0);
    expect(filterDisabled.valueInput?.paddingLeft, JSON.stringify(filterDisabled)).toBe(
      "0px"
    );
    expect(filterDisabled.valueInput?.minHeight, JSON.stringify(filterDisabled)).not.toBe(
      "42px"
    );
    expect(filterDisabled.valueSurface, JSON.stringify(filterDisabled)).not.toBeNull();
    expect(
      filterDisabled.valueSurface?.borderStyle,
      JSON.stringify(filterDisabled)
    ).not.toBe("dashed");

    if (evidenceEnabled()) {
      await capture(
        page,
        `tasks-native-filter-disabled-${viewport.width}x${viewport.height}.png`
      );
    }

    await filterDialog
      .locator('[data-slot="filter-field"] [data-slot="select-trigger"]')
      .click();
    await page.getByRole("option").first().click();
    await settleVisualState(page);
    const filterEditing = await inspectNativeFilterBar(filterDialog);
    expect(filterEditing.projectSelectorMatches, JSON.stringify(filterEditing)).toBe(0);
    expect(filterEditing.fieldTriggerCount, JSON.stringify(filterEditing)).toBe(1);
    expect(filterEditing.operatorTriggerCount, JSON.stringify(filterEditing)).toBe(1);
    expect(filterEditing.valueSelectTriggerCount, JSON.stringify(filterEditing)).toBe(1);
    expect(
      filterEditing.valueSelectSurface?.borderStyle,
      JSON.stringify(filterEditing)
    ).not.toBe("dashed");

    if (evidenceEnabled()) {
      await capture(
        page,
        `tasks-native-filter-editing-${viewport.width}x${viewport.height}.png`
      );
    }

    await filterDialog.locator('[data-slot="filter-reset"]').click();
    await filterDialog.locator('[data-slot="filter-apply"]').click();
    await expect(filterDialog).toBeHidden();

    await page.emulateMedia({ reducedMotion: "reduce" });
    const reducedMotion = await searchRoot.evaluate(element => {
      const style = getComputedStyle(element);
      return {
        animationDuration: style.animationDuration,
        transitionDuration: style.transitionDuration
      };
    });
    expect(maxDurationSeconds(reducedMotion.animationDuration)).toBeLessThanOrEqual(0.05);
    expect(maxDurationSeconds(reducedMotion.transitionDuration)).toBeLessThanOrEqual(0.05);

    const documentGeometry = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth
    }));
    expect(documentGeometry.scrollWidth).toBeLessThanOrEqual(
      documentGeometry.clientWidth
    );

    if (evidenceEnabled()) {
      await fs.mkdir(evidenceDirectory, { recursive: true });
      await fs.writeFile(
        path.join(
          evidenceDirectory,
          `native-observations-${viewport.width}x${viewport.height}.json`
        ),
        `${JSON.stringify(
          {
            browser: "Chromium",
            collapsed,
            documentGeometry,
            filterDisabled,
            filterEditing,
            headerGeometry,
            keyboardState,
            pointerState,
            reducedMotion,
            route: "/tasks",
            selectionGeometry,
            sortGeometry,
            viewport
          },
          null,
          2
        )}\n`
      );
    }
  });
}

async function inspectNativeFilterBar(dialog: Locator) {
  return dialog.evaluate(element => {
    const root = element.querySelector<HTMLElement>('[data-slot="filter-bar"]');
    if (!root) {
      throw new Error("Native filter bar is unavailable");
    }

    const projectSelectors = [
      'button:not([data-slot]):not([data-slot="table-filter-draft"] *)',
      'input:not([data-slot]):not([data-slot="table-filter-draft"] *)',
      'textarea:not([data-slot]):not([data-slot="table-filter-draft"] *)',
      'select:not([data-slot]):not([data-slot="table-filter-draft"] *)',
      '[role="button"]:not([data-slot]):not([data-slot="table-filter-draft"] *)',
      '[aria-disabled="true"]:not([data-slot]):not([data-slot="table-filter-draft"] *)'
    ];
    const projectSelectorMatchedElements = Array.from(
      root.querySelectorAll(projectSelectors.join(","))
    ).map(target => ({
      ariaDisabled: target.getAttribute("aria-disabled"),
      className: target.className,
      dataSlot: target.getAttribute("data-slot"),
      role: target.getAttribute("role"),
      tagName: target.tagName.toLowerCase()
    }));
    const styleOf = (target: Element | null) => {
      if (!target) {
        return null;
      }
      const style = getComputedStyle(target);
      return {
        backgroundColor: style.backgroundColor,
        borderColor: style.borderTopColor,
        borderRadius: parseFloat(style.borderTopLeftRadius),
        borderStyle: style.borderTopStyle,
        borderWidth: parseFloat(style.borderTopWidth),
        boxShadow: style.boxShadow,
        color: style.color,
        minHeight: style.minHeight,
        paddingLeft: style.paddingLeft
      };
    };
    const valueControl = root.querySelector<HTMLInputElement>(
      '[data-slot="filter-value"] input[data-slot="input-control"]'
    );
    const valueSelectTrigger = root.querySelector<HTMLElement>(
      '[data-slot="filter-value"] [data-slot="select-trigger"]'
    );

    return {
      addCount: root.querySelectorAll('[data-slot="filter-add"]').length,
      applyCount: root.querySelectorAll('[data-slot="filter-apply"]').length,
      clearCount: root.querySelectorAll('[data-slot="filter-clear"]').length,
      fieldTriggerCount: root.querySelectorAll(
        '[data-slot="filter-field"] [data-slot="select-trigger"]'
      ).length,
      filterBarCount: element.querySelectorAll('[data-slot="filter-bar"]').length,
      operatorTriggerCount: root.querySelectorAll(
        '[data-slot="filter-operator"] [data-slot="select-trigger"]'
      ).length,
      projectSelectorMatchedElements,
      projectSelectorMatches: projectSelectorMatchedElements.length,
      removeCount: root.querySelectorAll('[data-slot="filter-condition-remove"]').length,
      resetCount: root.querySelectorAll('[data-slot="filter-reset"]').length,
      valueInput: valueControl
        ? {
            ...styleOf(valueControl),
            disabled: valueControl.disabled
          }
        : null,
      valueSelectSurface: styleOf(
        root.querySelector('[data-slot="filter-value"] [data-slot="select-surface"]')
      ),
      valueSelectTriggerCount: root.querySelectorAll(
        '[data-slot="filter-value"] [data-slot="select-trigger"]'
      ).length,
      valueSelectTriggerVisible: Boolean(valueSelectTrigger),
      valueSurface: styleOf(
        root.querySelector('[data-slot="filter-value"] [data-slot="input-surface"]')
      )
    };
  });
}

async function inspectSortContents(table: Locator) {
  const observations = await table
    .locator('[data-slot="table-sort"]')
    .evaluateAll(elements =>
      elements.map(element => {
        const label = element.querySelector<HTMLElement>(
          ':scope > [data-slot="motion-content"] > [data-slot="button-control"] > [data-slot="button-label"]'
        );
        const icon = label?.querySelector("svg");
        if (!label || !icon) {
          throw new Error("Sort label or icon is unavailable");
        }

        const labelRect = label.getBoundingClientRect();
        const iconRect = icon.getBoundingClientRect();
        const textRects = Array.from(label.childNodes)
          .filter(node => node !== icon && !(node instanceof Element && node.contains(icon)))
          .map(node => {
            const range = document.createRange();
            range.selectNodeContents(node);
            return range.getBoundingClientRect();
          })
          .filter(rect => rect.width > 0 && rect.height > 0);
        if (textRects.length === 0) {
          throw new Error("Sort label text is unavailable");
        }
        const textRect = textRects.reduce((result, rect) => {
          const left = Math.min(result.left, rect.left);
          const top = Math.min(result.top, rect.top);
          const right = Math.max(result.right, rect.right);
          const bottom = Math.max(result.bottom, rect.bottom);
          return new DOMRect(left, top, right - left, bottom - top);
        });
        const style = getComputedStyle(element);
        const labelStyle = getComputedStyle(label);
        const rect = (value: DOMRect) => ({
          bottom: value.bottom,
          centerY: value.top + value.height / 2,
          height: value.height,
          left: value.left,
          right: value.right,
          top: value.top,
          width: value.width
        });

        return {
          icon: rect(iconRect),
          label: {
            ...rect(labelRect),
            alignItems: labelStyle.alignItems,
            display: labelStyle.display,
            gap: parseFloat(labelStyle.gap)
          },
          svgCount: label.querySelectorAll("svg").length,
          surface: {
            backgroundColor: style.backgroundColor,
            borderRadius: parseFloat(style.borderTopLeftRadius),
            borderStyle: style.borderTopStyle,
            borderWidth: parseFloat(style.borderTopWidth),
            color: style.color
          },
          text: rect(textRect)
        };
      })
    );

  expect(observations.length).toBeGreaterThan(0);
  for (const observation of observations) {
    expect(observation.svgCount, JSON.stringify(observation)).toBe(1);
    expect(observation.label.display, JSON.stringify(observation)).toMatch(/flex/);
    expect(observation.label.alignItems, JSON.stringify(observation)).toBe("center");
    expect(
      observation.icon.left - observation.text.right,
      JSON.stringify(observation)
    ).toBeGreaterThanOrEqual(7);
    expect(
      Math.abs(observation.icon.centerY - observation.text.centerY),
      JSON.stringify(observation)
    ).toBeLessThanOrEqual(1);
    expect(observation.icon.left, JSON.stringify(observation)).toBeGreaterThanOrEqual(
      observation.text.right
    );
    expect(observation.surface.borderWidth, JSON.stringify(observation)).toBeGreaterThan(0);
    expect(observation.surface.borderStyle, JSON.stringify(observation)).not.toBe("none");
    expect(observation.surface.borderRadius, JSON.stringify(observation)).toBeGreaterThan(0);
    expect(observation.surface.color, JSON.stringify(observation)).not.toBe("transparent");
  }

  return observations;
}

async function inspectSelectionControls(table: Locator) {
  const observations = await table
    .locator('[data-slot="checkbox"]')
    .evaluateAll(elements =>
      elements.map(element => {
        const control = element.querySelector<HTMLElement>(
          '[data-slot="checkbox-control"]'
        );
        const indicators = control?.querySelectorAll<HTMLElement>(
          '[data-slot="checkbox-indicator"]'
        );
        const indicator = indicators?.[0];
        const cell = element.closest<HTMLElement>("th, td");
        if (!control || !indicator || !cell) {
          throw new Error("Native checkbox anatomy is unavailable");
        }

        const rootRect = element.getBoundingClientRect();
        const controlRect = control.getBoundingClientRect();
        const indicatorRect = indicator.getBoundingClientRect();
        const cellRect = cell.getBoundingClientRect();
        const style = getComputedStyle(control);
        const borders = [
          style.borderTopWidth,
          style.borderRightWidth,
          style.borderBottomWidth,
          style.borderLeftWidth
        ].map(parseFloat);
        const center = (rect: DOMRect) => ({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2
        });
        const rootCenter = center(rootRect);
        const controlCenter = center(controlRect);
        const indicatorCenter = center(indicatorRect);
        const cellCenter = center(cellRect);

        return {
          backgroundColor: style.backgroundColor,
          borderWidths: borders,
          boxShadow: style.boxShadow,
          cellCenterDelta: Math.abs(rootCenter.x - cellCenter.x),
          controlToIndicatorCenterDelta: {
            x: Math.abs(controlCenter.x - indicatorCenter.x),
            y: Math.abs(controlCenter.y - indicatorCenter.y)
          },
          indicatorCount: indicators?.length ?? 0,
          indicatorHeight: indicatorRect.height,
          indicatorWidth: indicatorRect.width,
          focusVisible: control.hasAttribute("data-focus-visible"),
          state: element.getAttribute("data-state")
        };
      })
    );

  expect(observations.length).toBeGreaterThan(0);
  for (const observation of observations) {
    expect(observation.indicatorCount, JSON.stringify(observation)).toBe(1);
    if (!observation.focusVisible) {
      expect(observation.backgroundColor, JSON.stringify(observation)).toBe(
        "rgba(0, 0, 0, 0)"
      );
    }
    expect(observation.boxShadow, JSON.stringify(observation)).toBe("none");
    expect(
      Math.max(...observation.borderWidths),
      JSON.stringify(observation)
    ).toBe(0);
    expect(observation.indicatorWidth).toBeGreaterThan(0);
    expect(observation.indicatorHeight).toBeGreaterThan(0);
    expect(observation.cellCenterDelta).toBeLessThanOrEqual(1);
    expect(observation.controlToIndicatorCenterDelta.x).toBeLessThanOrEqual(1);
    expect(observation.controlToIndicatorCenterDelta.y).toBeLessThanOrEqual(1);
  }

  return observations;
}

async function inspectElement(locator: Locator) {
  return locator.evaluate(element => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const borderChannels = style.borderTopColor
      .match(/rgba?\(([^)]+)\)/)?.[1]
      .split(/[\s,/]+/)
      .filter(Boolean);
    return {
      backgroundColor: style.backgroundColor,
      borderColor: style.borderTopColor,
      borderVisible:
        parseFloat(style.borderTopWidth) > 0 &&
        style.borderTopColor !== "transparent" &&
        !(borderChannels && borderChannels.length >= 4 && Number(borderChannels[3]) === 0),
      boxShadow: style.boxShadow,
      centerX: rect.left + rect.width / 2,
      centerY: rect.top + rect.height / 2,
      height: rect.height,
      inputModality: document.documentElement.dataset.inputModality,
      outlineColor: style.outlineColor,
      outlineStyle: style.outlineStyle,
      outlineVisible:
        style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0,
      outlineWidth: style.outlineWidth,
      width: rect.width
    };
  });
}

async function inspectHeaderGeometry(header: Locator, sort: Locator) {
  return Promise.all([
    header.boundingBox(),
    sort.boundingBox(),
    sort.evaluate(element => ({
      height: element.getBoundingClientRect().height,
      width: element.getBoundingClientRect().width
    }))
  ]).then(([headerBox, sortBox, sortSize]) => {
    if (!headerBox || !sortBox) {
      throw new Error("Native table header geometry is unavailable");
    }
    const headerEdges = {
      bottom: headerBox.y + headerBox.height,
      left: headerBox.x,
      right: headerBox.x + headerBox.width,
      top: headerBox.y
    };
    const sortEdges = {
      bottom: sortBox.y + sortBox.height,
      left: sortBox.x,
      right: sortBox.x + sortBox.width,
      top: sortBox.y
    };
    return {
      headerBox,
      headerEdges,
      headerHeight: headerBox.height,
      headerWidth: headerBox.width,
      sortBox,
      sortEdges,
      sortHeight: sortSize.height,
      sortInsideHeader:
        sortEdges.left >= headerEdges.left - 2.5 &&
        sortEdges.right <= headerEdges.right + 2.5 &&
        sortEdges.top >= headerEdges.top - 2.5 &&
        sortEdges.bottom <= headerEdges.bottom + 2.5,
      sortWidth: sortSize.width
    };
  });
}

function maxDurationSeconds(value: string) {
  return Math.max(
    ...value
      .split(",")
      .map(part => part.trim())
      .map(part => (part.endsWith("ms") ? parseFloat(part) / 1000 : parseFloat(part)))
  );
}

async function settleVisualState(page: Page) {
  await page.waitForTimeout(180);
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .map(animation => animation.finished.catch(() => undefined))
    );
  });
}

async function capture(page: Page, name: string) {
  await fs.mkdir(evidenceDirectory, { recursive: true });
  await page.screenshot({
    path: path.join(evidenceDirectory, name),
    fullPage: true
  });
}

function evidenceEnabled() {
  return process.env.SLTABLE_CONTROL_SURFACES_EVIDENCE === "1";
}
