import { expect, test, type Locator, type Page } from "@playwright/test";
import fs from "node:fs/promises";
import { inspectConfigurationSurfaces } from "./configuration-surfaces";
import { expectReadableText } from "./contrast";
import { mockSchedulesAndRunCatalog, mockWorkspace } from "./fixtures";
import { routedCatalogLink, routedEditor } from "./routed-editor";
test.use({ actionTimeout: 5000 });

test("contextual help uses one concise light native surface", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockWorkspace(page);
  await page.goto("/tasks");

  const trigger = page.locator(".help-tooltip-trigger").first();
  await trigger.hover();
  const helpCard = page.getByRole("tooltip");
  await expect(helpCard).toBeVisible();

  const surface = helpCard.locator('[data-slot="tooltip"].help-tooltip-surface');
  const content = surface.locator(".help-tooltip-content");
  await expect(surface).toHaveCount(1);
  await expect(content).toHaveCount(1);
  await expect(surface).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(surface).toHaveCSS("background-image", "none");
  await expect(surface).toHaveCSS("color", "rgb(23, 23, 23)");
  await expect(content).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(content).toHaveCSS("color", "rgb(23, 23, 23)");
  await expect(content).toHaveCSS("padding", "0px");
  await expect(content).toHaveCSS("border-top-width", "0px");
  await expect(surface.locator('[data-slot="tooltip"]')).toHaveCount(0);
  await expectReadableText(helpCard);

  const box = await surface.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(1440);
  expect(box!.y + box!.height).toBeLessThanOrEqual(900);

  await page.mouse.move(1, 1);
  await expect(helpCard).toHaveCount(0);

  const keyboardTrigger = trigger.locator('[data-slot="button-control"]');
  await keyboardTrigger.evaluate(element => element.blur());
  await keyboardTrigger.focus();
  await expect(helpCard).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(helpCard).toHaveCount(0);
});

test('long contextual help supports scrolling without leaving the editor page', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await mockWorkspace(page, true);
  const description = '长说明需要完整阅读，字段、公式与异常处理遵循各自规则。'.repeat(100);
  await page.route('**/api/v1/evaluation-templates**', route => route.fulfill({ json: { items: [{ id: 'long-help', version: '1', name: 'Long help', description, source: 'user', method_kind: 'deterministic', reference_policy: 'none', metrics: [] }] } }));
  await page.goto('/evaluation-templates/long-help%401');
  const editor = routedEditor(page);
  await editor.getByRole('button', { name: '帮助：Long help', exact: true }).click();
  const helpCard = page.getByRole('tooltip');
  await expect(helpCard).toHaveText(description);
  await expectReadableText(helpCard);
  const helpSurface = helpCard.locator('[data-slot="tooltip"].help-tooltip-surface');
  const helpBox = await helpSurface.boundingBox();
  expect(helpBox).not.toBeNull();
  expect(helpBox!.x).toBeGreaterThanOrEqual(0);
  expect(helpBox!.y).toBeGreaterThanOrEqual(0);
  expect(helpBox!.x + helpBox!.width).toBeLessThanOrEqual(375);
  expect(helpBox!.y + helpBox!.height).toBeLessThanOrEqual(900);
  await helpCard.hover();
  await page.mouse.wheel(0, 500);
  await expect.poll(() => helpCard.locator('.help-tooltip-content').evaluate(element => element.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(helpCard).toHaveCount(0);
  await expect(editor.getByRole('heading', { name: '编辑评测模板', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

async function audit(page: Page) {
  const configuration = await inspectConfigurationSurfaces(page);
  expect(configuration.violations, JSON.stringify(configuration.violations, null, 2)).toEqual([]);
  expect(configuration.mismatches, JSON.stringify(configuration.mismatches, null, 2)).toEqual([]);
  if (configuration.rootCount > 0) {
    expect(
      configuration.bubbleCount,
      `Configuration roots without bubbles: ${JSON.stringify(configuration.roots, null, 2)}`
    ).toBeGreaterThan(0);
  }
  await expect(page.locator(".field-list-expand")).toHaveCount(0);
  await expect(page.locator("table table")).toHaveCount(0);
  await expect(page.locator('.field-list-detail-row[aria-hidden="true"]')).toHaveCount(0);
  await expect(page.locator('[data-slot="table-head"] .help-tooltip-trigger')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  expect(await page.locator('.editor-outline-label:visible').evaluateAll(labels => labels.every(label => label.scrollWidth <= label.clientWidth + 1))).toBe(true);
  const sizes = await page.locator('.help-tooltip-trigger:visible').evaluateAll(buttons => buttons.map(button => {
    const target = button.getBoundingClientRect(), icon = button.querySelector('svg')!.getBoundingClientRect();
    return [Math.round(target.width), Math.round(target.height), Math.round(icon.width), Math.round(icon.height)];
  }));
  for (const size of sizes) expect(size).toEqual([24, 24, 14, 14]);
  const headings = await page.locator('h3:visible, h4:visible, h5:visible, h6:visible').evaluateAll(items => items
    .filter(item => !item.closest('.sr-only'))
    .map(item => ({ level: item.tagName, size: parseFloat(getComputedStyle(item).fontSize) })));
  for (const heading of headings) expect(heading.size).toBe(({ H3: 20, H4: 18, H5: 16, H6: 14 })[heading.level]);
  await expect(page.locator('.editor-intro:visible, .panel-title > div > span:visible, .pipeline-copy small:visible')).toHaveCount(0);
  expect(await page.locator('select:visible').evaluateAll(elements => elements.filter(element => !element.closest('[data-testid="hidden-select-container"]')).length)).toBe(0);
  expect(await page.locator('input[type="search"]:visible').evaluateAll(elements => elements.filter(element => !element.closest('[data-slot="search-field"], [data-slot="table-search"]')).length)).toBe(0);
}

async function stage(dialog: Locator, index: number) {
  const buttons = dialog.locator('.editor-step-navigation').getByRole('button');
  await buttons.nth(index).click();
  await expect(buttons.nth(index)).toHaveAttribute('aria-current', 'step');
  await expectSelectedStage(dialog, index);
  await expect(dialog.locator('.editor-section:visible').first()).toBeVisible();
}

async function expectSelectedStage(dialog: Locator, index: number) {
  const roots = dialog.locator('.editor-step-navigation > [data-slot="button"]');
  await expect(roots.locator('[data-slot="button-control"][aria-current="step"]')).toHaveCount(1);
  const styles = await roots.evaluateAll(items => items.map(item => {
    const style = getComputedStyle(item);
    const control = item.querySelector<HTMLElement>('[data-slot="button-control"]');
    const number = item.querySelector<HTMLElement>(".editor-outline-number");
    const label = item.querySelector<HTMLElement>(".editor-outline-label");
    const chevron = item.querySelector<SVGElement>('[data-slot="button-label"] > svg');
    return {
      background: style.backgroundColor,
      border: style.borderColor,
      borderStyle: style.borderStyle,
      borderWidth: style.borderWidth,
      color: style.color,
      controlColor: control ? getComputedStyle(control).color : null,
      numberColor: number ? getComputedStyle(number).color : null,
      labelColor: label ? getComputedStyle(label).color : null,
      chevronColor: chevron ? getComputedStyle(chevron).color : null
    };
  }));
  const selected = styles[index];
  const unselected = styles.find((_, itemIndex) => itemIndex !== index)!;
  if (!selected || !unselected) throw new Error("Editor step navigation must contain selected and unselected stages.");
  expect(selected.background).not.toBe(unselected.background);
  expect(selected.color).not.toBe(unselected.color);
  expect(selected.background).toBe("rgb(23, 23, 23)");
  expect(selected.border).toBe("rgb(23, 23, 23)");
  expect(selected.borderStyle).toBe("solid");
  expect(selected.borderWidth).toBe("1px");
  expect(selected.color).toBe("rgb(255, 255, 255)");
  expect(selected.controlColor).toBe("rgb(255, 255, 255)");
  expect(selected.numberColor).toBe("rgb(255, 255, 255)");
  expect(selected.labelColor).toBe("rgb(255, 255, 255)");
  if (selected.chevronColor) expect(selected.chevronColor).toBe("rgb(255, 255, 255)");
  await expectReadableText(roots.nth(index));

  await roots.nth(index).hover();
  await expect.poll(() => roots.nth(index).evaluate(item => getComputedStyle(item).backgroundColor)).toBe(selected.background);
  return { selected, unselected, backgroundAfterHover: selected.background };
}

test("multi-step editor keeps the current stage visibly selected", async ({ page }) => {
  test.setTimeout(90000);
  await mockWorkspace(page, true, { language: "zh-CN" });
  const evidenceSamples: Array<Record<string, unknown>> = [];
  for (const width of [1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: width === 1280 ? 720 : width === 1440 ? 900 : 1080 });
    await page.goto("/plans/plan-1");
    const editor = routedEditor(page);
    await expect(editor.getByRole("heading", { name: "编辑评测计划", exact: true })).toBeVisible();
    await editor.locator('[data-editor-target="plan-evaluations"] button').click();
    const evidence = await expectSelectedStage(editor, 3);
    await expect(editor.locator('.editor-step-navigation [data-slot="button-control"][aria-current="step"]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    evidenceSamples.push({
      viewport: { width, height: width === 1280 ? 720 : width === 1440 ? 900 : 1080 },
      selectedIndex: 3,
      ...evidence
    });
    if (process.env.ACTIVE_STAGE_EVIDENCE) {
      await fs.mkdir(process.env.ACTIVE_STAGE_EVIDENCE, { recursive: true });
      await page.screenshot({
        path: `${process.env.ACTIVE_STAGE_EVIDENCE}/plan-active-step-${width}x${width === 1280 ? 720 : width === 1440 ? 900 : 1080}-zh-CN.png`
      });
    }
  }
  if (process.env.ACTIVE_STAGE_EVIDENCE) {
    await fs.mkdir(process.env.ACTIVE_STAGE_EVIDENCE, { recursive: true });
    await fs.writeFile(
      `${process.env.ACTIVE_STAGE_EVIDENCE}/plan-active-step-computed.json`,
      JSON.stringify({ locale: "zh-CN", samples: evidenceSamples }, null, 2)
    );
  }
});

for (const language of ['zh-CN', 'en'] as const) {
  for (const width of [1440, 960, 620, 375, 320]) {
    test(`global design rules ${language} ${width}`, async ({ page }) => {
      test.setTimeout(120000);
      await page.setViewportSize({ width, height: 1000 });
      if (width === 320) await page.emulateMedia({ reducedMotion: 'reduce' });
      await mockSchedulesAndRunCatalog(page, language);
      const en = language === 'en';
      let writes = 0;
      page.on('request', request => { if (['POST', 'PUT', 'DELETE'].includes(request.method())) writes++; });
      for (const path of ['/overview', '/solution-templates', '/evaluation-templates', '/datasets', '/tasks', '/solutions', '/plans', '/schedules', '/runs']) {
        await page.goto(path);
        await expect(page.locator('.page-header h1')).toBeVisible();
        await audit(page);
      }
      const entries = [
        ['/tasks/text-classification', en ? 'Edit Task' : '编辑 Task'],
        ['/datasets/data-1', en ? 'Edit dataset' : '编辑数据集'],
        ['/solutions/sol-1', en ? 'Edit solution' : '编辑方案'],
        ['/plans/plan-1', en ? 'Edit benchmark plan' : '编辑评测计划'],
        ['/schedules/schedule-1', en ? 'Edit schedule' : '编辑定时任务'],
        ['/solution-templates/openai-compatible-chat%401', en ? 'Edit solution template' : '编辑方案模板'],
        ['/evaluation-templates/classification-evaluation%401', en ? 'Edit evaluation template' : '编辑评测模板']
      ];
      for (const [path, edit] of entries) {
        await page.goto(path);
        const editor = routedEditor(page);
        await expect(editor.getByRole('heading', { name: edit, exact: true })).toBeVisible();
        await expect(routedCatalogLink(page, path.split('/')[1])).toBeVisible();
        await expect(page.getByRole('tooltip')).toHaveCount(0);
        await audit(page);
        const name = editor.getByRole('textbox', {
          name: path.startsWith('/solutions')
            ? en ? 'Solution instance name' : '方案实例名称'
            : path.startsWith('/schedules')
              ? en ? 'Schedule name' : '任务名称'
              : en ? 'Name' : '名称',
          exact: true
        });
        const original = await name.inputValue();
        const draft = `${original} 长名称 long content `.repeat(5);
        await name.fill(draft);
        const buttons = editor.locator('.editor-step-navigation').getByRole('button');
        const count = await buttons.count();
        if (count) {
          await expect(editor.getByRole('button', { name: en ? 'Previous' : '上一步', exact: true })).toBeDisabled();
          const first = editor.locator('.editor-section:visible').first();
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
          await expect(first).toBeVisible();
          await expect(buttons.first()).toHaveAttribute('aria-current', 'step');
          await expectSelectedStage(editor, 0);
          await editor.getByRole('button', { name: en ? 'Next' : '下一步', exact: true }).click();
          await expect(buttons.nth(1)).toHaveAttribute('aria-current', 'step');
          await expectSelectedStage(editor, 1);
          await expect(name).toBeHidden();
          await editor.getByRole('button', { name: en ? 'Previous' : '上一步', exact: true }).click();
          await expect(name).toHaveValue(draft);
          await name.fill(original);
          for (let index = 1; index < count; index++) {
            await stage(editor, index);
            await audit(page);
          }
          await expect(editor.getByRole('button', { name: en ? 'Next' : '下一步', exact: true })).toHaveCount(0);
          await stage(editor, 0);
          await expect(name).toHaveValue(original);
        } else await name.fill(original);
        if (process.env.DESIGN_RULE_EVIDENCE && [1440, 375, 320].includes(width)) {
          await fs.mkdir(process.env.DESIGN_RULE_EVIDENCE, { recursive: true });
          await page.screenshot({ path: `${process.env.DESIGN_RULE_EVIDENCE}/${language}-${width}-${path.split('/')[1]}.png` });
        }
        await routedCatalogLink(page, path.split('/')[1]).click();
        await expect(page).toHaveURL(new RegExp(`/${path.split('/')[1]}$`));
      }
      expect(writes).toBe(0);
    });

    test(`creator stages ${language} ${width}`, async ({ page }) => {
      test.setTimeout(90000);
      await page.setViewportSize({ width, height: 1000 });
      await mockWorkspace(page, true, { language });
      const en = language === 'en';
      const entries = [
        ['/tasks', en ? 'New Task' : '新建任务'],
        ['/solution-templates', en ? 'Create template' : '创建模板'],
        ['/evaluation-templates', en ? 'Add evaluation template' : '添加评测模板'],
        ['/solutions', en ? 'Create Solution' : '创建方案'],
        ['/plans', en ? 'New Plan' : '新建计划']
      ];
      for (const [path, action] of entries) {
        await page.goto(path);
        await expect(page.locator('.page-header h1')).toBeVisible({ timeout: 30000 });
        const create = page.getByRole('button', { name: action, exact: true }).first();
        await expect(create).toBeEnabled({ timeout: 30000 });
        await create.click();
        const editor = routedEditor(page);
        if (path === '/solutions') await editor.getByRole('textbox', { name: en ? 'Solution instance name' : '方案实例名称', exact: true }).fill('Wizard QA');
        const buttons = editor.locator('.editor-step-navigation').getByRole('button');
        await expect(buttons.first()).toHaveAttribute('aria-current', 'step');
        const count = await buttons.count();
        expect(count).toBeGreaterThan(1);
        await expectSelectedStage(editor, 0);
        for (let index = 0; index < count; index++) {
          await stage(editor, index);
          await audit(page);
          await expect(editor.locator('.editor-section:visible')).toHaveCount(1);
        }
        await routedCatalogLink(page, path.slice(1)).click();
        await expect(page).toHaveURL(new RegExp(`${path}$`));
      }
    });
  }
}
