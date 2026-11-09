import type { components } from "./generated/contracts";

export type ResourceRef = components["schemas"]["ResourceRef"];
export type ResourceDeletionPlan = components["schemas"]["ResourceDeletionPlan"];
export type ResourceDeletion = components["schemas"]["ResourceDeletion"];
export type PlanAvailability = components["schemas"]["PlanAvailability"];
export type RegressionSchedule = Omit<
  components["schemas"]["RegressionSchedule"],
  "id" | "created_at" | "updated_at"
> & {
  id: string;
  created_at: string;
  updated_at: string;
};
export type RegressionScheduleInput = Omit<
  RegressionSchedule,
  "id" | "created_at" | "updated_at"
>;

export type RegressionScheduleTriggerResult =
  | {
      executed: false;
      reason: string;
      next_run_at?: string;
    }
  | {
      executed: true;
      execution: PlanExecution;
      reused: boolean;
    };

export type Task = {
  id: string;
  name: string;
  version: string;
  kind: string;
  labels: string[];
  metric_config?: Record<string, unknown>;
  reference_schema?: Record<string, unknown>;
  asset_schema?: Record<string, unknown>;
  legacy_metric_config?: boolean;
  input_schema?: Record<string, unknown>;
  output_schema?: Record<string, unknown>;
  created_at?: string;
  schema_version?: number;
};

export type Dataset = {
  id: string;
  name: string;
  description: string;
  created_at: string;
};

export type DatasetSchema = {
  id_field: string;
  label_field?: string;
  reference_fields?: string[];
  sensitive_fields?: string[];
  retention_days?: number;
  fields: InferredField[];
  slice_candidates?: SliceCandidate[];
  confirmed: boolean;
};

export type InferredField = {
  name: string;
  type: string;
  nullable: boolean;
  distinct: number;
  sample_value?: unknown;
};

export type SliceCandidate = {
  field: string;
  distinct: number;
  recommended: boolean;
};

export type DataCard = {
  intended_use?: string;
  exclusions?: string[];
  source_notes?: string;
  label_guidance?: string;
  sensitive_fields?: string[];
  retention_days?: number;
  slice_definitions?: Record<string, unknown>;
  challenge_fields?: string[];
  holdout_fields?: string[];
  lineage?: string[];
};

export type FieldError = {
  field?: string;
  row?: number;
  code: string;
  message: string;
};

export type ImportSession = {
  id: string;
  dataset_id: string;
  status: string;
  format: string;
  filename: string;
  artifact_id: string;
  schema: DatasetSchema;
  preview: Array<Record<string, unknown>>;
  errors: FieldError[];
  case_count: number;
  created_at: string;
  confirmed_at?: string;
};

export type DatasetVersion = {
  id: string;
  dataset_id: string;
  version: number;
  case_count: number;
  status: string;
  content_hash: string;
  schema?: DatasetSchema;
  created_at?: string;
  confirmed_at?: string;
  import_session_id?: string;
  data_card?: DataCard;
  lineage?: {
    source_dataset_version_id: string;
    source_run_id: string;
    review_session_id: string;
    evaluation_template_id: string;
    evaluation_template_version: string;
    mapping_hash: string;
    created_at: string;
  };
};

export type Solution = {
  id: string;
  name: string;
  version: string;
  task_id: string;
  task_version?: string;
  provider: string;
  solution_template_id?: string;
  solution_template_version?: string;
  parameter_hash?: string;
  configuration_hash?: string;
  template_content_hash?: string;
  resolved_parameters?: Record<string, unknown>;
  legacy_public_model?: boolean;
  manifest?: SolutionManifest;
  created_at?: string;
  updated_at?: string;
};

export type SolutionProvider = "http" | "openai-compatible" | "python-code";

export type SolutionManifest = {
  api_version: string;
  kind: "Solution";
  name: string;
  version: string;
  provider: SolutionProvider;
  task: {
    id: string;
    kind: string;
    version: string;
  };
  mapping: {
    version: string;
    input: Record<string, string>;
    output: Record<string, string>;
  };
  config: Record<string, unknown>;
  runtime?: {
    timeout_seconds?: number;
  };
};

export type SolutionValidation = {
  valid: boolean;
  errors: string[];
};

export type CaseRecord = {
  id: string;
  external_id: string;
  input: Record<string, unknown>;
  reference_output: Record<string, unknown>;
  slices: Record<string, string>;
};

export type RunStatus = "queued" | "running" | "succeeded" | "failed" | "cancelled";

export type MetricAggregate = {
  name: string;
  version: string;
  direction?: "higher" | "lower" | "target";
  target?: number;
  value: number;
  sample_count: number;
};

export type Run = {
  id: string;
  plan_id?: string;
  plan_execution_id?: string;
  task_id: string;
  dataset_version_id: string;
  solution_id: string;
  status: RunStatus;
  total_cases: number;
  completed_cases: number;
  failed_cases: number;
  baseline: boolean;
  priority?: "batch" | "interactive";
  queue_name?: string;
  waiting_reason?: string;
  created_at: string;
  started_at?: string;
  completed_at?: string;
  summary: {
    execution?: RunExecutionStatistics;
 computations?: Array<{ name: string; binding_name: string; calculation: MetricCalculation; total: number; evaluated: number; skipped: number; error_count: number; errors?: string[] }>;
    metrics: MetricAggregate[];
    usage: Record<string, number>;
    cost: Record<string, number>;
  };
};

export type RunExecutionStatistics = {
  completed_cases: number;
  succeeded_cases: number;
  failed_cases: number;
  success_rate: number | null;
  latency_mean_ms: number | null;
};

export type RunEvent = {
  id: number;
  type: string;
  status: RunStatus;
  message?: string;
  created_at: string;
};

export type CaseResult = {
  id: string;
  run_id: string;
  case_id: string;
  status: "succeeded" | "failed";
  raw_output?: Record<string, unknown>;
  normalized_output?: Record<string, unknown>;
  error?: {
    class: string;
    code: string;
    message: string;
  };
  latency_ms: number;
  cost_usd: number;
  created_at: string;
};

export type ReviewSummary = {
  total: number;
  reviewed: number;
  pending: number;
  passed: number;
  failed: number;
  uncertain: number;
  completion_rate: number;
  pass_rate?: number;
  uncertain_rate: number;
  mean_score?: number;
  score_std_dev?: number;
  independent_reviews?: number;
  multi_reviewer_items?: number;
  consistent_items?: number;
  conflicted_items?: number;
  unresolved_conflicts?: number;
  agreement?: number;
  kappa?: number;
  agreement_status?: "available" | "insufficient_sample";
};

export type ReviewSession = {
  id: string;
  run_id: string;
  name: string;
  status: "open" | "completed";
  blind: boolean;
  hide_metrics: boolean;
  evaluation_template_id?: string;
  evaluation_template_version?: string;
  evaluation_binding_name?: string;
  review_config?: {
    review_mode: "accept-reject" | "rubric-score" | "label-annotation" | "pairwise-preference";
    reviewers_per_case: number;
    require_adjudication: boolean;
    visibility: "input-only" | "blind-output" | "full-context";
    output_schema: Record<string, unknown>;
    publish_mapping: Record<string, string>;
  };
  summary: ReviewSummary;
  created_at: string;
  completed_at?: string;
};

export type ReviewItem = {
  id: string;
  session_id: string;
  case_result_id: string;
  case_id: string;
  external_id: string;
  input: Record<string, unknown>;
  reference_output: Record<string, unknown>;
  normalized_output: Record<string, unknown>;
  latency_ms: number;
  automatic_metrics: Record<string, number>;
  verdict: "pending" | "pass" | "fail" | "uncertain";
  score?: number;
  notes: string;
  reviewer: string;
  reviewed_at?: string;
  review_output?: Record<string, unknown>;
  decisions?: ReviewDecision[];
  final_verdict?: "pass" | "fail" | "uncertain";
  final_review_output?: Record<string, unknown>;
  adjudicator?: string;
  adjudicated_at?: string;
  solution_id?: string;
  solution_name?: string;
  ordinal: number;
  created_at: string;
};

export type ReviewDecision = {
  id: string;
  item_id: string;
  reviewer: string;
  verdict: "pending" | "pass" | "fail" | "uncertain";
  score?: number;
  notes: string;
  reviewed_at: string;
  review_output?: Record<string, unknown>;
};

export type ListResponse<T> = {
  items: T[];
  next_cursor?: string;
};

export type TemplateParameter = {
  name: string;
  description: string;
  type: "string" | "string-list" | "boolean" | "object" | "integer" | "number";
  required: boolean;
  advanced?: boolean;
  default?: unknown;
  options?: string[];
  min_items?: number;
  minimum?: number;
  maximum?: number;
};

export type SolutionTemplate = {
  id: string;
  version: string;
  name: string;
  description: string;
  parameters?: TemplateParameter[];
  manifest: { provider: SolutionProvider } & Record<string, unknown>;
  source: "builtin" | "user";
  content_hash: string;
  created_at: string;
};

export type MetricCalculation = {
 engine: "metric-formula/v1" | "metric-formula/v2" | "metric-formula/v3"; expression: string; bindings?: Record<string, string>;
 variables?: { name: string; description?: string }[];
 aggregation?: "mean" | "sum" | "count" | "rate" | "percentile" | "ratio-of-sums" | "macro-precision" | "macro-recall" | "macro-f1";
 denominator?: string; percentile?: number; missing: "error" | "skip" | "zero";
};

export type EvaluationMetricDefinition = {
 calculation?: MetricCalculation;
  name: string;
  version: string;
  description?: string;
  direction: "higher" | "lower" | "target";
  unit?: string;
  scope?: "case" | "aggregate" | "slice";
  aggregation?: "mean" | "sum" | "count" | "rate" | "percentile";
  evaluator?: Record<string, unknown>;
};

export type PluginReference = {
  artifact_id: string;
  entrypoint: string;
  dependencies?: string[];
  runtime_image: string;
  network_allowlist?: string[];
  timeout_seconds?: number;
  memory_mb?: number;
  cpus?: number;
};

export type EvaluationTemplate = {
  id: string;
  version: string;
  name: string;
  description: string;
  method_kind:
    | "deterministic"
    | "performance-cost"
    | "llm-judge"
    | "human-review"
    | "python-plugin";
  reference_policy: "none" | "optional" | "required";
  human_review?: {
    review_mode: "accept-reject" | "rubric-score" | "label-annotation" | "pairwise-preference";
    reviewers_per_case: number;
    require_adjudication: boolean;
    visibility: "input-only" | "blind-output" | "full-context";
    output_schema: Record<string, unknown>;
    publish_mapping: Record<string, string>;
  };
  parameters?: TemplateParameter[];
  required_input_paths?: string[];
  required_reference_paths?: string[];
  metrics: EvaluationMetricDefinition[];
  plugin?: PluginReference;
  source: "builtin" | "user";
  content_hash: string;
  created_at: string;
};

export type EvaluationMetricBinding = {
 variable_bindings?: Record<string, string>;
 enabled?: boolean;
 calculation?: MetricCalculation;
  name: string;
};

export type EvaluationBinding = {
  version?: string;
  name: string;
  template_id: string;
  template_version: string;
  parameters?: Record<string, unknown>;
  metrics?: EvaluationMetricBinding[];
  slices?: Array<Record<string, unknown>>;
};

export type SolutionRevisionRef = {
  solution_id: string;
  version: string;
  candidate_snapshot_id?: string;
};

export type BenchmarkPlan = {
  id: string;
  name: string;
  version: string;
  task_id: string;
  task_version: string;
  dataset_version_id: string;
  candidate_solution_ids: string[];
  solution_revisions?: SolutionRevisionRef[];
  evaluation_bindings?: EvaluationBinding[];
  plan_snapshot?: Record<string, unknown>;
  legacy_public_model?: boolean;
  metric_policy?: Record<string, unknown>;
  review_policy?: Record<string, unknown>;
  gate_policy?: Record<string, unknown>;
  judge_policy?: Record<string, unknown>;
  repetitions: number;
  random_seed: number;
  slices?: Array<{ field: string; values?: string[]; holdout?: boolean; challenge?: boolean }>;
  execution_policy: {
    concurrency?: number;
    retry_limit?: number;
    request_timeout_ms?: number;
    rate_limit_per_second?: number;
  };
  decision_policy: {
    version?: string;
  };
  source_stage_kit?: {
    kit_id: string;
    version: string;
    parameter_hash: string;
    instantiated_at: string;
  };
  configuration_hash: string;
  created_at: string;
};

export type PlanExecution = {
  id: string;
  plan_id: string;
  plan_version: string;
  run_group_id: string;
  status: "queued" | "running" | "succeeded" | "failed" | "cancelled";
  item_count: number;
  created_at: string;
};

export type PlanMatrixItem = {
  id: string;
  execution_id: string;
  solution_id: string;
  candidate_snapshot_id: string;
  run_id: string;
  repetition: number;
  random_seed: number;
  slice?: Record<string, string>;
  cold_start: boolean;
  status: RunStatus;
};

export type DecisionReport = {
  id: string;
  plan_id?: string;
  execution_id?: string;
  baseline_run_id: string;
  candidate_run_ids: string[];
  content_hash: string;
  created_at: string;
  report: {
    candidates?: Array<{
      run_id: string;
      solution_id: string;
      success_rate: number;
      cost_per_success_usd: number;
      latency_p95_ms: number;
      quality_per_dollar: number;
      eligible: boolean;
      pareto: boolean;
      eligibility_reasons?: string[];
      slices?: Array<{
        metric: string;
        slice: Record<string, string>;
        value: number;
        sample_count: number;
      }>;
      confidence_intervals?: Array<{
        metric_name: string;
        lower?: number;
        upper?: number;
        confidence: number;
        available: boolean;
        reason?: string;
      }>;
    }>;
    pareto_run_ids?: string[];
    recommendation?: {
      status: string;
      run_id?: string;
      reason: string;
    };
    warnings?: string[];
  };
};
