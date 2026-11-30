package model

import (
	"encoding/json"
	"errors"
	"fmt"
	"sort"
	"strings"
	"time"
)

const (
	PlanPolicyVersion        = "evaluation-plan/v1"
	ExecutionPolicyVersion   = "production-realism/v1"
	DecisionPolicyVersion    = "decision-policy/v1"
	RubricVersion            = "rubric/v1"
	JudgePolicyVersion       = "llm-judge/v1"
	CandidateSnapshotVersion = "candidate-snapshot/v1"
)

type CandidateSnapshot struct {
	ID              string           `json:"id" gorm:"column:id;primaryKey"`
	SolutionID      string           `json:"solution_id" gorm:"column:solution_id"`
	TaskID          string           `json:"task_id" gorm:"column:task_id"`
	Name            string           `json:"name" gorm:"column:name"`
	Version         string           `json:"version" gorm:"column:version"`
	Provider        ProviderType     `json:"provider" gorm:"column:provider"`
	Model           string           `json:"model,omitempty" gorm:"column:model"`
	Endpoint        string           `json:"endpoint,omitempty" gorm:"column:endpoint"`
	EndpointVersion string           `json:"endpoint_version,omitempty" gorm:"column:endpoint_version"`
	DeploymentHash  string           `json:"deployment_hash" gorm:"column:deployment_hash"`
	ManifestHash    string           `json:"manifest_hash" gorm:"column:manifest_hash"`
	PromptHash      string           `json:"prompt_hash" gorm:"column:prompt_hash"`
	PostprocessHash string           `json:"postprocess_hash" gorm:"column:postprocess_hash"`
	EnvironmentHash string           `json:"environment_hash" gorm:"column:environment_hash"`
	CostModel       map[string]any   `json:"cost_model,omitempty" gorm:"column:cost_model;type:jsonb;serializer:json"`
	Region          string           `json:"region,omitempty" gorm:"column:region"`
	Dependencies    []string         `json:"dependencies,omitempty" gorm:"column:dependencies;type:jsonb;serializer:json"`
	Manifest        SolutionManifest `json:"manifest" gorm:"column:manifest;type:jsonb;serializer:json"`
	ContentHash     string           `json:"content_hash" gorm:"column:content_hash"`
	CreatedAt       time.Time        `json:"created_at" gorm:"column:created_at"`
}

type SliceSelector struct {
	Field     string   `json:"field" yaml:"field"`
	Values    []string `json:"values,omitempty" yaml:"values,omitempty"`
	Holdout   bool     `json:"holdout,omitempty" yaml:"holdout,omitempty"`
	Challenge bool     `json:"challenge,omitempty" yaml:"challenge,omitempty"`
}

type BenchmarkPlan struct {
	ID                   string                `json:"id" yaml:"id" gorm:"column:id;primaryKey"`
	Name                 string                `json:"name" yaml:"name" gorm:"column:name"`
	Version              string                `json:"version" yaml:"version" gorm:"column:version"`
	TaskID               string                `json:"task_id" yaml:"task_id" gorm:"column:task_id"`
	TaskVersion          string                `json:"task_version" yaml:"task_version" gorm:"column:task_version"`
	DatasetVersionID     string                `json:"dataset_version_id" yaml:"dataset_version_id" gorm:"column:dataset_version_id"`
	CandidateSolutionIDs []string              `json:"candidate_solution_ids" yaml:"candidate_solution_ids" gorm:"column:candidate_solution_ids;type:jsonb;serializer:json"`
	SolutionRevisions    []SolutionRevisionRef `json:"solution_revisions,omitempty" yaml:"solution_revisions,omitempty" gorm:"column:solution_revisions;type:jsonb;serializer:json"`
	EvaluationBindings   []EvaluationBinding   `json:"evaluation_bindings,omitempty" yaml:"evaluation_bindings,omitempty" gorm:"column:evaluation_bindings;type:jsonb;serializer:json"`
	PlanSnapshot         PlanSnapshot          `json:"plan_snapshot,omitempty" yaml:"plan_snapshot,omitempty" gorm:"column:plan_snapshot;type:jsonb;serializer:json"`
	LegacyPlanSnapshot   map[string]any        `json:"legacy_plan_snapshot,omitempty" yaml:"legacy_plan_snapshot,omitempty" gorm:"column:legacy_plan_snapshot;type:jsonb;serializer:json"`
	LegacyPublicModel    bool                  `json:"legacy_public_model,omitempty" yaml:"legacy_public_model,omitempty" gorm:"column:legacy_public_model"`
	Repetitions          int                   `json:"repetitions" yaml:"repetitions" gorm:"column:repetitions"`
	RandomSeed           int64                 `json:"random_seed" yaml:"random_seed" gorm:"column:random_seed"`
	Slices               []SliceSelector       `json:"slices,omitempty" yaml:"slices,omitempty" gorm:"column:slices;type:jsonb;serializer:json"`
	ExecutionPolicy      ExecutionPolicy       `json:"execution_policy" yaml:"execution_policy" gorm:"column:execution_policy;type:jsonb;serializer:json"`
	MetricPolicy         map[string]any        `json:"metric_policy,omitempty" yaml:"metric_policy,omitempty" gorm:"column:metric_policy;type:jsonb;serializer:json"`
	ReviewPolicy         map[string]any        `json:"review_policy,omitempty" yaml:"review_policy,omitempty" gorm:"column:review_policy;type:jsonb;serializer:json"`
	DecisionPolicy       DecisionPolicy        `json:"decision_policy" yaml:"decision_policy" gorm:"column:decision_policy;type:jsonb;serializer:json"`
	GatePolicy           map[string]any        `json:"gate_policy,omitempty" yaml:"gate_policy,omitempty" gorm:"column:gate_policy;type:jsonb;serializer:json"`
	JudgePolicy          *JudgePolicy          `json:"judge_policy,omitempty" yaml:"judge_policy,omitempty" gorm:"column:judge_policy;type:jsonb;serializer:json"`
	SourceStageKit       *StageKitSource       `json:"source_stage_kit,omitempty" yaml:"source_stage_kit,omitempty" gorm:"column:source_stage_kit;type:jsonb;serializer:json"`
	ConfigurationHash    string                `json:"configuration_hash" yaml:"configuration_hash" gorm:"column:configuration_hash"`
	CreatedAt            time.Time             `json:"created_at" yaml:"created_at" gorm:"column:created_at"`
}

type StageKitSource struct {
	KitID          string    `json:"kit_id"`
	Version        string    `json:"version"`
	ParameterHash  string    `json:"parameter_hash"`
	InstantiatedAt time.Time `json:"instantiated_at"`
}

type PlanExecutionStatus string

const (
	PlanExecutionQueued    PlanExecutionStatus = "queued"
	PlanExecutionRunning   PlanExecutionStatus = "running"
	PlanExecutionSucceeded PlanExecutionStatus = "succeeded"
	PlanExecutionFailed    PlanExecutionStatus = "failed"
	PlanExecutionCancelled PlanExecutionStatus = "cancelled"
)

func IsTerminalPlanExecutionStatus(status PlanExecutionStatus) bool {
	return status == PlanExecutionSucceeded || status == PlanExecutionFailed || status == PlanExecutionCancelled
}

type PlanExecution struct {
	ID             string              `json:"id" gorm:"column:id;primaryKey"`
	PlanID         string              `json:"plan_id" gorm:"column:plan_id"`
	PlanVersion    string              `json:"plan_version" gorm:"column:plan_version"`
	RunGroupID     string              `json:"run_group_id" gorm:"column:run_group_id"`
	IdempotencyKey string              `json:"idempotency_key" gorm:"column:idempotency_key"`
	Status         PlanExecutionStatus `json:"status" gorm:"column:status"`
	ItemCount      int                 `json:"item_count" gorm:"column:item_count"`
	CreatedAt      time.Time           `json:"created_at" gorm:"column:created_at"`
	StartedAt      *time.Time          `json:"started_at,omitempty" gorm:"column:started_at"`
	CompletedAt    *time.Time          `json:"completed_at,omitempty" gorm:"column:completed_at"`
}

type PlanMatrixItem struct {
	ID                  string            `json:"id" gorm:"column:id;primaryKey"`
	ExecutionID         string            `json:"execution_id" gorm:"column:execution_id"`
	PlanID              string            `json:"plan_id" gorm:"column:plan_id"`
	SolutionID          string            `json:"solution_id" gorm:"column:solution_id"`
	CandidateSnapshotID string            `json:"candidate_snapshot_id" gorm:"column:candidate_snapshot_id"`
	RunID               string            `json:"run_id" gorm:"column:run_id"`
	Repetition          int               `json:"repetition" gorm:"column:repetition"`
	RandomSeed          int64             `json:"random_seed" gorm:"column:random_seed"`
	Slice               map[string]string `json:"slice,omitempty" gorm:"column:slice;type:jsonb;serializer:json"`
	ColdStart           bool              `json:"cold_start" gorm:"column:cold_start"`
	Status              RunStatus         `json:"status" gorm:"column:status"`
	CreatedAt           time.Time         `json:"created_at" gorm:"column:created_at"`
}

type DecisionConstraint struct {
	Metric         string            `json:"metric" yaml:"metric"`
	MetricVersion  string            `json:"metric_version,omitempty" yaml:"metric_version,omitempty"`
	Slice          map[string]string `json:"slice,omitempty" yaml:"slice,omitempty"`
	Direction      string            `json:"direction" yaml:"direction"`
	Threshold      float64           `json:"threshold" yaml:"threshold"`
	Required       bool              `json:"required" yaml:"required"`
	MinimumSamples int               `json:"minimum_samples,omitempty" yaml:"minimum_samples,omitempty"`
}

type DecisionObjective struct {
	Name          string  `json:"name" yaml:"name"`
	Metric        string  `json:"metric" yaml:"metric"`
	MetricVersion string  `json:"metric_version,omitempty" yaml:"metric_version,omitempty"`
	Direction     string  `json:"direction" yaml:"direction"`
	Weight        float64 `json:"weight,omitempty" yaml:"weight,omitempty"`
	Normalize     string  `json:"normalize,omitempty" yaml:"normalize,omitempty"`
}

type DecisionPolicy struct {
	Version                     string               `json:"version" yaml:"version"`
	HardConstraints             []DecisionConstraint `json:"hard_constraints,omitempty" yaml:"hard_constraints,omitempty"`
	Objectives                  []DecisionObjective  `json:"objectives,omitempty" yaml:"objectives,omitempty"`
	MinimumSampleCount          int                  `json:"minimum_sample_count,omitempty" yaml:"minimum_sample_count,omitempty"`
	UnacceptableFailureClasses  []string             `json:"unacceptable_failure_classes,omitempty" yaml:"unacceptable_failure_classes,omitempty"`
	AllowWeightedRecommendation bool                 `json:"allow_weighted_recommendation,omitempty" yaml:"allow_weighted_recommendation,omitempty"`
}

type RubricDimension struct {
	Key           string   `json:"key" yaml:"key"`
	Description   string   `json:"description" yaml:"description"`
	ScaleMin      float64  `json:"scale_min" yaml:"scale_min"`
	ScaleMax      float64  `json:"scale_max" yaml:"scale_max"`
	Weight        float64  `json:"weight" yaml:"weight"`
	HardFailBelow *float64 `json:"hard_fail_below,omitempty" yaml:"hard_fail_below,omitempty"`
}

type Rubric struct {
	ID             string            `json:"id" gorm:"column:id;primaryKey"`
	Name           string            `json:"name" gorm:"column:name"`
	Version        string            `json:"version" gorm:"column:version"`
	TaskID         string            `json:"task_id" gorm:"column:task_id"`
	Dimensions     []RubricDimension `json:"dimensions" gorm:"column:dimensions;type:jsonb;serializer:json"`
	PromptTemplate string            `json:"prompt_template" gorm:"column:prompt_template"`
	OutputSchema   json.RawMessage   `json:"output_schema" gorm:"column:output_schema;type:jsonb"`
	CreatedAt      time.Time         `json:"created_at" gorm:"column:created_at"`
}

type JudgePolicy struct {
	Version               string   `json:"version,omitempty" yaml:"version,omitempty"`
	RubricID              string   `json:"rubric_id" yaml:"rubric_id"`
	Mode                  string   `json:"mode" yaml:"mode"`
	JudgeSolutionIDs      []string `json:"judge_solution_ids,omitempty" yaml:"judge_solution_ids,omitempty"`
	JudgeSolutionID       string   `json:"judge_solution_id,omitempty" yaml:"judge_solution_id,omitempty"`
	Samples               int      `json:"samples,omitempty" yaml:"samples,omitempty"`
	Seed                  int64    `json:"seed,omitempty" yaml:"seed,omitempty"`
	PositionRandomization bool     `json:"position_randomization,omitempty" yaml:"position_randomization,omitempty"`
	ConsensusThreshold    float64  `json:"consensus_threshold,omitempty" yaml:"consensus_threshold,omitempty"`
	MaxCases              int      `json:"max_cases,omitempty" yaml:"max_cases,omitempty"`
	CandidateRunIDs       []string `json:"candidate_run_ids,omitempty" yaml:"candidate_run_ids,omitempty"`
}

type JudgeResult struct {
	ID                  string             `json:"id" gorm:"column:id;primaryKey"`
	RunID               string             `json:"run_id" gorm:"column:run_id"`
	CandidateRunID      string             `json:"candidate_run_id,omitempty" gorm:"column:candidate_run_id"`
	RubricID            string             `json:"rubric_id" gorm:"column:rubric_id"`
	JudgeSolutionID     string             `json:"judge_solution_id" gorm:"column:judge_solution_id"`
	CandidateSnapshotID string             `json:"candidate_snapshot_id,omitempty" gorm:"column:candidate_snapshot_id"`
	CaseResultID        string             `json:"case_result_id,omitempty" gorm:"column:case_result_id"`
	CaseID              string             `json:"case_id,omitempty" gorm:"column:case_id"`
	Mode                string             `json:"mode" gorm:"column:mode"`
	SampleIndex         int                `json:"sample_index" gorm:"column:sample_index"`
	PositionVariant     string             `json:"position_variant,omitempty" gorm:"column:position_variant"`
	DimensionScores     map[string]float64 `json:"dimension_scores,omitempty" gorm:"column:dimension_scores;type:jsonb;serializer:json"`
	Score               float64            `json:"score" gorm:"column:score"`
	Verdict             string             `json:"verdict" gorm:"column:verdict"`
	WinnerRunID         string             `json:"winner_run_id,omitempty" gorm:"column:winner_run_id"`
	Confidence          float64            `json:"confidence" gorm:"column:confidence"`
	Rationale           string             `json:"rationale" gorm:"column:rationale"`
	RawOutput           map[string]any     `json:"raw_output,omitempty" gorm:"column:raw_output;type:jsonb;serializer:json"`
	Valid               bool               `json:"valid" gorm:"column:valid"`
	Error               *ExecutionError    `json:"error,omitempty" gorm:"column:error;type:jsonb;serializer:json"`
	InputHash           string             `json:"input_hash" gorm:"column:input_hash"`
	OutputHash          string             `json:"output_hash" gorm:"column:output_hash"`
	CreatedAt           time.Time          `json:"created_at" gorm:"column:created_at"`
}

type DecisionReport struct {
	ID              string         `json:"id" gorm:"column:id;primaryKey"`
	PlanID          string         `json:"plan_id,omitempty" gorm:"column:plan_id"`
	ExecutionID     string         `json:"execution_id,omitempty" gorm:"column:execution_id"`
	Policy          DecisionPolicy `json:"policy" gorm:"column:policy;type:jsonb;serializer:json"`
	BaselineRunID   string         `json:"baseline_run_id" gorm:"column:baseline_run_id"`
	CandidateRunIDs []string       `json:"candidate_run_ids" gorm:"column:candidate_run_ids;type:jsonb;serializer:json"`
	Report          map[string]any `json:"report" gorm:"column:report;type:jsonb;serializer:json"`
	ContentHash     string         `json:"content_hash" gorm:"column:content_hash"`
	CreatedAt       time.Time      `json:"created_at" gorm:"column:created_at"`
}

type RegressionSchedule struct {
	ClaimedBy                string     `json:"-" gorm:"column:claimed_by"`
	ClaimedUntil             *time.Time `json:"-" gorm:"column:claimed_until"`
	ID                       string     `json:"id" gorm:"column:id;primaryKey"`
	PlanID                   string     `json:"plan_id" gorm:"column:plan_id"`
	Name                     string     `json:"name" gorm:"column:name"`
	Enabled                  bool       `json:"enabled" gorm:"column:enabled"`
	Cadence                  string     `json:"cadence" gorm:"column:cadence"`
	Timezone                 string     `json:"timezone" gorm:"column:timezone"`
	NextRunAt                time.Time  `json:"next_run_at" gorm:"column:next_run_at"`
	NotificationPolicy       string     `json:"notification_policy" gorm:"column:notification_policy"`
	IdempotencyWindowSeconds int        `json:"idempotency_window_seconds" gorm:"column:idempotency_window_seconds"`
	CreatedAt                time.Time  `json:"created_at" gorm:"column:created_at"`
	UpdatedAt                time.Time  `json:"updated_at" gorm:"column:updated_at"`
}

type RegressionEvent struct {
	ID          string         `json:"id" gorm:"column:id;primaryKey"`
	ScheduleID  string         `json:"schedule_id" gorm:"column:schedule_id"`
	PlanID      string         `json:"plan_id" gorm:"column:plan_id"`
	ExecutionID string         `json:"execution_id" gorm:"column:execution_id"`
	Kind        string         `json:"kind" gorm:"column:kind"`
	Severity    string         `json:"severity" gorm:"column:severity"`
	Details     map[string]any `json:"details" gorm:"column:details;type:jsonb;serializer:json"`
	CreatedAt   time.Time      `json:"created_at" gorm:"column:created_at"`
}

func (snapshot CandidateSnapshot) Validate() error {
	if snapshot.ID == "" || snapshot.SolutionID == "" || snapshot.TaskID == "" || snapshot.ContentHash == "" {
		return errors.New("candidate snapshot id, solution_id, task_id, and content_hash are required")
	}
	return nil
}

func (plan BenchmarkPlan) Validate() error {
	if plan.ID == "" || plan.Name == "" || plan.Version == "" || plan.TaskID == "" ||
		plan.TaskVersion == "" || plan.DatasetVersionID == "" {
		return errors.New("benchmark plan id, name, version, task_id, task_version, and dataset_version_id are required")
	}
	if len(plan.CandidateSolutionIDs) == 0 && len(plan.SolutionRevisions) == 0 {
		return errors.New("benchmark plan requires at least one candidate solution")
	}
	if len(plan.SolutionRevisions) > 0 {
		for index, solution := range plan.SolutionRevisions {
			if err := solution.Validate(); err != nil {
				return fmt.Errorf("solution_revisions[%d]: %w", index, err)
			}
		}
	}
	if len(plan.EvaluationBindings) > 0 {
		for index, binding := range plan.EvaluationBindings {
			if err := binding.Validate(); err != nil {
				return fmt.Errorf("evaluation_bindings[%d]: %w", index, err)
			}
		}
		if plan.PlanSnapshot.Task.ID != "" {
			if err := plan.PlanSnapshot.Validate(); err != nil {
				return fmt.Errorf("plan_snapshot: %w", err)
			}
		}
	}
	if plan.Repetitions < 1 {
		return errors.New("benchmark plan repetitions must be at least 1")
	}
	if plan.ExecutionPolicy.Concurrency < 0 ||
		plan.ExecutionPolicy.RequestTimeoutMS < 0 ||
		plan.ExecutionPolicy.RetryLimit < 0 ||
		plan.ExecutionPolicy.RateLimitPerSecond < 0 ||
		plan.ExecutionPolicy.WarmupCount < 0 ||
		plan.ExecutionPolicy.CaseLimit < 0 {
		return errors.New("benchmark plan execution policy values must not be negative")
	}
	if err := plan.DecisionPolicy.Validate(); err != nil {
		return err
	}
	if plan.JudgePolicy != nil {
		if err := plan.JudgePolicy.Validate(); err != nil {
			return err
		}
	}
	return nil
}

func (policy DecisionPolicy) Validate() error {
	if policy.Version != "" && policy.Version != DecisionPolicyVersion {
		return fmt.Errorf("unsupported decision policy version %q", policy.Version)
	}
	if policy.MinimumSampleCount < 0 {
		return errors.New("decision policy minimum_sample_count must not be negative")
	}
	for _, constraint := range policy.HardConstraints {
		if strings.TrimSpace(constraint.Metric) == "" {
			return errors.New("decision constraint metric is required")
		}
		switch constraint.Direction {
		case MetricDirectionHigher, MetricDirectionLower, MetricDirectionTarget:
		default:
			return fmt.Errorf("unsupported decision constraint direction %q", constraint.Direction)
		}
		if constraint.MinimumSamples < 0 {
			return errors.New("decision constraint minimum_samples must not be negative")
		}
	}
	for _, objective := range policy.Objectives {
		if strings.TrimSpace(objective.Metric) == "" {
			return errors.New("decision objective metric is required")
		}
		switch objective.Direction {
		case MetricDirectionHigher, MetricDirectionLower:
		default:
			return fmt.Errorf("unsupported decision objective direction %q", objective.Direction)
		}
		if objective.Weight < 0 {
			return errors.New("decision objective weight must not be negative")
		}
	}
	return nil
}

func (rubric Rubric) Validate() error {
	if rubric.ID == "" || rubric.Name == "" || rubric.Version == "" || rubric.TaskID == "" {
		return errors.New("rubric id, name, version, and task_id are required")
	}
	if len(rubric.Dimensions) == 0 {
		return errors.New("rubric requires at least one dimension")
	}
	if strings.TrimSpace(rubric.PromptTemplate) == "" {
		return errors.New("rubric prompt_template is required")
	}
	for _, dimension := range rubric.Dimensions {
		if strings.TrimSpace(dimension.Key) == "" || strings.TrimSpace(dimension.Description) == "" {
			return errors.New("rubric dimensions require key and description")
		}
		if dimension.ScaleMax <= dimension.ScaleMin {
			return fmt.Errorf("rubric dimension %q scale_max must be greater than scale_min", dimension.Key)
		}
		if dimension.Weight < 0 {
			return fmt.Errorf("rubric dimension %q weight must not be negative", dimension.Key)
		}
	}
	return nil
}

func (policy JudgePolicy) Validate() error {
	policy = policy.Normalized()
	if policy.Version != "" && policy.Version != JudgePolicyVersion {
		return fmt.Errorf("unsupported judge policy version %q", policy.Version)
	}
	if policy.RubricID == "" {
		return errors.New("judge policy rubric_id is required")
	}
	switch policy.Mode {
	case "pointwise", "pairwise":
	default:
		return fmt.Errorf("unsupported judge mode %q", policy.Mode)
	}
	if len(policy.EffectiveJudgeSolutionIDs()) == 0 {
		return errors.New("judge policy requires at least one judge solution")
	}
	if policy.Mode == "pairwise" && len(policy.CandidateRunIDs) != 2 {
		return errors.New("pairwise judge policy requires exactly two candidate run identifiers")
	}
	if policy.Samples < 0 || policy.MaxCases < 0 {
		return errors.New("judge policy samples and max_cases must not be negative")
	}
	if policy.ConsensusThreshold < 0 || policy.ConsensusThreshold > 1 {
		return errors.New("judge policy consensus_threshold must be between 0 and 1")
	}
	return nil
}

func (policy JudgePolicy) Normalized() JudgePolicy {
	if policy.Version == "" {
		policy.Version = JudgePolicyVersion
	}
	judgeSolutionIDs := append([]string(nil), policy.JudgeSolutionIDs...)
	if policy.JudgeSolutionID != "" {
		judgeSolutionIDs = append(judgeSolutionIDs, policy.JudgeSolutionID)
	}
	policy.JudgeSolutionIDs = sortedUniqueStrings(judgeSolutionIDs)
	policy.JudgeSolutionID = ""
	policy.CandidateRunIDs = sortedUniqueStrings(policy.CandidateRunIDs)
	return policy
}

func sortedUniqueStrings(values []string) []string {
	if len(values) == 0 {
		return values
	}
	sorted := append([]string(nil), values...)
	sort.Strings(sorted)
	unique := sorted[:0]
	for _, value := range sorted {
		if value != "" && (len(unique) == 0 || unique[len(unique)-1] != value) {
			unique = append(unique, value)
		}
	}
	return unique
}
func (policy JudgePolicy) EffectiveJudgeSolutionIDs() []string {
	result := append([]string(nil), policy.JudgeSolutionIDs...)
	if policy.JudgeSolutionID != "" {
		result = append(result, policy.JudgeSolutionID)
	}
	return sortedUniqueStrings(result)
}

func (policy ExecutionPolicy) Normalized() ExecutionPolicy {
	if policy.Version == "" {
		policy.Version = ExecutionPolicyVersion
	}
	if policy.Concurrency <= 0 {
		policy.Concurrency = 4
	}
	return policy
}

func (schedule RegressionSchedule) Validate() error {
	if schedule.ID == "" || schedule.PlanID == "" || schedule.Name == "" {
		return errors.New("regression schedule id, plan_id, and name are required")
	}
	switch schedule.Cadence {
	case "hourly", "daily", "weekly":
	default:
		return fmt.Errorf("unsupported regression schedule cadence %q", schedule.Cadence)
	}
	if schedule.Timezone == "" {
		return errors.New("regression schedule timezone is required")
	}
	if _, err := time.LoadLocation(schedule.Timezone); err != nil {
		return fmt.Errorf("invalid regression schedule timezone: %w", err)
	}
	if schedule.NextRunAt.IsZero() {
		return errors.New("regression schedule next_run_at is required")
	}
	switch schedule.NotificationPolicy {
	case "never", "failures", "regressions", "always":
	default:
		return fmt.Errorf("unsupported regression notification policy %q", schedule.NotificationPolicy)
	}
	if schedule.IdempotencyWindowSeconds <= 0 {
		return errors.New("regression schedule idempotency_window_seconds must be positive")
	}
	return nil
}
