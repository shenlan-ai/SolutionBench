import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

import { api } from "./api";
import type { BenchmarkPlan, Dataset, Run, Solution, Task } from "./types";

export type WorkspaceResource = "tasks" | "datasets" | "solutions" | "plans" | "runs";
export type WorkspaceScope = Partial<Record<WorkspaceResource, boolean>>;

export type WorkspaceData = {
  tasks: Task[];
  datasets: Dataset[];
  solutions: Solution[];
  plans: BenchmarkPlan[];
  runs: Run[];
  tasksLoading: boolean;
  datasetsLoading: boolean;
  solutionsLoading: boolean;
  plansLoading: boolean;
  runsLoading: boolean;
  workspaceError: unknown;
  workspaceLoading: boolean;
  invalidateTasks: () => void;
  invalidateDatasets: () => void;
  invalidateSolutions: () => void;
  invalidatePlanning: () => void;
  invalidateWorkspace: () => void;
};

export function useWorkspaceData(scope: WorkspaceScope): WorkspaceData {
  const queryClient = useQueryClient();
  const tasksEnabled = scope.tasks === true;
  const datasetsEnabled = scope.datasets === true;
  const solutionsEnabled = scope.solutions === true;
  const plansEnabled = scope.plans === true;
  const runsEnabled = scope.runs === true;
  const tasks = useQuery({
    queryKey: ["tasks"],
    queryFn: api.tasks,
    enabled: tasksEnabled
  });
  const datasets = useQuery({
    queryKey: ["datasets"],
    queryFn: api.datasets,
    enabled: datasetsEnabled
  });
  const solutions = useQuery({
    queryKey: ["solutions"],
    queryFn: api.solutions,
    enabled: solutionsEnabled
  });
  const plans = useQuery({
    queryKey: ["plans"],
    queryFn: api.plans,
    enabled: plansEnabled,
    refetchInterval: false
  });
  const runs = useQuery({
    queryKey: ["runs"],
    queryFn: api.runs,
    enabled: runsEnabled,
    refetchInterval: (query) =>
      query.state.data?.items.some((run) => run.status === "queued" || run.status === "running")
        ? 3000
        : false
  });
  const invalidateTasks = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["tasks"] });
  }, [queryClient]);
  const invalidateDatasets = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["datasets"] });
    void queryClient.invalidateQueries({ queryKey: ["dataset-versions"] });
  }, [queryClient]);
  const invalidateSolutions = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["solutions"] });
  }, [queryClient]);
  const invalidatePlanning = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["plans"] });
    void queryClient.invalidateQueries({ queryKey: ["runs"] });
  }, [queryClient]);
  const invalidateWorkspace = useCallback(() => {
    void queryClient.invalidateQueries();
  }, [queryClient]);
  const taskItems = useMemo(() => tasks.data?.items ?? [], [tasks.data]);
  const workspaceError =
    (tasksEnabled ? tasks.error : undefined) ??
    (datasetsEnabled ? datasets.error : undefined) ??
    (solutionsEnabled ? solutions.error : undefined) ??
    (plansEnabled ? plans.error : undefined) ??
    (runsEnabled ? runs.error : undefined);
  const workspaceLoading =
    (tasksEnabled && tasks.isLoading) ||
    (datasetsEnabled && datasets.isLoading) ||
    (solutionsEnabled && solutions.isLoading) ||
    (plansEnabled && plans.isLoading) ||
    (runsEnabled && runs.isLoading);

  return useMemo<WorkspaceData>(
    () => ({
      tasks: taskItems,
      datasets: datasets.data?.items ?? [],
      solutions: solutions.data?.items ?? [],
      plans: plans.data?.items ?? [],
      runs: runs.data?.items ?? [],
      tasksLoading: tasksEnabled && tasks.isLoading,
      datasetsLoading: datasetsEnabled && datasets.isLoading,
      solutionsLoading: solutionsEnabled && solutions.isLoading,
      plansLoading: plansEnabled && plans.isLoading,
      runsLoading: runsEnabled && runs.isLoading,
      workspaceError,
      workspaceLoading,
      invalidateTasks,
      invalidateDatasets,
      invalidateSolutions,
      invalidatePlanning,
      invalidateWorkspace
    }),
    [
      datasets.data,
      datasetsEnabled,
      datasets.isLoading,
      invalidateDatasets,
      invalidatePlanning,
      invalidateSolutions,
      invalidateTasks,
      invalidateWorkspace,
      plans.data,
      plansEnabled,
      plans.isLoading,
      runs.data,
      runsEnabled,
      runs.isLoading,
      solutions.data,
      solutionsEnabled,
      solutions.isLoading,
      taskItems,
      tasksEnabled,
      tasks.isLoading,
      workspaceError,
      workspaceLoading
    ]
  );
}
