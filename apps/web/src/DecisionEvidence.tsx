import { useQuery } from "@tanstack/react-query";
import { useAppNavigate } from "./shared/microfrontend/navigation";
import { api } from "./api";
import { ResourceTable } from "./components/resource-table";
import { t } from "./i18n";
import { EmptyState, LoadingState, InlineError, formatError } from "./ui";
import { WorkbenchSection } from "./workbench";
import { useWorkspaceData } from "./WorkspaceContext";
import { solutionDisplayName } from "./labels";

function decisionMessage(message: string): string {
  const samples = /^minimum successful samples: got (\d+), require (\d+)$/.exec(message);
  if (samples) return t("成功样本不足：已有 {actual}，至少需要 {required}", { actual: samples[1], required: samples[2] });
  const failure = /^unacceptable failure class (.+) occurred (\d+) time\(s\)$/.exec(message);
  if (failure) return t("不可接受的错误 {error} 出现 {count} 次", { error: failure[1], count: failure[2] });
  const unavailable = /^required evidence is unavailable for metric (.+)$/.exec(message);
  if (unavailable) return t("缺少指标 {metric} 的必要证据", { metric: unavailable[1] });
  const constraint = /^constraint failed: (.+) ([\d.e+-]+) is not (.+) ([\d.e+-]+)$/.exec(message);
  if (constraint) return t("约束未满足：{metric} = {actual}，要求 {direction} {threshold}", { metric: constraint[1], actual: constraint[2], direction: t(constraint[3]), threshold: constraint[4] });
  return t(message);
}

export function DecisionEvidence({ executionId }: { executionId?: string }) {
  const navigate = useAppNavigate();
  const { solutions, tasks } = useWorkspaceData({ solutions: true, tasks: true });
  const query = useQuery({
    queryKey: ["execution-decision", executionId],
    queryFn: () => api.executionDecision(executionId!),
    enabled: Boolean(executionId),
    retry: false
  });
  const report = query.data?.report;
  return <WorkbenchSection title={t("决策证据")} motionOrder={1}>
    {query.isLoading ? <LoadingState text={t("正在加载决策证据")} /> : query.isError ? <InlineError>{formatError(query.error)}</InlineError> : !report ?
      <EmptyState text={t("尚无决策报告，完成评测后生成报告。 ")} compact /> : <>
      {report.recommendation && <p>{t(report.recommendation.status)} · {decisionMessage(report.recommendation.reason)}</p>}
      {(report.candidates ?? []).length === 0 ? <EmptyState text={t("没有候选证据")} compact /> : <ResourceTable items={report.candidates ?? []} rowKey={(item) => item.run_id}
        onOpen={(item) => { void navigate({ to: "/runs/$runId", params: { runId: item.run_id } }); }}
        title={t("候选决策")}
        selectAllLabel={t("候选决策")} selectRowLabel={(item) => item.run_id}
        searchText={(item) => [
          item.run_id,
          item.solution_id,
          item.eligible ? t("符合约束") : t("未符合约束"),
          item.pareto ? "Pareto" : "",
          ...(item.eligibility_reasons ?? []).map(decisionMessage),
          ...(item.confidence_intervals ?? []).map(interval => interval.metric_name)
        ]}
        searchPlaceholder={t("搜索运行、资格或指标")}
        filters={[
          {
            id: "eligibility",
            label: t("候选资格"),
            options: [
              { value: true, label: t("符合约束") },
              { value: false, label: t("未符合约束") }
            ],
            value: item => item.eligible
          },
          {
            id: "pareto",
            label: "Pareto",
            options: [
              { value: true, label: t("是") },
              { value: false, label: t("否") }
            ],
            value: item => item.pareto
          }
        ]}
        initialSorting={{ columnId: "quality", direction: "desc" }}
        pageSize={10}
        noResultsContent={t("没有匹配的候选证据")}
        columns={[
          { id: "run", header: t("来源运行"), primary: true, sortValue: item => solutionDisplayName(solutions, item.solution_id, tasks), cell: (item) => solutionDisplayName(solutions, item.solution_id, tasks) },
          { id: "eligibility", header: t("候选资格"), sortValue: item => item.eligible, cell: (item) => <span>{item.eligible ? t("符合约束") : t("未符合约束")} · {item.pareto ? "Pareto" : "—"}<br /><small>{(item.eligibility_reasons ?? []).map(decisionMessage).join(" · ")}</small></span> },
          { id: "quality", header: t("成功率"), sortValue: item => item.success_rate, cell: (item) => `${(item.success_rate * 100).toFixed(1)}%`, mobileCell: (item) => <span>{(item.success_rate * 100).toFixed(1)}% · ${item.cost_per_success_usd.toFixed(4)} · P95 {item.latency_p95_ms.toFixed(1)} ms<br />{t("置信区间")}: {(item.confidence_intervals ?? []).map((interval) => interval.available ? `${interval.metric_name} ${interval.lower?.toFixed(3)}–${interval.upper?.toFixed(3)}` : t(interval.reason ?? "insufficient_sample")).join(" · ")}</span> },
          { id: "cost", header: t("每次成功成本"), sortValue: item => item.cost_per_success_usd, cell: (item) => `$${item.cost_per_success_usd.toFixed(4)}` },
          { id: "latency", header: "P95 (ms)", sortValue: item => item.latency_p95_ms, cell: (item) => item.latency_p95_ms.toFixed(1) },
          { id: "intervals", header: t("置信区间"), sortValue: item => (item.confidence_intervals ?? []).map(interval => interval.metric_name).join(" "), cell: (item) => <div>{(item.confidence_intervals ?? []).map((interval) => <p key={interval.metric_name}>{interval.metric_name}: {interval.available ? `${interval.lower?.toFixed(3)}–${interval.upper?.toFixed(3)} (${Math.round(interval.confidence * 100)}%)` : t(interval.reason ?? "insufficient_sample")}</p>)}</div> }
        ]} />}
    </>}
  </WorkbenchSection>;
}
