import { expect, test } from "@playwright/test";
import * as fs from "node:fs/promises";
import { join } from "node:path";

import { collectSameRowFieldAlignment } from "./field-alignment";
import { mockWorkspace } from "./fixtures";

const routes = [
  "/overview",
  "/tasks",
  "/tasks/new",
  "/tasks/text-classification",
  "/solution-templates",
  "/solution-templates/new",
  "/solution-templates/import",
  "/solution-templates/openai-compatible-chat%401",
  "/evaluation-templates",
  "/evaluation-templates/new",
  "/evaluation-templates/import",
  "/evaluation-templates/classification-evaluation%401",
  "/datasets",
  "/datasets/new",
  "/datasets/data-1",
  "/solutions",
  "/solutions/new",
  "/solutions/sol-1",
  "/plans",
  "/plans/new",
  "/plans/plan-1",
  "/runs",
  "/runs/run-1",
  "/schedules",
  "/schedules/new",
  "/schedules/schedule-1"
] as const;

const viewports = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
] as const;

const evidenceRoutes = new Set<string>(["/plans/plan-1", "/schedules/new"]);
const evidenceDirectory = process.env.FORM_ROW_ALIGNMENT_EVIDENCE;

for (const language of ["zh-CN", "en"] as const) {
  for (const viewport of viewports) {
    test(`same-row form controls align in ${language} at ${viewport.width}x${viewport.height}`, async ({
      page
    }) => {
      test.setTimeout(600000);
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await mockWorkspace(page, true, { language });
      if (evidenceDirectory) await fs.mkdir(evidenceDirectory, { recursive: true });

      const checkpoints: Array<{
        route: string;
        step: string;
        rows: number;
        violations: unknown[];
      }> = [];
      const violations: Array<{
        route: string;
        step: string;
        row: unknown;
      }> = [];

      for (const route of routes) {
        await page.goto(route);
        await page.waitForTimeout(1000);
        const steps = page.locator(".editor-step-navigation [data-editor-target]");
        const stepCount = await steps.count();
        const count = Math.max(stepCount, 1);

        for (let index = 0; index < count; index += 1) {
          if (stepCount > 0) {
            await steps.nth(index).click();
            await page.waitForTimeout(500);
          }
          for (let opened = 0; opened < 20; opened += 1) {
            const closed = page.locator(
              '.content-disclosure [aria-expanded="false"]:visible'
            );
            if ((await closed.count()) === 0) break;
            await closed.first().click();
            await page.waitForTimeout(150);
          }

          const rows = await collectSameRowFieldAlignment(page.locator("body"));
          const stepLabel =
            stepCount > 0
              ? (await steps.nth(index).innerText()).replace(/\s+/g, " ").trim()
              : "single";
          const rowViolations = rows.filter(
            (row) =>
              row.labelTopDelta > 1 ||
              row.controlTopDelta > 1 ||
              row.controlHeightDelta > 1
          );
          checkpoints.push({
            route,
            step: stepLabel,
            rows: rows.length,
            violations: rowViolations
          });
          violations.push(
            ...rowViolations.map((row) => ({ route, step: stepLabel, row }))
          );

          if (
            evidenceDirectory &&
            evidenceRoutes.has(route)
          ) {
            await page.screenshot({
              path: join(
                evidenceDirectory,
                `${language}-${viewport.width}x${viewport.height}-${routeSlug(route)}-step-${index + 1}.png`
              )
            });
          }
        }
      }

      const result = {
        language,
        viewport,
        routeCount: routes.length,
        checkpointCount: checkpoints.length,
        checkpoints,
        violations
      };
      if (evidenceDirectory) {
        await fs.writeFile(
          join(
            evidenceDirectory,
            `${language}-${viewport.width}x${viewport.height}.json`
          ),
          `${JSON.stringify(result, null, 2)}\n`,
          "utf8"
        );
      }

      console.log(
        `FORM-ROW-ALIGNMENT ${language} ${viewport.width}x${viewport.height}: ` +
          `${checkpoints.length} checkpoints, ${violations.length} violations`
      );
      expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
    });
  }
}

function routeSlug(route: string) {
  return route.replace(/^\//, "").replace(/[/%]+/g, "-") || "root";
}
