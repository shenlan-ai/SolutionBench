import { expect, test, type Locator, type Page } from "@playwright/test";
import fs from "node:fs/promises";
import { mockWorkspace } from "./fixtures";
test.use({ actionTimeout: 5000 });

test('long contextual help supports scrolling and closes without leaving the drawer', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await mockWorkspace(page, true);
  const description = '长说明需要完整阅读，字段、公式与异常处理遵循各自规则。'.repeat(100);
  await page.route('**/api/v1/evaluation-templates**', route => route.fulfill({ json: { items: [{ id: 'long-help', version: '1', name: 'Long help', description, source: 'user', method_kind: 'deterministic', reference_policy: 'none', metrics: [] }] } }));
  await page.goto('/evaluation-templates/long-help%401');
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: '帮助：Long help', exact: true }).click();
  const helpCard = page.getByRole('tooltip');
  await expect(helpCard).toHaveText(description);
  await helpCard.hover();
  await page.mouse.wheel(0, 500);
  await expect.poll(() => helpCard.locator('.help-tooltip-content').evaluate(element => element.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(helpCard).toHaveCount(0);
  await expect(dialog.getByRole('heading', { name: '编辑评测模板', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

async function audit(page: Page) {
  await expect(page.locator("table table")).toHaveCount(0);
  await expect(page.locator(".editable-field-list table")).toHaveCount(0);
  await expect(page.locator('.field-list-detail-row[aria-hidden="true"]')).toHaveCount(0);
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
  expect(await page.locator('input[type="search"]:visible').evaluateAll(elements => elements.filter(element => !element.closest('.library-search-field, [data-slot="table-search"]')).length)).toBe(0);
}

async function stage(dialog: Locator, index: number) {
  const buttons = dialog.locator('.editor-step-navigation').getByRole('button');
  await buttons.nth(index).click();
  await expect(buttons.nth(index)).toHaveAttribute('aria-current', 'step');
  await expect(dialog.locator('.editor-section:visible').first()).toBeVisible();
}

for (const language of ['zh-CN', 'en'] as const) {
  for (const width of [1440, 960, 620, 375, 320]) {
    test(`global design rules ${language} ${width}`, async ({ page }) => {
      test.setTimeout(240000);
      await page.setViewportSize({ width, height: 1000 });
      if (width === 320) await page.emulateMedia({ reducedMotion: 'reduce' });
      await mockWorkspace(page, true, { language });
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
        ['/solution-templates/openai-compatible-chat%401', en ? 'Edit solution template' : '编辑方案模板'],
        ['/evaluation-templates/classification-evaluation%401', en ? 'Edit evaluation template' : '编辑评测模板']
      ];
      for (const [path, edit] of entries) {
        await page.goto(path);
        const dialog = page.getByRole('dialog');
        await expect(dialog.getByRole('heading', { name: edit, exact: true })).toBeVisible();
        await expect(dialog.getByRole('button', { name: en ? 'Close' : '关闭', exact: true })).toBeFocused();
        await expect(page.getByRole('tooltip')).toHaveCount(0);
        await audit(page);
        const name = dialog.getByRole('textbox', { name: path.startsWith('/solutions') ? en ? 'Solution instance name' : '方案实例名称' : en ? 'Name' : '名称', exact: true });
        const original = await name.inputValue();
        const draft = `${original} 长名称 long content `.repeat(5);
        await name.fill(draft);
        const buttons = dialog.locator('.editor-step-navigation').getByRole('button');
        const count = await buttons.count();
        if (count) {
          await expect(dialog.getByRole('button', { name: en ? 'Previous' : '上一步', exact: true })).toBeDisabled();
          const first = dialog.locator('.editor-section:visible').first();
          await dialog.locator('[data-slot="sheet-scroll"]').evaluate(element => { element.scrollTop = element.scrollHeight; });
          await expect(first).toBeVisible();
          await expect(buttons.first()).toHaveAttribute('aria-current', 'step');
          await dialog.getByRole('button', { name: en ? 'Next' : '下一步', exact: true }).click();
          await expect(buttons.nth(1)).toHaveAttribute('aria-current', 'step');
          await expect(name).toBeHidden();
          await dialog.getByRole('button', { name: en ? 'Previous' : '上一步', exact: true }).click();
          await expect(name).toHaveValue(draft);
          await name.fill(original);
          for (let index = 1; index < count; index++) {
            await stage(dialog, index);
            await audit(page);
          }
          await expect(dialog.getByRole('button', { name: en ? 'Next' : '下一步', exact: true })).toHaveCount(0);
          await stage(dialog, 0);
          await expect(name).toHaveValue(original);
        } else await name.fill(original);
        if (process.env.DESIGN_RULE_EVIDENCE && [1440, 375, 320].includes(width)) {
          await fs.mkdir(process.env.DESIGN_RULE_EVIDENCE, { recursive: true });
          await page.screenshot({ path: `${process.env.DESIGN_RULE_EVIDENCE}/${language}-${width}-${path.split('/')[1]}.png` });
        }
        await dialog.getByRole('button', { name: en ? 'Cancel' : '取消', exact: true }).click();
        await expect(dialog).toHaveCount(0);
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
        const dialog = page.getByRole('dialog');
        if (path === '/solutions') await dialog.getByRole('textbox', { name: en ? 'Solution instance name' : '方案实例名称', exact: true }).fill('Wizard QA');
        const buttons = dialog.locator('.editor-step-navigation').getByRole('button');
        await expect(buttons.first()).toHaveAttribute('aria-current', 'step');
        const count = await buttons.count();
        expect(count).toBeGreaterThan(1);
        for (let index = 0; index < count; index++) {
          await stage(dialog, index);
          await audit(page);
          await expect(dialog.locator('.editor-section:visible')).toHaveCount(1);
        }
        await dialog.getByRole('button', { name: en ? 'Close' : '关闭', exact: true }).click();
      }
    });
  }
}
