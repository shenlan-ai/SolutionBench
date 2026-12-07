import fs from "node:fs/promises";

import { expect, test, type Locator, type Page } from "@playwright/test";

import { mockSchedulesAndRunCatalog } from "./fixtures";

const evidenceDirectory =
  "../../acceptance/evidence/assets/sync-latest-sltable-native-search/input-modality-typing";

type FieldState = {
  modality: string | undefined;
  active: boolean;
  focusVisible: boolean;
  focusMarker: boolean;
  outlineStyle: string;
  outlineWidth: string;
  borderColor: string;
  boxShadow: string;
  width: number;
  height: number;
  surfaceOutlineStyle: string;
  surfaceOutlineWidth: string;
  surfaceBorderColor: string;
  surfaceBoxShadow: string;
  surfaceWidth: number;
  surfaceHeight: number;
};

async function waitForVisualSettled(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      })
  );
}

async function inspectField(input: Locator): Promise<FieldState> {
  return input.evaluate((element) => {
    const surface = element.closest<HTMLElement>('[data-slot="input-surface"]');
    const style = getComputedStyle(element);
    const surfaceStyle = surface ? getComputedStyle(surface) : null;
    const rect = element.getBoundingClientRect();
    const surfaceRect = surface?.getBoundingClientRect() ?? null;
    const focusMarker =
      element.getAttribute("data-focus-visible") === "true" ||
      surface?.getAttribute("data-focus-visible") === "true" ||
      surface?.querySelector('[data-focus-visible="true"]') !== null;

    return {
      modality: document.documentElement.dataset.inputModality,
      active: document.activeElement === element,
      focusVisible: element.matches(":focus-visible"),
      focusMarker,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      borderColor: style.borderColor,
      boxShadow: style.boxShadow,
      width: rect.width,
      height: rect.height,
      surfaceOutlineStyle: surfaceStyle?.outlineStyle ?? "",
      surfaceOutlineWidth: surfaceStyle?.outlineWidth ?? "",
      surfaceBorderColor: surfaceStyle?.borderColor ?? "",
      surfaceBoxShadow: surfaceStyle?.boxShadow ?? "",
      surfaceWidth: surfaceRect?.width ?? 0,
      surfaceHeight: surfaceRect?.height ?? 0
    };
  });
}

function expectNoFocusFrame(state: FieldState) {
  expect(state.outlineStyle === "none" || parseFloat(state.outlineWidth) === 0).toBe(true);
  expect(
    state.surfaceOutlineStyle === "none" || parseFloat(state.surfaceOutlineWidth) === 0
  ).toBe(true);
  expect(state.focusMarker).toBe(false);
}

async function saveEvidence(page: Page, name: string) {
  await fs.mkdir(evidenceDirectory, { recursive: true });
  await page.screenshot({ path: `${evidenceDirectory}/${name}` });
}

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
]) {
  test(`typing after pointer focus keeps the input frame quiet at ${viewport.width}x${viewport.height}`, async ({
    page
  }) => {
    await page.setViewportSize(viewport);
    await mockSchedulesAndRunCatalog(page, "zh-CN");
    await page.goto("/schedules/new");

    const input = page.getByLabel("任务名称", { exact: true });
    await expect(input).toBeVisible();
    await waitForVisualSettled(page);

    const initial = await inspectField(input);
    expect(initial.modality).toBe("keyboard");
    expect(initial.active).toBe(false);

    await input.click();
    const clicked = await inspectField(input);
    expect(clicked.modality).toBe("pointer");
    expect(clicked.active).toBe(true);
    expectNoFocusFrame(clicked);

    await page.keyboard.type("a");
    const typed = await inspectField(input);
    expect(typed.modality).toBe("pointer");
    expect(typed.active).toBe(true);
    expectNoFocusFrame(typed);
    expect(typed.surfaceBorderColor).toBe(clicked.surfaceBorderColor);
    expect(typed.surfaceBoxShadow).toBe(clicked.surfaceBoxShadow);
    expect(Math.abs(typed.surfaceWidth - clicked.surfaceWidth)).toBeLessThanOrEqual(1);
    expect(Math.abs(typed.surfaceHeight - clicked.surfaceHeight)).toBeLessThanOrEqual(1);
    await expect(input).toHaveValue("a");
    await saveEvidence(page, `${viewport.width}x${viewport.height}-click-then-type.png`);

    await page.keyboard.press("ArrowRight");
    const arrowed = await inspectField(input);
    expect(arrowed.modality).toBe("pointer");
    expectNoFocusFrame(arrowed);

    await page.keyboard.press("Shift");
    const shifted = await inspectField(input);
    expect(shifted.modality).toBe("pointer");
    expectNoFocusFrame(shifted);

    await page.keyboard.press("Tab");
    await waitForVisualSettled(page);
    const tabbed = await inspectField(input);
    expect(tabbed.modality).toBe("keyboard");
    expect(tabbed.active).toBe(false);

    const active = page.locator(":focus");
    await expect(active).toHaveCount(1);
    const keyboardFocus = await active.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        focusVisible: element.matches(":focus-visible"),
        focusMarker: element.getAttribute("data-focus-visible") === "true"
      };
    });
    expect(keyboardFocus.focusVisible || keyboardFocus.focusMarker).toBe(true);
    expect(
      keyboardFocus.outlineStyle !== "none" && parseFloat(keyboardFocus.outlineWidth) > 0
    ).toBe(true);

    await input.click();
    const reentered = await inspectField(input);
    expect(reentered.modality).toBe("pointer");
    expect(reentered.active).toBe(true);
    expectNoFocusFrame(reentered);

    await fs.writeFile(
      `${evidenceDirectory}/${viewport.width}x${viewport.height}-focus-modality.json`,
      JSON.stringify(
        { initial, clicked, typed, arrowed, shifted, tabbed, keyboardFocus, reentered },
        null,
        2
      )
    );
  });
}
