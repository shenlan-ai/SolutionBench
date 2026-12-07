import { expect, test, type Locator } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";

import { mockWorkspace } from "./fixtures";
import { routedEditor } from "./routed-editor";

const evidenceRoot = process.env.TASK_AUTO_ID_EVIDENCE;

for (const language of ["zh-CN", "en"] as const) {
  for (const [width, height] of [
    [1280, 720],
    [1440, 900],
    [1920, 1080]
  ] as const) {
    test(`auto-generates Task IDs without exposing an ID field ${language} ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await mockWorkspace(page, true, { language });
      const writes: Record<string, unknown>[] = [];
      await page.route("**/api/v1/tasks", async (route) => {
        if (route.request().method() === "POST") {
          writes.push(route.request().postDataJSON());
        }
        return route.fallback();
      });

      const en = language === "en";
      await page.goto("/tasks/new");
      let editor = routedEditor(page);
      const idLabel = en ? "Unique ID" : "唯一 ID";
      const advancedIdLabel = en ? "Resource identifier (advanced)" : "资源标识（高级）";
      const nameLabel = en ? "Name" : "名称";
      const nameInput = editor.getByRole("textbox", { name: nameLabel, exact: true });
      await expect(nameInput).toBeVisible();
      await expect(editor.getByRole("textbox", { name: idLabel, exact: true })).toHaveCount(0);
      await expect(editor.getByText(advancedIdLabel, { exact: true })).toHaveCount(0);

      const nameSurface = nameInput.locator(
        'xpath=ancestor::*[@data-slot="input-surface"][1]'
      );
      await expect(nameSurface).toHaveCount(1);
      const restFocus = await inspectInputSurface(nameSurface);
      await nameInput.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(nameInput).toBeFocused();
      const keyboardFocus = await inspectInputSurface(nameSurface);
      expect(keyboardFocus.inputModality).toBe("keyboard");
      expect(parseFloat(keyboardFocus.outlineWidth)).toBeGreaterThanOrEqual(2);
      expect(keyboardFocus.outlineStyle).not.toBe("none");
      expect(keyboardFocus.focusContrast).toBeGreaterThanOrEqual(3);

      await nameInput.click();
      await page.mouse.move(1, 1);
      await page.waitForTimeout(250);
      const pointerFocus = await inspectInputSurface(nameSurface);
      expect(pointerFocus.inputModality).toBe("pointer");
      expect(
        pointerFocus.outlineStyle === "none" || parseFloat(pointerFocus.outlineWidth) === 0
      ).toBe(true);
      expect(pointerFocus.boxShadow).toBe(restFocus.boxShadow);

      const name = en ? "Generated identity task" : "自动标识任务";
      await nameInput.fill(name);
      if (evidenceRoot) {
        await fs.mkdir(path.resolve(evidenceRoot), { recursive: true });
        await page.screenshot({
          path: path.join(
            path.resolve(evidenceRoot),
            `${language}-${width}x${height}-create.png`
          )
        });
      }

      await editor.locator('[data-editor-target="contract"] button').click();
      await editor.getByRole("button", {
        name: en ? "Create Task" : "创建任务",
        exact: true
      }).click();
      await expect.poll(() => writes.length).toBe(1);
      await expect(page).toHaveURL(/\/tasks\/task-\d+$/);
      const firstPath = new URL(page.url()).pathname;
      const firstID = page.url().match(/\/tasks\/(task-\d+)$/)?.[1];
      expect(firstID).toMatch(/^task-\d+$/);
      expect(writes[0]).not.toHaveProperty("id");

      editor = routedEditor(page);
      await expect(editor.getByRole("textbox", { name: nameLabel, exact: true })).toHaveValue(name);
      await expect(editor.getByRole("textbox", { name: idLabel, exact: true })).toHaveCount(0);
      await expect(editor.getByText(advancedIdLabel, { exact: true })).toHaveCount(0);
      await editor.getByRole("textbox", { name: nameLabel, exact: true }).fill(`${name} revision`);
      await editor.locator('[data-editor-target="contract"] button').click();
      await editor.getByRole("button", {
        name: en ? "Save Task revision" : "另存 Task 修订",
        exact: true
      }).click();
      await expect.poll(() => writes.length).toBe(2);
      expect(writes[1]).not.toHaveProperty("id");
      await expect.poll(() => new URL(page.url()).pathname).not.toBe(firstPath);
      await expect.poll(() => new URL(page.url()).pathname).toMatch(/\/tasks\/task-\d+$/);
      await expect(routedEditor(page).getByRole("textbox", { name: nameLabel, exact: true })).toHaveValue(`${name} revision`);
      const secondID = page.url().match(/\/tasks\/(task-\d+)$/)?.[1];
      expect(secondID).toMatch(/^task-\d+$/);
      expect(secondID).not.toBe(firstID);
      await routedEditor(page).locator('[data-editor-target="contract"] button').click();
      await expect(routedEditor(page).getByRole("button", {
        name: en ? "Save Task revision" : "另存 Task 修订",
        exact: true
      })).toBeDisabled();

      if (evidenceRoot) {
        const evidence = await routedEditor(page).evaluate((element) => ({
          idInputs: Array.from(element.querySelectorAll("input")).filter((input) =>
            /unique id|唯一 id/i.test(input.getAttribute("aria-label") ?? input.name)
          ).length,
          pageOverflow: document.documentElement.scrollWidth > innerWidth
        }));
        await fs.writeFile(
          path.join(
            path.resolve(evidenceRoot),
            `${language}-${width}x${height}-edit.json`
          ),
          JSON.stringify(
            {
              url: page.url(),
              writes,
              evidence: {
                ...evidence,
                restFocus,
                keyboardFocus,
                pointerFocus
              }
            },
            null,
            2
          )
        );
        await page.screenshot({
          path: path.join(
            path.resolve(evidenceRoot),
            `${language}-${width}x${height}-edit.png`
          )
        });
      }
    });
  }
}

async function inspectInputSurface(surface: Locator) {
  return surface.evaluate((element) => {
    type Color = [number, number, number, number];
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Canvas color parsing is unavailable");

    const parse = (value: string): Color => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      const channels = context.getImageData(0, 0, 1, 1).data;
      return [channels[0], channels[1], channels[2], channels[3] / 255];
    };
    const over = (front: Color, back: Color): Color => {
      const alpha = front[3] + back[3] * (1 - front[3]);
      return alpha
        ? [
            ...[0, 1, 2].map(
              index =>
                (front[index] * front[3] + back[index] * back[3] * (1 - front[3])) /
                alpha
            ),
            alpha
          ] as Color
        : [0, 0, 0, 0];
    };
    const luminance = (color: Color) =>
      color
        .slice(0, 3)
        .map(channel => channel / 255)
        .map(channel =>
          channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
        )
        .reduce(
          (sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index],
          0
        );

    const ancestors: Color[] = [];
    for (let ancestor = element.parentElement; ancestor; ancestor = ancestor.parentElement) {
      ancestors.push(parse(getComputedStyle(ancestor).backgroundColor));
      if (ancestor === document.body) break;
    }
    let background: Color = [255, 255, 255, 1];
    for (const layer of ancestors.reverse()) background = over(layer, background);
    const style = getComputedStyle(element);
    const foreground = over(parse(style.outlineColor), background);
    const foregroundLuminance = luminance(foreground);
    const backgroundLuminance = luminance(background);

    return {
      inputModality: document.documentElement.dataset.inputModality,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      outlineColor: style.outlineColor,
      outlineOffset: style.outlineOffset,
      boxShadow: style.boxShadow,
      borderColor: style.borderColor,
      backgroundColor: style.backgroundColor,
      focusContrast:
        (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
        (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
    };
  });
}
