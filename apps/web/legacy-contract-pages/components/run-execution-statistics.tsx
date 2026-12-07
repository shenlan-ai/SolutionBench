import { t } from "../i18n";
import type { Run } from "../types";
import { executionDuration, executionSuccessRate, runDuration } from "../runStatistics";
import { HelpTooltip } from "./help-tooltip";

export function RunExecutionStatistics({ run }: { run: Run }) {
  const stats = run.summary.execution;
  const values = [
    { label: t("执行成功率"), value: executionSuccessRate(stats?.success_rate), help: t("系统统计：成功个案数 ÷ 已完成个案数，与回答正确率和自定义指标无关；重试后最终成功计为成功，待处理个案不计入分母。") },
    { label: t("成功 / 失败"), value: stats ? `${stats.succeeded_cases} / ${stats.failed_cases}` : "—" },
    { label: t("平均调用耗时"), value: executionDuration(stats?.latency_mean_ms), help: t("已完成个案调用耗时的平均值，包含失败，不包含排队时间。") },
    { label: t("运行耗时"), value: runDuration(run), help: t("本次运行开始到结束的时间，包含执行期间等待和指标计算，不包含开始前排队；运行未结束时暂不显示。") },
    { label: t("完成进度"), value: `${run.completed_cases} / ${run.total_cases}` }
  ];
  return <section className="run-execution-statistics" aria-label={t("系统执行统计")}>
    <h3>{t("系统执行统计")}</h3>
    <dl className="run-execution-statistics-grid">{values.map(item => <div key={item.label}>
      <dt className="help-heading">{item.label}{item.help ? <HelpTooltip label={item.label}>{item.help}</HelpTooltip> : null}</dt>
      <dd>{item.value}</dd>
    </div>)}</dl>
  </section>;
}
