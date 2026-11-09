package model

import (
	"encoding/json"
	"time"
)

type TaskKind string

const (
	TaskKindTextClassification TaskKind = "text-classification"
	TaskKindSingleStage        TaskKind = "single-stage"
	TaskKindOCR                TaskKind = "ocr"
	TaskKindASR                TaskKind = "asr"
	TaskKindTTS                TaskKind = "tts"
)

type ProviderType string

const (
	ProviderOpenAICompatible ProviderType = "openai-compatible"
	ProviderHTTP             ProviderType = "http"
	ProviderPythonCode       ProviderType = "python-code"
)

type DatasetVersionStatus string

const (
	DatasetVersionDraft   DatasetVersionStatus = "draft"
	DatasetVersionActive  DatasetVersionStatus = "active"
	DatasetVersionInvalid DatasetVersionStatus = "invalid"
)

type RunStatus string

const (
	RunQueued    RunStatus = "queued"
	RunRunning   RunStatus = "running"
	RunSucceeded RunStatus = "succeeded"
	RunFailed    RunStatus = "failed"
	RunCancelled RunStatus = "cancelled"
)

type ArtifactKind string

const (
	ArtifactDatasetSource ArtifactKind = "dataset-source"
	ArtifactMedia         ArtifactKind = "media"
	ArtifactRawResult     ArtifactKind = "raw-result"
	ArtifactReport        ArtifactKind = "report"
)

type FieldType string

const (
	FieldString   FieldType = "string"
	FieldInteger  FieldType = "integer"
	FieldNumber   FieldType = "number"
	FieldBoolean  FieldType = "boolean"
	FieldDatetime FieldType = "datetime"
	FieldObject   FieldType = "object"
	FieldArray    FieldType = "array"
	FieldNull     FieldType = "null"
)

const (
	MetricDirectionHigher = "higher"
	MetricDirectionLower  = "lower"
	MetricDirectionTarget = "target"
)

type Task struct {
	ID                 string          `json:"id" gorm:"column:id;primaryKey"`
	Name               string          `json:"name" gorm:"column:name"`
	Version            string          `json:"version" gorm:"column:version"`
	Kind               TaskKind        `json:"kind" gorm:"column:kind"`
	Labels             []string        `json:"labels" gorm:"column:labels;serializer:json"`
	InputSchema        json.RawMessage `json:"input_schema" gorm:"column:input_schema;type:jsonb"`
	OutputSchema       json.RawMessage `json:"output_schema" gorm:"column:output_schema;type:jsonb"`
	ReferenceSchema    json.RawMessage `json:"reference_schema,omitempty" gorm:"column:reference_schema;type:jsonb"`
	AssetSchema        json.RawMessage `json:"asset_schema,omitempty" gorm:"column:asset_schema;type:jsonb"`
	MetricConfig       *MetricConfig   `json:"metric_config,omitempty" gorm:"column:metric_config;type:jsonb;serializer:json"`
	LegacyMetricConfig bool            `json:"legacy_metric_config,omitempty" gorm:"column:legacy_metric_config"`
	CreatedAt          time.Time       `json:"created_at" gorm:"column:created_at"`
	SchemaVersion      int             `json:"schema_version" gorm:"column:schema_version"`
}

type MetricConfig struct {
	Version             string           `json:"version,omitempty" yaml:"version,omitempty"`
	TextNormalization   string           `json:"text_normalization,omitempty" yaml:"text_normalization,omitempty"`
	ConfidenceThreshold *float64         `json:"confidence_threshold,omitempty" yaml:"confidence_threshold,omitempty"`
	Evaluators          []EvaluatorSpec  `json:"evaluators,omitempty" yaml:"evaluators,omitempty"`
	OCR                 *OCRMetricConfig `json:"ocr,omitempty" yaml:"ocr,omitempty"`
	ASR                 *ASRMetricConfig `json:"asr,omitempty" yaml:"asr,omitempty"`
	TTS                 *TTSMetricConfig `json:"tts,omitempty" yaml:"tts,omitempty"`
}

type EvaluatorSpec struct {
	Name          string          `json:"name" yaml:"name"`
	Type          string          `json:"type" yaml:"type"`
	ReferencePath string          `json:"reference_path,omitempty" yaml:"reference_path,omitempty"`
	OutputPath    string          `json:"output_path,omitempty" yaml:"output_path,omitempty"`
	Expected      any             `json:"expected,omitempty" yaml:"expected,omitempty"`
	Pattern       string          `json:"pattern,omitempty" yaml:"pattern,omitempty"`
	Tolerance     float64         `json:"tolerance,omitempty" yaml:"tolerance,omitempty"`
	CaseSensitive bool            `json:"case_sensitive,omitempty" yaml:"case_sensitive,omitempty"`
	Fields        []WeightedField `json:"fields,omitempty" yaml:"fields,omitempty"`
	Weight        float64         `json:"weight,omitempty" yaml:"weight,omitempty"`
	Direction     string          `json:"direction,omitempty" yaml:"direction,omitempty"`
	Target        *float64        `json:"target,omitempty" yaml:"target,omitempty"`
}

type WeightedField struct {
	ReferencePath string  `json:"reference_path" yaml:"reference_path"`
	OutputPath    string  `json:"output_path" yaml:"output_path"`
	Weight        float64 `json:"weight" yaml:"weight"`
}

type OCRMetricConfig struct {
	BoxIoUThreshold *float64 `json:"box_iou_threshold,omitempty" yaml:"box_iou_threshold,omitempty"`
}

type ASRMetricConfig struct {
	DomainTerms                  []string `json:"domain_terms,omitempty" yaml:"domain_terms,omitempty"`
	TimestampToleranceSeconds    *float64 `json:"timestamp_tolerance_seconds,omitempty" yaml:"timestamp_tolerance_seconds,omitempty"`
	HallucinationRepeatThreshold *int     `json:"hallucination_repeat_threshold,omitempty" yaml:"hallucination_repeat_threshold,omitempty"`
}

type TTSMetricConfig struct {
	SilenceDBFS       *float64 `json:"silence_dbfs,omitempty" yaml:"silence_dbfs,omitempty"`
	ClippingAmplitude *float64 `json:"clipping_amplitude,omitempty" yaml:"clipping_amplitude,omitempty"`
	TargetLUFS        *float64 `json:"target_lufs,omitempty" yaml:"target_lufs,omitempty"`
}

type Dataset struct {
	ID          string    `json:"id" gorm:"column:id;primaryKey"`
	Name        string    `json:"name" gorm:"column:name"`
	Description string    `json:"description" gorm:"column:description"`
	CreatedAt   time.Time `json:"created_at" gorm:"column:created_at"`
	UpdatedAt   time.Time `json:"updated_at" gorm:"column:updated_at"`
}

type DatasetVersion struct {
	ID              string               `json:"id" gorm:"column:id;primaryKey"`
	DatasetID       string               `json:"dataset_id" gorm:"column:dataset_id"`
	Version         int                  `json:"version" gorm:"column:version"`
	Status          DatasetVersionStatus `json:"status" gorm:"column:status"`
	Schema          DatasetSchema        `json:"schema" gorm:"column:schema;type:jsonb;serializer:json"`
	SourceManifest  SourceManifest       `json:"source_manifest" gorm:"column:source_manifest;type:jsonb;serializer:json"`
	CaseCount       int                  `json:"case_count" gorm:"column:case_count"`
	ContentHash     string               `json:"content_hash" gorm:"column:content_hash"`
	CreatedAt       time.Time            `json:"created_at" gorm:"column:created_at"`
	ConfirmedAt     *time.Time           `json:"confirmed_at,omitempty" gorm:"column:confirmed_at"`
	SupersededByID  *string              `json:"superseded_by_id,omitempty" gorm:"column:superseded_by_id"`
	ImportSessionID string               `json:"import_session_id" gorm:"column:import_session_id"`
	DataCard        DataCard             `json:"data_card,omitempty" gorm:"column:data_card;type:jsonb;serializer:json"`
	Lineage         *DatasetLineage      `json:"lineage,omitempty" gorm:"column:lineage;type:jsonb;serializer:json"`
}

type DatasetLineage struct {
	SourceDatasetVersionID string    `json:"source_dataset_version_id"`
	ReviewSessionID        string    `json:"review_session_id"`
	SourceRunID            string    `json:"source_run_id"`
	EvaluationTemplateID   string    `json:"evaluation_template_id"`
	EvaluationTemplateVer  string    `json:"evaluation_template_version"`
	MappingHash            string    `json:"mapping_hash"`
	CreatedAt              time.Time `json:"created_at"`
}

type DataCard struct {
	IntendedUse      string         `json:"intended_use,omitempty"`
	Exclusions       []string       `json:"exclusions,omitempty"`
	SourceNotes      string         `json:"source_notes,omitempty"`
	LabelGuidance    string         `json:"label_guidance,omitempty"`
	SensitiveFields  []string       `json:"sensitive_fields,omitempty"`
	RetentionDays    int            `json:"retention_days,omitempty"`
	SliceDefinitions map[string]any `json:"slice_definitions,omitempty"`
	ChallengeFields  []string       `json:"challenge_fields,omitempty"`
	HoldoutFields    []string       `json:"holdout_fields,omitempty"`
	Lineage          []string       `json:"lineage,omitempty"`
}

type DatasetSchema struct {
	IDField         string           `json:"id_field"`
	LabelField      string           `json:"label_field,omitempty"`
	ReferenceFields []string         `json:"reference_fields,omitempty"`
	SensitiveFields []string         `json:"sensitive_fields,omitempty"`
	RetentionDays   int              `json:"retention_days,omitempty"`
	Fields          []InferredField  `json:"fields"`
	SliceCandidates []SliceCandidate `json:"slice_candidates"`
	Confirmed       bool             `json:"confirmed"`
}

type InferredField struct {
	Name        string    `json:"name"`
	Type        FieldType `json:"type"`
	Nullable    bool      `json:"nullable"`
	Distinct    int       `json:"distinct"`
	SampleValue any       `json:"sample_value,omitempty"`
}

type SliceCandidate struct {
	Field       string `json:"field"`
	Distinct    int    `json:"distinct"`
	Recommended bool   `json:"recommended"`
}

type SourceManifest struct {
	Format      string      `json:"format"`
	Filename    string      `json:"filename"`
	Artifact    ArtifactRef `json:"artifact"`
	ContentHash string      `json:"content_hash"`
	SizeBytes   int64       `json:"size_bytes"`
	ImportedAt  time.Time   `json:"imported_at"`
}

type ArtifactRef struct {
	ID          string `json:"id"`
	ObjectKey   string `json:"object_key,omitempty"`
	URI         string `json:"uri"`
	ContentHash string `json:"content_hash"`
	MediaType   string `json:"media_type"`
	SizeBytes   int64  `json:"size_bytes"`
}

type Case struct {
	ID               string            `json:"id" gorm:"column:id;primaryKey"`
	DatasetVersionID string            `json:"dataset_version_id" gorm:"column:dataset_version_id"`
	ExternalID       string            `json:"external_id" gorm:"column:external_id"`
	Input            map[string]any    `json:"input" gorm:"column:input;type:jsonb;serializer:json"`
	ReferenceOutput  map[string]any    `json:"reference_output" gorm:"column:reference_output;type:jsonb;serializer:json"`
	Slices           map[string]string `json:"slices" gorm:"column:slices;type:jsonb;serializer:json"`
	Artifacts        []ArtifactRef     `json:"artifacts,omitempty" gorm:"column:artifacts;type:jsonb;serializer:json"`
	Ordinal          int               `json:"ordinal" gorm:"column:ordinal"`
	ContentHash      string            `json:"content_hash" gorm:"column:content_hash"`
}

type Solution struct {
	ID                  string           `json:"id" gorm:"column:id;primaryKey"`
	Name                string           `json:"name" gorm:"column:name"`
	Version             string           `json:"version" gorm:"column:version"`
	TaskID              string           `json:"task_id" gorm:"column:task_id"`
	TaskVersion         string           `json:"task_version" gorm:"column:task_version"`
	Provider            ProviderType     `json:"provider" gorm:"column:provider"`
	SolutionTemplateID  string           `json:"solution_template_id,omitempty" gorm:"column:solution_template_id"`
	SolutionTemplateVer string           `json:"solution_template_version,omitempty" gorm:"column:solution_template_version"`
	ParameterHash       string           `json:"parameter_hash,omitempty" gorm:"column:parameter_hash"`
	ConfigurationHash   string           `json:"configuration_hash,omitempty" gorm:"column:configuration_hash"`
	TemplateContentHash string           `json:"template_content_hash,omitempty" gorm:"column:template_content_hash"`
	ResolvedParameters  map[string]any   `json:"resolved_parameters,omitempty" gorm:"column:resolved_parameters;type:jsonb;serializer:json"`
	LegacyPublicModel   bool             `json:"legacy_public_model,omitempty" gorm:"column:legacy_public_model"`
	Manifest            SolutionManifest `json:"manifest" gorm:"column:manifest;type:jsonb;serializer:json"`
	CreatedAt           time.Time        `json:"created_at" gorm:"column:created_at"`
	UpdatedAt           time.Time        `json:"updated_at" gorm:"column:updated_at"`
}

type SolutionManifest struct {
	APIVersion   string            `json:"api_version" yaml:"api_version"`
	Kind         string            `json:"kind" yaml:"kind"`
	Name         string            `json:"name" yaml:"name"`
	Version      string            `json:"version" yaml:"version"`
	Provider     ProviderType      `json:"provider" yaml:"provider"`
	Task         ManifestTaskRef   `json:"task" yaml:"task"`
	Mapping      MappingSpec       `json:"mapping" yaml:"mapping"`
	InputMapping map[string]string `json:"input_mapping,omitempty" yaml:"input_mapping,omitempty"`
	Output       *OutputMapping    `json:"output,omitempty" yaml:"output,omitempty"`
	Config       map[string]any    `json:"config,omitempty" yaml:"config,omitempty"`
	Dependencies []string          `json:"dependencies,omitempty" yaml:"dependencies,omitempty"`
	Runtime      RuntimeLimits     `json:"runtime,omitempty" yaml:"runtime,omitempty"`
	Code         string            `json:"code,omitempty" yaml:"code,omitempty"`
}

const MappingVersionV1 = "solutionbench/mapping/v1"

type MappingSpec struct {
	Version string         `json:"version" yaml:"version"`
	Input   map[string]any `json:"input" yaml:"input"`
	Output  map[string]any `json:"output" yaml:"output"`
}

func (mapping MappingSpec) IsZero() bool {
	return mapping.Version == "" && len(mapping.Input) == 0 && len(mapping.Output) == 0
}

type ManifestTaskRef struct {
	ID      string `json:"id" yaml:"id"`
	Kind    string `json:"kind" yaml:"kind"`
	Version string `json:"version" yaml:"version"`
}

type OutputMapping struct {
	Format          string            `json:"format" yaml:"format"`
	LabelPath       string            `json:"label_path,omitempty" yaml:"label_path,omitempty"`
	ValuePath       string            `json:"value_path,omitempty" yaml:"value_path,omitempty"`
	Static          map[string]any    `json:"static,omitempty" yaml:"static,omitempty"`
	ResponseMapping map[string]string `json:"response_mapping,omitempty" yaml:"response_mapping,omitempty"`
}

type RuntimeLimits struct {
	TimeoutSeconds int      `json:"timeout_seconds,omitempty" yaml:"timeout_seconds,omitempty"`
	MemoryMB       int      `json:"memory_mb,omitempty" yaml:"memory_mb,omitempty"`
	CPUs           float64  `json:"cpus,omitempty" yaml:"cpus,omitempty"`
	Network        string   `json:"network,omitempty" yaml:"network,omitempty"`
	AllowNetwork   []string `json:"allow_network,omitempty" yaml:"allow_network,omitempty"`
}

type Run struct {
	ID                  string            `json:"id" gorm:"column:id;primaryKey"`
	TaskID              string            `json:"task_id" gorm:"column:task_id"`
	DatasetVersionID    string            `json:"dataset_version_id" gorm:"column:dataset_version_id"`
	SolutionID          string            `json:"solution_id" gorm:"column:solution_id"`
	Status              RunStatus         `json:"status" gorm:"column:status"`
	Tags                map[string]string `json:"tags" gorm:"column:tags;type:jsonb;serializer:json"`
	Baseline            bool              `json:"baseline" gorm:"column:baseline"`
	IdempotencyKey      string            `json:"idempotency_key" gorm:"column:idempotency_key"`
	CorrelationID       string            `json:"correlation_id" gorm:"column:correlation_id"`
	TotalCases          int               `json:"total_cases" gorm:"column:total_cases"`
	CompletedCases      int               `json:"completed_cases" gorm:"column:completed_cases"`
	FailedCases         int               `json:"failed_cases" gorm:"column:failed_cases"`
	CreatedAt           time.Time         `json:"created_at" gorm:"column:created_at"`
	StartedAt           *time.Time        `json:"started_at,omitempty" gorm:"column:started_at"`
	CompletedAt         *time.Time        `json:"completed_at,omitempty" gorm:"column:completed_at"`
	ConfigurationHash   string            `json:"configuration_hash" gorm:"column:configuration_hash"`
	EnvironmentHash     string            `json:"environment_hash" gorm:"column:environment_hash"`
	Priority            string            `json:"priority" gorm:"column:priority"`
	QueueName           string            `json:"queue_name" gorm:"column:queue_name"`
	MaxDurationSeconds  int               `json:"max_duration_seconds" gorm:"column:max_duration_seconds"`
	MaxCostUSD          float64           `json:"max_cost_usd" gorm:"column:max_cost_usd"`
	MaxTokens           int64             `json:"max_tokens" gorm:"column:max_tokens"`
	WaitingReason       string            `json:"waiting_reason,omitempty" gorm:"column:waiting_reason"`
	Budget              RunBudget         `json:"budget" gorm:"column:budget;type:jsonb;serializer:json"`
	Summary             RunSummary        `json:"summary" gorm:"column:summary;type:jsonb;serializer:json"`
	PlanID              string            `json:"plan_id,omitempty" gorm:"column:plan_id"`
	PlanExecutionID     string            `json:"plan_execution_id,omitempty" gorm:"column:plan_execution_id"`
	MatrixItemID        string            `json:"matrix_item_id,omitempty" gorm:"column:matrix_item_id"`
	CandidateSnapshotID string            `json:"candidate_snapshot_id,omitempty" gorm:"column:candidate_snapshot_id"`
	Repetition          int               `json:"repetition,omitempty" gorm:"column:repetition"`
	RandomSeed          int64             `json:"random_seed,omitempty" gorm:"column:random_seed"`
	Slice               map[string]string `json:"slice,omitempty" gorm:"column:slice;type:jsonb;serializer:json"`
	MaxConcurrency      int               `json:"max_concurrency,omitempty" gorm:"column:max_concurrency"`
	RetryLimit          int               `json:"retry_limit,omitempty" gorm:"column:retry_limit"`
	ColdStart           bool              `json:"cold_start,omitempty" gorm:"column:cold_start"`
	WarmupCount         int               `json:"warmup_count,omitempty" gorm:"column:warmup_count"`
	CaseLimit           int               `json:"case_limit,omitempty" gorm:"column:case_limit"`
	GracefulFailure     bool              `json:"graceful_failure,omitempty" gorm:"column:graceful_failure"`
	ExecutionPolicy     ExecutionPolicy   `json:"execution_policy,omitempty" gorm:"column:execution_policy;type:jsonb;serializer:json"`
	JudgePolicy         *JudgePolicy      `json:"judge_policy,omitempty" gorm:"column:judge_policy;type:jsonb;serializer:json"`
}

type ExecutionPolicy struct {
	Version            string  `json:"version,omitempty" yaml:"version,omitempty"`
	Concurrency        int     `json:"concurrency,omitempty" yaml:"concurrency,omitempty"`
	RequestTimeoutMS   int64   `json:"request_timeout_ms,omitempty" yaml:"request_timeout_ms,omitempty"`
	RetryLimit         int     `json:"retry_limit,omitempty" yaml:"retry_limit,omitempty"`
	RateLimitPerSecond float64 `json:"rate_limit_per_second,omitempty" yaml:"rate_limit_per_second,omitempty"`
	WarmupCount        int     `json:"warmup_count,omitempty" yaml:"warmup_count,omitempty"`
	CaseLimit          int     `json:"case_limit,omitempty" yaml:"case_limit,omitempty"`
	ColdStart          bool    `json:"cold_start,omitempty" yaml:"cold_start,omitempty"`
	GracefulFailure    bool    `json:"graceful_failure,omitempty" yaml:"graceful_failure,omitempty"`
}

type RunBudget struct {
	ElapsedMS       int64   `json:"elapsed_ms"`
	CostUSD         float64 `json:"cost_usd"`
	TotalTokens     int64   `json:"total_tokens"`
	BudgetExceeded  bool    `json:"budget_exceeded"`
	BudgetErrorCode string  `json:"budget_error_code,omitempty"`
}

type MetricComputation struct {
	Name           string            `json:"name"`
	BindingName    string            `json:"binding_name"`
	DefinitionHash string            `json:"definition_hash"`
	Calculation    MetricCalculation `json:"calculation"`
	Total          int               `json:"total"`
	Evaluated      int               `json:"evaluated"`
	Skipped        int               `json:"skipped"`
	ErrorCount     int               `json:"error_count"`
	Errors         []string          `json:"errors,omitempty"`
}

type RunSummary struct {
	Execution    *RunExecutionStatistics `json:"execution,omitempty"`
	Computations []MetricComputation     `json:"computations,omitempty"`
	Mapping      *MappingSummary         `json:"mapping,omitempty"`
	Metrics      []MetricAggregate       `json:"metrics"`
	Usage        UsageSummary            `json:"usage"`
	Cost         CostSummary             `json:"cost"`
}

// RunExecutionStatistics describes final case execution, independently of evaluation metrics.
type RunExecutionStatistics struct {
	CompletedCases int      `json:"completed_cases"`
	SucceededCases int      `json:"succeeded_cases"`
	FailedCases    int      `json:"failed_cases"`
	SuccessRate    *float64 `json:"success_rate"`
	LatencyMeanMS  *float64 `json:"latency_mean_ms"`
}

type MappingSummary struct {
	Version string `json:"version"`
	Hash    string `json:"hash"`
}

type CaseResult struct {
	ID                string           `json:"id" gorm:"column:id;primaryKey"`
	RunID             string           `json:"run_id" gorm:"column:run_id"`
	CaseID            string           `json:"case_id" gorm:"column:case_id"`
	Status            string           `json:"status" gorm:"column:status"`
	RawOutput         map[string]any   `json:"raw_output,omitempty" gorm:"column:raw_output;type:jsonb;serializer:json"`
	NormalizedOutput  map[string]any   `json:"normalized_output,omitempty" gorm:"column:normalized_output;type:jsonb;serializer:json"`
	Error             *ExecutionError  `json:"error,omitempty" gorm:"column:error;type:jsonb;serializer:json"`
	LatencyMS         int64            `json:"latency_ms" gorm:"column:latency_ms"`
	Usage             Usage            `json:"usage" gorm:"column:usage;type:jsonb;serializer:json"`
	CostUSD           float64          `json:"cost_usd" gorm:"column:cost_usd"`
	EnvironmentHash   string           `json:"environment_hash" gorm:"column:environment_hash"`
	Attempt           int              `json:"attempt" gorm:"column:attempt"`
	Attempts          int              `json:"attempts" gorm:"column:attempts"`
	RetryCount        int              `json:"retry_count" gorm:"column:retry_count"`
	ErrorPhase        string           `json:"error_phase,omitempty" gorm:"column:error_phase"`
	QueueLatencyMS    int64            `json:"queue_latency_ms" gorm:"column:queue_latency_ms"`
	TotalLatencyMS    int64            `json:"total_latency_ms" gorm:"column:total_latency_ms"`
	Timeout           bool             `json:"timeout" gorm:"column:timeout"`
	RateLimited       bool             `json:"rate_limited" gorm:"column:rate_limited"`
	ColdStart         bool             `json:"cold_start" gorm:"column:cold_start"`
	ProviderRequestID string           `json:"provider_request_id,omitempty" gorm:"column:provider_request_id"`
	AttemptErrors     []ExecutionError `json:"attempt_errors,omitempty" gorm:"column:attempt_errors;type:jsonb;serializer:json"`
	CreatedAt         time.Time        `json:"created_at" gorm:"column:created_at"`
}

type ExecutionError struct {
	Class       string `json:"class"`
	Code        string `json:"code"`
	Message     string `json:"message"`
	Retryable   bool   `json:"retryable"`
	ProviderRaw string `json:"provider_raw,omitempty"`
}

type Usage struct {
	InputTokens  int `json:"input_tokens"`
	OutputTokens int `json:"output_tokens"`
	TotalTokens  int `json:"total_tokens"`
}

type UsageSummary struct {
	InputTokens       int `json:"input_tokens"`
	OutputTokens      int `json:"output_tokens"`
	TotalTokens       int `json:"total_tokens"`
	CasesWithUsage    int `json:"cases_with_usage"`
	CasesMissingUsage int `json:"cases_missing_usage"`
}

type CostSummary struct {
	TotalUSD      float64 `json:"total_usd"`
	AverageUSD    float64 `json:"average_usd"`
	CasesWithCost int     `json:"cases_with_cost"`
}

type MetricResult struct {
	ID                 string            `json:"id" gorm:"column:id;primaryKey"`
	RunID              string            `json:"run_id" gorm:"column:run_id"`
	CaseResultID       *string           `json:"case_result_id,omitempty" gorm:"column:case_result_id"`
	MetricName         string            `json:"metric_name" gorm:"column:metric_name"`
	MetricVersion      string            `json:"metric_version" gorm:"column:metric_version"`
	Scope              string            `json:"scope" gorm:"column:scope"`
	Slice              map[string]string `json:"slice,omitempty" gorm:"column:slice;type:jsonb;serializer:json"`
	Direction          string            `json:"direction" gorm:"column:direction"`
	Target             *float64          `json:"target,omitempty" gorm:"column:target"`
	Value              float64           `json:"value" gorm:"column:value"`
	Numerator          float64           `json:"numerator" gorm:"column:numerator"`
	Denominator        float64           `json:"denominator" gorm:"column:denominator"`
	SampleCount        int               `json:"sample_count" gorm:"column:sample_count"`
	InputResultVersion string            `json:"input_result_version" gorm:"column:input_result_version"`
	CreatedAt          time.Time         `json:"created_at" gorm:"column:created_at"`
}

type MetricAggregate struct {
	Name        string   `json:"name"`
	Version     string   `json:"version"`
	Direction   string   `json:"direction"`
	Target      *float64 `json:"target,omitempty"`
	Value       float64  `json:"value"`
	SampleCount int      `json:"sample_count"`
	Numerator   float64  `json:"numerator"`
	Denominator float64  `json:"denominator"`
}

type ReviewStatus string

const (
	ReviewStatusOpen      ReviewStatus = "open"
	ReviewStatusCompleted ReviewStatus = "completed"
)

type ReviewVerdict string

const (
	ReviewVerdictPending   ReviewVerdict = "pending"
	ReviewVerdictPass      ReviewVerdict = "pass"
	ReviewVerdictFail      ReviewVerdict = "fail"
	ReviewVerdictUncertain ReviewVerdict = "uncertain"
)

type ReviewSession struct {
	ID                    string             `json:"id" gorm:"column:id;primaryKey"`
	RunID                 string             `json:"run_id" gorm:"column:run_id"`
	Name                  string             `json:"name" gorm:"column:name"`
	Status                ReviewStatus       `json:"status" gorm:"column:status"`
	Blind                 bool               `json:"blind" gorm:"column:blind"`
	HideMetrics           bool               `json:"hide_metrics" gorm:"column:hide_metrics"`
	EvaluationTemplateID  string             `json:"evaluation_template_id,omitempty" gorm:"column:evaluation_template_id"`
	EvaluationTemplateVer string             `json:"evaluation_template_version,omitempty" gorm:"column:evaluation_template_version"`
	EvaluationBindingName string             `json:"evaluation_binding_name,omitempty" gorm:"column:evaluation_binding_name"`
	ReviewConfig          *HumanReviewConfig `json:"review_config,omitempty" gorm:"column:review_config;type:jsonb;serializer:json"`
	Summary               ReviewSummary      `json:"summary" gorm:"column:summary;type:jsonb;serializer:json"`
	CreatedAt             time.Time          `json:"created_at" gorm:"column:created_at"`
	CompletedAt           *time.Time         `json:"completed_at,omitempty" gorm:"column:completed_at"`
}

type ReviewDecision struct {
	ID           string         `json:"id" gorm:"column:id"`
	ItemID       string         `json:"item_id" gorm:"column:item_id"`
	Reviewer     string         `json:"reviewer" gorm:"column:reviewer"`
	Verdict      ReviewVerdict  `json:"verdict" gorm:"column:verdict"`
	Score        *int           `json:"score,omitempty" gorm:"column:score"`
	Notes        string         `json:"notes" gorm:"column:notes"`
	ReviewedAt   time.Time      `json:"reviewed_at" gorm:"column:reviewed_at"`
	ReviewOutput map[string]any `json:"review_output,omitempty" gorm:"column:review_output;type:jsonb;serializer:json"`
}

type ReviewItem struct {
	ID                string             `json:"id" gorm:"column:id;primaryKey"`
	SessionID         string             `json:"session_id" gorm:"column:session_id"`
	CaseResultID      string             `json:"case_result_id" gorm:"column:case_result_id"`
	CaseID            string             `json:"case_id" gorm:"column:case_id"`
	ExternalID        string             `json:"external_id" gorm:"column:external_id"`
	Input             map[string]any     `json:"input" gorm:"column:input;type:jsonb;serializer:json"`
	ReferenceOutput   map[string]any     `json:"reference_output" gorm:"column:reference_output;type:jsonb;serializer:json"`
	NormalizedOutput  map[string]any     `json:"normalized_output" gorm:"column:normalized_output;type:jsonb;serializer:json"`
	LatencyMS         int64              `json:"latency_ms" gorm:"column:latency_ms"`
	AutomaticMetrics  map[string]float64 `json:"automatic_metrics" gorm:"column:automatic_metrics;type:jsonb;serializer:json"`
	Verdict           ReviewVerdict      `json:"verdict" gorm:"column:verdict"`
	Score             *int               `json:"score,omitempty" gorm:"column:score"`
	Notes             string             `json:"notes" gorm:"column:notes"`
	Reviewer          string             `json:"reviewer" gorm:"column:reviewer"`
	ReviewedAt        *time.Time         `json:"reviewed_at,omitempty" gorm:"column:reviewed_at"`
	ReviewOutput      map[string]any     `json:"review_output,omitempty" gorm:"column:review_output;type:jsonb;serializer:json"`
	Decisions         []ReviewDecision   `json:"decisions" gorm:"column:decisions;type:jsonb;serializer:json"`
	FinalVerdict      *ReviewVerdict     `json:"final_verdict,omitempty" gorm:"column:final_verdict"`
	FinalReviewOutput map[string]any     `json:"final_review_output,omitempty" gorm:"column:final_review_output;type:jsonb;serializer:json"`
	Adjudicator       string             `json:"adjudicator,omitempty" gorm:"column:adjudicator"`
	AdjudicatedAt     *time.Time         `json:"adjudicated_at,omitempty" gorm:"column:adjudicated_at"`
	SolutionID        string             `json:"solution_id,omitempty" gorm:"-"`
	SolutionName      string             `json:"solution_name,omitempty" gorm:"-"`
	Ordinal           int                `json:"ordinal" gorm:"column:ordinal"`
	CreatedAt         time.Time          `json:"created_at" gorm:"column:created_at"`
}

type ReviewSummary struct {
	Total               int      `json:"total"`
	Reviewed            int      `json:"reviewed"`
	Pending             int      `json:"pending"`
	Passed              int      `json:"passed"`
	Failed              int      `json:"failed"`
	Uncertain           int      `json:"uncertain"`
	CompletionRate      float64  `json:"completion_rate"`
	PassRate            *float64 `json:"pass_rate,omitempty"`
	UncertainRate       float64  `json:"uncertain_rate"`
	MeanScore           *float64 `json:"mean_score,omitempty"`
	ScoreStdDev         *float64 `json:"score_std_dev,omitempty"`
	IndependentReviews  int      `json:"independent_reviews"`
	MultiReviewerItems  int      `json:"multi_reviewer_items"`
	ConsistentItems     int      `json:"consistent_items"`
	ConflictedItems     int      `json:"conflicted_items"`
	UnresolvedConflicts int      `json:"unresolved_conflicts"`
	FinalizedItems      int      `json:"finalized_items"`
	Agreement           *float64 `json:"agreement,omitempty"`
	Kappa               *float64 `json:"kappa,omitempty"`
	AgreementStatus     string   `json:"agreement_status,omitempty"`
}

type RunReport struct {
	APIVersion          string                     `json:"api_version"`
	GeneratedAt         time.Time                  `json:"generated_at"`
	Run                 Run                        `json:"run"`
	Task                Task                       `json:"task"`
	DatasetVersion      DatasetVersion             `json:"dataset_version"`
	Solution            Solution                   `json:"solution"`
	Metrics             []MetricResult             `json:"metrics"`
	ConfidenceIntervals []MetricConfidenceInterval `json:"confidence_intervals"`
	CaseResults         []CaseResult               `json:"case_results"`
	Reviews             []ReviewReport             `json:"reviews"`
}

type MetricConfidenceInterval struct {
	MetricName    string            `json:"metric_name"`
	MetricVersion string            `json:"metric_version"`
	Slice         map[string]string `json:"slice,omitempty"`
	Value         float64           `json:"value"`
	Lower         *float64          `json:"lower,omitempty"`
	Upper         *float64          `json:"upper,omitempty"`
	Confidence    float64           `json:"confidence"`
	SampleCount   int               `json:"sample_count"`
	Available     bool              `json:"available"`
	Reason        string            `json:"reason,omitempty"`
}

type ReviewReport struct {
	Session ReviewSession `json:"session"`
	Items   []ReviewItem  `json:"items"`
}

type Artifact struct {
	ID                 string       `json:"id" gorm:"column:id;primaryKey"`
	Kind               ArtifactKind `json:"kind" gorm:"column:kind"`
	URI                string       `json:"uri" gorm:"column:uri"`
	ObjectKey          string       `json:"object_key" gorm:"column:object_key"`
	ContentHash        string       `json:"content_hash" gorm:"column:content_hash"`
	MediaType          string       `json:"media_type" gorm:"column:media_type"`
	SizeBytes          int64        `json:"size_bytes" gorm:"column:size_bytes"`
	RetentionDays      int          `json:"retention_days,omitempty" gorm:"column:retention_days"`
	RetentionExpiresAt *time.Time   `json:"retention_expires_at,omitempty" gorm:"column:retention_expires_at"`
	DeletedAt          *time.Time   `json:"deleted_at,omitempty" gorm:"column:deleted_at"`
	CreatedAt          time.Time    `json:"created_at" gorm:"column:created_at"`
}

type RunEvent struct {
	ID            int64          `json:"id" gorm:"column:id;primaryKey;autoIncrement"`
	RunID         string         `json:"run_id" gorm:"column:run_id"`
	Type          string         `json:"type" gorm:"column:type"`
	Status        RunStatus      `json:"status" gorm:"column:status"`
	Message       string         `json:"message,omitempty" gorm:"column:message"`
	Data          map[string]any `json:"data,omitempty" gorm:"column:data;type:jsonb;serializer:json"`
	CorrelationID string         `json:"correlation_id" gorm:"column:correlation_id"`
	CreatedAt     time.Time      `json:"created_at" gorm:"column:created_at"`
}

type AuditEvent struct {
	ID            int64          `json:"id" gorm:"column:id;primaryKey;autoIncrement"`
	ClientType    string         `json:"client_type" gorm:"column:client_type"`
	Operation     string         `json:"operation" gorm:"column:operation"`
	CorrelationID string         `json:"correlation_id" gorm:"column:correlation_id"`
	ResourceType  string         `json:"resource_type" gorm:"column:resource_type"`
	ResourceID    string         `json:"resource_id" gorm:"column:resource_id"`
	Outcome       string         `json:"outcome" gorm:"column:outcome"`
	Details       map[string]any `json:"details,omitempty" gorm:"column:details;type:jsonb;serializer:json"`
	CreatedAt     time.Time      `json:"created_at" gorm:"column:created_at"`
}

type OutboxMessage struct {
	ID             int64          `json:"id" gorm:"column:id;primaryKey;autoIncrement"`
	Topic          string         `json:"topic" gorm:"column:topic"`
	AggregateType  string         `json:"aggregate_type" gorm:"column:aggregate_type"`
	AggregateID    string         `json:"aggregate_id" gorm:"column:aggregate_id"`
	IdempotencyKey string         `json:"idempotency_key" gorm:"column:idempotency_key"`
	Payload        map[string]any `json:"payload" gorm:"column:payload;type:jsonb;serializer:json"`
	AvailableAt    time.Time      `json:"available_at" gorm:"column:available_at"`
	Attempts       int            `json:"attempts" gorm:"column:attempts"`
	PublishedAt    *time.Time     `json:"published_at,omitempty" gorm:"column:published_at"`
	ClaimedBy      string         `json:"-" gorm:"column:claimed_by"`
	ClaimedUntil   *time.Time     `json:"-" gorm:"column:claimed_until"`
	LastError      string         `json:"last_error,omitempty" gorm:"column:last_error"`
	CreatedAt      time.Time      `json:"created_at" gorm:"column:created_at"`
}

type RunGroup struct {
	ID            string            `json:"id" gorm:"column:id;primaryKey"`
	Name          string            `json:"name" gorm:"column:name"`
	TaskID        string            `json:"task_id" gorm:"column:task_id"`
	Tags          map[string]string `json:"tags" gorm:"column:tags;type:jsonb;serializer:json"`
	BaselineRunID string            `json:"baseline_run_id,omitempty" gorm:"column:baseline_run_id"`
	CreatedAt     time.Time         `json:"created_at" gorm:"column:created_at"`
	UpdatedAt     time.Time         `json:"updated_at" gorm:"column:updated_at"`
}

type RunGroupMember struct {
	RunID      string    `json:"run_id" gorm:"column:run_id"`
	RunGroupID string    `json:"run_group_id" gorm:"column:run_group_id"`
	AddedAt    time.Time `json:"added_at" gorm:"column:added_at"`
}

type SavedComparison struct {
	ID            string         `json:"id" gorm:"column:id;primaryKey"`
	RunGroupID    string         `json:"run_group_id" gorm:"column:run_group_id"`
	Name          string         `json:"name" gorm:"column:name"`
	BaselineRunID string         `json:"baseline_run_id" gorm:"column:baseline_run_id"`
	CandidateIDs  []string       `json:"candidate_run_ids" gorm:"column:candidate_run_ids;type:jsonb;serializer:json"`
	Document      map[string]any `json:"document" gorm:"column:document;type:jsonb;serializer:json"`
	GateResult    map[string]any `json:"gate_result,omitempty" gorm:"column:gate_result;type:jsonb;serializer:json"`
	CreatedAt     time.Time      `json:"created_at" gorm:"column:created_at"`
}

type GateTemplate struct {
	ID         string           `json:"id" gorm:"column:id;primaryKey"`
	Name       string           `json:"name" gorm:"column:name"`
	RunGroupID string           `json:"run_group_id,omitempty" gorm:"column:run_group_id"`
	Rules      []map[string]any `json:"rules" gorm:"column:rules;type:jsonb;serializer:json"`
	CreatedAt  time.Time        `json:"created_at" gorm:"column:created_at"`
	UpdatedAt  time.Time        `json:"updated_at" gorm:"column:updated_at"`
}

type UploadSession struct {
	ID           string     `json:"id" gorm:"column:id;primaryKey"`
	Kind         string     `json:"kind" gorm:"column:kind"`
	TargetID     string     `json:"target_id" gorm:"column:target_id"`
	Filename     string     `json:"filename" gorm:"column:filename"`
	MediaType    string     `json:"media_type" gorm:"column:media_type"`
	DeclaredSize int64      `json:"declared_size" gorm:"column:declared_size"`
	ExpectedHash string     `json:"expected_hash" gorm:"column:expected_hash"`
	ChunkSize    int64      `json:"chunk_size" gorm:"column:chunk_size"`
	ReceivedSize int64      `json:"received_size" gorm:"column:received_size"`
	NextOffset   int64      `json:"next_offset" gorm:"column:next_offset"`
	Status       string     `json:"status" gorm:"column:status"`
	ArtifactID   string     `json:"artifact_id,omitempty" gorm:"column:artifact_id"`
	TempPath     string     `json:"-" gorm:"column:temp_path"`
	CreatedAt    time.Time  `json:"created_at" gorm:"column:created_at"`
	UpdatedAt    time.Time  `json:"updated_at" gorm:"column:updated_at"`
	ExpiresAt    time.Time  `json:"expires_at" gorm:"column:expires_at"`
	CompletedAt  *time.Time `json:"completed_at,omitempty" gorm:"column:completed_at"`
}

type AuditQuery struct {
	ClientType    string
	Operation     string
	CorrelationID string
	ResourceType  string
	ResourceID    string
	Outcome       string
	AfterID       int64
	Limit         int
}

type ImportSession struct {
	ID          string           `json:"id" gorm:"column:id;primaryKey"`
	DatasetID   string           `json:"dataset_id" gorm:"column:dataset_id"`
	Status      string           `json:"status" gorm:"column:status"`
	Format      string           `json:"format" gorm:"column:format"`
	Filename    string           `json:"filename" gorm:"column:filename"`
	ArtifactID  string           `json:"artifact_id" gorm:"column:artifact_id"`
	Schema      DatasetSchema    `json:"schema" gorm:"column:schema;type:jsonb;serializer:json"`
	Preview     []map[string]any `json:"preview" gorm:"column:preview;type:jsonb;serializer:json"`
	Errors      []FieldError     `json:"errors" gorm:"column:errors;type:jsonb;serializer:json"`
	CaseCount   int              `json:"case_count" gorm:"column:case_count"`
	CreatedAt   time.Time        `json:"created_at" gorm:"column:created_at"`
	ConfirmedAt *time.Time       `json:"confirmed_at,omitempty" gorm:"column:confirmed_at"`
}

type FieldError struct {
	Field   string `json:"field,omitempty"`
	Row     int    `json:"row,omitempty"`
	Code    string `json:"code"`
	Message string `json:"message"`
}
