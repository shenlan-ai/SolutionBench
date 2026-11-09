package stagekits

import (
	"encoding/json"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

const (
	APIVersion = "solutionbench/stage-kit/v1"
)

type ParameterType string

const (
	ParameterString     ParameterType = "string"
	ParameterStringList ParameterType = "string-list"
	ParameterBoolean    ParameterType = "boolean"
	ParameterObject     ParameterType = "object"
	ParameterJSONSchema ParameterType = "json-schema"
)

type Parameter struct {
	Name        string        `json:"name"`
	Description string        `json:"description"`
	Type        ParameterType `json:"type"`
	Required    bool          `json:"required"`
	Default     any           `json:"default,omitempty"`
	MinItems    int           `json:"min_items,omitempty"`
}

type MetricRequirement struct {
	Name        string   `json:"name"`
	Metric      string   `json:"metric"`
	Version     string   `json:"version,omitempty"`
	Required    bool     `json:"required"`
	Direction   string   `json:"direction"`
	Threshold   *float64 `json:"threshold,omitempty"`
	Target      *float64 `json:"target,omitempty"`
	Unit        string   `json:"unit,omitempty"`
	Description string   `json:"description"`
}

type FailureClass struct {
	Code            string `json:"code"`
	Class           string `json:"class"`
	Description     string `json:"description"`
	Retryable       bool   `json:"retryable"`
	Recoverable     bool   `json:"recoverable"`
	CountsAsFailure bool   `json:"counts_as_failure"`
	Severity        string `json:"severity"`
}

type RubricTemplate struct {
	Name           string                  `json:"name"`
	Description    string                  `json:"description"`
	Dimensions     []model.RubricDimension `json:"dimensions"`
	PromptTemplate string                  `json:"prompt_template"`
	OutputSchema   map[string]any          `json:"output_schema"`
}

type BudgetPolicy struct {
	Currency                    string  `json:"currency"`
	MaxCostUSD                  float64 `json:"max_cost_usd,omitempty"`
	MaxCostPerSuccessfulCaseUSD float64 `json:"max_cost_per_successful_case_usd,omitempty"`
	P95LatencyMS                float64 `json:"p95_latency_ms,omitempty"`
	MinSuccessRate              float64 `json:"min_success_rate,omitempty"`
	MaxFailureRate              float64 `json:"max_failure_rate,omitempty"`
}

type Kit struct {
	APIVersion        string                `json:"api_version"`
	ID                string                `json:"id"`
	Version           string                `json:"version"`
	Name              string                `json:"name"`
	Description       string                `json:"description"`
	TaskKind          model.TaskKind        `json:"task_kind"`
	Parameters        []Parameter           `json:"parameters"`
	InputSchema       map[string]any        `json:"input_schema"`
	OutputSchema      map[string]any        `json:"output_schema"`
	ReferenceSchema   map[string]any        `json:"reference_schema"`
	RequiredMetrics   []MetricRequirement   `json:"required_metrics"`
	OptionalMetrics   []MetricRequirement   `json:"optional_metrics"`
	FailureClasses    []FailureClass        `json:"failure_classes"`
	Rubric            RubricTemplate        `json:"rubric"`
	Budget            BudgetPolicy          `json:"budget"`
	DefaultEvaluators []model.EvaluatorSpec `json:"default_evaluators"`
	DecisionPolicy    model.DecisionPolicy  `json:"decision_policy"`
	ReviewPolicy      map[string]any        `json:"review_policy"`
	GatePolicy        map[string]any        `json:"gate_policy"`
	Assumptions       []string              `json:"assumptions"`
}

type Info struct {
	ID          string         `json:"id"`
	Version     string         `json:"version"`
	Name        string         `json:"name"`
	Description string         `json:"description"`
	TaskKind    model.TaskKind `json:"task_kind"`
	Parameters  []Parameter    `json:"parameters"`
}

type InstantiateRequest struct {
	TaskID               string         `json:"task_id"`
	TaskName             string         `json:"task_name"`
	TaskVersion          string         `json:"task_version"`
	RubricName           string         `json:"rubric_name"`
	RubricVersion        string         `json:"rubric_version"`
	PlanName             string         `json:"plan_name"`
	PlanVersion          string         `json:"plan_version"`
	DatasetVersionID     string         `json:"dataset_version_id"`
	CandidateSolutionIDs []string       `json:"candidate_solution_ids"`
	Parameters           map[string]any `json:"parameters"`
	InstantiatedAt       time.Time      `json:"instantiated_at"`
}

type Instantiation struct {
	Kit            Kit                  `json:"kit"`
	ParameterHash  string               `json:"parameter_hash"`
	Task           model.Task           `json:"task"`
	TaskDocument   json.RawMessage      `json:"task_document"`
	Rubric         model.Rubric         `json:"rubric"`
	Plan           model.BenchmarkPlan  `json:"plan"`
	Provenance     model.StageKitSource `json:"provenance"`
	GeneratedFiles map[string]string    `json:"generated_files"`
}

func (kit Kit) Info() Info {
	return Info{
		ID:          kit.ID,
		Version:     kit.Version,
		Name:        kit.Name,
		Description: kit.Description,
		TaskKind:    kit.TaskKind,
		Parameters:  append([]Parameter(nil), kit.Parameters...),
	}
}
