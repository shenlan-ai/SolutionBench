import { HelpTooltip } from "./components/help-tooltip";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { SlIconButton, SlTooltip } from "@shenlan/ui";
import {
  BarChart3,
  Boxes,
  CalendarClock,
  Database,
  FileCode2,
  FlaskConical,
  Gauge,
  Languages,
  ListChecks,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PlayCircle,
  RefreshCw,
  X,
  Workflow
} from "lucide-react";
import { MotionConfig } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "./ui";
import { restoreDeferredSheetFocus } from "./components/shenlan-controls";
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
  const { workspaceError, workspaceLoading, invalidateWorkspace } = useWorkspaceData();
  const { language, setLanguage } = useI18n();
  const activePath = activeNavigationPath(pathname);
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [railCollapsed, setRailCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem("solutionbench.rail-collapsed") === "true";
    } catch {
      return false;
    }
  });

  const toggleRail = () => {
    setRailCollapsed((current) => {
      const next = !current;
      try {
        window.localStorage.setItem("solutionbench.rail-collapsed", String(next));
      } catch {
        // Storage is optional; the shell remains usable without it.
      }
      return next;
    });
  };

  useEffect(() => setNavigationOpen(false), [pathname]);
  useEffect(() => restoreDeferredSheetFocus(), [pathname]);
  useEffect(() => {
    document.title = `${breadcrumb(pathname)} · SolutionBench`;
  }, [language, pathname]);

  return (
    <>
      <a className="skip-link" href="#main-content">
        {t("跳到主要内容")}
      </a>
      <div className={railCollapsed ? "app-shell app-shell-collapsed" : "app-shell"}>
        {navigationOpen ? (
          <button
            className="navigation-backdrop"
            aria-label={t("关闭导航")}
            onClick={() => setNavigationOpen(false)}
          />
        ) : null}
        <aside className={navigationOpen ? "app-rail app-rail-open" : "app-rail"}>
        <div className="rail-header">
          <Link to="/overview" className="brand-lockup" aria-label={t("SolutionBench 总览")}>
            <span className="brand-glyph"><Workflow size={18} strokeWidth={2.25} /></span>
            <span>
              <strong>SolutionBench</strong>
            </span>
          </Link>
          <SlIconButton
            label={t("关闭导航")}
            tooltip={t("关闭导航")}
            size="sm"
            className="rail-close"
            onPress={() => setNavigationOpen(false)}
          >
            <X size={19} />
          </SlIconButton>
          <SlIconButton
            label={railCollapsed ? t("展开导航") : t("收起导航")}
            tooltip={railCollapsed ? t("展开导航") : t("收起导航")}
            size="sm"
            className="rail-collapse-toggle"
            aria-expanded={!railCollapsed}
            onPress={toggleRail}
          >
            {railCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </SlIconButton>
        </div>

        <nav className="app-navigation" aria-label={t("主导航")}>
          {navigation.map((item) => {
            const link = (
              <Link
                key={item.to}
                to={item.to}
                startTransition
                className={activePath === item.to ? "nav-link nav-link-active" : "nav-link"}
                aria-label={t(item.label)}
                aria-current={activePath === item.to ? "page" : undefined}
                onClick={() => setNavigationOpen(false)}
              >
                <span className="nav-link-icon" aria-hidden="true">{item.icon}</span>
                <span>{t(item.label)}</span>
              </Link>
            );

            return railCollapsed && !navigationOpen ? (
              <SlTooltip key={item.to} content={t(item.label)} placement="right" className="rail-tooltip">
                {link}
              </SlTooltip>
            ) : link;
          })}
        </nav>

        </aside>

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
          <div className="toolbar-breadcrumb">
            <span>{t("本地工作台")}</span>
            <strong>{breadcrumb(pathname)}</strong>
          </div>
          <div className="toolbar-actions">
            <span className="connection-copy">
              <span className={workspaceError ? "status-dot status-dot-error" : "status-dot"} />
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
            {workspaceError && pathname !== "/overview" ? (
              <div className="workspace-notice page-alert" role="alert">
                <div className="help-heading"><strong>{t("平台 API 暂时不可用")}</strong><HelpTooltip label={t("平台 API 暂时不可用")}>{t("资源列表可能不完整。请启动本地 API 后刷新页面。")}</HelpTooltip></div>
              </div>
            ) : null}
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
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

function breadcrumb(pathname: string) {
  if (pathname === "/overview") return t("资源总览");
  if (pathname === "/tasks") return t("Task 目录");
  if (pathname.startsWith("/tasks/")) return t("编辑 Task");
  if (pathname === "/solution-templates") return t("Solution 模板");
  if (pathname.startsWith("/solution-templates/")) return t("编辑方案模板");
  if (pathname === "/evaluation-templates") return t("评测模板");
  if (pathname.startsWith("/evaluation-templates/")) return t("编辑评测模板");
  if (pathname === "/datasets") return t("数据集与版本");
  if (pathname.startsWith("/datasets/")) return t("编辑数据集");
  if (pathname === "/solutions") return t("Solution 实例");
  if (pathname.startsWith("/solutions/")) return t("编辑方案");
  if (pathname === "/plans") return t("BenchmarkPlan");
  if (pathname.startsWith("/plans/")) return t("编辑评测计划");
  if (pathname === "/schedules") return t("定时任务");
  if (pathname.startsWith("/schedules/")) return t("编辑定时任务");
  if (pathname === "/runs") return t("运行与证据");
  if (pathname.startsWith("/runs/")) return t("运行详情");
  return t("工作台");
}
