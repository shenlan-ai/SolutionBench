import { expect, test } from "@playwright/test";
import { mockWorkspace } from "./fixtures";

const resources = [
  { path: "/tasks/text-classification", save: ["另存 Task 修订", "Save Task revision"] },
  { path: "/datasets/data-1", save: ["保存数据集", "Save dataset"] },
  { path: "/solution-templates/openai-compatible-chat%401", save: ["另存模板版本", "Save template revision"] },
  { path: "/evaluation-templates/classification-evaluation%401", save: ["保存新版本", "Save new version"] },
  { path: "/solutions/sol-1", save: ["另存方案修订", "Save solution revision"] },
  { path: "/plans/plan-1", save: ["另存计划修订", "Save plan revision"] }
];

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1280, 1440, 1920]) {
    test(`six resource editors disable unchanged and restored saves ${language} ${width}`, async ({ page }) => {
      test.setTimeout(120000);
      await page.setViewportSize({ width, height: 1000 });
      if (width === 1280) await page.emulateMedia({ reducedMotion: "reduce" });
      await mockWorkspace(page, true, { language });
      const english = language === "en";
      const writes: string[] = [];
      page.on("request", request => {
        if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method()) && !request.url().endsWith("/metrics/preview")) writes.push(request.url());
      });
      for (const resource of resources) {
        await page.goto(resource.path);
        const editor = page.getByRole("dialog").first();
        const name = editor.getByRole("textbox", { name: resource.path.startsWith("/solutions/") ? english ? "Solution instance name" : "方案实例名称" : english ? "Name" : "名称", exact: true });
        const original = await name.inputValue();
        const steps = editor.locator('[data-editor-target] button');
        const save = editor.getByRole("button", { name: resource.save[english ? 1 : 0], exact: true });
        const next = editor.getByRole("button", { name: english ? "Next" : "下一步", exact: true });
        const selectStep = async (position: "first" | "last") => {
          if (!(await steps.count())) return;
          const step = position === "first" ? steps.first() : steps.last();
          await step.click();
          await expect(step).toHaveAttribute("aria-current", "step");
        };

        if (await next.count()) { await expect(next).toBeEnabled(); await next.click(); }
        await selectStep("last");
        await expect(save).toBeVisible();
        await expect(save).toBeDisabled();
        await selectStep("first");
        await name.fill(`${original} edited`);
        await name.blur();
        // Keyboard focus cycling is covered by the design-conformance suite.
        await selectStep("last");
        await expect(save).toBeEnabled();
        await selectStep("first");
        await name.fill(original);
        await name.blur();
        await selectStep("last");
        await expect(save).toBeVisible();
        await expect(save).toBeDisabled();
        await expect(editor.locator(".editor-save-status")).toBeEmpty();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
      expect(writes).toEqual([]);
    });
  }
}

test("JSON formatting and key order alone do not enable dataset or plan saves", async ({ page }) => {
  await mockWorkspace(page, true);
  for (const path of ["/datasets/data-1", "/plans/plan-1"]) {
    await page.goto(path);
    const editor = page.getByRole("dialog");
    await editor.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
    const json = editor.locator("textarea.code-editor, .code-editor textarea");
    const original = await json.inputValue();
    const reversed = Object.fromEntries(Object.entries(JSON.parse(original)).reverse());
    await json.fill(JSON.stringify(reversed));
    const steps = editor.locator('[data-editor-target] button');
    if (await steps.count()) await steps.last().click();
    await expect(editor.getByRole("button", { name: path.startsWith("/datasets") ? "保存数据集" : "另存计划修订", exact: true })).toBeDisabled();
    await expect(editor.locator(".editor-save-status")).toBeEmpty();
  }
});

test("new task creation still accepts its first valid configuration", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.goto("/tasks");
  await page.getByRole("button", { name: "新建任务", exact: true }).click();
  const editor = page.getByRole("dialog");
  await editor.getByRole("textbox", { name: "唯一 ID", exact: true }).fill("new-task");
  await editor.getByRole("textbox", { name: "名称", exact: true }).fill("新任务");
  await editor.getByRole("button", { name: "下一步", exact: true }).click();
  await expect(editor.getByRole("button", { name: "创建任务", exact: true })).toBeEnabled();
});
