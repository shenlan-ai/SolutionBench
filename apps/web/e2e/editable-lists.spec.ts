import { expect, test, type Locator, type Page } from "@playwright/test";
import { mockWorkspace, task } from "./fixtures";
import fs from "node:fs/promises";
import { routedEditor } from "./routed-editor";

test.use({ hasTouch: true, video: "on" });

async function touchDrag(page: Page, from: Locator, to: Locator) {
  await from.scrollIntoViewIfNeeded();
  await to.scrollIntoViewIfNeeded();
  const a = (await from.boundingBox())!, b = (await to.boundingBox())!;
  const session = await page.context().newCDPSession(page);
  const start = { x: a.x + a.width / 2, y: a.y + a.height / 2 };
  const end = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [start] });
  for (let step = 1; step <= 8; step++) await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: start.x + (end.x - start.x) * step / 8, y: start.y + (end.y - start.y) * step / 8 }] });
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await session.detach();
}

for (const language of ["zh-CN", "en"] as const) {
  test(`routed editor metric bubbles keep headers on one line ${language}`, async ({ page }) => {
    await mockWorkspace(page, true, { language });
    await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({
      json: {
        items: [{
          id: "drag",
          version: "1",
          name: "Drag template",
          source: "user",
          method_kind: "deterministic",
          reference_policy: "none",
          metrics: ["first", "second"].map(name => ({
            name,
            version: "1",
            direction: "higher",
            scope: "aggregate"
          }))
        }]
      }
    }));
    await page.goto("/evaluation-templates/drag%401");

    const editor = routedEditor(page);
    await expect(editor.getByRole("heading", {
      name: language === "en" ? "Edit evaluation template" : "编辑评测模板",
      exact: true
    })).toBeVisible();
    await editor.locator('[data-editor-target="metrics"] button').click();

    const list = editor.locator(".template-metric-list");
    const bubbles = list.locator(":scope > .template-metric-bubble");
    const headings = bubbles.locator(":scope > .content-disclosure > .content-disclosure-heading");
    const metricName = language === "en" ? "Metric name" : "指标名称";
    await expect(bubbles).toHaveCount(2);
    await expect(headings).toHaveCount(2);
    await expect(list.locator("[data-slot='table']")).toHaveCount(0);
    await expect(list.getByRole("columnheader")).toHaveCount(0);
    await expect(list.locator(".field-list-name-editor-compact")).toHaveCount(2);

    for (const width of [1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: width === 1280 ? 720 : width === 1440 ? 900 : 1080 });
      const geometry = await headings.evaluateAll(elements => elements.map(heading => {
        const label = heading.querySelector<HTMLElement>('[data-slot="inline-edit"] [id$="-label"]');
        if (!label) throw new Error("Metric bubble is missing its accessible name label");
        const children = Array.from(heading.children).map(child => {
          const rect = child.getBoundingClientRect();
          return {
            className: child.className,
            center: rect.top + rect.height / 2
          };
        });
        const headingRect = heading.getBoundingClientRect();
        const labelRect = label.parentElement?.getBoundingClientRect() ?? label.getBoundingClientRect();
        return {
          headingHeight: headingRect.height,
          centerSpread: Math.max(...children.map(child => child.center)) -
            Math.min(...children.map(child => child.center)),
          childCount: children.length,
          childClasses: children.map(child => child.className),
          accessibleLabelWidth: labelRect.width,
          accessibleLabelHeight: labelRect.height,
          labelText: label.textContent
        };
      }));

      for (const bubble of geometry) {
        expect(bubble.childCount).toBeGreaterThanOrEqual(4);
        expect(bubble.childClasses.join(" ")).toContain("field-list-drag-handle");
        expect(bubble.childClasses.join(" ")).toContain("content-disclosure-header");
        expect(bubble.childClasses.join(" ")).toContain("content-disclosure-trigger-icon");
        expect(bubble.childClasses.join(" ")).toContain("field-list-remove");
        expect(bubble.headingHeight).toBeLessThanOrEqual(60);
        expect(bubble.centerSpread).toBeLessThanOrEqual(1.5);
        expect(bubble.accessibleLabelWidth).toBeLessThanOrEqual(1);
        expect(bubble.accessibleLabelHeight).toBeLessThanOrEqual(1);
        expect(bubble.labelText).toBe(metricName);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    }

    if (process.env.ROUTED_EDITOR_TABLE_EVIDENCE) {
      await fs.mkdir(process.env.ROUTED_EDITOR_TABLE_EVIDENCE, { recursive: true });
      await bubbles.first().scrollIntoViewIfNeeded();
      await page.screenshot({
        path: `${process.env.ROUTED_EDITOR_TABLE_EVIDENCE}/${language}-1440-editor-bubbles.png`,
        fullPage: true
      });
    }
  });

  for (const width of [1440, 1024, 390, 320]) {
    test(`metric bubbles add, rename and reorder ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      if (width === 320) await page.emulateMedia({ reducedMotion: "reduce" });
      await mockWorkspace(page, true, { language });
      const en = language === "en";
      let writes = 0;
      page.on("request", request => {
        if (request.url().includes("/api/v1/evaluation-templates") && ["POST", "PUT", "DELETE"].includes(request.method())) writes++;
      });
      await page.route("**/api/v1/evaluation-templates**", route => route.fulfill({ json: { items: [{ id: "drag", version: "1", name: "Drag template", source: "user", method_kind: "deterministic", reference_policy: "none", metrics: ["first", "second"].map(name => ({ name, version: "1", direction: "higher", scope: "aggregate" })) }] } }));
      await page.goto("/evaluation-templates/drag%401");
      const editor = routedEditor(page);
      await expect(editor.getByRole("heading", { name: en ? "Edit evaluation template" : "编辑评测模板", exact: true })).toBeVisible();
      await editor.locator('[data-editor-target="metrics"] button').click();
      const list = editor.locator(".template-metric-list");
      const bubbles = list.locator(":scope > .template-metric-bubble");
      const inlineEdits = bubbles.locator(":scope > .content-disclosure > .content-disclosure-heading .field-list-name-editor [data-slot='inline-edit']");
      const names = inlineEdits.locator("input");
      const displayedNames = bubbles.locator(":scope > .content-disclosure > .content-disclosure-heading .content-disclosure-title [data-slot='inline-edit-value']");
      const handles = bubbles.locator(":scope > .content-disclosure > .content-disclosure-heading .field-list-drag-handle button");
      await expect(bubbles).toHaveCount(2);
      await expect(list.locator("[data-slot='table']")).toHaveCount(0);
      const addMetric = list.getByRole("button", {
        name: en ? "Add metric" : "添加指标",
        exact: true
      });
      for (const action of [addMetric, handles.first()]) {
        const metrics = await action.evaluate(button => {
          const root = button.closest<HTMLElement>('[data-slot="button"]') ?? button;
          const icon = button.querySelector<SVGElement>('[data-slot="button-icon-start"] svg');
          return {
            root: root.getBoundingClientRect().toJSON(),
            control: button.getBoundingClientRect().toJSON(),
            icon: icon?.getBoundingClientRect().toJSON() ?? null
          };
        });
        expect(metrics.icon?.width).toBeGreaterThanOrEqual(13.5);
        expect(metrics.icon?.width).toBeLessThanOrEqual(14.5);
        expect(metrics.icon?.height).toBeGreaterThanOrEqual(13.5);
        expect(metrics.icon?.height).toBeLessThanOrEqual(14.5);
        expect(metrics.control.height).toBeLessThanOrEqual(metrics.root.height);
        expect(metrics.control.bottom).toBeLessThanOrEqual(metrics.root.bottom + 0.5);
      }
      await addMetric.click();
      await expect(names.last()).toBeFocused();
      await expect(bubbles).toHaveCount(3);
      await names.last().press("Enter");
      await expect(displayedNames).toHaveCount(3);
      expect(await list.locator(":scope > .field-list-add-bar").evaluate(bar => bar.getBoundingClientRect().top >= bar.previousElementSibling!.getBoundingClientRect().bottom)).toBe(true);
      if (width === 1440) {
        await handles.first().focus();
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Tab");
        await expect(handles.first()).toBeFocused();
        await expect.poll(() => handles.first().evaluate(button => {
          const root = button.closest<HTMLElement>('[data-slot="button"]');
          return root ? getComputedStyle(root).borderColor : "";
        })).toBe("rgb(82, 82, 82)");
        const dragFocusStyle = await handles.first().evaluate(button => {
          const root = button.closest<HTMLElement>('[data-slot="button"]')!;
          const control = getComputedStyle(button);
          return {
            modality: document.documentElement.dataset.inputModality,
            focusVisible: button.hasAttribute("data-focus-visible"),
            rootBorder: getComputedStyle(root).border,
            controlBorderStyle: control.borderStyle,
            controlOutlineStyle: control.outlineStyle,
            controlShadow: control.boxShadow
          };
        });
        expect(dragFocusStyle).toEqual({
          modality: "keyboard",
          focusVisible: true,
          rootBorder: "1px solid rgb(82, 82, 82)",
          controlBorderStyle: "none",
          controlOutlineStyle: "none",
          controlShadow: "none"
        });
      }
      await handles.first().dragTo(bubbles.nth(1));
      await expect(displayedNames.first()).toHaveText("second");
      await expect(handles.nth(1)).toBeFocused();
      await handles.nth(1).press("Space"); await handles.nth(1).press("ArrowUp"); await handles.nth(1).press("Enter");
      await expect(displayedNames.first()).toHaveText("first");
      await handles.first().press("Space"); await handles.first().press("ArrowDown"); await handles.first().press("Escape");
      await expect(editor).toBeVisible(); await expect(displayedNames.first()).toHaveText("first");
      if (width < 600) {
        const collapse = bubbles.locator(":scope > .content-disclosure > .content-disclosure-heading .content-disclosure-trigger-icon");
        for (let index = 0; index < await collapse.count(); index++) await collapse.nth(index).click();
        await expect(bubbles.locator(':scope > .content-disclosure > .content-disclosure-body[data-state="open"]')).toHaveCount(0);
      }
      await touchDrag(page, handles.first(), handles.nth(1));
      await expect(displayedNames.first()).toHaveText("second");
      const firstInlineEdit = inlineEdits.first();
      const firstEditTrigger = firstInlineEdit.getByRole("button", {
        name: en ? "Edit: Metric name" : "编辑: 指标名称",
        exact: true
      });
      await handles.first().press("Tab");
      await expect(firstEditTrigger).toBeFocused();
      await firstEditTrigger.press("Enter");
      const firstNameInput = firstInlineEdit.locator("input");
      await expect(firstNameInput).toBeFocused();
      await names.first().press("Home"); await names.first().pressSequentially("long_");
      await names.first().press("Enter");
      await expect(displayedNames.first()).toHaveText("long_second");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      if (process.env.INLINE_FIELD_EVIDENCE) {
        await fs.mkdir(process.env.INLINE_FIELD_EVIDENCE, { recursive: true });
        await page.screenshot({ path: `${process.env.INLINE_FIELD_EVIDENCE}/${language}-${width}-sorting.png` });
      }
      await editor
        .locator(".sheet-actions")
        .getByRole("button", { name: en ? "Cancel" : "取消", exact: true })
        .click();
      expect(writes).toBe(0);
    });
  }

  test(`plan collection add and method drag ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 1000 });
    await mockWorkspace(page, true, { language });
    const en = language === "en";
    const bindings = ["First", "Second"].map(name => ({ name, template_id: "classification-evaluation", template_version: "1", parameters: {}, metrics: [] }));
    const dragPlan = { id: "plan-1", name: "Drag plan", version: "1", task_id: task.id, task_version: "1", dataset_version_id: "version-1", solution_revisions: [{ solution_id: "sol-1", version: "1" }], evaluation_bindings: bindings, repetitions: 1, random_seed: 42, execution_policy: { concurrency: 1 } };
    await page.route("**/api/v1/plans**", route => {
      const path = new URL(route.request().url()).pathname;
      if (path === "/api/v1/plans") return route.fulfill({ json: { items: [dragPlan] } });
      if (path === "/api/v1/plans/plan-1") return route.fulfill({ json: dragPlan });
      if (path === "/api/v1/plans/plan-1/availability") return route.fulfill({ json: { executable: true, blockers: [] } });
      if (path === "/api/v1/plans/plan-1/executions") return route.fulfill({ json: { items: [] } });
      return route.fulfill({ json: { items: [] } });
    });
    await page.goto("/plans/plan-1");
    const editor = routedEditor(page);
    await expect(editor.getByRole("heading", { name: en ? "Edit benchmark plan" : "编辑评测计划", exact: true })).toBeVisible({ timeout: 15_000 });
    await editor.locator('[data-editor-target="plan-solutions"] button').click();
    const candidates = editor.locator('[data-editor-section="plan-solutions"]');
    await candidates.getByRole("button", { name: en ? "Remove candidate solution 1" : "移除参评方案 1", exact: true }).click();
    await candidates.getByRole("button", { name: en ? "Add candidate solution" : "添加参评方案", exact: true }).click();
    await expect(candidates.locator(".business-selection-row")).toHaveCount(1);
    await expect(candidates.locator('.business-selection-row [data-slot="combobox-input"]')).toBeFocused();
    await editor.locator('[data-editor-target="plan-evaluations"] button').click();
    const list = editor.locator(".business-reorder-list"), rows = list.locator(":scope > article");
    await expect(rows.locator("[data-slot=accordion-trigger]")).toHaveCount(0);
    await expect(rows.nth(1).locator(".evaluation-method-body")).toBeVisible();
    await rows.first().locator(".field-list-drag-handle button").dragTo(rows.nth(1).locator(".evaluation-method-heading"));
    await expect(rows.first().locator(".evaluation-method-heading")).toContainText("Second");
    await expect(rows.first().locator(".evaluation-method-body")).toBeVisible();
    await list.getByRole("button", { name: en ? "Add evaluation method" : "添加评测方法", exact: true }).click();
    await expect(rows).toHaveCount(3);
    await expect(rows.last().locator(".evaluation-method-heading")).toBeFocused();
    await expect(list.getByRole("button", { name: /Move .* (up|down)|[上下]移/ })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await editor
      .locator(".sheet-actions")
      .getByRole("button", { name: en ? "Cancel" : "取消", exact: true })
      .click();
  });

  test(`nested drag affects only its owning list ${language}`, async ({ page }) => {
    await mockWorkspace(page, true, { language });
    const en = language === "en";
    await page.route("**/api/v1/solution-templates**", route => route.fulfill({ json: { items: [{ id: "nested", version: "1", name: "Nested", source: "user", parameters: [], manifest: { provider: "http", matrix: [[1, 2], [3, 4]] } }] } }));
    await page.goto("/solution-templates/nested%401");
    const editor = routedEditor(page);
    await expect(editor.getByRole("heading", { name: en ? "Edit solution template" : "编辑方案模板", exact: true })).toBeVisible();
    await editor.locator('[data-editor-target="advanced"] button').click();
    const path = en ? "Template manifest.matrix" : "模板清单.matrix";
    const outer = editor.locator(`[data-field-list-label="${path}"]`);
    const inner = editor.locator(`[data-field-list-label="${path}[0]"]`);
    await inner.locator(".field-list-drag-handle button").first().dragTo(inner.locator(".field-list-row").nth(1));
    await expect(inner.getByRole("textbox", { name: `${path}[0][0]`, exact: true })).toHaveValue("2");
    await expect(outer.locator(":scope > .field-list-bubbles > .field-list-bubble")).toHaveCount(2);
    await expect(outer.locator("table, [role='table'], [data-slot='table']")).toHaveCount(0);
    await expect(outer.locator(":scope > .field-list-bubbles > .field-list-bubble > .content-disclosure > .content-disclosure-body .field-list-detail")).toHaveCount(2);
    const dragLabel = en ? "Drag to reorder" : "拖动调整";
    await outer
      .getByRole("button", { name: `${dragLabel} ${path}[0]`, exact: true })
      .dragTo(outer.getByRole("button", { name: `${dragLabel} ${path}[1]`, exact: true }));
    await expect(outer.getByRole("textbox", { name: `${path}[1][0]`, exact: true })).toHaveValue("2");
    await editor.getByRole("region", { name: en ? "Template manifest" : "模板清单", exact: true }).getByRole("tab", { name: en ? "JSON editor" : "JSON 编辑", exact: true }).click();
    expect(JSON.parse(await editor.locator("textarea.code-editor, .code-editor textarea").inputValue()).matrix).toEqual([[3, 4], [2, 1]]);
  });
}
