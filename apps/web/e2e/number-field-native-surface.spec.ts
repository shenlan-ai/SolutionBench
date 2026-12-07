import fs from "node:fs/promises";
import path from "node:path";

import { expect, test, type Locator, type Page } from "@playwright/test";

import { mockWorkspace } from "./fixtures";
import { routedEditor } from "./routed-editor";

const evidenceDirectory = path.resolve(
  process.cwd(),
  "../../acceptance/evidence/assets/sync-latest-sltable-native-search"
);

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
]) {
  test(`number steppers keep native hover and disabled states at ${viewport.width}x${viewport.height}`, async ({
    page
  }) => {
    await page.setViewportSize(viewport);
    await mockWorkspace(page, true, { language: "zh-CN" });
    await page.route("**/api/v1/solution-templates**", route =>
      route.fulfill({
        json: {
          items: [
            {
              id: "openai-compatible-chat",
              version: "1",
              name: "OpenAI Compatible Chat",
              description: "OpenAI-compatible chat adapter",
              parameters: [
                {
                  name: "base_url",
                  description: "API base URL",
                  type: "string",
                  required: true,
                  default: "https://api.example.com/v1"
                },
                {
                  name: "temperature",
                  description: "Sampling temperature",
                  type: "number",
                  required: false,
                  advanced: true,
                  default: 0,
                  minimum: 0,
                  maximum: 2
                }
              ],
              manifest: {
                api_version: "solutionbench/v1",
                kind: "Solution",
                provider: "openai-compatible"
              },
              source: "builtin",
              content_hash: "sha256:solution",
              created_at: "2026-09-26T00:00:00Z"
            }
          ]
        }
      })
    );
    await page.goto("/solutions/sol-1");

    const editor = routedEditor(page);
    await editor
      .locator('[data-editor-target="parameters"]')
      .getByRole("button")
      .click();

    const field = editor
      .locator('[data-slot="number-field"]:visible')
      .filter({ has: page.locator("label", { hasText: "temperature" }) })
      .first();
    await expect(field).toBeVisible();
    await field.scrollIntoViewIfNeeded();

    const decrement = field.locator('[data-slot="number-field-decrement"]');
    const increment = field.locator('[data-slot="number-field-increment"]');
    await expect(decrement).toHaveAttribute("data-disabled", "true");
    await expect(increment).toBeEnabled();

    await page.mouse.move(2, 2);
    await settleVisualState(page);
    const disabledRest = await inspectStepper(decrement);
    await decrement.hover({ force: true });
    await settleVisualState(page);
    const disabledHover = await inspectStepper(decrement);
    await page.mouse.move(2, 2);
    await settleVisualState(page);
    const disabledAfterExit = await inspectStepper(decrement);

    await increment.hover();
    await settleVisualState(page);
    const enabledHover = await inspectStepper(increment);
    await page.mouse.move(2, 2);
    await settleVisualState(page);
    const enabledRest = await inspectStepper(increment);

    for (const state of [
      disabledRest,
      disabledHover,
      disabledAfterExit
    ]) {
      expect(state.background, JSON.stringify(state)).toBe(
        "rgba(0, 0, 0, 0)"
      );
      expect(state.borderStyle, JSON.stringify(state)).toBe("none");
      expect(state.borderWidth, JSON.stringify(state)).toBe(0);
      expect(state.visualBackground, JSON.stringify(state)).toBe(
        "rgba(0, 0, 0, 0)"
      );
      expect(state.hovered, JSON.stringify(state)).toBe(false);
    }

    expect(enabledHover.hover, JSON.stringify(enabledHover)).toBe(true);
    expect(enabledHover.visualBackground, JSON.stringify(enabledHover)).toBe(
      "rgb(245, 245, 245)"
    );
    expect(enabledRest.hover, JSON.stringify(enabledRest)).toBe(false);
    expect(enabledRest.visualBackground, JSON.stringify(enabledRest)).toBe(
      "rgba(0, 0, 0, 0)"
    );

    if (evidenceEnabled()) {
      await capture(page, `number-field-native-${viewport.width}x${viewport.height}.png`);
      await fs.mkdir(evidenceDirectory, { recursive: true });
      await fs.writeFile(
        path.join(
          evidenceDirectory,
          `number-field-native-${viewport.width}x${viewport.height}.json`
        ),
        `${JSON.stringify(
          {
            browser: "Chromium",
            states: {
              disabledAfterExit,
              disabledHover,
              disabledRest,
              enabledHover,
              enabledRest
            },
            viewport
          },
          null,
          2
        )}\n`
      );
    }
  });
}

async function inspectStepper(button: Locator) {
  return button.evaluate(element => {
    const visual = element.querySelector<HTMLElement>(
      '[data-slot="number-field-stepper-visual"]'
    );
    if (!visual) {
      throw new Error("Number stepper visual slot is unavailable");
    }
    const buttonStyle = getComputedStyle(element);
    const visualStyle = getComputedStyle(visual);
    return {
      background: buttonStyle.backgroundColor,
      borderColor: buttonStyle.borderTopColor,
      borderStyle: buttonStyle.borderTopStyle,
      borderWidth: parseFloat(buttonStyle.borderTopWidth),
      disabled: element.hasAttribute("data-disabled"),
      hover: element.matches(":hover"),
      hovered: element.hasAttribute("data-hovered"),
      pressed: element.hasAttribute("data-pressed"),
      visualBackground: visualStyle.backgroundColor,
      visualColor: visualStyle.color
    };
  });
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
  return process.env.NUMBER_FIELD_NATIVE_EVIDENCE === "1";
}
