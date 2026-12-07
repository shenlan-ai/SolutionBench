import { expect, test } from "@playwright/test";
import { mockSchedulesAndRunCatalog, mockWorkspace } from "./fixtures";
import { routedEditor } from "./routed-editor";

const resources = [
  { path: "/tasks/text-classification", title: ["编辑 Task", "Edit Task"], name: "文本分类", context: ["关联资源", "Related resources"] },
  { path: "/datasets/data-1", title: ["编辑数据集", "Edit dataset"], name: "分类回归集", context: ["数据版本", "Dataset version"] },
  { path: "/solution-templates/openai-compatible-chat%401", title: ["编辑方案模板", "Edit solution template"], name: "OpenAI Compatible Chat" },
  { path: "/evaluation-templates/classification-evaluation%401", title: ["编辑评测模板", "Edit evaluation template"], name: "分类评测" },
  { path: "/solutions/sol-1", title: ["编辑方案", "Edit solution"], name: "分类服务", context: ["固化快照", "Saved snapshot"] },
  { path: "/plans/plan-1", title: ["编辑评测计划", "Edit benchmark plan"], name: "分类服务对比", context: ["执行与结果", "Execution and results"] },
  { path: "/schedules/schedule-1", title: ["编辑定时任务", "Edit scheduled task"], name: "每日分类回归", nameLabel: ["任务名称", "Task name"] }
];

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1440, 1024, 390, 320]) {
    test(`direct editors keep drafts and cancel without writes ${language} ${width}`, async ({ page }) => {
      test.setTimeout(120000);
      page.setDefaultTimeout(10000);
      page.setDefaultNavigationTimeout(30000);
      await page.setViewportSize({ width, height: 1000 });
      if (width === 320) await page.emulateMedia({ reducedMotion: "reduce" });
      await mockSchedulesAndRunCatalog(page, language);
      const index = language === "en" ? 1 : 0;
      const writes: string[] = [];
      page.on("request", request => { if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method()) && !request.url().endsWith("/metrics/preview")) writes.push(request.url()); });
      for (const resource of resources) {
        await page.goto(resource.path);
        const editor = routedEditor(page);
        await expect(editor.getByRole("heading", { name: resource.title[index], exact: true })).toBeVisible();
        await expect(page).toHaveTitle(`${resource.title[index]} · SolutionBench`);
        await expect(editor.getByRole("button", { name: resource.title[index], exact: true })).toHaveCount(0);
        const name = editor.getByRole("textbox", {
          name:
            resource.nameLabel?.[index] ??
            (resource.path.startsWith("/solutions/")
              ? language === "en"
                ? "Solution instance name"
                : "方案实例名称"
              : language === "en"
                ? "Name"
                : "名称"),
          exact: true
        });
        await expect(name).not.toBeEmpty();
        await name.click();
        await name.fill("Draft name");
        if (resource.context) {
          await editor.getByRole("tab", { name: resource.context[index], exact: true }).click();
          await expect(name).toBeHidden();
          await editor.getByRole("tab", { name: language === "en" ? "Configuration" : "配置", exact: true }).press("Enter");
          await expect(name).toHaveValue("Draft name");
        }
        await name.click();
        await page.keyboard.press("Tab");
        await page.keyboard.press("Shift+Tab");
        await expect(name).toBeFocused();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await expect.poll(() => page.evaluate(() => document.getAnimations().filter(animation => animation.playState === "running" && animation.effect?.getComputedTiming().iterations !== Infinity).length)).toBe(0);
        if (process.env.DIRECT_EDITOR_EVIDENCE) await page.screenshot({ path: `${process.env.DIRECT_EDITOR_EVIDENCE}/${language}-${width}-${resource.path.split("/")[1]}.png` });
        await editor.getByRole("button", { name: language === "en" ? "Cancel" : "取消", exact: true }).click();
        if (resource.path.startsWith("/tasks/")) {
          await page.getByRole("alertdialog", { name: language === "en" ? "Unsaved changes" : "有未保存的修改", exact: true })
            .getByRole("button", { name: language === "en" ? "Discard changes" : "放弃修改", exact: true }).click();
        }
        await expect(page).toHaveURL(new RegExp(`/${resource.path.split("/")[1]}$`));
        await expect(page.getByRole("dialog")).toHaveCount(0);
      }
      expect(writes).toEqual([]);
    });
  }
}

test("catalog, refresh and history open configuration directly while results remain read-only", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.goto("/tasks");
  await page.getByRole("button", { name: "编辑 文本分类", exact: true }).click();
  await expect(page.getByRole("heading", { name: "编辑 Task", exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("textbox", { name: "名称", exact: true })).toHaveValue("文本分类");
  await routedEditor(page).getByRole("button", { name: "取消", exact: true }).click();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "编辑 Task", exact: true })).toBeVisible();
  await page.goto("/runs/run-1");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator(".resource-editor-workspace")).toHaveCount(0);
});

test("saving locks context and delete, failure retains the draft and success unlocks the same dataset", async ({ page }) => {
  await mockWorkspace(page, true);
  let dataset = { id: "data-1", name: "分类回归集", description: "文本分类样本", created_at: "2026-09-26T00:00:00Z" };
  let release!: () => void;
  let received = false;
  let fail = true;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/v1/datasets", route => route.fulfill({ json: { items: [dataset] } }));
  await page.route("**/api/v1/datasets/data-1", async route => {
    if (route.request().method() !== "PUT") return route.fulfill({ json: dataset });
    received = true;
    await gate;
    if (fail) return route.fulfill({ status: 503, json: { error: { message: "Dataset save unavailable" } } });
    dataset = { ...dataset, ...route.request().postDataJSON() };
    return route.fulfill({ json: dataset });
  });
  await page.goto("/datasets/data-1");
  const editor = routedEditor(page);
  const name = editor.getByRole("textbox", { name: "名称", exact: true });
  await name.fill("Updated dataset");
  await editor.getByRole("button", { name: "保存数据集", exact: true }).click();
  await expect.poll(() => received).toBe(true);
  await expect(editor.getByRole("tab", { name: "数据版本", exact: true })).toBeDisabled();
  await expect(editor.getByRole("button", { name: "删除", exact: true })).toBeDisabled();
  await expect(editor.getByRole("button", { name: "取消", exact: true })).toBeDisabled();
  release();
  await expect(
    editor.locator(".inline-error").filter({ visible: true })
  ).toContainText("Dataset save unavailable");
  await expect(name).toHaveValue("Updated dataset");
  fail = false;
  await editor.getByRole("button", { name: "保存数据集", exact: true }).click();
  await expect(editor.locator(".resource-editor-identity")).toContainText("Updated dataset");
  await expect(name).toHaveValue("Updated dataset");
  await expect(editor.getByRole("tab", { name: "数据版本", exact: true })).toBeEnabled();
  await expect(editor.getByRole("button", { name: "保存数据集", exact: true })).toBeDisabled();
  await expect(editor.locator(".editor-save-status")).toBeEmpty();
  await name.fill("Updated again");
  await expect(editor.getByRole("button", { name: "保存数据集", exact: true })).toBeEnabled();
  await name.fill("Updated dataset");
  await expect(editor.getByRole("button", { name: "保存数据集", exact: true })).toBeDisabled();
  await editor.getByRole("tab", { name: "数据版本", exact: true }).click();
  const casesTable = editor.locator('.dataset-cases-table [data-slot="table"]');
  await expect(casesTable.locator('[data-slot="table-body"] [data-slot="table-row"]')).toHaveCount(10);
  await expect(casesTable).toHaveAttribute("data-page-count", "2");
});
