import { DEFAULT_SIDEBAR_APP, SIDEBAR_APPS, type SidebarApp } from "./sidebar-apps";
import type { NavigateTarget, SidebarAppId } from "./types";

export type ResolvedSidebarRoute = {
  app: SidebarApp;
  pathname: string;
  redirected: boolean;
};

export function normalizePathname(input: string): string {
  const pathname = input.split(/[?#]/, 1)[0] || "/";
  const withLeadingSlash = pathname.startsWith("/") ? pathname : `/${pathname}`;
  if (withLeadingSlash === "/") return "/";
  return withLeadingSlash.replace(/\/+$/, "") || "/";
}

export function resolveSidebarApp(pathname: string): SidebarApp {
  const normalized = normalizePathname(pathname);
  return (
    SIDEBAR_APPS.find(
      (app) =>
        normalized === app.routePrefix || normalized.startsWith(`${app.routePrefix}/`)
    ) ?? DEFAULT_SIDEBAR_APP
  );
}

export function resolveSidebarRoute(pathname: string): ResolvedSidebarRoute {
  const normalized = normalizePathname(pathname);
  const exactMatch = SIDEBAR_APPS.find(
    (app) => normalized === app.routePrefix || normalized.startsWith(`${app.routePrefix}/`)
  );

  if (!exactMatch) {
    return {
      app: DEFAULT_SIDEBAR_APP,
      pathname: DEFAULT_SIDEBAR_APP.routePrefix,
      redirected: true
    };
  }

  return { app: exactMatch, pathname: normalized, redirected: false };
}

export function buildRoutePath(to: string, params?: Record<string, string | number>): string {
  let path = normalizePathname(to);
  for (const [name, value] of Object.entries(params ?? {})) {
    path = path.replace(`$${name}`, encodeURIComponent(String(value)));
  }
  return path;
}

export function resolveNavigatePath(target: NavigateTarget): { pathname: string; replace: boolean } {
  if (typeof target === "string") {
    return { pathname: normalizePathname(target), replace: false };
  }
  return {
    pathname: buildRoutePath(target.to, target.params),
    replace: Boolean(target.replace)
  };
}

export function sidebarOwnsPath(appId: SidebarAppId, pathname: string): boolean {
  return resolveSidebarApp(pathname).appId === appId;
}

export function routeParam(pathname: string, key: string): string | undefined {
  const app = resolveSidebarApp(pathname);
  const normalized = normalizePathname(pathname);
  if (normalized === app.routePrefix) return undefined;
  const suffix = normalized.slice(app.routePrefix.length + 1);
  const [value] = suffix.split("/");
  if (!value) return undefined;
  if (
    key !== "datasetId" &&
    key !== "taskId" &&
    key !== "templateId" &&
    key !== "solutionId" &&
    key !== "planId" &&
    key !== "scheduleId" &&
    key !== "runId"
  ) {
    return undefined;
  }
  return decodeURIComponent(value);
}
