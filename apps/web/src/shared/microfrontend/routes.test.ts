import { describe, expect, it } from "vitest";

import { SIDEBAR_APPS } from "./sidebar-apps";
import {
  buildRoutePath,
  normalizePathname,
  resolveNavigatePath,
  resolveSidebarRoute,
  routeParam,
  sidebarOwnsPath
} from "./routes";

describe("sidebar app route ownership", () => {
  it("maps exactly one sidebar app to each of the nine prefixes", () => {
    expect(SIDEBAR_APPS).toHaveLength(9);
    expect(SIDEBAR_APPS.map((app) => app.routePrefix)).toEqual([
      "/overview",
      "/solution-templates",
      "/evaluation-templates",
      "/datasets",
      "/tasks",
      "/solutions",
      "/plans",
      "/schedules",
      "/runs"
    ]);

    for (const app of SIDEBAR_APPS) {
      expect(resolveSidebarRoute(app.routePrefix).app.appId).toBe(app.appId);
      expect(resolveSidebarRoute(`${app.routePrefix}/detail`).app.appId).toBe(app.appId);
      expect(sidebarOwnsPath(app.appId, `${app.routePrefix}/detail`)).toBe(true);
    }
  });

  it("falls back to overview for unknown routes", () => {
    expect(resolveSidebarRoute("/unknown/deep").app.appId).toBe("overview");
    expect(resolveSidebarRoute("/unknown/deep").pathname).toBe("/overview");
    expect(resolveSidebarRoute("/unknown/deep").redirected).toBe(true);
  });

  it("builds and decodes route parameters", () => {
    const pathname = buildRoutePath("/datasets/$datasetId", {
      datasetId: "customer data"
    });
    expect(pathname).toBe("/datasets/customer%20data");
    expect(routeParam(pathname, "datasetId")).toBe("customer data");
  });

  it("normalizes navigation targets", () => {
    expect(resolveNavigatePath("/tasks/")).toEqual({
      pathname: "/tasks",
      replace: false
    });
    expect(
      resolveNavigatePath({
        to: "/runs/$runId",
        params: { runId: "run 1" },
        replace: true
      })
    ).toEqual({ pathname: "/runs/run%201", replace: true });
    expect(normalizePathname("datasets/new?tab=1")).toBe("/datasets/new");
  });
});
