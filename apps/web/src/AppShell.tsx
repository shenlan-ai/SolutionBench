import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  SlDot,
  SlIconButton,
  SlSidebar,
  type SlSidebarItemData
} from "@shenlan/ui";
import {
  BarChart3,
  Boxes,
  CalendarClock,
  ChevronRight,
  Database,
  FileCode2,
  FlaskConical,
  Gauge,
  Languages,
  ListChecks,
  Menu,
  PlayCircle,
  RefreshCw,
  Workflow
} from "lucide-react";
import { MotionConfig } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { useAlerts } from "./alerts";
import { restoreDeferredSheetFocus } from "./components/shenlan-controls";
import { Button } from "./ui";
import { t, useI18n } from "./i18n";
import { WorkspaceProvider, useWorkspaceData } from "./WorkspaceContext";

type ShellLink =
  | "/overview"
  | "/tasks"
  | "/solution-templates"
  | "/evaluation-templates"
  | "/datasets"
  | "/solutions"
  | "/plans"
  | "/schedules"
  | "/runs";

const navigation: Array<{ to: ShellLink; label: string; icon: ReactNode }> = [
  { to: "/overview", label: "总览", icon: <BarChart3 size={16} /> },
  { to: "/solution-templates", label: "Solution 模板", icon: <FileCode2 size={16} /> },
  { to: "/evaluation-templates", label: "评测模板", icon: <Gauge size={16} /> },
  { to: "/datasets", label: "数据集", icon: <Database size={16} /> },
  { to: "/tasks", label: "Task", icon: <Boxes size={16} /> },
  { to: "/solutions", label: "Solution", icon: <FlaskConical size={16} /> },
  { to: "/plans", label: "BenchmarkPlan", icon: <ListChecks size={16} /> },
  { to: "/schedules", label: "定时任务", icon: <CalendarClock size={16} /> },
  { to: "/runs", label: "运行结果", icon: <PlayCircle size={16} /> }
];

export function AppShell() {
  return (
    <WorkspaceProvider>
      <MotionConfig reducedMotion="user">
        <AppLayout />
      </MotionConfig>
    </WorkspaceProvider>
  );
}

function AppLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const { workspaceError, workspaceLoading, invalidateWorkspace } = useWorkspaceData();
  const { notify, dismissByKey } = useAlerts();
  const { language, setLanguage } = useI18n();
  const activePath = activeNavigationPath(pathname);
  const connectivityAlertActive = useRef(false);
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [overlayNavigation, setOverlayNavigation] = useState(
    () => matchesMediaQuery("(max-width: 860px)")
  );
  const [railCollapsed, setRailCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem("solutionbench.rail-collapsed") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => setNavigationOpen(false), [pathname]);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(max-width: 860px)");
    const update = () => {
      setOverlayNavigation(media.matches);
      if (!media.matches) setNavigationOpen(false);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => restoreDeferredSheetFocus(), [pathname]);
  useEffect(() => {
    document.title = `${breadcrumbItems(pathname).at(-1)?.label ?? t("工作台")} · SolutionBench`;
  }, [language, pathname]);
  useEffect(() => {
    const key = "workspace-connectivity";
    if (!workspaceError) {
      if (connectivityAlertActive.current) {
        connectivityAlertActive.current = false;
        dismissByKey(key);
      }
      return;
    }
    if (connectivityAlertActive.current) return;

    connectivityAlertActive.current = true;
    notify({
      key,
      tone: "danger",
      title: t("平台 API 暂时不可用"),
      description: t("资源列表可能不完整。请启动本地 API 后刷新页面。")
    });
  }, [dismissByKey, notify, workspaceError]);

  const navigationItems = useMemo<SlSidebarItemData[]>(
    () =>
      navigation.map((item) => ({
        id: item.to,
        label: t(item.label),
        textValue: t(item.label),
        icon: item.icon
      })),
    [language]
  );
  const changeNavigationExpanded = (expanded: boolean) => {
    if (overlayNavigation) {
      setNavigationOpen(expanded);
      return;
    }
    setRailCollapsed(!expanded);
    try {
      window.localStorage.setItem("solutionbench.rail-collapsed", String(!expanded));
    } catch {
      // Storage is optional; the shell remains usable without it.
    }
  };

  return (
    <>
      <a className="skip-link" href="#main-content">
        {t("跳到主要内容")}
      </a>
      <div className="app-shell">
        <SlSidebar
          header="SolutionBench"
          presentation={overlayNavigation ? "overlay" : "inline"}
          items={navigationItems}
          ariaLabel={t("主导航")}
          expanded={overlayNavigation ? navigationOpen : !railCollapsed}
          onExpandedChange={changeNavigationExpanded}
          activeKey={activePath}
          onNavigate={(key) => {
            setNavigationOpen(false);
            void navigate({ to: key as ShellLink });
          }}
        />

        <div className="app-main">
          <header className="app-toolbar">
          <SlIconButton
            label={t("打开导航")}
            tooltip={t("打开导航")}
            size="sm"
            className="navigation-toggle"
            aria-expanded={navigationOpen}
            onPress={() => setNavigationOpen(true)}
          >
            <Menu size={20} />
          </SlIconButton>
          <Link to="/overview" className="mobile-brand">
            <span className="brand-glyph"><Workflow size={18} strokeWidth={2.5} /></span>
            <strong>SolutionBench</strong>
          </Link>
          <nav className="toolbar-breadcrumb" aria-label={t("面包屑导航")}>
            {breadcrumbItems(pathname).map((item, index, items) => (
              <span className="toolbar-breadcrumb-item" key={`${item.label}:${index}`}>
                {item.to ? (
                  <Link to={item.to} activeOptions={{ exact: true }}>{item.label}</Link>
                ) : (
                  <strong aria-current={index === items.length - 1 ? "page" : undefined}>{item.label}</strong>
                )}
                {index < items.length - 1 ? <ChevronRight size={13} aria-hidden="true" /> : null}
              </span>
            ))}
          </nav>
          <div className="toolbar-actions">
            <span className="connection-copy">
              <SlDot
                decorative
                size="sm"
                tone={workspaceError ? "danger" : workspaceLoading ? "warning" : "success"}
              />
              {workspaceError
                ? t("需要检查连接")
                : workspaceLoading
                  ? t("正在同步")
                  : t("数据已加载")}
            </span>
            <Button
              variant="quiet"
              aria-label={t("切换语言")}
              title={t("切换语言")}
              onClick={() => setLanguage(language === "zh-CN" ? "en" : "zh-CN")}
            >
              <Languages size={15} />
              <span>{language === "zh-CN" ? "EN" : "ZH"}</span>
            </Button>
            <Button variant="quiet" aria-label={t("刷新全部数据")} title={t("重新加载工作台资源")} onClick={invalidateWorkspace}>
              <RefreshCw size={15} />
              <span className="refresh-label">{t("刷新")}</span>
            </Button>
          </div>
          </header>
          <main id="main-content" className="workspace" tabIndex={-1}>
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}

function matchesMediaQuery(query: string) {
  if (typeof window.matchMedia === "function") return window.matchMedia(query).matches;
  const maxWidth = Number(query.match(/max-width:\s*(\d+)px/)?.[1]);
  return Number.isFinite(maxWidth) ? window.innerWidth <= maxWidth : false;
}

function activeNavigationPath(pathname: string): ShellLink {
  if (pathname.startsWith("/tasks")) return "/tasks";
  if (pathname.startsWith("/solution-templates")) return "/solution-templates";
  if (pathname.startsWith("/evaluation-templates")) return "/evaluation-templates";
  if (pathname.startsWith("/datasets")) return "/datasets";
  if (pathname.startsWith("/solutions")) return "/solutions";
  if (pathname.startsWith("/plans")) return "/plans";
  if (pathname.startsWith("/schedules")) return "/schedules";
  if (pathname.startsWith("/runs")) return "/runs";
  return "/overview";
}

type BreadcrumbItem = { label: string; to?: ShellLink };

function breadcrumbItems(pathname: string): BreadcrumbItem[] {
  if (pathname === "/overview") return [{ label: t("资源总览") }];

  const catalog = catalogBreadcrumb(pathname);
  if (!catalog) return [{ label: t("工作台") }];
  if (pathname === catalog.to) return [{ label: t("本地工作台"), to: "/overview" }, { label: catalog.label }];

  const terminal = editorBreadcrumb(pathname, catalog.to);
  return [
    { label: t("本地工作台"), to: "/overview" },
    { label: catalog.label, to: catalog.to },
    { label: terminal }
  ];
}

function catalogBreadcrumb(pathname: string): { label: string; to: ShellLink } | undefined {
  if (pathname.startsWith("/tasks")) return { label: t("Task 目录"), to: "/tasks" };
  if (pathname.startsWith("/solution-templates")) return { label: t("Solution 模板"), to: "/solution-templates" };
  if (pathname.startsWith("/evaluation-templates")) return { label: t("评测模板"), to: "/evaluation-templates" };
  if (pathname.startsWith("/datasets")) return { label: t("数据集与版本"), to: "/datasets" };
  if (pathname.startsWith("/solutions")) return { label: t("Solution 实例"), to: "/solutions" };
  if (pathname.startsWith("/plans")) return { label: t("BenchmarkPlan"), to: "/plans" };
  if (pathname.startsWith("/schedules")) return { label: t("定时任务"), to: "/schedules" };
  if (pathname.startsWith("/runs")) return { label: t("运行与证据"), to: "/runs" };
  return undefined;
}

function editorBreadcrumb(pathname: string, catalog: ShellLink) {
  if (pathname.endsWith("/new")) {
    const labels: Partial<Record<ShellLink, string>> = {
      "/tasks": t("新建 Task"),
      "/datasets": t("新建数据集"),
      "/solutions": t("创建 Solution"),
      "/plans": t("新建 BenchmarkPlan"),
      "/schedules": t("新建定时任务"),
      "/solution-templates": t("创建方案模板"),
      "/evaluation-templates": t("添加评测模板")
    };
    return labels[catalog] ?? t("新建资源");
  }
  if (pathname.endsWith("/import")) {
    return catalog === "/solution-templates" ? t("导入 Solution 模板") : t("导入评测模板");
  }
  const labels: Partial<Record<ShellLink, string>> = {
    "/tasks": t("编辑 Task"),
    "/datasets": t("编辑数据集"),
    "/solutions": t("编辑方案"),
    "/plans": t("编辑评测计划"),
    "/schedules": t("编辑定时任务"),
    "/solution-templates": t("编辑方案模板"),
    "/evaluation-templates": t("编辑评测模板"),
    "/runs": t("运行详情")
  };
  return labels[catalog] ?? t("详情");
}
