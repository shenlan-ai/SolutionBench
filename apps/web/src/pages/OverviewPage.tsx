import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Boxes,
  Database,
  FileCode2,
  FlaskConical,
  Gauge,
  ListChecks,
  PlayCircle
} from "lucide-react";

import { api } from "../api";
import { HelpTooltip } from "../components/help-tooltip";
import { t, useI18n } from "../i18n";
import { nameFor, taskName } from "../labels";
import { Badge } from "../components/shenlan-controls";
import { formatDate, LoadingState, StatusBadge } from "../ui";
import { PageHeader, WorkbenchSection } from "../workbench";
import { useWorkspaceData } from "../WorkspaceContext";

export function OverviewPage() {
  useI18n();
  const { tasks, datasets, solutions, plans, runs, workspaceError, workspaceLoading } =
    useWorkspaceData();
  const solutionTemplates = useQuery({
    queryKey: ["solution-templates"],
    queryFn: () => api.solutionTemplates()
  });
  const evaluationTemplates = useQuery({
    queryKey: ["evaluation-templates"],
    queryFn: () => api.evaluationTemplates()
  });

  if (workspaceLoading || solutionTemplates.isLoading || evaluationTemplates.isLoading) {
    return <OverviewLoading />;
  }

  const steps = [
    {
      to: "/datasets" as const,
      label: t("准备数据集"),
      detail: t("{count} 个数据集", { count: datasets.length }),
      icon: <Database size={17} />,
      complete: datasets.length > 0
    },
    {
      to: "/tasks" as const,
      label: t("定义 Task"),
      detail: t("{count} 个数据契约", { count: tasks.length }),
      icon: <Boxes size={17} />,
      complete: tasks.length > 0
    },
    {
      to: "/solution-templates" as const,
      label: t("选择 Solution 模板"),
      detail: t("{count} 个模板版本", {
        count: solutionTemplates.data?.items.length ?? 0
      }),
      icon: <FileCode2 size={17} />,
      complete: (solutionTemplates.data?.items.length ?? 0) > 0
    },
    {
      to: "/solutions" as const,
      label: t("创建 Solution"),
      detail: t("{count} 个实例", { count: solutions.length }),
      icon: <FlaskConical size={17} />,
      complete: solutions.length > 0
    },
    {
      to: "/evaluation-templates" as const,
      label: t("选择评测方法"),
      detail: t("{count} 个模板版本", {
        count: evaluationTemplates.data?.items.length ?? 0
      }),
      icon: <Gauge size={17} />,
      complete: (evaluationTemplates.data?.items.length ?? 0) > 0
    },
    {
      to: "/plans" as const,
      label: t("创建 BenchmarkPlan"),
      detail: t("{count} 个实验计划", { count: plans.length }),
      icon: <ListChecks size={17} />,
      complete: plans.length > 0
    }
  ];

  const nextAction = nextActionFor({
    tasks: tasks.length,
    datasets: datasets.length,
    solutions: solutions.length,
    plans: plans.length,
    runs: runs.length
  });
  const recentPlans = [...plans].sort((a, b) => {
    const aTime = Date.parse(a.created_at);
    const bTime = Date.parse(b.created_at);
    if (Number.isNaN(aTime)) return Number.isNaN(bTime) ? 0 : 1;
    if (Number.isNaN(bTime)) return -1;
    return bTime - aTime;
  }).slice(0, 4);
  const recentRuns = runs.slice(0, 5);
  const running = runs.filter((run) => run.status === "running" || run.status === "queued");

  return (
    <div className="page-stack">
      <PageHeader
        title={t("资源总览")}
        description={t(
          "按公开流程准备数据、定义 Task、实例化 Solution，并在 Plan 中固定每次 Benchmark。"
        )}
        meta={running.length > 0 ? (
          <Badge className="badge-live">
            {t("{count} 个运行进行中", { count: running.length })}
          </Badge>
        ) : undefined}
        actions={
          <Link className="action-link action-link-primary" to={nextAction.to}>
            {nextAction.label}
          </Link>
        }
      />

      {workspaceError ? (
        <div className="page-alert">
          <div className="help-heading"><strong>{t("平台 API 暂时不可用")}</strong><HelpTooltip label={t("平台 API 暂时不可用")}>{t("先启动本地 API，再刷新页面。当前展示的计数和资源列表可能不完整。")}</HelpTooltip></div>
        </div>
      ) : null}

      <div className="overview-content">
      <WorkbenchSection
        className="overview-workflow"
        motionOrder={0}
        title={t("实验链路")}
      >
        <div className="pipeline">
          {steps.map((step, index) => (
            <div
              key={step.label}
              className={step.complete ? "pipeline-step pipeline-step-complete" : "pipeline-step"}
            >
              <span className="pipeline-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="pipeline-icon">{step.icon}</span>
              <div className="pipeline-copy help-heading">
                <Link to={step.to}><strong>{step.label}</strong></Link>
                <HelpTooltip label={step.label}>{step.detail}</HelpTooltip>
              </div>
              <ArrowRight size={15} className="pipeline-arrow" />
            </div>
          ))}
        </div>
      </WorkbenchSection>

      <div className="overview-grid overview-recent">
        <WorkbenchSection
          title={t("最近 Plan")}
          motionOrder={1}
          action={
            <Link className="text-action" to="/plans">
              {t("查看全部")}
            </Link>
          }
        >
          {recentPlans.length === 0 ? (
            <CompactEmpty
              title={t("还没有 BenchmarkPlan")}
              detail={t("准备 Task、Dataset 和 Solution 后创建第一条实验计划。")}
              to="/plans"
              action={t("创建 Plan")}
            />
          ) : (
            <div className="ledger-list">
              {recentPlans.map((plan) => (
                <Link
                  key={plan.id}
                  to="/plans/$planId"
                  params={{ planId: plan.id }}
                  className="ledger-row"
                >
                  <span className="ledger-icon">
                    <ListChecks size={16} />
                  </span>
                  <span className="ledger-copy">
                    <strong>{plan.name}</strong>
                    <small>
                      {taskName(tasks, plan.task_id)} · v{plan.version} ·{" "}
                      {(plan.solution_revisions ?? []).length ||
                        plan.candidate_solution_ids.length}{" "}
                      {t("个 Solution")}</small>
                  </span>
                  <time>{Number.isNaN(Date.parse(plan.created_at)) ? "—" : formatDate(plan.created_at)}</time>
                </Link>
              ))}
            </div>
          )}
        </WorkbenchSection>

        <WorkbenchSection
          title={t("最近运行")}
          motionOrder={2}
          action={
            <Link className="text-action" to="/runs">
              {t("查看结果")}
            </Link>
          }
        >
          {recentRuns.length === 0 ? (
            <CompactEmpty
              title={t("还没有运行记录")}
              detail={t("执行 BenchmarkPlan 后，这里会出现矩阵进度与结果入口。")}
              to="/plans"
              action={t("打开 Plan")}
            />
          ) : (
            <div className="ledger-list">
              {recentRuns.map((run) => (
                <Link
                  key={run.id}
                  to="/runs/$runId"
                  params={{ runId: run.id }}
                  className="ledger-row"
                >
                  <span className="ledger-icon">
                    <PlayCircle size={16} />
                  </span>
                  <span className="ledger-copy">
                    <strong>{taskName(tasks, run.task_id)}</strong>
                    <small>
                      {nameFor(solutions, run.solution_id, t("Solution"))} ·{" "}
                      {run.completed_cases}/{run.total_cases} {t("Case")}
                    </small>
                  </span>
                  <StatusBadge status={run.status} />
                </Link>
              ))}
            </div>
          )}
        </WorkbenchSection>
      </div>
      </div>
    </div>
  );
}

function CompactEmpty({
  title,
  detail,
  to,
  action
}: {
  title: string;
  detail: string;
  to: "/plans";
  action: string;
}) {
  return (
    <div className="compact-empty">
      <div>
        <div className="help-heading"><strong>{title}</strong><HelpTooltip label={title}>{detail}</HelpTooltip></div>
      </div>
      <Link className="text-action" to={to}>
        {action}
      </Link>
    </div>
  );
}

function nextActionFor(counts: {
  tasks: number;
  datasets: number;
  solutions: number;
  plans: number;
  runs: number;
}) {
  if (counts.datasets === 0)
    return { to: "/datasets" as const, label: t("准备第一个数据集") };
  if (counts.tasks === 0) return { to: "/tasks" as const, label: t("创建第一个 Task") };
  if (counts.solutions === 0) {
    return { to: "/solutions" as const, label: t("从模板创建 Solution") };
  }
  if (counts.plans === 0)
    return { to: "/plans" as const, label: t("创建 BenchmarkPlan") };
  if (counts.runs === 0) return { to: "/plans" as const, label: t("执行一个 Plan") };
  return { to: "/runs" as const, label: t("查看最新运行结果") };
}

export function OverviewLoading() {
  return <LoadingState text={t("正在汇总工作台")} />;
}
