import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  redirect
} from "@tanstack/react-router";

import { AppShell } from "./AppShell";
import { DatasetCreatePage, DatasetsPage } from "./pages/DatasetsPage";
import {
  EvaluationTemplateCreatePage,
  EvaluationTemplateDetailPage,
  EvaluationTemplateImportPage,
  EvaluationTemplatesPage
} from "./pages/EvaluationTemplatesPage";
import { OverviewPage } from "./pages/OverviewPage";
import { PlanCreatePage, PlanDetailPage, PlansPage } from "./pages/PlansPage";
import { RunsPage } from "./pages/RunsPage";
import { ScheduleCreatePage, SchedulesPage } from "./pages/SchedulesPage";
import {
  SolutionTemplateDetailPage,
  SolutionTemplateCreatePage,
  SolutionTemplateImportPage,
  SolutionTemplatesPage
} from "./pages/SolutionTemplatesPage";
import { SolutionCreatePage, SolutionDetailPage, SolutionsPage } from "./pages/SolutionsPage";
import { TaskDetailPage } from "./pages/TaskDetailPage";
import { TaskCreatePage, TasksPage } from "./pages/TasksPage";

function buildRouteTree() {
  const rootRoute = createRootRoute({
    component: AppShell
  });

  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    beforeLoad: () => {
      throw redirect({ to: "/overview" });
    }
  });
  const overviewRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/overview",
    component: OverviewPage
  });
  const tasksRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/tasks",
    component: TasksPage
  });
  const taskCreateRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/tasks/new",
    component: TaskCreatePage
  });
  const taskDetailRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/tasks/$taskId",
    component: TaskDetailPage
  });
  const solutionTemplatesRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/solution-templates",
    component: SolutionTemplatesPage
  });
  const solutionTemplateCreateRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/solution-templates/new",
    component: SolutionTemplateCreatePage
  });
  const solutionTemplateImportRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/solution-templates/import",
    component: SolutionTemplateImportPage
  });
  const solutionTemplateDetailRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/solution-templates/$templateId",
    component: SolutionTemplateDetailPage
  });
  const evaluationTemplatesRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/evaluation-templates",
    component: EvaluationTemplatesPage
  });
  const evaluationTemplateCreateRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/evaluation-templates/new",
    component: EvaluationTemplateCreatePage
  });
  const evaluationTemplateImportRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/evaluation-templates/import",
    component: EvaluationTemplateImportPage
  });
  const evaluationTemplateDetailRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/evaluation-templates/$templateId",
    component: EvaluationTemplateDetailPage
  });
  const datasetsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/datasets",
    component: DatasetsPage
  });
  const datasetCreateRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/datasets/new",
    component: DatasetCreatePage
  });
  const datasetDetailRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/datasets/$datasetId",
    component: DatasetsPage
  });
  const solutionsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/solutions",
    component: SolutionsPage
  });
  const solutionCreateRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/solutions/new",
    component: SolutionCreatePage
  });
  const solutionDetailRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/solutions/$solutionId",
    component: SolutionDetailPage
  });
  const plansRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/plans",
    component: PlansPage
  });
  const planCreateRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/plans/new",
    component: PlanCreatePage
  });
  const planDetailRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/plans/$planId",
    component: PlanDetailPage
  });
  const runsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/runs",
    component: RunsPage
  });
  const runDetailRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/runs/$runId",
    component: RunsPage
  });
  const schedulesRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/schedules",
    component: SchedulesPage
  });
  const scheduleCreateRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/schedules/new",
    component: ScheduleCreatePage
  });
  const scheduleDetailRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/schedules/$scheduleId",
    component: SchedulesPage
  });

  return rootRoute.addChildren([
    indexRoute,
    overviewRoute,
    tasksRoute,
    taskCreateRoute,
    taskDetailRoute,
    solutionTemplatesRoute,
    solutionTemplateCreateRoute,
    solutionTemplateImportRoute,
    solutionTemplateDetailRoute,
    evaluationTemplatesRoute,
    evaluationTemplateCreateRoute,
    evaluationTemplateImportRoute,
    evaluationTemplateDetailRoute,
    datasetsRoute,
    datasetCreateRoute,
    datasetDetailRoute,
    solutionsRoute,
    solutionCreateRoute,
    solutionDetailRoute,
    plansRoute,
    planCreateRoute,
    planDetailRoute,
    runsRoute,
    runDetailRoute,
    schedulesRoute,
    scheduleCreateRoute,
    scheduleDetailRoute
  ]);
}

export function createAppRouter() {
  return createRouter({
    routeTree: buildRouteTree(),
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    history:
      import.meta.env.MODE === "test"
        ? createMemoryHistory({ initialEntries: ["/overview"] })
        : undefined
  });
}

export type AppRouter = ReturnType<typeof createAppRouter>;

export const router = createAppRouter();

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
