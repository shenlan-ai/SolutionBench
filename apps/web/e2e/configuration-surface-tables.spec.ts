import { expect, test } from "@playwright/test";
import * as fs from "node:fs/promises";
import { join } from "node:path";

import {
  configurationRootSelector,
  inspectConfigurationSurfaces
} from "./configuration-surfaces";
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

const evidenceRoutes = new Set<string>([
  "/solution-templates/openai-compatible-chat%401",
  "/evaluation-templates/classification-evaluation%401",
  "/plans/plan-1"
]);
const evidenceDirectory = process.env.CONFIGURATION_SURFACE_TABLES_EVIDENCE;

for (const language of ["zh-CN", "en"] as const) {
  for (const viewport of viewports) {
    test(`configuration surfaces use form bubbles instead of tables in ${language} at ${viewport.width}x${viewport.height}`, async ({
      page
    }) => {
      test.setTimeout(900000);
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await mockWorkspace(page, true, { language });
      if (evidenceDirectory) await fs.mkdir(evidenceDirectory, { recursive: true });

      const checkpoints: Array<{
        route: string;
        step: string;
        rootCount: number;
        bubbleCount: number;
        roots: string[];
      }> = [];
      const violations: Array<{
        route: string;
        step: string;
        root: string;
        tag: string;
        slot: string | null;
        className: string;
      }> = [];
      const mismatches: Array<{
        route: string;
        step: string;
        root: string;
        expected: number;
        actual: number;
      }> = [];
      const missingCounts: Array<{ route: string; step: string; root: string }> = [];
      const overflowViolations: Array<{
        route: string;
        step: string;
        overflow: number;
      }> = [];
      const nestedTablePages: Array<{ route: string; step: string; count: number }> = [];
      let totalRoots = 0;
      let totalBubbles = 0;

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

          const stepLabel =
            stepCount > 0
              ? (await steps.nth(index).innerText()).replace(/\s+/g, " ").trim()
              : "single";
          const audit = await inspectConfigurationSurfaces(page);
          totalRoots += audit.rootCount;
          totalBubbles += audit.bubbleCount;

          const nestedTableCount = await page.locator("table table").count();
          if (nestedTableCount > 0) {
            nestedTablePages.push({
              route,
              step: stepLabel,
              count: nestedTableCount
            });
          }

          const pageOverflow = await page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth
          );
          if (pageOverflow > 0) {
            overflowViolations.push({
              route,
              step: stepLabel,
              overflow: pageOverflow
            });
          }

          violations.push(
            ...audit.violations.map(violation => ({
              route,
              step: stepLabel,
              ...violation
            }))
          );
          mismatches.push(
            ...audit.mismatches.map(mismatch => ({
              route,
              step: stepLabel,
              ...mismatch
            }))
          );
          missingCounts.push(
            ...audit.missingCounts.map(root => ({
              route,
              step: stepLabel,
              root
            }))
          );
          checkpoints.push({
            route,
            step: stepLabel,
            rootCount: audit.rootCount,
            bubbleCount: audit.bubbleCount,
            roots: audit.roots.map(root => `${root.kinds.join("+")}:${root.label}`)
          });

          if (evidenceDirectory && evidenceRoutes.has(route)) {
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
        configurationRootSelector,
        checkpointCount: checkpoints.length,
        totalRoots,
        totalBubbles,
        checkpoints,
        violations,
        mismatches,
        missingCounts,
        overflowViolations,
        nestedTablePages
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
        `CONFIGURATION-SURFACES ${language} ${viewport.width}x${viewport.height}: ` +
          `${checkpoints.length} checkpoints, ${totalRoots} roots, ${totalBubbles} bubbles, ` +
          `${violations.length} violations, ${missingCounts.length} missing counts, ` +
          `${overflowViolations.length} overflow violations`
      );
      expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
      expect(mismatches, JSON.stringify(mismatches, null, 2)).toEqual([]);
      expect(missingCounts, JSON.stringify(missingCounts, null, 2)).toEqual([]);
      expect(
        overflowViolations,
        JSON.stringify(overflowViolations, null, 2)
      ).toEqual([]);
      expect(nestedTablePages, JSON.stringify(nestedTablePages, null, 2)).toEqual([]);
      expect(totalRoots).toBeGreaterThan(0);
      expect(totalBubbles).toBeGreaterThan(0);
    });
  }
}

function routeSlug(route: string) {
  return route.replace(/^\//, "").replace(/[/%]+/g, "-") || "root";
}

