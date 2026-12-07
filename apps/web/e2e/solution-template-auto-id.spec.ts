import { expect, test } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";

import { mockWorkspace } from "./fixtures";
import { routedEditor } from "./routed-editor";

const evidenceRoot = process.env.SOLUTION_TEMPLATE_AUTO_ID_EVIDENCE;

for (const language of ["zh-CN", "en"] as const) {
  for (const width of [1280, 1440, 1920]) {
    test(`auto-generates and preserves SolutionTemplate IDs ${language} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await mockWorkspace(page, true, { language });
      const writes: Record<string, unknown>[] = [];
      await page.route("**/api/v1/solution-templates", async (route) => {
        if (route.request().method() === "POST") {
          writes.push(route.request().postDataJSON());
        }
        return route.fallback();
      });

      const en = language === "en";
      await page.goto("/solution-templates");
      await page.getByRole("button", {
        name: en ? "Create template" : "创建模板",
        exact: true
      }).click();
      const editor = routedEditor(page);
      const idLabel = en ? "Unique ID" : "唯一 ID";
      await expect(editor.getByRole("textbox", { name: en ? "Name" : "名称", exact: true })).toBeVisible();
      await expect(editor.getByRole("textbox", { name: idLabel, exact: true })).toHaveCount(0);
      await expect(editor.getByText(en ? "Resource identifier (advanced)" : "资源标识（高级）", {
        exact: true
      })).toHaveCount(0);

      const name = en ? "Generated identity template" : "自动标识模板";
      await editor.getByRole("textbox", { name: en ? "Name" : "名称", exact: true }).fill(name);

      if (evidenceRoot) {
        await fs.mkdir(path.resolve(evidenceRoot), { recursive: true });
        await page.screenshot({
          path: path.join(path.resolve(evidenceRoot), `${language}-${width}-create.png`)
        });
      }

      await editor.getByRole("button", { name: en ? /Advanced settings$/ : /高级设置$/ }).click();
      await editor.getByRole("button", { name: en ? "Save template" : "保存模板", exact: true }).click();
      await expect.poll(() => writes.length).toBe(1);
      await expect(page).toHaveURL(/\/solution-templates\/template-\d+%401$/);
      const firstID = decodeURIComponent(page.url()).match(/\/solution-templates\/(template-\d+)@1$/)?.[1];
      expect(firstID).toMatch(/^template-\d+$/);
      expect(writes[0]).not.toHaveProperty("id");
      await expect(editor.getByRole("heading", {
        name: en ? "Edit solution template" : "编辑方案模板",
        exact: true
      })).toBeVisible();
      await expect(editor.getByRole("textbox", { name: idLabel, exact: true })).toHaveCount(0);

      await editor.getByRole("textbox", { name: en ? "Name" : "名称", exact: true }).fill(`${name} v2`);
      await editor.getByRole("button", { name: en ? /Advanced settings$/ : /高级设置$/ }).click();
      await editor.getByRole("button", { name: en ? "Save template revision" : "另存模板版本", exact: true }).click();
      await expect.poll(() => writes.length).toBe(2);
      expect(writes[1].id).toBe(firstID);
      await expect(page).toHaveURL(new RegExp(`/solution-templates/${firstID}%402$`));
      await expect(editor.locator('[aria-busy="true"]')).toHaveCount(0);
      await expect(editor.getByRole("textbox", {
        name: en ? "Name" : "名称",
        exact: true
      })).toBeEnabled();

      if (evidenceRoot) {
        const evidence = await editor.evaluate((element) => {
          const box = element.getBoundingClientRect();
          const idInputs = Array.from(element.querySelectorAll("input")).filter((input) =>
            /unique id|唯一 id/i.test(input.getAttribute("aria-label") ?? input.name)
          );
          return {
            idInputCount: idInputs.length,
            dialog: {
              width: box.width,
              height: box.height,
              left: box.left,
              top: box.top
            },
            pageOverflow: document.documentElement.scrollWidth > innerWidth
          };
        });
        await fs.writeFile(
          path.join(path.resolve(evidenceRoot), `${language}-${width}-edit.json`),
          JSON.stringify({ url: page.url(), writes, evidence }, null, 2)
        );
        await page.screenshot({
          path: path.join(path.resolve(evidenceRoot), `${language}-${width}-edit.png`)
        });
      }

      await page.locator('.toolbar-breadcrumb a[href="/solution-templates"]').click();
      await expect(page).toHaveURL(/\/solution-templates$/);
      await expect(page.getByRole("heading", {
        name: en ? "Solution templates" : "方案模板",
        exact: true
      })).toBeVisible();
    });
  }
}
