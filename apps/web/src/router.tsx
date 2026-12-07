import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  redirect
} from "@tanstack/react-router";

import { AppShell } from "./AppShell";
import { DatasetsPage } from "./pages/DatasetsPage";
import {
  EvaluationTemplateDetailPage,
  EvaluationTemplatesPage
} from "./pages/EvaluationTemplatesPage";
import { OverviewPage } from "./pages/OverviewPage";
import { PlanDetailPage, PlansPage } from "./pages/PlansPage";
import { RunsPage } from "./pages/RunsPage";
import { SchedulesPage } from "./pages/SchedulesPage";
import {
  SolutionTemplateDetailPage,
  SolutionTemplatesPage
} from "./pages/SolutionTemplatesPage";
import { SolutionDetailPage, SolutionsPage } from "./pages/SolutionsPage";
import { TaskDetailPage } from "./pages/TaskDetailPage";
import { TasksPage } from "./pages/TasksPage";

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
  const scheduleDetailRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/schedules/$scheduleId",
    component: SchedulesPage
  });

  return rootRoute.addChildren([
    indexRoute,
    overviewRoute,
    tasksRoute,
    taskDetailRoute,
    solutionTemplatesRoute,
    solutionTemplateDetailRoute,
    evaluationTemplatesRoute,
    evaluationTemplateDetailRoute,
    datasetsRoute,
    datasetDetailRoute,
    solutionsRoute,
    solutionDetailRoute,
    plansRoute,
    planDetailRoute,
    runsRoute,
    runDetailRoute,
    schedulesRoute,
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
