export const sidebarAppIds = [
  "overview",
  "solution-templates",
  "evaluation-templates",
  "datasets",
  "tasks",
  "solutions",
  "plans",
  "schedules",
  "runs"
] as const;

export type SidebarAppId = (typeof sidebarAppIds)[number];

export type SidebarApp = {
  appId: SidebarAppId;
  routePrefix: `/${string}`;
  label: string;
  caption: string;
  remoteName: string;
  remoteEntry: string;
};

export const SIDEBAR_APPS: readonly SidebarApp[] = [
  {
    appId: "overview",
    routePrefix: "/overview",
    label: "总览",
    caption: "资源总览",
    remoteName: "overview",
    remoteEntry: "/remotes/overview/index.html"
  },
  {
    appId: "solution-templates",
    routePrefix: "/solution-templates",
    label: "Solution 模板",
    caption: "Solution 模板",
    remoteName: "solution-templates",
    remoteEntry: "/remotes/solution-templates/index.html"
  },
  {
    appId: "evaluation-templates",
    routePrefix: "/evaluation-templates",
    label: "评测模板",
    caption: "评测模板",
    remoteName: "evaluation-templates",
    remoteEntry: "/remotes/evaluation-templates/index.html"
  },
  {
    appId: "datasets",
    routePrefix: "/datasets",
    label: "数据集",
    caption: "数据集与版本",
    remoteName: "datasets",
    remoteEntry: "/remotes/datasets/index.html"
  },
  {
    appId: "tasks",
    routePrefix: "/tasks",
    label: "Task",
    caption: "Task 目录",
    remoteName: "tasks",
    remoteEntry: "/remotes/tasks/index.html"
  },
  {
    appId: "solutions",
    routePrefix: "/solutions",
    label: "Solution",
    caption: "Solution 实例",
    remoteName: "solutions",
    remoteEntry: "/remotes/solutions/index.html"
  },
  {
    appId: "plans",
    routePrefix: "/plans",
    label: "BenchmarkPlan",
    caption: "BenchmarkPlan",
    remoteName: "plans",
    remoteEntry: "/remotes/plans/index.html"
  },
  {
    appId: "schedules",
    routePrefix: "/schedules",
    label: "定时任务",
    caption: "定时任务",
    remoteName: "schedules",
    remoteEntry: "/remotes/schedules/index.html"
  },
  {
    appId: "runs",
    routePrefix: "/runs",
    label: "运行结果",
    caption: "运行与证据",
    remoteName: "runs",
    remoteEntry: "/remotes/runs/index.html"
  }
] as const;

export const DEFAULT_SIDEBAR_APP = SIDEBAR_APPS[0];

export function sidebarAppById(appId: SidebarAppId): SidebarApp {
  const app = SIDEBAR_APPS.find((candidate) => candidate.appId === appId);
  if (!app) {
    throw new Error(`Unknown sidebar app: ${appId}`);
  }
  return app;
}
