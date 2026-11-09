import type {
  BenchmarkPlan,
  CaseRecord,
  CaseResult,
  Dataset,
  DatasetVersion,
  DecisionReport,
  EvaluationTemplate,
  ImportSession,
  ListResponse,
  PlanExecution,
  PlanMatrixItem,
  RegressionSchedule,
  RegressionScheduleInput,
  RegressionScheduleTriggerResult,
  ReviewItem,
  ReviewSession,
  Run,
  Solution,
  SolutionTemplate,
  SolutionValidation,
  Task
} from "./types";
import type { ResourceRef, ResourceDeletionPlan, ResourceDeletion, PlanAvailability } from "./types";
import { t } from "./i18n";

import { apiFetch } from "./transport";

export class APIError extends Error {
  constructor(message: string, public readonly code?: string, public readonly status?: number) { super(message); }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await apiFetch(path, { ...init, headers: { Accept: "application/json", ...init?.headers } });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | { error?: { code?: string; message?: string } }
      | null;
    throw new APIError(
      body?.error?.message ?? t("API 请求失败 ({status})", { status: response.status }), body?.error?.code, response.status
    );
  }
  return (await response.json()) as T;
}

async function listAll<T>(path: string): Promise<ListResponse<T>> {
  const items: T[] = [];
  const cursors = new Set<string>();
  let cursor = "";
  do {
    const url = `${path}${cursor ? `${path.includes("?") ? "&" : "?"}cursor=${encodeURIComponent(cursor)}` : ""}`;
    const page = await request<ListResponse<T>>(url);
    items.push(...page.items);
    cursor = page.next_cursor ?? "";
    if (cursor && cursors.has(cursor)) throw new Error("Repeated pagination cursor");
    cursors.add(cursor);
  } while (cursor);
  return { items };
}

export const api = {
 previewMetric: (body: unknown) => request<Record<string, unknown>>("/api/v1/metrics/preview", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  planResourceDeletion: (resource: ResourceRef) => request<ResourceDeletionPlan>("/api/v1/resource-deletions/plan", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resource })
  }),
  applyResourceDeletion: (resource: ResourceRef, fingerprint: string) => request<ResourceDeletion>("/api/v1/resource-deletions/apply", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resource, fingerprint, confirmed: true })
  }),
  planAvailability: (planId: string) => request<PlanAvailability>(`/api/v1/plans/${encodeURIComponent(planId)}/availability`),
  tasks: () => listAll<Task>("/api/v1/tasks"),
  task: (taskId: string) => request<Task>(`/api/v1/tasks/${taskId}`),
  createTask: (body: unknown) =>
    request<Task>("/api/v1/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }),
  dataset: (id: string) => request<Dataset>(`/api/v1/datasets/${id}`),
  datasets: () => listAll<Dataset>("/api/v1/datasets"),
  updateDataset: (id: string, body: { name: string; description: string }) =>
    request<Dataset>(`/api/v1/datasets/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }),
  createDataset: (body: unknown) =>
    request<Dataset>("/api/v1/datasets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }),
  importDataset: (datasetId: string, body: FormData) =>
    request<ImportSession>(`/api/v1/datasets/${datasetId}/imports`, {
      method: "POST",
      body
    }),
  importSession: (importId: string) =>
    request<ImportSession>(`/api/v1/import-sessions/${importId}`),
  confirmImport: (importId: string, body: unknown) =>
    request<DatasetVersion>(`/api/v1/import-sessions/${importId}/confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }),
  solutions: () => listAll<Solution>("/api/v1/solutions"),
  solution: (solutionId: string) =>
    request<Solution>(`/api/v1/solutions/${solutionId}`),
  createSolution: (body: unknown) =>
    request<Solution>("/api/v1/solutions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }),
  solutionTemplates: () =>
    listAll<SolutionTemplate>("/api/v1/solution-templates"),
  solutionTemplate: (templateId: string, version = "") =>
    request<SolutionTemplate>(
      `/api/v1/solution-templates/${templateId}${version ? `?version=${encodeURIComponent(version)}` : ""}`
    ),
  createSolutionTemplate: (body: unknown) =>
    request<SolutionTemplate>("/api/v1/solution-templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }),
  instantiateSolution: (
    templateId: string,
    body: { task_id: string; task_version?: string; parameters: Record<string, unknown> },
    version = ""
  ) =>
    request<Solution>(
      `/api/v1/solution-templates/${templateId}/instantiate${version ? `?version=${encodeURIComponent(version)}` : ""}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }
    ),
  evaluationTemplates: (methodKind = "") =>
    listAll<EvaluationTemplate>(
      `/api/v1/evaluation-templates${methodKind ? `?method_kind=${encodeURIComponent(methodKind)}` : ""}`
    ),
  evaluationTemplate: (templateId: string, version = "") =>
    request<EvaluationTemplate>(
      `/api/v1/evaluation-templates/${templateId}${version ? `?version=${encodeURIComponent(version)}` : ""}`
    ),
  createEvaluationTemplate: (body: unknown) =>
    request<EvaluationTemplate>("/api/v1/evaluation-templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }),
  validateSolution: (solutionId: string) =>
    request<SolutionValidation>(`/api/v1/solutions/${solutionId}/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    }),
  datasetVersions: (datasetId: string) =>
    listAll<DatasetVersion>(`/api/v1/datasets/${datasetId}/versions`),
  datasetVersion: (versionId: string) =>
    request<DatasetVersion>(`/api/v1/dataset-versions/${encodeURIComponent(versionId)}`),
  cases: (versionId: string) =>
    listAll<CaseRecord>(`/api/v1/dataset-versions/${versionId}/cases?limit=500`),
  runs: () => listAll<Run>("/api/v1/runs?limit=50"),
  run: (runId: string) => request<Run>(`/api/v1/runs/${runId}`),
  runResultsPage: (runId: string, cursor = "", status: "failed" | "" = "") => {
    const query = new URLSearchParams({ limit: "50" });
    if (cursor) query.set("cursor", cursor);
    if (status) query.set("status", status);
    return request<ListResponse<CaseResult>>(
      `/api/v1/runs/${encodeURIComponent(runId)}/results?${query.toString()}`
    );
  },
  runResultDetail: (runId: string, resultId: string) =>
    request<{ result: CaseResult; case: CaseRecord }>(
      `/api/v1/runs/${encodeURIComponent(runId)}/results/${encodeURIComponent(resultId)}`
    ),
  reviews: (runId: string) =>
    listAll<ReviewSession>(`/api/v1/runs/${runId}/reviews`),
  reviewItems: (runId: string, reviewId: string) =>
    listAll<ReviewItem>(`/api/v1/runs/${runId}/reviews/${reviewId}/items`),
  updateReviewItem: (
    runId: string,
    reviewId: string,
    itemId: string,
    body: {
      verdict: ReviewItem["verdict"];
      score?: number;
      notes: string;
      reviewer: string;
      review_output?: Record<string, unknown>;
    }
  ) =>
    request<{ item: ReviewItem; session: ReviewSession }>(
      `/api/v1/runs/${runId}/reviews/${reviewId}/items/${itemId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }
    ),
  completeReview: (runId: string, reviewId: string) =>
    request<ReviewSession>(`/api/v1/runs/${runId}/reviews/${reviewId}/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    }),
  adjudicateReviewItem: (
    runId: string,
    reviewId: string,
    itemId: string,
    verdict: "pass" | "fail" | "uncertain",
    adjudicator: string,
    reviewOutput?: Record<string, unknown>
  ) =>
    request<{ item: ReviewItem; session: ReviewSession }>(
      `/api/v1/runs/${runId}/reviews/${reviewId}/items/${itemId}/adjudicate`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verdict, adjudicator, review_output: reviewOutput })
      }
    ),
  publishReview: (runId: string, reviewId: string) =>
    request<DatasetVersion>(`/api/v1/runs/${runId}/reviews/${reviewId}/publish`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    }),
  cancelRun: (runId: string) =>
    request<Run>(`/api/v1/runs/${runId}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    }),
  plan: (id: string) => request<BenchmarkPlan>(`/api/v1/plans/${id}`),
  plans: () => listAll<BenchmarkPlan>("/api/v1/plans"),
  createPlan: (body: unknown) =>
    request<BenchmarkPlan>("/api/v1/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }),
  executePlan: (planId: string) =>
    request<PlanExecution>(`/api/v1/plans/${planId}/execute`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    }),
  planExecutions: (planId: string) =>
    listAll<PlanExecution>(`/api/v1/plans/${planId}/executions`),
  planMatrix: (executionId: string) =>
    listAll<PlanMatrixItem>(`/api/v1/plan-executions/${executionId}/matrix`),
  planDecision: (planId: string) =>
    request<DecisionReport>(`/api/v1/plans/${planId}/decision-report`),
  executionDecision: (executionId: string) =>
    request<DecisionReport>(`/api/v1/plan-executions/${executionId}/decision-report`),
  regressionSchedules: () => listAll<RegressionSchedule>("/api/v1/regression-schedules"),
  regressionSchedule: (scheduleId: string) =>
    request<RegressionSchedule>(`/api/v1/regression-schedules/${encodeURIComponent(scheduleId)}`),
  createRegressionSchedule: (body: RegressionScheduleInput) =>
    request<RegressionSchedule>("/api/v1/regression-schedules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }),
  updateRegressionSchedule: (scheduleId: string, body: RegressionScheduleInput) =>
    request<RegressionSchedule>(`/api/v1/regression-schedules/${encodeURIComponent(scheduleId)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }),
  triggerRegressionSchedule: (scheduleId: string, force = false) => {
    const query = force ? "?force=true" : "";
    return request<RegressionScheduleTriggerResult>(
      `/api/v1/regression-schedules/${encodeURIComponent(scheduleId)}/trigger${query}`,
      { method: "POST" }
    );
  },
};
