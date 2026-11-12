import { expect, test } from "@playwright/test";
import { mockWorkspace } from "./fixtures";

for (const destination of ["catalog", "plans", "history"] as const) {
  test(`save and leave saves exactly one revision before continuing ${destination}`, async ({ page }) => {
    await mockWorkspace(page, true);
    const saved: Record<string, unknown>[] = [];
    let releaseSave!: () => void;
    const saveGate = new Promise<void>(resolve => { releaseSave = resolve; });
    await page.route("**/api/v1/tasks", async route => {
      if (route.request().method() !== "POST") return route.fallback();
      saved.push(route.request().postDataJSON());
      await saveGate;
      return route.fulfill({ json: { ...saved[0], kind: "text-classification" } });
    });
    await page.goto("/tasks");
    await page.getByRole("button", { name: "编辑 文本分类", exact: true }).click();
    const editor = page.getByRole("dialog").first();
    await editor.getByRole("textbox", { name: "名称", exact: true }).fill("保存并离开后的任务");
    if (destination === "catalog") await editor.getByRole("button", { name: "关闭", exact: true }).click();
    else if (destination === "history") await page.evaluate(() => history.back());
    else await page.evaluate(() => document.querySelector<HTMLAnchorElement>('a[href="/plans"]')?.click());
    const confirmation = page.getByRole("alertdialog", { name: "有未保存的修改", exact: true });
    await confirmation.getByRole("button", { name: "保存并离开", exact: true }).click();
    await expect(confirmation.getByRole("button", { name: "保存并离开", exact: true })).toBeDisabled();
    await expect(confirmation.getByRole("button", { name: "放弃修改", exact: true })).toBeDisabled();
    await page.keyboard.press("Escape");
    await expect(confirmation).toBeVisible();
    await expect(editor.getByRole("textbox", { name: "名称", exact: true })).toHaveValue("保存并离开后的任务");
    releaseSave();
    await expect(page).toHaveURL(destination === "plans" ? /\/plans$/ : /\/tasks$/);
    await expect(confirmation).toHaveCount(0);
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ id: "text-classification-revision", name: "保存并离开后的任务", input_schema: { properties: { text: { type: "string" } } } });
  });
}

test("save and leave retains a failed draft and retries successfully in English", async ({ page }) => {
  await mockWorkspace(page, true, { language: "en" });
  let attempts = 0;
  await page.route("**/api/v1/tasks", route => {
    if (route.request().method() !== "POST") return route.fallback();
    attempts++;
    return attempts === 1
      ? route.fulfill({ status: 503, json: { error: { message: "Task save unavailable" } } })
      : route.fulfill({ json: { ...route.request().postDataJSON(), kind: "text-classification" } });
  });
  await page.goto("/tasks/text-classification");
  const editor = page.getByRole("dialog").first();
  const name = editor.getByRole("textbox", { name: "Name", exact: true });
  await name.fill("Failed task draft");
  await editor.getByRole("button", { name: "Close", exact: true }).click();
  const confirmation = page.getByRole("alertdialog", { name: "Unsaved changes", exact: true });
  await confirmation.getByRole("button", { name: "Save and leave", exact: true }).click();
  await expect(confirmation.locator(".inline-error")).toContainText("Task save unavailable");
  await expect(page).toHaveURL(/\/tasks\/text-classification$/);
  await expect(name).toHaveValue("Failed task draft");
  await confirmation.getByRole("button", { name: "Save and leave", exact: true }).click();
  await expect(page).toHaveURL(/\/tasks$/);
  expect(attempts).toBe(2);
});

test("save and leave validates hidden stages and preserves invalid JSON without a write", async ({ page }) => {
  await mockWorkspace(page, true);
  const writes: string[] = [];
  page.on("request", request => { if (request.method() === "POST") writes.push(request.url()); });
  await page.goto("/tasks/text-classification");
  const editor = page.getByRole("dialog").first();
  const name = editor.getByRole("textbox", { name: "名称", exact: true });
  await name.fill("");
  await editor.getByRole("button", { name: "关闭", exact: true }).click();
  const confirmation = page.getByRole("alertdialog", { name: "有未保存的修改", exact: true });
  await confirmation.getByRole("button", { name: "保存并离开", exact: true }).click();
  await expect(confirmation.locator(".inline-error")).toContainText("请填写名称和版本。");
  await page.keyboard.press("Escape");
  await name.fill("JSON 校验任务");
  await editor.locator('[data-editor-target="contract"] button').click();
  await editor.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  const json = editor.locator("textarea.code-editor, .code-editor textarea");
  await json.fill('{ "input_schema":');
  await editor.getByRole("button", { name: "关闭", exact: true }).click();
  await confirmation.getByRole("button", { name: "保存并离开", exact: true }).click();
  await expect(confirmation.locator(".inline-error")).toBeVisible();
  await expect(page).toHaveURL(/\/tasks\/text-classification$/);
  await page.keyboard.press("Escape");
  await expect(json).toHaveValue('{ "input_schema":');
  await expect(editor.locator('[data-editor-target="contract"] button')).toHaveAttribute("aria-current", "step");
  expect(writes).toEqual([]);
});

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1280, 1440, 1920]) {
    test(`task draft leave confirmation preserves input and focus ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      if (width === 1280) await page.emulateMedia({ reducedMotion: "reduce" });
      await mockWorkspace(page, true, { language });
      const english = language === "en";
      const writes: string[] = [];
      page.on("request", request => { if (["POST", "PUT", "DELETE"].includes(request.method())) writes.push(request.url()); });
      await page.goto("/tasks/text-classification");
      const editor = page.getByRole("dialog").first();
      const name = editor.getByRole("textbox", { name: english ? "Name" : "名称", exact: true });
      const original = await name.inputValue();
      await name.click();
      await page.keyboard.press("End");
      await page.keyboard.type(" draft");
      await page.keyboard.press("Escape");
      const confirmation = page.getByRole("alertdialog", { name: english ? "Unsaved changes" : "有未保存的修改", exact: true });
      const saveAndLeave = confirmation.getByRole("button", { name: english ? "Save and leave" : "保存并离开", exact: true });
      await expect(confirmation).toBeVisible();
      await expect(confirmation).toContainText(english
        ? 'Changes to "文本分类" are not saved. Leaving will discard them.'
        : "对「文本分类」的修改尚未保存。离开后，这些修改将丢失。");
      await expect(confirmation.getByRole("button", { name: english ? "Continue editing" : "继续编辑", exact: true })).toBeFocused();
      await expect(saveAndLeave).not.toBeFocused();
      await expect(page).toHaveURL(/\/tasks\/text-classification$/);
      await page.keyboard.press("Escape");
      await expect(confirmation).toHaveCount(0);
      await expect(name).toHaveValue(original + " draft");
      await expect(name).toBeFocused();

      await editor.getByRole("button", { name: english ? "Cancel" : "取消", exact: true }).click();
      await expect(confirmation).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(editor.getByRole("button", { name: english ? "Cancel" : "取消", exact: true })).toBeFocused();
      await expect(name).toHaveValue(original + " draft");
      await name.fill(original);
      await editor.getByRole("button", { name: english ? "Close" : "关闭", exact: true }).click();
      await expect(page).toHaveURL(/\/tasks$/);
      await expect(page.getByRole("dialog")).toHaveCount(0);

      await page.getByRole("button", { name: english ? "Edit 文本分类" : "编辑 文本分类", exact: true }).click();
      await name.fill(original + " discarded");
      await editor.getByRole("button", { name: english ? "Close" : "关闭", exact: true }).click();
      await confirmation.getByRole("button", { name: english ? "Discard changes" : "放弃修改", exact: true }).click();
      await expect(page).toHaveURL(/\/tasks$/);
      expect(writes).toEqual([]);
    });
  }
}

test("history and internal navigation protect a task draft", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.goto("/tasks");
  await page.getByRole("button", { name: "编辑 文本分类", exact: true }).click();
  const name = page.getByRole("textbox", { name: "名称", exact: true });
  await name.fill("历史导航草稿");
  await page.evaluate(() => history.back());
  const confirmation = page.getByRole("alertdialog", { name: "有未保存的修改", exact: true });
  await expect(confirmation).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/tasks\/text-classification$/);
  await expect(name).toHaveValue("历史导航草稿");
  await page.evaluate(() => history.back());
  await confirmation.getByRole("button", { name: "放弃修改" }).click();
  await expect(page).toHaveURL(/\/tasks$/);

  await page.getByRole("button", { name: "编辑 文本分类", exact: true }).click();
  await name.fill("站内导航草稿");
  await page.evaluate(() => document.querySelector<HTMLAnchorElement>('a[href="/plans"]')?.click());
  await expect(confirmation).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(name).toHaveValue("站内导航草稿");
  await page.evaluate(() => document.querySelector<HTMLAnchorElement>('a[href="/plans"]')?.click());
  await confirmation.getByRole("button", { name: "放弃修改" }).click();
  await expect(page).toHaveURL(/\/plans$/);
});

test("contract edits and invalid JSON remain protected without losing the stage", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.goto("/tasks/text-classification");
  const editor = page.getByRole("dialog").first();
  await editor.locator('[data-editor-target="contract"] button').click();
  await editor.getByRole("tab", { name: "JSON 编辑", exact: true }).click();
  const json = editor.locator("textarea.code-editor, .code-editor textarea");
  await json.fill('{ "input_schema":');
  await editor.getByRole("button", { name: "关闭", exact: true }).click();
  const confirmation = page.getByRole("alertdialog", { name: "有未保存的修改", exact: true });
  await page.keyboard.press("Escape");
  await expect(json).toHaveValue('{ "input_schema":');
  await expect(editor.locator('[data-editor-target="contract"] button')).toHaveAttribute("aria-current", "step");
});

test("save failure keeps protection and a successful revision bypasses it", async ({ page }) => {
  await mockWorkspace(page, true);
  let fail = true;
  let saved: Record<string, unknown> | undefined;
  await page.route("**/api/v1/tasks", route => {
    if (route.request().method() !== "POST") return route.fallback();
    if (fail) return route.fulfill({ status: 503, json: { error: { message: "Task save unavailable" } } });
    saved = { ...route.request().postDataJSON(), kind: "text-classification", created_at: "2026-10-23T00:00:00Z" };
    return route.fulfill({ json: saved });
  });
  await page.route("**/api/v1/tasks/text-classification-revision", route => route.fulfill({ json: saved }));
  await page.goto("/tasks/text-classification");
  const editor = page.getByRole("dialog").first();
  await editor.getByRole("textbox", { name: "名称", exact: true }).fill("保存后的任务");
  await editor.locator('[data-editor-target="contract"] button').click();
  await editor.getByRole("button", { name: "另存 Task 修订", exact: true }).click();
  await expect(editor.locator(".inline-error")).toContainText("Task save unavailable");
  await editor.getByRole("button", { name: "关闭", exact: true }).click();
  const confirmation = page.getByRole("alertdialog", { name: "有未保存的修改", exact: true });
  await expect(confirmation).toBeVisible();
  await page.keyboard.press("Escape");
  fail = false;
  await editor.getByRole("button", { name: "另存 Task 修订", exact: true }).click();
  await expect(page).toHaveURL(/\/tasks\/text-classification-revision$/);
  await expect(confirmation).toHaveCount(0);
  await editor.getByRole("button", { name: "关闭", exact: true }).click();
  await expect(page).toHaveURL(/\/tasks$/);
});

test("refresh warns about dirty task changes and clean close does not", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.goto("/tasks/text-classification");
  const name = page.getByRole("textbox", { name: "名称", exact: true });
  await name.click();
  await page.keyboard.type(" draft");
  const nativePrompt = page.waitForEvent("dialog");
  const reload = page.evaluate(() => location.reload());
  const prompt = await nativePrompt;
  expect(prompt.type()).toBe("beforeunload");
  await prompt.dismiss();
  await reload;
  await expect(name).toHaveValue(/draft/);
});

test("a confirmed successful deletion does not ask to discard the deleted task", async ({ page }) => {
  await mockWorkspace(page, true);
  await page.route("**/api/v1/resource-deletions/*", route => {
    const { resource } = route.request().postDataJSON();
    return route.fulfill({ json: route.request().url().endsWith("/plan")
      ? { resource, name: "文本分类", target_hash: "target", affected_plan_count: 0, affected_plans: [], historical_run_count: 0, active_run_count: 0, fingerprint: "preview" }
      : { kind: "tasks", resource_id: "text-classification", fingerprint: "preview", deleted_at: "2026-10-23T00:00:00Z" } });
  });
  await page.goto("/tasks/text-classification");
  const editor = page.getByRole("dialog");
  await editor.getByRole("textbox", { name: "名称", exact: true }).fill("删除前的草稿");
  await editor.getByRole("button", { name: "删除", exact: true }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "确认删除", exact: true }).click();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.getByRole("alertdialog", { name: "有未保存的修改", exact: true })).toHaveCount(0);
});
