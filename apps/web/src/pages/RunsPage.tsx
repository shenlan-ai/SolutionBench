import { HelpTooltip } from "../components/help-tooltip";
import { api } from "../api";
import { useResourceDetail } from "../useResourceDetail";
import { ResourceDetailState } from "../components/resource-detail-state";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { useMemo, useState } from "react";

import { ResourceTable } from "../components/resource-table";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from "../components/shenlan-controls";
import { t, useI18n } from "../i18n";
import { solutionDisplayName } from "../labels";
import { ResultsWorkspace } from "../ResultsWorkspace";
import type { Run, RunStatus } from "../types";
import { Button, formatDate, LoadingState, StatusBadge } from "../ui";
import { HeaderCount, PageHeader, SelectionActionBar, WorkbenchSection } from "../workbench";
import { useWorkspaceData } from "../WorkspaceContext";
import { executionDuration, executionSuccessRate, runDuration } from "../runStatistics";
import {
  UNASSOCIATED_PLAN_FILTER
} from "../runSorting";

const RUN_STATUSES: RunStatus[] = ["queued", "running", "succeeded", "failed", "cancelled"];

export function RunsPage({ selectedId }: { selectedId?: string }) {
  useI18n();
  const params = useParams({ strict: false }) as { runId?: string };
  const navigate = useNavigate();
  const {
    runs,
    runsLoading,
    tasks,
    tasksLoading,
    datasets,
    plans,
    plansLoading,
    solutions,
    solutionsLoading,
    invalidateWorkspace
  } = useWorkspaceData();
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const planOptions = useMemo(() => {
    const relevant = new Set(runs.map((run) => run.plan_id).filter((id): id is string => Boolean(id)));
    const known = plans.filter((plan) => relevant.has(plan.id));
    const knownIDs = new Set(known.map((plan) => plan.id));
    return [
      ...known.map((plan) => ({
        value: plan.id,
        label: plan.name,
        textValue: plan.name
      })),
      ...Array.from(relevant)
        .filter((id) => !knownIDs.has(id))
        .map((id) => ({
          value: id,
          label: t("计划不可用 · {id}", { id: compactID(id) }),
          textValue: t("计划不可用")
        })),
      {
        value: UNASSOCIATED_PLAN_FILTER,
        label: t("未关联评测计划"),
        textValue: t("未关联评测计划")
      }
    ];
  }, [plans, runs]);
  const routedRun = useResourceDetail("run", selectedId ?? params.runId, runs, api.run);
  const activeRun = routedRun.data;
  const closeRun = () => {
    if (selectedId ?? params.runId) void navigate({ to: "/runs" });
  };
  const selectedRuns = runs.filter((run) => selectedKeys.has(run.id));
  const runPageLoading = runsLoading || tasksLoading || solutionsLoading || plansLoading;
  const openRun = (run: Run) => {
    void navigate({ to: "/runs/$runId", params: { runId: run.id } });
  };

  return (
    <div className="page-stack">
      <PageHeader
        title={t("运行与证据")}
        description={t(
          "检查运行进度、指标、成本与评审证据。"
        )}
        meta={
          <HeaderCount loading={runPageLoading}>
            {t("{count} 条运行记录", { count: runs.length })}
          </HeaderCount>
        }
        actions={
          <Button
            variant="quiet"
            onClick={invalidateWorkspace}
          >
            {t("刷新运行")}
          </Button>
        }
      />
      <WorkbenchSection title={t("运行记录")}>
        <SelectionActionBar visible={selectedRuns.length > 0}>
            <span>{t("已选择 {count} 项", { count: selectedRuns.length })}</span>
            <div className="selection-bar-actions">
              <Button variant="quiet" onClick={() => downloadRuns(selectedRuns)}>
                <Download size={14} />
                {t("导出选中")}
              </Button>
              <Button variant="ghost" onClick={() => setSelectedKeys(new Set())}>
                {t("清除选择")}
              </Button>
            </div>
        </SelectionActionBar>
        {runPageLoading ? (
          <LoadingState text={t("正在加载运行详情")} />
        ) : runs.length === 0 ? (
          <div className="compact-empty">
            <div>
              <div className="help-heading"><strong>{t("还没有运行记录")}</strong><HelpTooltip label={t("还没有运行记录")}>{t("执行 BenchmarkPlan 后会生成运行证据。")}</HelpTooltip></div>
            </div>
          </div>
        ) : (
          <div className="resource-table-shell run-records-table">
            <ResourceTable
              items={runs}
              rowKey={(run) => run.id}
              onOpen={openRun}
              selectedKeys={selectedKeys}
              onSelectedKeysChange={setSelectedKeys}
              selectAllLabel={t("选择全部运行")}
              selectRowLabel={(run) => t("选择运行 {name}", { name: run.id })}
              openRowLabel={(run) =>
                t("查看 {name} 详情", {
                  name: solutionDisplayName(solutions, run.solution_id, tasks)
                })
              }
              searchText={(run) => [
                run.id,
                run.task_id,
                solutionDisplayName(solutions, run.solution_id, tasks),
                plans.find((plan) => plan.id === run.plan_id)?.name ?? "",
                run.plan_id ?? ""
              ]}
              searchPlaceholder={t("搜索运行、Task 或评测计划")}
              filters={[
                {
                  id: "plan",
                  label: t("评测计划"),
                  options: planOptions,
                  value: run => run.plan_id || UNASSOCIATED_PLAN_FILTER
                },
                {
                  id: "status",
                  label: t("运行状态"),
                  options: RUN_STATUSES.map(status => ({
                    value: status,
                    label: runStatusLabel(status)
                  })),
                  value: run => run.status
                }
              ]}
              initialSorting={{ columnId: "created", direction: "desc" }}
              noResultsContent={t("没有匹配的运行")}
              pageSize={10}
              columns={[
                {
                  id: "name",
                  header: t("运行"),
                  primary: true,
                  sortValue: run => solutionDisplayName(solutions, run.solution_id, tasks),
                  cell: (run) => (
                    <span>
                      <span className="resource-cell-primary">
                        {solutionDisplayName(solutions, run.solution_id, tasks)}
                      </span>
                      <span className="resource-cell-secondary">
                        {t("已完成 {completed}/{total} 个案", { completed: run.completed_cases, total: run.total_cases })}
                      </span>
                    </span>
                  )
                },
                {
                  id: "success-rate",
                  header: t("执行成功率"),
                  headerHelp: t("系统统计：成功个案数 ÷ 已完成个案数，与回答正确率和自定义指标无关；重试后最终成功计为成功，待处理个案不计入分母。"),
                  sortValue: run => run.summary.execution?.success_rate ?? null,
                  cell: (run) => executionSuccessRate(run.summary.execution?.success_rate)
                },
                {
                  id: "latency-mean",
                  header: t("平均调用耗时"),
                  headerHelp: t("已完成个案调用耗时的平均值，包含失败，不包含排队时间。"),
                  sortValue: run => run.summary.execution?.latency_mean_ms ?? null,
                  cell: (run) => executionDuration(run.summary.execution?.latency_mean_ms)
                },
                {
                  id: "case-outcomes",
                  header: t("成功 / 失败"),
                  sortValue: run => run.summary.execution?.succeeded_cases ?? null,
                  cell: (run) => run.summary.execution ? `${run.summary.execution.succeeded_cases} / ${run.summary.execution.failed_cases}` : "—"
                },
                {
                  id: "duration",
                  header: t("运行耗时"),
                  headerHelp: t("本次运行开始到结束的时间，包含执行期间等待和指标计算，不包含开始前排队；运行未结束时暂不显示。"),
                  sortValue: run => runDurationSortValue(run),
                  cell: (run) => runDuration(run)
                },
                {
                  id: "task",
                  header: t("Task"),
                  sortValue: run =>
                    tasks.find((task) => task.id === run.task_id)?.name ?? t("未知 Task"),
                  cell: (run) =>
                    tasks.find((task) => task.id === run.task_id)?.name ??
                    t("未知 Task")
                },
                {
                  id: "plan",
                  header: t("评测计划"),
                  sortValue: run =>
                    run.plan_id
                      ? plans.find((plan) => plan.id === run.plan_id)?.name ??
                        t("计划不可用")
                      : t("未关联计划"),
                  cell: (run) =>
                    run.plan_id
                      ? plans.find((plan) => plan.id === run.plan_id)?.name ??
                        t("计划不可用")
                      : t("未关联计划")
                },
                {
                  id: "status",
                  header: t("运行状态"),
                  headerHelp: t("运行状态描述执行流程。已完成不代表所有调用成功；调用结果以执行成功率和成功/失败数为准。"),
                  sortValue: run => run.status,
                  cell: (run) => <StatusBadge status={run.status} />
                },
                {
                  id: "created",
                  header: t("创建时间"),
                  align: "right",
                  sortValue: run => run.created_at,
                  cell: (run) => formatDate(run.created_at)
                }
              ]}
            />
          </div>
        )}
      </WorkbenchSection>

      <Sheet
        open={Boolean(selectedId ?? params.runId)}
        onOpenChange={(open) => {
          if (!open) closeRun();
        }}
      >
        <SheetContent side="right" className="detail-drawer detail-drawer-wide">
          <SheetHeader>
            <SheetTitle>{activeRun ? solutionDisplayName(solutions, activeRun.solution_id, tasks) : t("资源详情")}</SheetTitle>
            {activeRun ? <SheetDescription>{t("运行结果")} · {formatDate(activeRun.created_at)}</SheetDescription> : null}
          </SheetHeader>
          {activeRun ? (
            <>
              <div className="detail-drawer-body embedded-results-body">
                <ResultsWorkspace
                  runs={runs}
                  tasks={tasks}
                  datasets={datasets}
                  solutions={solutions}
                  selectedRunId={activeRun.id}
                  onSelectRun={(runId) =>
                    void navigate({ to: "/runs/$runId", params: { runId } })
                  }
                  embedded
                />
              </div>
            </>
          ) : <ResourceDetailState state={routedRun} onClose={closeRun} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function RunDetailPage() {
  const params = useParams({ strict: false }) as { runId?: string };
  return <RunsPage selectedId={params.runId} />;
}

function runStatusLabel(status: RunStatus) {
  return {
    queued: t("排队中"),
    running: t("执行中"),
    succeeded: t("已完成"),
    failed: t("失败"),
    cancelled: t("已取消")
  }[status];
}

function compactID(id: string) {
  return id.length > 18 ? `${id.slice(0, 8)}…${id.slice(-6)}` : id;
}

function runDurationSortValue(run: Run) {
  if (!run.started_at || !run.completed_at) return null;
  const started = Date.parse(run.started_at);
  const completed = Date.parse(run.completed_at);
  return Number.isFinite(started) && Number.isFinite(completed) && completed >= started
    ? completed - started
    : null;
}

function downloadRuns(runs: Run[]) {
  const json = JSON.stringify(runs, null, 2) + "\n";
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `runs-${runs.length}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
