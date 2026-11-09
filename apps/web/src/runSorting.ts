import type { Run } from "./types";

export const ALL_PLANS_FILTER = "__all_plans__";
export const UNASSOCIATED_PLAN_FILTER = "__unassociated_plan__";

export type RunSortKey =
  | "created_desc"
  | "created_asc"
  | "duration_desc"
  | "success_rate_desc"
  | "latency_mean_asc";

export const RUN_SORT_KEYS: RunSortKey[] = [
  "created_desc",
  "created_asc",
  "duration_desc",
  "success_rate_desc",
  "latency_mean_asc"
];

type RunSelection = {
  planFilter: string;
  query: string;
  sort: RunSortKey;
  searchText: (run: Run) => string[];
};

export function selectRuns(runs: Run[], selection: RunSelection) {
  const normalizedQuery = selection.query.trim().toLocaleLowerCase();
  return runs
    .filter((run) => matchesPlan(run, selection.planFilter))
    .filter((run) => {
      if (!normalizedQuery) return true;
      return selection.searchText(run).join(" ").toLocaleLowerCase().includes(normalizedQuery);
    })
    .sort((left, right) => compareRuns(left, right, selection.sort));
}

function matchesPlan(run: Run, filter: string) {
  if (filter === ALL_PLANS_FILTER) return true;
  if (filter === UNASSOCIATED_PLAN_FILTER) return !run.plan_id;
  return run.plan_id === filter;
}

function compareRuns(left: Run, right: Run, sort: RunSortKey) {
  const metric = sortMetric(left, right, sort);
  if (metric !== 0) return metric;
  const newest = compareCreatedNewest(left, right);
  if (newest !== 0) return newest;
  return compareID(left.id, right.id);
}

function sortMetric(left: Run, right: Run, sort: RunSortKey) {
  switch (sort) {
    case "created_desc":
      return compareCreatedNewest(left, right);
    case "created_asc":
      return comparePresentNumbers(
        parseTimestamp(left.created_at),
        parseTimestamp(right.created_at),
        "asc"
      );
    case "duration_desc":
      return comparePresentNumbers(runDurationValue(left), runDurationValue(right), "desc");
    case "success_rate_desc":
      return comparePresentNumbers(
        validNumber(left.summary.execution?.success_rate),
        validNumber(right.summary.execution?.success_rate),
        "desc"
      );
    case "latency_mean_asc":
      return comparePresentNumbers(
        nonNegativeNumber(left.summary.execution?.latency_mean_ms),
        nonNegativeNumber(right.summary.execution?.latency_mean_ms),
        "asc"
      );
  }
}

function compareCreatedNewest(left: Run, right: Run) {
  return comparePresentNumbers(
    parseTimestamp(left.created_at),
    parseTimestamp(right.created_at),
    "desc"
  );
}

function comparePresentNumbers(
  left: number | null,
  right: number | null,
  direction: "asc" | "desc"
) {
  if (left === null && right === null) return 0;
  if (left === null) return 1;
  if (right === null) return -1;
  if (left === right) return 0;
  return direction === "asc" ? left - right : right - left;
}

function compareID(left: string, right: string) {
  return left < right ? -1 : left > right ? 1 : 0;
}

function runDurationValue(run: Run) {
  const started = parseTimestamp(run.started_at);
  const completed = parseTimestamp(run.completed_at);
  if (started === null || completed === null || completed < started) return null;
  return completed - started;
}

function parseTimestamp(value: string | undefined) {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function validNumber(value: number | null | undefined) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function nonNegativeNumber(value: number | null | undefined) {
  const parsed = validNumber(value);
  return parsed !== null && parsed >= 0 ? parsed : null;
}
