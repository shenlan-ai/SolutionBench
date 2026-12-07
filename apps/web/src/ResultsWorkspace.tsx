import { ContentDisclosure } from "./components/content-disclosure";
import { RunExecutionStatistics } from "./components/run-execution-statistics";
import { HelpTooltip } from "./components/help-tooltip";
import { ResourceTable, type ResourceTableColumn } from "./components/resource-table";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "./components/shenlan-controls";
import { ReviewWorkspace } from "./ReviewWorkspace";
import { downloadReport } from "./transport";
import { restoreFocusAfterOverlay } from "./focusReturn";
import { t } from "@/i18n";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SlButton, SlProgress, SlScrollArea, SlTabs } from "@shenlan/ui";
import {
  AlertTriangle,
  Download,
  RefreshCw,
  Square
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { api } from "./api";
import {
  metricLabel,
  datasetVersionLabel,
  solutionDisplayName,
  taskName
} from "./labels";
import type {
  CaseResult,
  CaseRecord,
  Dataset,
  Run,
  Solution,
  Task
} from "./types";
import { useRunEvents } from "./useRunEvents";
import {
  Button,
  EmptyState,
  formatDate,
  formatError,
  InlineError,
  LoadingState,
  MetricCard,
  OutputSummary,
  PanelTitle,
  StatusBadge
} from "./ui";

export function ResultsWorkspace({
  runs,
  tasks,
  datasets,
  solutions,
  selectedRunId,
  onSelectRun,
  embedded = false
}: {
  runs: Run[];
  tasks: Task[];
  datasets: Dataset[];
  solutions: Solution[];
  selectedRunId?: string;
  onSelectRun: (runId: string) => void;
  embedded?: boolean;
}) {
  const queryClient = useQueryClient();
  const [resultSelection, setResultSelection] = useState<{ id: string; opener: HTMLElement | null; open: boolean } | null>(null);
  const selectedResultId = resultSelection?.id ?? "";
  const [error, setError] = useState("");
  const run = useQuery({
    queryKey: ["run", selectedRunId],
    queryFn: () => api.run(selectedRunId!),
    enabled: Boolean(selectedRunId),
    refetchInterval: (query) => query.state.data && ["succeeded", "failed", "cancelled"].includes(query.state.data.status) ? false : 3000
  });
  const datasetVersion = useQuery({
    queryKey: ["dataset-version", run.data?.dataset_version_id],
    queryFn: () => api.datasetVersion(run.data!.dataset_version_id),
    enabled: Boolean(run.data?.dataset_version_id),
    staleTime: 30_000
  });
  const versionLabel = run.data
    ? datasetVersionLabel(
        datasets,
        datasetVersion.data ? [{ datasetID: datasetVersion.data.dataset_id, items: [datasetVersion.data] }] : [],
        run.data.dataset_version_id
      )
    : t("数据版本");
  const results = useInfiniteQuery({
    queryKey: ["run-results", selectedRunId],
    initialPageParam: "",
    queryFn: ({ pageParam }) => api.runResultsPage(selectedRunId!, pageParam),
    getNextPageParam: (page) => page.next_cursor || undefined,
    enabled: Boolean(selectedRunId)
  });
  const resultItems = useMemo(() => results.data?.pages.flatMap((page) => page.items) ?? [], [results.data]);
  const resultDetail = useQuery({
    queryKey: ["run-result-detail", selectedRunId, selectedResultId],
    queryFn: () => api.runResultDetail(selectedRunId!, selectedResultId),
    enabled: Boolean(selectedRunId && resultSelection?.open)
  });
  const reviews = useQuery({
    queryKey: ["reviews", selectedRunId],
    queryFn: () => api.reviews(selectedRunId!),
    enabled: Boolean(selectedRunId)
  });
  const hasReviews = (reviews.data?.items?.length ?? 0) > 0;
  const cancel = useMutation({
    mutationFn: api.cancelRun,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["runs"] });
      void queryClient.invalidateQueries({ queryKey: ["run", selectedRunId] });
    },
    onError: (reason) => setError(formatError(reason))
  });
  useRunEvents(selectedRunId);
  useEffect(() => {
    setResultSelection(null);
  }, [selectedRunId]);
  useEffect(() => {
    if (resultSelection?.open || !resultSelection?.opener) return;
    const openerLabel = resultSelection.opener.getAttribute("aria-label");
    const cleanup = restoreFocusAfterOverlay({
      target: resultSelection.opener,
      overlay: () => document.querySelector<HTMLElement>(".case-detail-drawer"),
      fallback: () => {
        const remountedOpener = openerLabel
          ? Array.from(
              document.querySelectorAll<HTMLElement>('[data-slot="button-control"]')
            ).find(
              element =>
                element.getAttribute("aria-label") === openerLabel &&
                element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
            )
          : undefined;
        return (
          remountedOpener ??
          document.querySelector<HTMLElement>(
            '.results-tabs [role="tab"][aria-selected="true"]'
          )
        );
      },
      // SlSheet keeps its host mounted after closing. Restore as soon as it is hidden,
      // then keep a short focus guard for React Aria's delayed FocusScope teardown.
      stableFrames: 120,
      maxFrames: 600
    });
    return cleanup;
  }, [resultSelection?.open, resultSelection?.opener]);

  const reportActions = run.data ? (
    <div className="report-actions">
      <Button variant="quiet" onClick={() => downloadReport(run.data!.id, "html").catch((error: unknown) => setError(formatError(error)))}>
        <Download size={15} />
        HTML
      </Button>
      <Button variant="quiet" onClick={() => downloadReport(run.data!.id, "csv").catch((error: unknown) => setError(formatError(error)))}>
        <Download size={15} />
        CSV
      </Button>
      <Button variant="quiet" onClick={() => downloadReport(run.data!.id, "json").catch((error: unknown) => setError(formatError(error)))}>
        <Download size={15} />
        JSON
      </Button>
      {(run.data.status === "queued" || run.data.status === "running") && (
        <Button
          variant="danger"
          pending={cancel.isPending}
          disabled={cancel.isPending}
          onClick={() => cancel.mutate(run.data.id)}
        >
          <Square size={14} />
          {t("取消")}</Button>
      )}
    </div>
  ) : null;

  return (
    <div className={embedded ? "results-layout embedded-results" : "results-layout"}>
      <section className="panel panel-narrow">
        <PanelTitle
          title={t("运行")}
          detail={t("{count} 条", { count: runs.length })}
          action={
            <Button
              variant="quiet"
              className="icon-button"
              title={t("刷新运行")}
              aria-label={t("刷新运行")}
              onClick={() => queryClient.invalidateQueries({ queryKey: ["runs"] })}
              iconStart={<RefreshCw size={15} aria-hidden="true" />}
            />
          }
        />
        <SlScrollArea className="run-selector-scroll" label={t("运行选择器")} orientation="vertical">
          <div className="select-list run-selector">
            {runs.map((item) => (
              <SlButton
                key={item.id}
                variant={item.id === selectedRunId ? "secondary" : "ghost"}
                size="lg"
                shape="rounded"
                className={item.id === selectedRunId ? "selected" : ""}
                ariaLabel={`${solutionDisplayName(solutions, item.solution_id, tasks)} · ${formatDate(item.created_at)}`}
                onPress={() => onSelectRun(item.id)}
              >
                <StatusBadge status={item.status} />
                <span>
                  <strong>{solutionDisplayName(solutions, item.solution_id, tasks)}</strong>
                  <small>
                    {taskName(tasks, item.task_id)} · {item.completed_cases}/{item.total_cases} {t("用例")}</small>
                  <small>{formatDate(item.created_at)}</small>
                </span>
              </SlButton>
            ))}
            {runs.length === 0 && <EmptyState text={t("还没有运行记录")} compact />}
          </div>
        </SlScrollArea>
      </section>

      <section className="panel results-main">
        {embedded ? (
          <div className="results-toolbar">
            {reportActions}
          </div>
        ) : (
          <PanelTitle
            title={run.data ? solutionDisplayName(solutions, run.data.solution_id, tasks) : t("运行结果")}
            detail={run.data ? "" : t("选择一个运行")}
            action={reportActions}
          />
        )}
        {error && <InlineError>{error}</InlineError>}
        {run.isLoading ? (
          <LoadingState text={t("正在加载运行详情")} />
        ) : run.data ? (
          <SlTabs
            defaultValue="summary"
            className="results-tabs"
            ariaLabel={t("运行结果内容")}
            items={[
              {
                id: "summary",
                label: t("摘要"),
                content: <div className="tab-content">
              <RunHeader
                run={run.data}
                tasks={tasks}
                solutions={solutions}
                versionLabel={versionLabel}
              />
              <RunExecutionStatistics run={run.data} />
              <div className="metric-grid metric-grid-wide">
                {run.data.summary.metrics.map((metric) => (
                  <MetricCard key={`${metric.name}@${metric.version}`} metric={metric} />
                ))}
              </div>
              {run.data.summary.computations?.length ? <section className="metric-definitions result-computations"><h3>{t("有效计算与覆盖")}</h3>{run.data.summary.computations.map(item => <ContentDisclosure validate={false} className="business-advanced" key={`${item.binding_name}:${item.name}`} title={<>{metricLabel(item.name)} · {t("参与 {evaluated}/{total}，跳过 {skipped}，错误 {errors}", { evaluated: item.evaluated, total: item.total, skipped: item.skipped, errors: item.error_count })}</>}><pre className="metric-preview">{JSON.stringify(item.calculation, null, 2)}</pre>{item.errors?.map((error, index) => <p className="workbench-field-error" role="alert" key={index}>{error}</p>)}</ContentDisclosure>)}</section> : null}
              {run.data.failed_cases > 0 && (
                <div className="failure-banner-row"><div className="failure-banner">
                  <AlertTriangle size={16} aria-hidden="true" />
                  <span>
                    <strong>{run.data.failed_cases} {t("个失败用例")}</strong>
                  </span>
                </div><HelpTooltip label={t("失败用例")}>{t("在个案结果中按状态筛选失败项，查看错误类别和原始输出")}</HelpTooltip></div>
              )}
                </div>
              },
              {
                id: "cases",
                label: t("个案结果"),
                content: <div className="tab-content">
              {results.isPending ? <LoadingState text={t("正在加载")} /> : results.isError && resultItems.length === 0 ? <InlineError>{formatError(results.error)}</InlineError> : <ResultTable
                results={resultItems}
                onSelect={(id, trigger) => {
                  setResultSelection({ id, opener: trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null), open: true });
                }}
              />}
              {results.isFetchNextPageError && <InlineError>{formatError(results.error)}</InlineError>}
              {results.hasNextPage && (
                <Button variant="quiet" pending={results.isFetchingNextPage} disabled={results.isFetchingNextPage} onClick={() => void results.fetchNextPage()}>
                  {results.isFetchingNextPage ? t("正在加载") : t("加载更多")}
                </Button>
              )}
                </div>
              },
              ...(hasReviews ? [{
                id: "review",
                label: t("EvaluationTemplate 评审"),
                content: <div className="tab-content">
                <ReviewWorkspace
                  runId={run.data.id}
                  sessions={reviews.data?.items ?? []}
                  onChanged={() => {
                    void queryClient.invalidateQueries({ queryKey: ["reviews", selectedRunId] });
                  }}
                />
                </div>
              }] : [])
            ]}
          />
        ) : (
          <EmptyState text={t("选择运行后查看指标、个案和评审结果")} />
        )}
      </section>
      <Sheet open={Boolean(resultSelection?.open)} returnFocus={resultSelection?.opener} onOpenChange={(open) => {
        if (!open) {
          setResultSelection((selection) => selection ? { ...selection, open: false } : null);
        }
      }}>
        <SheetContent className="detail-drawer case-detail-drawer">
          <SheetHeader>
            <SheetTitle>{resultDetail.data?.case.external_id || t("Case 详情")}</SheetTitle>
          </SheetHeader>
          <CaseEvidencePanel>
            {resultDetail.isPending ? <LoadingState text={t("正在加载个案证据")} /> : resultDetail.isError ? <InlineError>{formatError(resultDetail.error)}</InlineError> : resultDetail.data ? (
              <CaseResultDetail result={resultDetail.data.result} caseRecord={resultDetail.data.case} />
            ) : null}
          </CaseEvidencePanel>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function RunHeader({
  run,
  tasks,
  solutions,
  versionLabel
}: {
  run: Run;
  tasks: Task[];
  solutions: Solution[];
  versionLabel: string;
}) {
  const percent = run.total_cases > 0 ? Math.round((run.completed_cases / run.total_cases) * 100) : 0;
  return (
    <>
      <div className="run-compact-header">
        <span className="help-heading"><StatusBadge status={run.status} /><HelpTooltip label={t("运行状态")}>{t("运行状态描述执行流程。已完成不代表所有调用成功；调用结果以执行成功率和成功/失败数为准。")}</HelpTooltip></span>
        <span>
          <strong>{taskName(tasks, run.task_id)}</strong>
          <small>
            {solutionDisplayName(solutions, run.solution_id, tasks)} · {versionLabel} ·{" "}
            <time className="metadata-time">{formatDate(run.created_at)}</time>
          </small>
        </span>
      </div>
      <div className="run-progress-summary">
        <span className="help-heading"><span>{t("完成进度")}</span><HelpTooltip label={t("完成进度")}>{t("已完成个案数 ÷ 计划个案总数，包含成功和失败；100% 仅表示全部个案已处理，不代表调用成功或答案正确。")}</HelpTooltip></span>
        <strong>{percent}%</strong>
      </div>
      <SlProgress
        label={t("完成进度")}
        value={percent}
        valueLabel={`${percent}%`}
        className="animated-progress run-completion-progress"
      />
    </>
  );
}

function CaseEvidencePanel({ children }: { children: ReactNode }) {
  return <div className="case-evidence-panel">{children}</div>;
}

function ResultTable({
  results,
  onSelect
}: {
  results: CaseResult[];
  onSelect: (resultId: string, trigger?: HTMLElement) => void;
}) {
  const rows = results.map((result, index) => ({ ...result, position: index + 1 }));
  const columns: ResourceTableColumn<(typeof rows)[number]>[] = [
    { id: "position", header: t("序号"), primary: true, className: "case-position-column", sortValue: result => result.position, cell: (result) => <span className="case-result-position">{result.position}</span> },
    { id: "status", header: t("状态"), className: "case-status-column", sortValue: result => result.status, cell: (result) => <StatusBadge status={result.status} /> },
    { id: "output", header: t("输出或错误"), className: "case-output-column", sortValue: result => result.error?.message || JSON.stringify(result.normalized_output ?? {}), cell: (result) => (
      <div className="case-output-preview" title={result.error?.message || JSON.stringify(result.normalized_output ?? {})}>
        <OutputSummary result={result} />
      </div>
    ) },
    { id: "latency", header: t("延迟"), className: "case-latency-column", sortValue: result => result.latency_ms, cell: (result) => <span className="case-latency">{result.latency_ms} ms</span> }
  ];
  if (results.some((result) => audioMetadataSummary(result.normalized_output) !== "—")) {
    columns.push({ id: "audio", header: t("音频元数据"), sortValue: result => audioMetadataSummary(result.normalized_output), cell: (result) => audioMetadataSummary(result.normalized_output) });
  }
  return (
    <div className="case-results-table">
      <ResourceTable
        items={rows}
        columns={columns}
        rowKey={(result) => result.id}
        onOpen={(result, trigger) => onSelect(result.id, trigger)}
        title={null}
        selectAllLabel={t("个案结果")}
        selectRowLabel={(result) => `${t("Case")} ${result.position}`}
        openRowLabel={(result) => `${t("Case 详情")} ${result.position}`}
        searchText={result => [
          result.status,
          result.error?.class ?? "",
          result.error?.code ?? "",
          result.error?.message ?? "",
          JSON.stringify(result.normalized_output ?? {}),
          String(result.latency_ms)
        ]}
        searchPlaceholder={t("搜索状态、输出或错误")}
        filters={[
          {
            id: "status",
            label: t("状态"),
            options: [
              { value: "succeeded", label: t("已完成") },
              { value: "failed", label: t("失败") }
            ],
            value: result => result.status
          }
        ]}
        initialSorting={{ columnId: "position", direction: "asc" }}
        pageSize={10}
        noResultsContent={t("没有符合条件的个案结果")}
        emptyContent={t("没有个案结果")}
      />
    </div>
  );
}

function audioMetadataSummary(output?: Record<string, unknown>) {
  if (!output) return "—";
  const values = [
    output.duration_seconds !== undefined ? `${output.duration_seconds}s` : "",
    output.sample_rate !== undefined ? `${output.sample_rate} Hz` : "",
    typeof output.mime_type === "string" ? output.mime_type : ""
  ].filter(Boolean);
  return values.length > 0 ? values.join(" · ") : "—";
}

function CaseResultDetail({
  result,
  caseRecord
}: {
  result: CaseResult;
  caseRecord: CaseRecord;
}) {
  return (
    <section className="case-detail">
      <div className="case-evidence-meta">
        <StatusBadge status={result.status} />
        <time dateTime={result.created_at}>{formatDate(result.created_at)}</time>
        <span>{t("延迟")} {result.latency_ms} ms</span>
      </div>
      {result.error && (
        <div className="validation-errors">
          <strong>
            {result.error.class} · {result.error.code}
          </strong>
          <p>{result.error.message}</p>
        </div>
      )}
      <div className="detail-pair-grid">
        <div>
          <h3>{t("原始输入")}</h3>
          <pre tabIndex={0} aria-label={t("原始输入")}>{JSON.stringify(caseRecord.input ?? {}, null, 2)}</pre>
        </div>
        <div>
          <h3>{t("参考数据")}</h3>
          <pre tabIndex={0} aria-label={t("参考数据")}>{JSON.stringify(caseRecord.reference_output ?? {}, null, 2)}</pre>
        </div>
        <div>
          <h3>{t("标准化输出")}</h3>
          <pre tabIndex={0} aria-label={t("标准化输出")}>{JSON.stringify(result.normalized_output ?? {}, null, 2)}</pre>
        </div>
        <div>
          <h3>{t("原始输出")}</h3>
          <pre tabIndex={0} aria-label={t("原始输出")}>{JSON.stringify(result.raw_output ?? {}, null, 2)}</pre>
        </div>
      </div>
    </section>
  );
}

