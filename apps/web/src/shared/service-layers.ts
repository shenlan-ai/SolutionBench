import { sidebarAppIds, type SidebarAppId } from "./microfrontend/types";

export type ServiceLayerName =
  | "external-gateway"
  | "page-bff"
  | "internal-gateway"
  | "domain-service";

export type DomainServiceId =
  | "artifact"
  | "candidate"
  | "dataset"
  | "evaluation"
  | "execution"
  | "judge"
  | "metrics"
  | "planning"
  | "regression"
  | "reporting"
  | "review"
  | "solution"
  | "task"
  | "templates";

export type PageBffMapping = {
  appId: SidebarAppId;
  bffId: `${SidebarAppId}-bff`;
  publicRoutePrefix: "/api/v1";
  resourcePrefixes: readonly `/api/v1/${string}`[];
  domainServices: readonly DomainServiceId[];
  transports: {
    sse: readonly `/api/v1/${string}`[];
    uploads: readonly `/api/v1/${string}`[];
  };
  upstream: "external-gateway";
  downstream: "internal-gateway";
};

export const SERVICE_LAYER_FLOW = [
  "external-gateway",
  "page-bff",
  "internal-gateway",
  "domain-service"
] as const satisfies readonly ServiceLayerName[];

/**
 * Logical page-BFF ownership. The current Platform API remains the co-located BFF
 * implementation, so every mapping shares `/api/v1`; separate deployments may later
 * move each `bffId` without changing the browser-facing resource semantics.
 */
export const PAGE_BFF_MAPPINGS: readonly PageBffMapping[] = [
  {
    appId: "overview",
    bffId: "overview-bff",
    publicRoutePrefix: "/api/v1",
    resourcePrefixes: [
      "/api/v1/tasks",
      "/api/v1/datasets",
      "/api/v1/solutions",
      "/api/v1/solution-templates",
      "/api/v1/evaluation-templates",
      "/api/v1/plans",
      "/api/v1/runs"
    ],
    domainServices: ["task", "dataset", "candidate", "templates", "planning", "execution"],
    transports: { sse: [], uploads: [] },
    upstream: "external-gateway",
    downstream: "internal-gateway"
  },
  {
    appId: "solution-templates",
    bffId: "solution-templates-bff",
    publicRoutePrefix: "/api/v1",
    resourcePrefixes: [
      "/api/v1/solution-templates",
      "/api/v1/metrics/preview"
    ],
    domainServices: ["templates", "solution", "metrics"],
    transports: { sse: [], uploads: [] },
    upstream: "external-gateway",
    downstream: "internal-gateway"
  },
  {
    appId: "evaluation-templates",
    bffId: "evaluation-templates-bff",
    publicRoutePrefix: "/api/v1",
    resourcePrefixes: [
      "/api/v1/evaluation-templates",
      "/api/v1/metrics/preview"
    ],
    domainServices: ["templates", "evaluation", "metrics", "judge"],
    transports: { sse: [], uploads: [] },
    upstream: "external-gateway",
    downstream: "internal-gateway"
  },
  {
    appId: "datasets",
    bffId: "datasets-bff",
    publicRoutePrefix: "/api/v1",
    resourcePrefixes: [
      "/api/v1/datasets",
      "/api/v1/dataset-versions",
      "/api/v1/import-sessions",
      "/api/v1/uploads"
    ],
    domainServices: ["dataset", "artifact"],
    transports: {
      sse: [],
      uploads: [
        "/api/v1/datasets/{datasetId}/imports",
        "/api/v1/uploads/{uploadId}/chunks",
        "/api/v1/uploads/{uploadId}/complete"
      ]
    },
    upstream: "external-gateway",
    downstream: "internal-gateway"
  },
  {
    appId: "tasks",
    bffId: "tasks-bff",
    publicRoutePrefix: "/api/v1",
    resourcePrefixes: ["/api/v1/tasks", "/api/v1/dataset-versions"],
    domainServices: ["task", "dataset", "templates"],
    transports: { sse: [], uploads: [] },
    upstream: "external-gateway",
    downstream: "internal-gateway"
  },
  {
    appId: "solutions",
    bffId: "solutions-bff",
    publicRoutePrefix: "/api/v1",
    resourcePrefixes: [
      "/api/v1/solutions",
      "/api/v1/solution-templates",
      "/api/v1/tasks"
    ],
    domainServices: ["solution", "candidate", "templates", "artifact"],
    transports: { sse: [], uploads: [] },
    upstream: "external-gateway",
    downstream: "internal-gateway"
  },
  {
    appId: "plans",
    bffId: "plans-bff",
    publicRoutePrefix: "/api/v1",
    resourcePrefixes: [
      "/api/v1/plans",
      "/api/v1/plan-executions",
      "/api/v1/tasks",
      "/api/v1/datasets",
      "/api/v1/solutions",
      "/api/v1/evaluation-templates",
      "/api/v1/metrics/preview"
    ],
    domainServices: ["planning", "task", "dataset", "solution", "templates", "metrics", "execution"],
    transports: { sse: [], uploads: [] },
    upstream: "external-gateway",
    downstream: "internal-gateway"
  },
  {
    appId: "schedules",
    bffId: "schedules-bff",
    publicRoutePrefix: "/api/v1",
    resourcePrefixes: [
      "/api/v1/regression-schedules",
      "/api/v1/plans"
    ],
    domainServices: ["regression", "planning", "execution"],
    transports: { sse: [], uploads: [] },
    upstream: "external-gateway",
    downstream: "internal-gateway"
  },
  {
    appId: "runs",
    bffId: "runs-bff",
    publicRoutePrefix: "/api/v1",
    resourcePrefixes: [
      "/api/v1/runs",
      "/api/v1/run-groups",
      "/api/v1/reviews"
    ],
    domainServices: ["execution", "review", "reporting", "judge", "artifact"],
    transports: {
      sse: ["/api/v1/runs/{runId}/events"],
      uploads: []
    },
    upstream: "external-gateway",
    downstream: "internal-gateway"
  }
] as const;

export function pageBffMappingFor(appId: SidebarAppId): PageBffMapping {
  const mapping = PAGE_BFF_MAPPINGS.find((candidate) => candidate.appId === appId);
  if (!mapping) {
    throw new Error(`Missing page BFF mapping for ${appId}`);
  }
  return mapping;
}

export function pageBffOwnsPath(appId: SidebarAppId, pathname: string): boolean {
  const normalized = pathname.split(/[?#]/, 1)[0].replace(/\/+$/, "");
  return pageBffMappingFor(appId).resourcePrefixes.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

export function missingPageBffMappings(): SidebarAppId[] {
  const mapped = new Set(PAGE_BFF_MAPPINGS.map((mapping) => mapping.appId));
  return sidebarAppIds.filter((appId) => !mapped.has(appId));
}
