/* eslint-disable react-refresh/only-export-components */
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode
} from "react";

import { api } from "./api";
import type { BenchmarkPlan, Dataset, Run, Solution, Task } from "./types";

type WorkspaceContextValue = {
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

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const tasks = useQuery({ queryKey: ["tasks"], queryFn: api.tasks });
  const datasets = useQuery({ queryKey: ["datasets"], queryFn: api.datasets });
  const solutions = useQuery({ queryKey: ["solutions"], queryFn: api.solutions });
  const plans = useQuery({ queryKey: ["plans"], queryFn: api.plans, refetchInterval: false });
  const runs = useQuery({
    queryKey: ["runs"],
    queryFn: api.runs,
    refetchInterval: (query) => query.state.data?.items.some((run) => run.status === "queued" || run.status === "running") ? 3000 : false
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
  const workspaceError = tasks.error ?? datasets.error ?? solutions.error ?? plans.error ?? runs.error;
  const workspaceLoading =
    tasks.isLoading || datasets.isLoading || solutions.isLoading || plans.isLoading || runs.isLoading;

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      tasks: taskItems,
      datasets: datasets.data?.items ?? [],
      solutions: solutions.data?.items ?? [],
      plans: plans.data?.items ?? [],
      runs: runs.data?.items ?? [],
      tasksLoading: tasks.isLoading,
      datasetsLoading: datasets.isLoading,
      solutionsLoading: solutions.isLoading,
      plansLoading: plans.isLoading,
      runsLoading: runs.isLoading,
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
      datasets.isLoading,
      invalidateDatasets,
      invalidatePlanning,
      invalidateSolutions,
      invalidateTasks,
      invalidateWorkspace,
      plans.data,
      plans.isLoading,
      runs.data,
      runs.isLoading,
      solutions.data,
      solutions.isLoading,
      taskItems,
      tasks.isLoading,
      workspaceError,
      workspaceLoading
    ]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspaceData() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspaceData must be used inside WorkspaceProvider");
  }
  return context;
}
