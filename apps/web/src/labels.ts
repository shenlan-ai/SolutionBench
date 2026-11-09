import type { BenchmarkPlan, Dataset, DatasetVersion, Run, Solution, Task } from "./types";
import { t } from "./i18n";

export function nameFor<T extends { id: string; name: string }>(
  items: T[],
  id: string | undefined,
  fallback: string
) {
  if (!id) return fallback;
  return items.find((item) => item.id === id)?.name ?? fallback;
}

export function taskName(tasks: Task[], taskID: string | undefined) {
  return nameFor(tasks, taskID, t("未知任务"));
}

export function taskKindLabel(kind: string) {
  return (
    {
      "text-classification": t("文本分类"),
      "single-stage": t("单阶段"),
      ocr: "OCR",
      asr: "ASR",
      tts: "TTS"
    }[kind] ?? kind
  );
}

export function solutionName(solutions: Solution[], solutionID: string | undefined) {
  return nameFor(solutions, solutionID, t("未知方案"));
}

export function solutionDisplayName(
  solutions: Solution[],
  solutionID: string | undefined,
  tasks: Task[] = []
) {
  const solution = solutions.find((item) => item.id === solutionID);
  if (!solution) return t("未知方案");
  if (!looksTechnical(solution.name)) return solution.name;
  return `${taskName(tasks, solution.task_id)} · ${solution.solution_template_id || t("Solution")}`;
}

export function datasetName(datasets: Dataset[], datasetID: string | undefined) {
  return nameFor(datasets, datasetID, t("未知数据集"));
}

export function planName(plans: BenchmarkPlan[], planID: string | undefined) {
  return nameFor(plans, planID, t("未命名计划"));
}

export function datasetVersionLabel(
  datasets: Dataset[],
  versionsByDataset: Array<{ datasetID: string; items: DatasetVersion[] }>,
  versionID: string | undefined
) {
  if (!versionID) return t("未知数据版本");
  for (const group of versionsByDataset) {
    const version = group.items.find((item) => item.id === versionID);
    if (version) {
      return `${datasetName(datasets, group.datasetID)} v${version.version}`;
    }
  }
  return t("指定数据版本");
}

export function runDisplayTitle(
  run: Run,
  tasks: Task[],
  solutions: Solution[]
) {
  return `${taskName(tasks, run.task_id)} · ${solutionName(solutions, run.solution_id)}`;
}

export function compactDate(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function looksTechnical(value: string) {
  const normalized = value.trim();
  return (
    /\d{6,}/.test(normalized) ||
    /^(?:[a-z0-9]+[-_]){2,}[a-z0-9]+$/i.test(normalized) ||
    /^(?:task|run|solution|dataset|dsv|plan)[_-]/i.test(normalized)
  );
}

export function metricLabel(metric: string) {
  return (
    {
      input_tokens: t("输入 Token"),
      output_tokens: t("输出 Token"),
      total_tokens: t("总 Token"),
      cached_tokens: t("缓存 Token"),
      reasoning_tokens: t("推理 Token"),
      accuracy: t("准确率"),
      macro_precision: t("宏平均精确率"),
      macro_recall: t("宏平均召回率"),
      macro_f1: t("宏平均 F1"),
      audio_analysis_success: t("音频分析成功率"),
      audio_success_rate: t("音频成功率"),
      character_accuracy: t("字符准确率"),
      character_error_rate: t("字符错误率"),
      clipping_rate: t("削波率"),
      duration_ratio: t("时长比"),
      empty_audio_rate: t("空音频率"),
      invalid_output_rate: t("无效输出率"),
      latency_ms_average: t("平均延迟"),
      peak_dbfs: t("峰值 dBFS"),
      real_time_factor: t("实时率"),
      rms_dbfs: t("均方根 dBFS"),
      silence_ratio: t("静音比例"),
      exact_match: t("完全匹配率"),
      word_accuracy: t("词准确率"),
      word_error_rate: t("词错误率"),
      substitution_rate: t("替换率"),
      deletion_rate: t("删除率"),
      insertion_rate: t("插入率"),
      sentence_accuracy: t("整句准确率")
    }[metric] ?? metric.replaceAll("_", " ")
  );
}

export function metricDirectionLabel(direction: string | undefined) {
  if (direction === "higher") return t("越高越好");
  if (direction === "lower") return t("越低越好");
  if (direction === "target") return t("接近目标");
  return "";
}

export function localizedTemplateValue(
  value: string | undefined,
  source: string | undefined,
  fallback: string
) {
  if (!value) return t(fallback);
  return source === "builtin" ? t(value) : value;
}

export function datasetVersionStatusLabel(status: string) {
  return (
    {
      draft: t("草稿"),
      parsing: t("解析中"),
      preview: t("待确认"),
      confirmed: t("已确认"),
      active: t("已启用"),
      superseded: t("已被替代"),
      failed: t("失败")
    }[status] ?? status
  );
}

export function reviewStatusLabel(status: string) {
  return (
    {
      open: t("进行中"),
      completed: t("已完成")
    }[status] ?? status
  );
}

export function reviewModeLabel(mode: string | undefined) {
  if (!mode) return "—";
  return (
    {
      "accept-reject": t("通过或不通过"),
      "rubric-score": t("评分"),
      "label-annotation": t("标签标注"),
      "pairwise-preference": t("成对偏好")
    }[mode] ?? mode
  );
}

export function reviewVisibilityLabel(visibility: string | undefined) {
  if (!visibility) return "—";
  return (
    {
      "input-only": t("仅输入"),
      "blind-output": t("隐藏输出"),
      "full-context": t("完整上下文")
    }[visibility] ?? visibility
  );
}

export function reviewVerdictLabel(verdict: string) {
  return (
    {
      pending: t("待评审"),
      pass: t("通过"),
      fail: t("不通过"),
      uncertain: t("不确定")
    }[verdict] ?? verdict
  );
}

export function eventTypeLabel(type: string) {
  return (
    {
      "run.queued": t("已排队"),
      "run.started": t("开始执行"),
      "run.progress": t("执行进度"),
      "run.succeeded": t("执行完成"),
      "run.failed": t("执行失败"),
      "run.cancelled": t("已取消")
    }[type] ?? type
  );
}
