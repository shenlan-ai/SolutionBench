import { describe, expect, it } from "vitest";

import {
  ALL_PLANS_FILTER,
  selectRuns,
  UNASSOCIATED_PLAN_FILTER,
  type RunSortKey
} from "./runSorting";
import type { Run } from "./types";

const runs: Run[] = [
  run("run-a", {
    plan_id: "plan-a",
    created_at: "2026-10-20T00:00:00Z",
    started_at: "2026-10-20T00:00:00Z",
    completed_at: "2026-10-20T00:00:10Z",
    success_rate: 0.5,
    latency_mean_ms: 300
  }),
  run("run-b", {
    plan_id: "plan-b",
    created_at: "2026-10-22T00:00:00Z",
    started_at: "2026-10-22T00:00:00Z",
    completed_at: "2026-10-22T00:00:04Z",
    success_rate: 0.9,
    latency_mean_ms: 100
  }),
  run("run-c", {
    created_at: "not-a-date",
    success_rate: null,
    latency_mean_ms: null
  }),
  run("run-d", {
    plan_id: "plan-a",
    created_at: "2026-10-21T00:00:00Z",
    started_at: "2026-10-21T00:00:00Z",
    completed_at: "2026-10-21T00:00:08Z",
    success_rate: 0.5,
    latency_mean_ms: 300
  })
];

describe("selectRuns", () => {
  it.each([
    ["created_desc", ["run-b", "run-d", "run-a", "run-c"]],
    ["created_asc", ["run-a", "run-d", "run-b", "run-c"]],
    ["duration_desc", ["run-a", "run-d", "run-b", "run-c"]],
    ["success_rate_desc", ["run-b", "run-d", "run-a", "run-c"]],
    ["latency_mean_asc", ["run-b", "run-d", "run-a", "run-c"]]
  ] satisfies Array<[RunSortKey, string[]]>)(
    "sorts %s with missing values and IDs as deterministic tie-breakers",
    (sort, expected) => {
      expect(select(sort).map((item) => item.id)).toEqual(expected);
    }
  );

  it("combines plan identity, search and sorting without losing either filter", () => {
    expect(select("created_desc", "plan-a", "run-d").map((item) => item.id)).toEqual(["run-d"]);
    expect(select("created_desc", UNASSOCIATED_PLAN_FILTER, "").map((item) => item.id)).toEqual([
      "run-c"
    ]);
    expect(select("created_desc", ALL_PLANS_FILTER, "beta plan").map((item) => item.id)).toEqual([
      "run-b"
    ]);
  });
});

function select(sort: RunSortKey, planFilter = ALL_PLANS_FILTER, query = "") {
  const planNames: Record<string, string> = {
    "plan-a": "Alpha plan",
    "plan-b": "Beta plan"
  };
  return selectRuns(runs, {
    planFilter,
    query,
    sort,
    searchText: (item) => [
      item.id,
      item.task_id,
      item.plan_id ? planNames[item.plan_id] ?? "" : ""
    ]
  });
}

function run(
  id: string,
  values: {
    plan_id?: string;
    created_at: string;
    started_at?: string;
    completed_at?: string;
    success_rate: number | null;
    latency_mean_ms: number | null;
  }
): Run {
  return {
    id,
    plan_id: values.plan_id,
    task_id: "task-1",
    dataset_version_id: "version-1",
    solution_id: "solution-1",
    status: "succeeded",
    total_cases: 1,
    completed_cases: 1,
    failed_cases: 0,
    baseline: false,
    created_at: values.created_at,
    started_at: values.started_at,
    completed_at: values.completed_at,
    summary: {
      execution: {
        completed_cases: 1,
        succeeded_cases: 1,
        failed_cases: 0,
        success_rate: values.success_rate,
        latency_mean_ms: values.latency_mean_ms
      },
      metrics: [],
      usage: {},
      cost: {}
    }
  };
}
