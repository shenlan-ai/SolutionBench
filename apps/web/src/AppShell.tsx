import { useQueryClient } from "@tanstack/react-query";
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
  Workflow,
  X
} from "lucide-react";
import { MotionConfig } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";

import { restoreDeferredSheetFocus } from "./components/shenlan-controls";
import type { MountRemote } from "./host/garfish-runtime";
import { RemoteOutlet, type RemoteOutletStatus } from "./host/RemoteOutlet";
import { t, useI18n } from "./i18n";
import {
  HostDraftGuard,
  HostLink,
  useHostNavigation
} from "./shared/microfrontend/HostNavigationProvider";
import { resolveSidebarRoute } from "./shared/microfrontend/routes";
import { SIDEBAR_APPS } from "./shared/microfrontend/sidebar-apps";
import type { SidebarAppId } from "./shared/microfrontend/types";
import { Button } from "./ui";

const navigationIcons: Record<SidebarAppId, ReactNode> = {
  overview: <BarChart3 size={16} />,
  "solution-templates": <FileCode2 size={16} />,
  "evaluation-templates": <Gauge size={16} />,
  datasets: <Database size={16} />,
  tasks: <Boxes size={16} />,
  solutions: <FlaskConical size={16} />,
  plans: <ListChecks size={16} />,
  schedules: <CalendarClock size={16} />,
  runs: <PlayCircle size={16} />
};

export function AppShell({ mountRemote }: { mountRemote?: MountRemote } = {}) {
  return (
    <MotionConfig reducedMotion="user">
      <AppLayout mountRemote={mountRemote} />
      <HostDraftGuard />
    </MotionConfig>
  );
}

function AppLayout({ mountRemote }: { mountRemote?: MountRemote }) {
  const { pathname } = useHostNavigation();
  const { language, setLanguage } = useI18n();
  const queryClient = useQueryClient();
  const activeApp = resolveSidebarRoute(pathname).app;
  const activePath = activeApp.routePrefix;
  const [retryToken, setRetryToken] = useState(0);
  const [remoteStatus, setRemoteStatus] = useState<RemoteOutletStatus>(() => ({
    state: "loading",
    appId: activeApp.appId
  }));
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

  const refresh = () => {
    void queryClient.invalidateQueries();
    setRetryToken((value) => value + 1);
  };

  const displayedStatus: RemoteOutletStatus =
    remoteStatus.appId === activeApp.appId
      ? remoteStatus
      : { state: "loading", appId: activeApp.appId };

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
            <HostLink to="/overview" className="brand-lockup" aria-label={t("SolutionBench 总览")}>
              <span className="brand-glyph"><Workflow size={18} strokeWidth={2.25} /></span>
              <span>
                <strong>SolutionBench</strong>
              </span>
            </HostLink>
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
            {SIDEBAR_APPS.map((app) => {
              const link = (
                <HostLink
                  key={app.appId}
                  to={app.routePrefix}
                  className={activePath === app.routePrefix ? "nav-link nav-link-active" : "nav-link"}
                  aria-label={t(app.label)}
                  aria-current={activePath === app.routePrefix ? "page" : undefined}
                  onClick={() => setNavigationOpen(false)}
                >
                  <span className="nav-link-icon" aria-hidden="true">{navigationIcons[app.appId]}</span>
                  <span>{t(app.label)}</span>
                </HostLink>
              );

              return railCollapsed && !navigationOpen ? (
                <SlTooltip key={app.appId} content={t(app.label)} placement="right" className="rail-tooltip">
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
            <HostLink to="/overview" className="mobile-brand">
              <span className="brand-glyph"><Workflow size={18} strokeWidth={2.5} /></span>
              <strong>SolutionBench</strong>
            </HostLink>
            <div className="toolbar-breadcrumb">
              <span>{t("本地工作台")}</span>
              <strong>{breadcrumb(pathname)}</strong>
            </div>
            <div className="toolbar-actions">
              <span className="connection-copy">
                <span
                  className={
                    displayedStatus.state === "error"
                      ? "status-dot status-dot-error"
                      : "status-dot"
                  }
                />
                {displayedStatus.state === "error"
                  ? t("需要检查连接")
                  : displayedStatus.state === "loading"
                    ? t("正在加载")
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
              <Button
                variant="quiet"
                aria-label={t("刷新全部数据")}
                title={t("重新加载工作台资源")}
                onClick={refresh}
              >
                <RefreshCw size={15} />
                <span className="refresh-label">{t("刷新")}</span>
              </Button>
            </div>
          </header>
          <main id="main-content" className="workspace" tabIndex={-1}>
            <RemoteOutlet
              mountRemote={mountRemote}
              retryToken={retryToken}
              onStatusChange={setRemoteStatus}
            />
          </main>
        </div>
      </div>
    </>
  );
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
