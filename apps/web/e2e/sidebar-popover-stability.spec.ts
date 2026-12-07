import { expect, test, type Locator, type Page } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";

import { mockSchedulesAndRunCatalog, mockWorkspace, task } from "./fixtures";
import { routedEditor } from "./routed-editor";

const copy = {
  "zh-CN": {
    notificationPolicy: "通知策略",
    selectedPolicy: "每次执行后",
    keyboardPolicy: "执行失败时",
    timezone: "时区",
    nextRun: "下次运行"
  },
  en: {
    notificationPolicy: "Notification policy",
    selectedPolicy: "After every execution",
    keyboardPolicy: "On execution failure",
    timezone: "Timezone",
    nextRun: "Next run"
  }
} as const;

const viewports = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
] as const;

const planSelectViewports = [
  { width: 1062, height: 611 },
  ...viewports
] as const;

const planSelectCalculation = {
  engine: "metric-formula/v3",
  expression: "rate(equal([prediction], [expected]))",
  variables: [
    { name: "prediction", description: "Predicted label" },
    { name: "expected", description: "Reference label" }
  ],
  missing: "skip"
};

const planSelectTemplate = {
  id: "variables",
  version: "1",
  name: "Reusable classification",
  method_kind: "deterministic",
  reference_policy: "required",
  source: "user",
  metrics: [
    {
      name: "accuracy",
      version: "1",
      direction: "higher",
      scope: "aggregate",
      calculation: planSelectCalculation
    }
  ]
};

const planSelectPlan = {
  id: "plan-1",
  name: "Mapped classification",
  version: "1",
  task_id: task.id,
  task_version: "1",
  dataset_version_id: "version-1",
  solution_revisions: [{ solution_id: "sol-1", version: "1" }],
  evaluation_bindings: [
    {
      name: "Labels",
      template_id: planSelectTemplate.id,
      template_version: "1",
      parameters: {},
      metrics: []
    }
  ],
  repetitions: 1,
  random_seed: 42,
  execution_policy: { concurrency: 1 },
  decision_policy: {}
};

const maxLayoutDrift = 2;

type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
  top: number;
  bottom: number;
};

type LayoutSnapshot = {
  scrollY: number;
  scrollHeight: number;
  htmlOverflow: string;
  bodyOverflow: string;
  rail: Rect | null;
  header: Rect | null;
  firstItem: Rect | null;
  toolbar: Rect | null;
};

async function readLayout(page: Page): Promise<LayoutSnapshot> {
  return page.evaluate(() => {
    const readRect = (selector: string): Rect | null => {
      const element = document.querySelector<HTMLElement>(selector);
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      return {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        top: rect.top,
        bottom: rect.bottom
      };
    };

    return {
      scrollY: window.scrollY,
      scrollHeight: document.documentElement.scrollHeight,
      htmlOverflow: document.documentElement.style.overflow,
      bodyOverflow: document.body.style.overflow,
      rail: readRect('[data-slot="sidebar"][data-presentation="inline"]'),
      header: readRect('[data-slot="sidebar"] [data-slot="sidebar-header"]'),
      firstItem: readRect('[data-slot="sidebar-item"][data-sidebar-key]'),
      toolbar: readRect(".app-toolbar")
    };
  });
}

function expectLayoutUnchanged(reference: LayoutSnapshot, current: LayoutSnapshot) {
  expect(current.scrollY).toBe(reference.scrollY);
  expect(current.scrollHeight).toBe(reference.scrollHeight);
  expect(reference.htmlOverflow).toBe("");
  expect(current.htmlOverflow).toBe("");
  expect(current.bodyOverflow).toBe(reference.bodyOverflow);
  expect(reference.rail).not.toBeNull();
  expect(reference.header).not.toBeNull();
  expect(reference.firstItem).not.toBeNull();
  expect(reference.toolbar).not.toBeNull();
  expect(current.rail).not.toBeNull();
  expect(current.header).not.toBeNull();
  expect(current.firstItem).not.toBeNull();
  expect(current.toolbar).not.toBeNull();
  expect(Math.abs(current.rail!.y - reference.rail!.y)).toBeLessThanOrEqual(maxLayoutDrift);
  expect(Math.abs(current.rail!.height - reference.rail!.height)).toBeLessThanOrEqual(maxLayoutDrift);
  expect(Math.abs(current.header!.y - reference.header!.y)).toBeLessThanOrEqual(maxLayoutDrift);
  expect(Math.abs(current.firstItem!.y - reference.firstItem!.y)).toBeLessThanOrEqual(maxLayoutDrift);
  expect(Math.abs(current.toolbar!.y - reference.toolbar!.y)).toBeLessThanOrEqual(maxLayoutDrift);
}

async function expectOverlayPainted(locator: Locator) {
  const painted = await locator.evaluate((element) => {
    const computed = getComputedStyle(element);
    return {
      opacity: computed.opacity,
      clipPath: computed.clipPath,
      maskImage: computed.maskImage || computed.getPropertyValue("-webkit-mask-image")
    };
  });
  expect(painted.opacity).toBe("1");
  expect(painted.clipPath).toBe("none");
  expect(painted.maskImage).toBe("none");
}

async function expectCompactCalendar(locator: Locator) {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThanOrEqual(240);
  expect(box!.width).toBeLessThanOrEqual(420);
}

for (const language of ["zh-CN", "en"] as const) {
  const labels = copy[language];

  test(`non-modal select keeps the desktop shell fixed ${language}`, async ({ page }) => {
    await mockSchedulesAndRunCatalog(page, language);

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto("/schedules/new");

      const editor = routedEditor(page);
      await expect(editor).toBeVisible();
      await page.addStyleTag({
        content: ".workspace { min-height: 2000px !important; }"
      });

      const trigger = editor.getByRole("button", {
        name: labels.notificationPolicy,
        exact: false
      });
      await expect(trigger).toBeVisible();
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollHeight))
        .toBeGreaterThan(viewport.height + 800);

      await page.evaluate(() => window.scrollTo(0, 420));
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(400);

      const before = await readLayout(page);
      expect(before.rail).not.toBeNull();
      expect(Math.abs(before.rail!.height - viewport.height)).toBeLessThanOrEqual(1);

      const evidenceDirectory = path.resolve(
        process.cwd(),
        "../../acceptance/evidence/assets/sync-latest-sltable-native-search/sidebar-popover-stability"
      );
      const prefix = `${language}-${viewport.width}x${viewport.height}`;
      const capture = async (stage: string) => {
        if (process.env.SB_VISUAL_AUDIT !== "1") return;
        await fs.mkdir(evidenceDirectory, { recursive: true });
        await page.screenshot({ path: path.join(evidenceDirectory, `${prefix}-${stage}.png`) });
      };

      await capture("before");

      await trigger.click();
      const popover = page.locator('[data-slot="select-popover"]');
      const selectedOption = page.getByRole("option", {
        name: labels.selectedPolicy,
        exact: true
      });
      await expect(popover).toBeVisible();
      await expect(selectedOption).toBeVisible();
      await expectOverlayPainted(popover);
      await expect(selectedOption).toBeInViewport();
      const open = await readLayout(page);
      expectLayoutUnchanged(before, open);
      await capture("open");

      await page.keyboard.press("Escape");
      await expect(popover).toBeHidden();
      const closed = await readLayout(page);
      expectLayoutUnchanged(before, closed);
      await capture("closed");

      await trigger.click();
      await expect(popover).toBeVisible();
      await trigger.click();
      await expect(popover).toBeHidden();
      const triggerClosed = await readLayout(page);
      expectLayoutUnchanged(before, triggerClosed);

      await trigger.click();
      await expect(popover).toBeVisible();
      await page.mouse.click(4, 4);
      await expect(popover).toBeHidden();
      const outsideClosed = await readLayout(page);
      expectLayoutUnchanged(before, outsideClosed);

      await trigger.focus();
      await trigger.press("Enter");
      await expect(popover).toBeVisible();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await expect(popover).toBeHidden();
      await expect(trigger).toContainText(labels.keyboardPolicy);
      const keyboardSelected = await readLayout(page);
      expectLayoutUnchanged(before, keyboardSelected);

      await trigger.click();
      await expect(popover).toBeVisible();
      await selectedOption.click();
      await expect(popover).toBeHidden();
      await expect(trigger).toContainText(labels.selectedPolicy);
      const selected = await readLayout(page);
      expectLayoutUnchanged(before, selected);
      await capture("selected");

      const pageOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(pageOverflow).toBeLessThanOrEqual(1);

      if (process.env.SB_VISUAL_AUDIT === "1") {
        await fs.writeFile(
          path.join(evidenceDirectory, `${prefix}.json`),
          `${JSON.stringify(
            {
              language,
              viewport,
              triggerLabel: labels.notificationPolicy,
              selectedLabel: labels.selectedPolicy,
              keyboardSelectedLabel: labels.keyboardPolicy,
              before,
              open,
              closed,
              triggerClosed,
              outsideClosed,
              keyboardSelected,
              selected,
              pageOverflow
            },
            null,
            2
          )}\n`
        );
      }
    }
  });

  test(`plan variable select keeps the desktop shell fixed ${language}`, async ({ page }) => {
    await mockWorkspace(page, true, { language });
    await page.route("**/api/v1/evaluation-templates**", route =>
      route.fulfill({ json: { items: [planSelectTemplate] } })
    );
    await page.route("**/api/v1/plans**", route => {
      const path = new URL(route.request().url()).pathname;
      if (path === "/api/v1/plans") return route.fulfill({ json: { items: [planSelectPlan] } });
      if (path === "/api/v1/plans/plan-1") return route.fulfill({ json: planSelectPlan });
      if (path === "/api/v1/plans/plan-1/availability") {
        return route.fulfill({ json: { executable: true, blockers: [] } });
      }
      if (path === "/api/v1/plans/plan-1/executions") {
        return route.fulfill({ json: { items: [] } });
      }
      return route.fulfill({ json: { items: [] } });
    });

    for (const viewport of planSelectViewports) {
      await page.setViewportSize(viewport);
      await page.goto("/plans/plan-1");

      const editor = routedEditor(page);
      await expect(
        editor.getByRole("heading", {
          name: language === "zh-CN" ? "编辑评测计划" : "Edit benchmark plan",
          exact: true
        })
      ).toBeVisible();
      await editor.locator('[data-editor-target="plan-evaluations"] button').click();
      await page.addStyleTag({
        content: ".workspace { min-height: 2000px !important; }"
      });

      const mapping = editor.locator(".metric-variable-mappings").first();
      await expect(mapping).toBeVisible();
      const trigger = mapping.locator('[data-slot="select-trigger"]').first();
      await expect(trigger).toBeVisible();

      await page.evaluate(() => window.scrollTo(0, 650));
      await trigger.scrollIntoViewIfNeeded();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

      const before = await readLayout(page);
      expect(before.rail).not.toBeNull();
      expect(Math.abs(before.rail!.height - viewport.height)).toBeLessThanOrEqual(1);

      const evidenceDirectory = path.resolve(
        process.cwd(),
        "../../acceptance/evidence/assets/sync-latest-sltable-native-search/sidebar-popover-stability"
      );
      const prefix = `${language}-${viewport.width}x${viewport.height}-plan-variable-select`;
      const capture = async (stage: string) => {
        if (process.env.SB_VISUAL_AUDIT !== "1") return;
        await fs.mkdir(evidenceDirectory, { recursive: true });
        await page.screenshot({ path: path.join(evidenceDirectory, `${prefix}-${stage}.png`) });
      };

      await capture("before");
      await trigger.click();
      const popover = page.locator('[data-slot="select-popover"]:visible');
      await expect(popover).toBeVisible();
      await expectOverlayPainted(popover);
      await expect(popover.getByRole("option").first()).toBeVisible();
      const open = await readLayout(page);
      expectLayoutUnchanged(before, open);
      await capture("open");

      await page.keyboard.press("Escape");
      await expect(popover).toBeHidden();
      const closed = await readLayout(page);
      expectLayoutUnchanged(before, closed);
      await capture("closed");

      const pageOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(pageOverflow).toBeLessThanOrEqual(1);

      if (process.env.SB_VISUAL_AUDIT === "1") {
        await fs.writeFile(
          path.join(evidenceDirectory, `${prefix}.json`),
          `${JSON.stringify(
            {
              language,
              viewport,
              triggerLabel: await trigger.getAttribute("aria-label"),
              before,
              open,
              closed,
              pageOverflow
            },
            null,
            2
          )}\n`
        );
      }
    }
  });

  test(`non-modal combobox and date picker keep the desktop shell fixed ${language}`, async ({
    page
  }) => {
    await mockSchedulesAndRunCatalog(page, language);

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto("/schedules/new");

      const editor = routedEditor(page);
      await expect(editor).toBeVisible();
      await page.addStyleTag({
        content: ".workspace { min-height: 2000px !important; }"
      });

      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollHeight))
        .toBeGreaterThan(viewport.height + 800);

      await page.evaluate(() => window.scrollTo(0, 420));
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(400);

      const before = await readLayout(page);
      expect(before.rail).not.toBeNull();

      const evidenceDirectory = path.resolve(
        process.cwd(),
        "../../acceptance/evidence/assets/sync-latest-sltable-native-search/sidebar-popover-stability"
      );
      const prefix = `${language}-${viewport.width}x${viewport.height}`;
      const capture = async (stage: string) => {
        if (process.env.SB_VISUAL_AUDIT !== "1") return;
        await fs.mkdir(evidenceDirectory, { recursive: true });
        await page.screenshot({ path: path.join(evidenceDirectory, `${prefix}-${stage}.png`) });
      };

      const timezoneField = editor
        .locator(".library-combobox")
        .filter({ hasText: labels.timezone });
      await expect(timezoneField).toBeVisible();
      await timezoneField.locator('[data-slot="combobox-trigger"]').click();
      const comboboxPopover = page.locator('[data-slot="combobox-popover"]:visible');
      await expect(comboboxPopover).toBeVisible();
      await expectOverlayPainted(comboboxPopover);
      await expect(comboboxPopover.getByRole("option").first()).toBeInViewport();
      const timezoneOpen = await readLayout(page);
      expectLayoutUnchanged(before, timezoneOpen);
      await capture("timezone-open");
      await page.keyboard.press("Escape");
      await expect(comboboxPopover).toBeHidden();
      const timezoneClosed = await readLayout(page);
      expectLayoutUnchanged(before, timezoneClosed);

      const dateField = editor
        .locator('[data-slot="date-picker"]')
        .filter({ hasText: labels.nextRun });
      await expect(dateField).toBeVisible();
      await dateField.locator('[data-slot="date-picker-calendar-trigger"]').click();
      const datePopover = page.locator('[data-slot="date-picker-popover"]:visible');
      await expect(datePopover).toBeVisible();
      await expectOverlayPainted(datePopover);
      await expectCompactCalendar(datePopover);
      const dateOpen = await readLayout(page);
      expectLayoutUnchanged(before, dateOpen);
      await capture("date-open");
      await page.keyboard.press("Escape");
      await expect(datePopover).toBeHidden();
      const dateClosed = await readLayout(page);
      expectLayoutUnchanged(before, dateClosed);

      const pageOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(pageOverflow).toBeLessThanOrEqual(1);

      if (process.env.SB_VISUAL_AUDIT === "1") {
        await fs.mkdir(evidenceDirectory, { recursive: true });
        await fs.writeFile(
          path.join(evidenceDirectory, `${prefix}-form-popovers.json`),
          `${JSON.stringify(
            {
              language,
              viewport,
              timezoneLabel: labels.timezone,
              nextRunLabel: labels.nextRun,
              before,
              timezoneOpen,
              timezoneClosed,
              dateOpen,
              dateClosed,
              pageOverflow
            },
            null,
            2
          )}\n`
        );
      }
    }
  });
}

