import { expect, test } from "@playwright/test";
import { mockWorkspace, task } from "./fixtures";
import { routedCatalogLink, routedEditor } from "./routed-editor";

const resources = [
  { catalog: "tasks", heading: ["编辑 Task", "Edit Task"] },
  { catalog: "datasets", heading: ["编辑数据集", "Edit dataset"] },
  { catalog: "solutions", heading: ["编辑方案", "Edit solution"] },
  { catalog: "plans", heading: ["编辑评测计划", "Edit benchmark plan"] },
  { catalog: "runs", heading: null },
  { catalog: "solution-templates", heading: ["编辑方案模板", "Edit solution template"] },
  { catalog: "evaluation-templates", heading: ["编辑评测模板", "Edit evaluation template"] }
];

test("returning from a routed editor restores the catalog route", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockWorkspace(page, true, { language: "zh-CN" });
  await page.goto("/evaluation-templates");
  const trigger = page.getByRole("button", { name: "编辑 分类评测", exact: true });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/evaluation-templates\/[^/]+$/);
  await expect(routedEditor(page)).toBeVisible();

  await routedCatalogLink(page, "evaluation-templates").click();
  await expect(page).toHaveURL(/\/evaluation-templates$/);
  await expect(routedEditor(page)).toHaveCount(0);
  await expect(trigger).toBeVisible();

  await page.goBack();
  await expect(routedEditor(page)).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL(/\/evaluation-templates$/);
});

for (const language of ["zh-CN", "en"] as const) {
  resources.forEach((resource, index) => {
    test(`detail states recover without writes ${resource.catalog} ${language}`, async ({ page }) => {
      const en = language === "en";
      const width = [1280, 1440, 1920][index % 3];
      await page.setViewportSize({ width, height: 1000 });
      if (width === 1280) await page.emulateMedia({ reducedMotion: "reduce" });
      await mockWorkspace(page, true, { language });
      await page.goto("/overview");
      const item = await page.evaluate(
        async catalog => (await (await fetch(`/api/v1/${catalog}`)).json()).items[0],
        resource.catalog
      );
      const versioned = resource.catalog.endsWith("templates");
      const routeKey = versioned ? `${item.id}@${item.version}` : item.id;
      const detailPath = `/api/v1/${resource.catalog}/${item.id}`;
      let phase: "missing" | "error" | "ready" = "missing";
      let release!: () => void;
      let gate: Promise<void> | undefined;
      const requests: string[] = [], writes: string[] = [], errors: string[] = [];
      page.on("request", request => { if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method())) writes.push(request.url()); });
      page.on("pageerror", error => errors.push(error.message));
      await page.route(`**/api/v1/${resource.catalog}**`, async route => {
        const url = new URL(route.request().url());
        if (url.pathname === `/api/v1/${resource.catalog}`) return route.fulfill({ json: { items: [] } });
        if (url.pathname !== detailPath) return route.fallback();
        requests.push(url.search);
        if (gate) await gate;
        if (phase === "ready") return route.fulfill({ json: item });
        return route.fulfill({ status: phase === "missing" ? 404 : 503, json: { error: { code: phase === "missing" ? "not_found" : "unavailable", message: "private-service-diagnostic" } } });
      });
      await page.goto(`/${resource.catalog}/${encodeURIComponent(routeKey)}`);
      const readOnlyDrawer = resource.catalog === "runs";
      const container = readOnlyDrawer ? page.getByRole("dialog") : page.locator("body");
      const state = container.locator(".resource-detail-state");
      await expect(state).toHaveAttribute("data-state", "not-found");
      await expect(container.getByRole("heading", { name: en ? "Resource not found" : "资源不存在", exact: true })).toBeVisible();
      await expect(container).not.toContainText("private-service-diagnostic");
      const help = container.getByRole("button", { name: en ? "Help: Resource not found" : "帮助：资源不存在", exact: true });
      await help.focus();
      await expect(page.getByRole("tooltip")).toContainText(en ? "identifier or version" : "标识或版本");
      await page.keyboard.press("Escape");
      await expect(page.getByRole("tooltip")).toBeHidden();
      if (readOnlyDrawer) await expect(container).toBeVisible();
      await expect(help).toBeFocused();
      phase = "error";
      gate = new Promise(resolve => { release = resolve; });
      const retry = container.getByRole("button", { name: en ? "Retry" : "重试", exact: true });
      await retry.focus();
      await page.keyboard.press("Enter");
      await expect(state).toHaveAttribute("data-state", "loading");
      await expect(container.getByRole("status")).toHaveAttribute("aria-label", en ? "Loading resource" : "正在加载资源");
      await expect(retry).toBeDisabled();
      await expect.poll(() => requests.length).toBe(2);
      release();
      gate = undefined;
      await expect(state).toHaveAttribute("data-state", "error");
      await expect(container.getByRole("heading", { name: en ? "Loading failed" : "加载失败", exact: true })).toBeVisible();
      await expect(container).not.toContainText("private-service-diagnostic");
      await page.screenshot({ path: `../../.codex-artifacts/uiux-review-20261023/05-resource-detail-state/checked-${resource.catalog}-${language}.png` });
      phase = "ready";
      await retry.click();
      await expect(state).toHaveCount(0);
      if (resource.heading) await expect(container.getByRole("heading", { name: resource.heading[en ? 1 : 0], exact: true })).toBeVisible();
      else await expect(container.getByRole("tab", { name: en ? "Summary" : "摘要", exact: true })).toBeVisible();
      expect(requests.slice(0, 3)).toHaveLength(3);
      if (versioned) expect(requests.every(search => new URLSearchParams(search).get("version") === item.version)).toBe(true);
      await page.reload();
      if (readOnlyDrawer) await expect(container).toBeVisible({ timeout: 15000 });
      else await expect(routedEditor(page)).toBeVisible({ timeout: 15000 });
      await expect(state).toHaveCount(0, { timeout: 15000 });
      if (resource.heading) await expect(container.getByRole("heading", { name: resource.heading[en ? 1 : 0], exact: true })).toBeVisible({ timeout: 15000 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (readOnlyDrawer) await container.getByRole("button", { name: en ? "Close" : "关闭", exact: true }).click();
      else await routedCatalogLink(page, resource.catalog).click();
      await expect(page).toHaveURL(new RegExp(`/${resource.catalog}$`));
      expect(writes).toEqual([]);
      expect(errors).toEqual([]);
    });
  });
}

for (const failure of ["network", "401", "403", "503", "404-without-body", "identity"] as const) {
  test(`detail failure classification ${failure}`, async ({ page }) => {
    await mockWorkspace(page, true);
    await page.route("**/api/v1/tasks/missing", async route => {
      if (failure === "network") return route.abort("failed");
      if (failure === "identity") return route.fulfill({ json: task });
      if (failure === "404-without-body") return route.fulfill({ status: 404, body: "Not found" });
      return route.fulfill({ status: Number(failure), json: { error: { code: "not_found", message: "private-service-diagnostic" } } });
    });
    await page.goto("/tasks/missing");
    const state = page.locator(".resource-detail-state");
    await expect(state).toHaveAttribute("data-state", failure === "404-without-body" ? "not-found" : "error");
    await expect(state).not.toContainText("private-service-diagnostic");
    await state.getByRole("button", { name: "返回目录", exact: true }).click();
    await expect(page).toHaveURL(/\/tasks$/);
    await page.goBack();
    await expect(page.locator(".resource-detail-state")).toHaveAttribute("data-state", failure === "404-without-body" ? "not-found" : "error");
    await routedCatalogLink(page, "tasks").click();
    await expect(page).toHaveURL(/\/tasks$/);
  });
}

for (const catalog of ["solution-templates", "evaluation-templates"]) {
  test(`legacy template waits for the catalog before choosing its revision ${catalog}`, async ({ page }) => {
    await mockWorkspace(page, true);
    await page.goto("/overview");
    const template = await page.evaluate(async catalog => (await (await fetch(`/api/v1/${catalog}`)).json()).items[0], catalog);
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    let detailRequests = 0;
    await page.route(`**/api/v1/${catalog}**`, async route => {
      const path = new URL(route.request().url()).pathname;
      if (path === `/api/v1/${catalog}`) {
        await gate;
        return route.fulfill({ json: { items: [template] } });
      }
      if (path === `/api/v1/${catalog}/${template.id}`) {
        detailRequests++;
        return route.fulfill({ json: { ...template, version: "99", name: "错误版本" } });
      }
      return route.fallback();
    });
    await page.goto(`/${catalog}/${template.id}`);
    await expect(page.locator(".resource-detail-state")).toHaveAttribute("data-state", "loading");
    expect(detailRequests).toBe(0);
    release();
    await expect(routedEditor(page)).toBeVisible();
    await expect(routedEditor(page)).not.toContainText("错误版本");
    expect(detailRequests).toBe(0);
  });

  test(`template link preserves exact version and legacy identity ${catalog}`, async ({ page }) => {
    await mockWorkspace(page, true);
    await page.goto("/overview");
    const template = await page.evaluate(async catalog => (await (await fetch(`/api/v1/${catalog}`)).json()).items[0], catalog);
    let result: "missing" | "wrong-version" | "ready" = "missing";
    const searches: string[] = [];
    await page.route(`**/api/v1/${catalog}/${template.id}**`, route => {
      const version = new URL(route.request().url()).searchParams.get("version");
      searches.push(version ?? "");
      return result === "missing" ? route.fulfill({ status: 404, json: { error: { code: "not_found" } } })
        : route.fulfill({ json: { ...template, version: result === "ready" ? "99" : template.version } });
    });
    await page.goto(`/${catalog}/${encodeURIComponent(template.id + "@99")}`);
    await expect(page.locator(".resource-detail-state")).toHaveAttribute("data-state", "not-found");
    await expect(routedEditor(page)).toHaveCount(0);
    result = "wrong-version";
    await page.locator(".resource-detail-state").getByRole("button", { name: "重试", exact: true }).click();
    await expect(page.locator(".resource-detail-state")).toHaveAttribute("data-state", "error");
    result = "ready";
    await page.locator(".resource-detail-state").getByRole("button", { name: "重试", exact: true }).click();
    await expect(routedEditor(page)).toBeVisible();
    expect(searches).toEqual(["99", "99", "99"]);
    await routedCatalogLink(page, catalog).click();
    await page.goto(`/${catalog}/${template.id}`);
    await expect(routedEditor(page)).toBeVisible();
    expect(searches).toHaveLength(3);
  });
}

test("leaving a pending detail and opening another resource ignores the late response", async ({ page }) => {
  await mockWorkspace(page, true);
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/v1/tasks/late", async route => {
    await gate;
    return route.fulfill({ json: { ...task, id: "late", name: "旧请求晚到" } });
  });
  await page.goto("/tasks/late");
  await expect(page.locator(".resource-detail-state")).toHaveAttribute("data-state", "loading");
  await page.locator(".resource-detail-state").getByRole("button", { name: "返回目录", exact: true }).click();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(routedEditor(page)).toHaveCount(0);
  await page.locator(".resource-name-button").first().getByRole("button").press("Enter");
  await expect(page).toHaveURL(/\/tasks\/text-classification$/);
  await expect(routedEditor(page).getByRole("textbox", { name: "名称", exact: true })).toHaveValue(task.name);
  const response = page.waitForResponse("**/api/v1/tasks/late");
  release();
  await response;
  await expect(routedEditor(page).getByRole("textbox", { name: "名称", exact: true })).toHaveValue(task.name);
  await expect(routedEditor(page)).not.toContainText("旧请求晚到");
  await routedCatalogLink(page, "tasks").click();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(routedEditor(page)).toHaveCount(0);
});
