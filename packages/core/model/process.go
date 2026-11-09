package model

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"reflect"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/formula"
)

const (
	SolutionTemplateVersion   = "solution-template/v1"
	EvaluationTemplateVersion = "evaluation-template/v1"
	EvaluationBindingVersion  = "evaluation-binding/v1"
	PlanSnapshotVersion       = "benchmark-plan-snapshot/v1"
)

type TaskRevisionRef struct {
	ID      string `json:"id" yaml:"id"`
	Version string `json:"version" yaml:"version"`
}

func (reference TaskRevisionRef) Validate() error {
	if strings.TrimSpace(reference.ID) == "" || strings.TrimSpace(reference.Version) == "" {
		return errors.New("task revision id and version are required")
	}
	return nil
}

type SolutionTemplate struct {
	ID           string              `json:"id" yaml:"id" gorm:"column:id;primaryKey"`
	Version      string              `json:"version" yaml:"version" gorm:"column:version;primaryKey"`
	Name         string              `json:"name" yaml:"name" gorm:"column:name"`
	Description  string              `json:"description" yaml:"description" gorm:"column:description"`
	Parameters   []TemplateParameter `json:"parameters,omitempty" yaml:"parameters,omitempty" gorm:"column:parameters;type:jsonb;serializer:json"`
	Manifest     SolutionManifest    `json:"manifest" yaml:"manifest" gorm:"column:manifest;type:jsonb;serializer:json"`
	Source       TemplateSource      `json:"source" yaml:"source" gorm:"column:source"`
	ContentHash  string              `json:"content_hash" yaml:"content_hash" gorm:"column:content_hash"`
	CreatedAt    time.Time           `json:"created_at" yaml:"created_at" gorm:"column:created_at"`
	LegacySource string              `json:"legacy_source,omitempty" yaml:"legacy_source,omitempty" gorm:"column:legacy_source"`
}

func (template SolutionTemplate) Validate() error {
	if strings.TrimSpace(template.ID) == "" || strings.TrimSpace(template.Version) == "" || strings.TrimSpace(template.Name) == "" {
		return errors.New("solution template id, version, and name are required")
	}
	if template.Source != "" && template.Source != TemplateSourceBuiltin && template.Source != TemplateSourceUser {
		return fmt.Errorf("unsupported solution template source %q", template.Source)
	}
	if err := validateTemplateParameters(template.Parameters); err != nil {
		return err
	}
	if err := template.Manifest.ValidateForCreation(); err != nil {
		return fmt.Errorf("invalid solution template manifest: %w", err)
	}
	if template.ContentHash == "" {
		hash, err := template.ComputeHash()
		if err != nil {
			return err
		}
		if hash == "" {
			return errors.New("solution template content hash is required")
		}
	}
	return nil
}

func (template SolutionTemplate) ComputeHash() (string, error) {
	copyTemplate := template
	copyTemplate.ContentHash = ""
	copyTemplate.CreatedAt = time.Time{}
	return canonicalHash(copyTemplate)
}

// ForAuthoring adds the common instance parameter without changing a published definition.
func (template SolutionTemplate) ForAuthoring() (SolutionTemplate, error) {
	if err := validateTemplateParameters(template.Parameters); err != nil {
		return SolutionTemplate{}, err
	}
	parameters := []TemplateParameter{{
		Name: "name", Description: "Solution instance name", Type: TemplateParameterString, Required: true,
	}}
	for _, parameter := range template.Parameters {
		if parameter.Name == "name" {
			if parameter.Type != TemplateParameterString {
				return SolutionTemplate{}, errors.New("solution instance parameter name must have type string")
			}
			continue
		}
		parameters = append(parameters, parameter)
	}
	template.Parameters = parameters
	template.Manifest.Name = "{{name}}"
	return template, nil
}

func (template SolutionTemplate) Resolve(parameters map[string]any, task Task, now time.Time) (Solution, error) {
	if err := template.Validate(); err != nil {
		return Solution{}, err
	}
	template, err := template.ForAuthoring()
	if err != nil {
		return Solution{}, err
	}
	if err := task.ValidateContract(); err != nil {
		return Solution{}, err
	}
	resolvedParameters, err := resolveTemplateParameters(template.Parameters, parameters)
	if err != nil {
		return Solution{}, err
	}
	encodedManifest, err := json.Marshal(template.Manifest)
	if err != nil {
		return Solution{}, fmt.Errorf("marshal solution template manifest: %w", err)
	}
	var manifestValue any
	if err := json.Unmarshal(encodedManifest, &manifestValue); err != nil {
		return Solution{}, fmt.Errorf("decode solution template manifest: %w", err)
	}
	manifestValue, err = resolveTemplateValue(manifestValue, resolvedParameters)
	if err != nil {
		return Solution{}, err
	}
	manifest, err := decodeResolvedManifest(manifestValue)
	if err != nil {
		return Solution{}, err
	}
	manifest.Task.ID = task.ID
	manifest.Task.Version = task.Version
	manifest.Task.Kind = string(task.Kind)
	if rawField, exists := resolvedParameters["output_field"]; exists {
		field, ok := rawField.(string)
		if !ok || strings.TrimSpace(field) == "" {
			return Solution{}, errors.New("parameter output_field must be a non-empty string")
		}
		if expression, exists := manifest.Mapping.Output["output"]; exists {
			delete(manifest.Mapping.Output, "output")
			manifest.Mapping.Output[field] = expression
		}
	}
	if rawMapping, exists := resolvedParameters["output_mapping"]; exists {
		object, ok := rawMapping.(map[string]any)
		if !ok {
			return Solution{}, errors.New("parameter output_mapping must be an object")
		}
		if len(object) > 0 {
			manifest.Mapping.Output = object
		}
	}
	if rawNetwork, exists := resolvedParameters["allow_network"]; exists {
		allowNetwork, networkErr := stringListValue(rawNetwork)
		if networkErr != nil {
			return Solution{}, fmt.Errorf("parameter allow_network: %w", networkErr)
		}
		manifest.Runtime.AllowNetwork = allowNetwork
	}
	if rawTimeout, exists := resolvedParameters["timeout_seconds"]; exists {
		timeout, timeoutErr := integerValue(rawTimeout)
		if timeoutErr != nil {
			return Solution{}, fmt.Errorf("parameter timeout_seconds: %w", timeoutErr)
		}
		manifest.Runtime.TimeoutSeconds = timeout
	}
	if rawMemory, exists := resolvedParameters["memory_mb"]; exists {
		memory, memoryErr := integerValue(rawMemory)
		if memoryErr != nil {
			return Solution{}, fmt.Errorf("parameter memory_mb: %w", memoryErr)
		}
		manifest.Runtime.MemoryMB = memory
	}
	if rawCPUs, exists := resolvedParameters["cpus"]; exists {
		cpus, cpusErr := numberValue(rawCPUs)
		if cpusErr != nil {
			return Solution{}, fmt.Errorf("parameter cpus: %w", cpusErr)
		}
		manifest.Runtime.CPUs = cpus
	}
	for _, name := range []string{"headers", "query", "request_body"} {
		rawObject, exists := resolvedParameters[name]
		if !exists {
			continue
		}
		object, ok := rawObject.(map[string]any)
		if !ok {
			return Solution{}, fmt.Errorf("parameter %s must be an object", name)
		}
		if len(object) == 0 {
			continue
		}
		if manifest.Config == nil {
			manifest.Config = map[string]any{}
		}
		manifest.Config[name] = object
	}
	if rawRetries, exists := resolvedParameters["max_retries"]; exists {
		retries, retriesErr := integerValue(rawRetries)
		if retriesErr != nil {
			return Solution{}, fmt.Errorf("parameter max_retries: %w", retriesErr)
		}
		if retries < 0 {
			return Solution{}, errors.New("parameter max_retries must be non-negative")
		}
		if manifest.Config == nil {
			manifest.Config = map[string]any{}
		}
		manifest.Config["max_retries"] = retries
	}
	if rawDependencies, exists := resolvedParameters["dependencies"]; exists {
		dependencies, dependenciesErr := stringListValue(rawDependencies)
		if dependenciesErr != nil {
			return Solution{}, fmt.Errorf("parameter dependencies: %w", dependenciesErr)
		}
		manifest.Dependencies = dependencies
	}
	if manifest.Name == "" {
		manifest.Name = template.Name
	}
	if manifest.Version == "" {
		manifest.Version = template.Version
	}
	if err := manifest.ValidateForCreation(); err != nil {
		return Solution{}, err
	}
	parameterHash, err := canonicalHash(resolvedParameters)
	if err != nil {
		return Solution{}, err
	}
	configurationHash, err := canonicalHash(manifest)
	if err != nil {
		return Solution{}, err
	}
	if now.IsZero() {
		now = time.Now().UTC()
	}
	return Solution{
		Name:                manifest.Name,
		Version:             manifest.Version,
		TaskID:              task.ID,
		TaskVersion:         task.Version,
		Provider:            manifest.Provider,
		Manifest:            manifest,
		SolutionTemplateID:  template.ID,
		SolutionTemplateVer: template.Version,
		ParameterHash:       parameterHash,
		ConfigurationHash:   configurationHash,
		TemplateContentHash: template.ContentHash,
		ResolvedParameters:  resolvedParameters,
		CreatedAt:           now,
		UpdatedAt:           now,
	}, nil
}

type EvaluationMethodKind string

const (
	EvaluationMethodDeterministic   EvaluationMethodKind = "deterministic"
	EvaluationMethodPerformanceCost EvaluationMethodKind = "performance-cost"
	EvaluationMethodLLMJudge        EvaluationMethodKind = "llm-judge"
	EvaluationMethodHumanReview     EvaluationMethodKind = "human-review"
	EvaluationMethodPythonPlugin    EvaluationMethodKind = "python-plugin"
)

type ReferencePolicy string

const (
	ReferencePolicyNone     ReferencePolicy = "none"
	ReferencePolicyOptional ReferencePolicy = "optional"
	ReferencePolicyRequired ReferencePolicy = "required"
)

type HumanReviewMode string

const (
	HumanReviewAcceptReject       HumanReviewMode = "accept-reject"
	HumanReviewRubricScore        HumanReviewMode = "rubric-score"
	HumanReviewLabelAnnotation    HumanReviewMode = "label-annotation"
	HumanReviewPairwisePreference HumanReviewMode = "pairwise-preference"
)

type HumanReviewVisibility string

const (
	HumanReviewInputOnly   HumanReviewVisibility = "input-only"
	HumanReviewBlindOutput HumanReviewVisibility = "blind-output"
	HumanReviewFullContext HumanReviewVisibility = "full-context"
)

type HumanReviewConfig struct {
	Mode                HumanReviewMode       `json:"review_mode" yaml:"review_mode"`
	ReviewersPerCase    int                   `json:"reviewers_per_case,omitempty" yaml:"reviewers_per_case,omitempty"`
	RequireAdjudication bool                  `json:"require_adjudication,omitempty" yaml:"require_adjudication,omitempty"`
	Visibility          HumanReviewVisibility `json:"visibility,omitempty" yaml:"visibility,omitempty"`
	OutputSchema        map[string]any        `json:"output_schema,omitempty" yaml:"output_schema,omitempty"`
	PublishMapping      map[string]string     `json:"publish_mapping,omitempty" yaml:"publish_mapping,omitempty"`
}

func (config HumanReviewConfig) Validate() error {
	switch config.Mode {
	case HumanReviewAcceptReject, HumanReviewRubricScore, HumanReviewLabelAnnotation, HumanReviewPairwisePreference:
	default:
		return fmt.Errorf("unsupported human review mode %q", config.Mode)
	}
	if config.ReviewersPerCase < 1 {
		return errors.New("human review reviewers_per_case must be at least 1")
	}
	switch config.Visibility {
	case "", HumanReviewInputOnly, HumanReviewBlindOutput, HumanReviewFullContext:
	default:
		return fmt.Errorf("unsupported human review visibility %q", config.Visibility)
	}
	if len(config.OutputSchema) == 0 {
		return errors.New("human review output_schema is required")
	}
	for field, path := range config.PublishMapping {
		if strings.TrimSpace(field) == "" || strings.TrimSpace(path) == "" {
			return errors.New("human review publish_mapping requires non-empty field and path")
		}
	}
	return nil
}

func (config HumanReviewConfig) Resolve(parameters map[string]any) (HumanReviewConfig, error) {
	resolved := config
	if value, exists := parameters["review_mode"]; exists {
		text, ok := value.(string)
		if !ok {
			return HumanReviewConfig{}, errors.New("review_mode must be a string")
		}
		resolved.Mode = HumanReviewMode(text)
	}
	if value, exists := parameters["reviewers_per_case"]; exists {
		number, ok := numericInt(value)
		if !ok {
			return HumanReviewConfig{}, errors.New("reviewers_per_case must be an integer")
		}
		resolved.ReviewersPerCase = number
	}
	if value, exists := parameters["require_adjudication"]; exists {
		flag, ok := value.(bool)
		if !ok {
			return HumanReviewConfig{}, errors.New("require_adjudication must be a boolean")
		}
		resolved.RequireAdjudication = flag
	}
	if value, exists := parameters["visibility"]; exists {
		text, ok := value.(string)
		if !ok {
			return HumanReviewConfig{}, errors.New("visibility must be a string")
		}
		resolved.Visibility = HumanReviewVisibility(text)
	}
	if value, exists := parameters["output_schema"]; exists {
		object, ok := value.(map[string]any)
		if !ok {
			return HumanReviewConfig{}, errors.New("output_schema must be an object")
		}
		resolved.OutputSchema = object
	}
	if value, exists := parameters["publish_mapping"]; exists {
		object, ok := value.(map[string]any)
		if !ok {
			return HumanReviewConfig{}, errors.New("publish_mapping must be an object")
		}
		mapping := make(map[string]string, len(object))
		for field, rawPath := range object {
			path, ok := rawPath.(string)
			if !ok {
				return HumanReviewConfig{}, fmt.Errorf("publish_mapping.%s must be a string", field)
			}
			mapping[field] = path
		}
		resolved.PublishMapping = mapping
	}
	if err := resolved.Validate(); err != nil {
		return HumanReviewConfig{}, err
	}
	return resolved, nil
}

type MetricCalculation = formula.Calculation

type EvaluationMetricDefinition struct {
	Calculation *MetricCalculation `json:"calculation,omitempty" yaml:"calculation,omitempty"`
	Name        string             `json:"name" yaml:"name"`
	Version     string             `json:"version" yaml:"version"`
	Description string             `json:"description,omitempty" yaml:"description,omitempty"`
	Direction   string             `json:"direction" yaml:"direction"`
	Unit        string             `json:"unit,omitempty" yaml:"unit,omitempty"`
	Scope       string             `json:"scope,omitempty" yaml:"scope,omitempty"`
	Aggregation string             `json:"aggregation,omitempty" yaml:"aggregation,omitempty"`
	Evaluator   *EvaluatorSpec     `json:"evaluator,omitempty" yaml:"evaluator,omitempty"`
}

func (definition EvaluationMetricDefinition) Validate() error {
	if definition.Calculation != nil {
		if err := definition.Calculation.Validate(); err != nil {
			return fmt.Errorf("calculation: %w", err)
		}
	}
	if strings.TrimSpace(definition.Name) == "" || strings.TrimSpace(definition.Version) == "" {
		return errors.New("evaluation metric name and version are required")
	}
	switch definition.Direction {
	case MetricDirectionHigher, MetricDirectionLower, MetricDirectionTarget:
	default:
		return fmt.Errorf("unsupported evaluation metric direction %q", definition.Direction)
	}
	switch definition.Scope {
	case "", "case", "aggregate", "slice":
	default:
		return fmt.Errorf("unsupported evaluation metric scope %q", definition.Scope)
	}
	switch definition.Aggregation {
	case "", "mean", "sum", "count", "rate", "percentile":
	default:
		return fmt.Errorf("unsupported evaluation metric aggregation %q", definition.Aggregation)
	}
	return nil
}

type PluginReference struct {
	ArtifactID       string   `json:"artifact_id" yaml:"artifact_id"`
	Entrypoint       string   `json:"entrypoint" yaml:"entrypoint"`
	Dependencies     []string `json:"dependencies,omitempty" yaml:"dependencies,omitempty"`
	RuntimeImage     string   `json:"runtime_image" yaml:"runtime_image"`
	NetworkAllowlist []string `json:"network_allowlist,omitempty" yaml:"network_allowlist,omitempty"`
	TimeoutSeconds   int      `json:"timeout_seconds,omitempty" yaml:"timeout_seconds,omitempty"`
	MemoryMB         int      `json:"memory_mb,omitempty" yaml:"memory_mb,omitempty"`
	CPUs             float64  `json:"cpus,omitempty" yaml:"cpus,omitempty"`
}

func (reference PluginReference) Validate() error {
	if strings.TrimSpace(reference.ArtifactID) == "" || strings.TrimSpace(reference.Entrypoint) == "" || strings.TrimSpace(reference.RuntimeImage) == "" {
		return errors.New("python metric plugin artifact_id, entrypoint, and runtime_image are required")
	}
	if reference.TimeoutSeconds < 0 || reference.MemoryMB < 0 || reference.CPUs < 0 {
		return errors.New("python metric plugin runtime limits must not be negative")
	}
	return nil
}

type EvaluationTemplate struct {
	ID                 string                       `json:"id" yaml:"id" gorm:"column:id;primaryKey"`
	Version            string                       `json:"version" yaml:"version" gorm:"column:version;primaryKey"`
	Name               string                       `json:"name" yaml:"name" gorm:"column:name"`
	Description        string                       `json:"description" yaml:"description" gorm:"column:description"`
	MethodKind         EvaluationMethodKind         `json:"method_kind" yaml:"method_kind" gorm:"column:method_kind"`
	ReferencePolicy    ReferencePolicy              `json:"reference_policy" yaml:"reference_policy" gorm:"column:reference_policy"`
	Parameters         []TemplateParameter          `json:"parameters,omitempty" yaml:"parameters,omitempty" gorm:"column:parameters;type:jsonb;serializer:json"`
	RequiredInputPaths []string                     `json:"required_input_paths,omitempty" yaml:"required_input_paths,omitempty" gorm:"column:required_input_paths;type:jsonb;serializer:json"`
	RequiredRefPaths   []string                     `json:"required_reference_paths,omitempty" yaml:"required_reference_paths,omitempty" gorm:"column:required_reference_paths;type:jsonb;serializer:json"`
	Metrics            []EvaluationMetricDefinition `json:"metrics" yaml:"metrics" gorm:"column:metrics;type:jsonb;serializer:json"`
	Plugin             *PluginReference             `json:"plugin,omitempty" yaml:"plugin,omitempty" gorm:"column:plugin;type:jsonb;serializer:json"`
	HumanReview        *HumanReviewConfig           `json:"human_review,omitempty" yaml:"human_review,omitempty" gorm:"column:human_review;type:jsonb;serializer:json"`
	Source             TemplateSource               `json:"source" yaml:"source" gorm:"column:source"`
	ContentHash        string                       `json:"content_hash" yaml:"content_hash" gorm:"column:content_hash"`
	CreatedAt          time.Time                    `json:"created_at" yaml:"created_at" gorm:"column:created_at"`
}

func (template EvaluationTemplate) Validate() error {
	if strings.TrimSpace(template.ID) == "" || strings.TrimSpace(template.Version) == "" || strings.TrimSpace(template.Name) == "" {
		return errors.New("evaluation template id, version, and name are required")
	}
	switch template.MethodKind {
	case EvaluationMethodDeterministic, EvaluationMethodPerformanceCost, EvaluationMethodLLMJudge,
		EvaluationMethodHumanReview, EvaluationMethodPythonPlugin:
	default:
		return fmt.Errorf("unsupported evaluation method kind %q", template.MethodKind)
	}
	policy := template.ReferencePolicy
	if policy == "" {
		policy = ReferencePolicyRequired
	}
	switch policy {
	case ReferencePolicyNone, ReferencePolicyOptional, ReferencePolicyRequired:
	default:
		return fmt.Errorf("unsupported reference_policy %q", policy)
	}
	if err := validateTemplateParameters(template.Parameters); err != nil {
		return err
	}
	if len(template.Metrics) == 0 {
		return errors.New("evaluation template requires at least one metric")
	}
	seen := map[string]struct{}{}
	for index, metric := range template.Metrics {
		if metric.Calculation != nil && metric.Calculation.Engine == formula.VariableEngine && len(metric.Calculation.Bindings) != 0 {
			return fmt.Errorf("metrics[%d]: template variables cannot contain runtime bindings", index)
		}
		if err := metric.Validate(); err != nil {
			return fmt.Errorf("metrics[%d]: %w", index, err)
		}
		key := metric.Name + "@" + metric.Version
		if _, exists := seen[key]; exists {
			return fmt.Errorf("evaluation metric %q is duplicated", key)
		}
		seen[key] = struct{}{}
	}
	if template.MethodKind == EvaluationMethodPythonPlugin {
		if template.Plugin == nil {
			return errors.New("python plugin evaluation requires plugin metadata")
		}
		if err := template.Plugin.Validate(); err != nil {
			return err
		}
	}
	if template.MethodKind != EvaluationMethodPythonPlugin && template.Plugin != nil {
		return errors.New("plugin metadata is only valid for python-plugin evaluation templates")
	}
	if template.MethodKind == EvaluationMethodHumanReview {
		if template.HumanReview == nil {
			return errors.New("human-review evaluation requires human_review configuration")
		}
		if err := template.HumanReview.Validate(); err != nil {
			return err
		}
	} else if template.HumanReview != nil {
		return errors.New("human_review configuration is only valid for human-review evaluation templates")
	}
	return nil
}

func (template EvaluationTemplate) ComputeHash() (string, error) {
	copyTemplate := template
	copyTemplate.ContentHash = ""
	copyTemplate.CreatedAt = time.Time{}
	return canonicalHash(copyTemplate)
}

type EvaluationMetricBinding struct {
	VariableBindings map[string]string  `json:"variable_bindings,omitempty" yaml:"variable_bindings,omitempty"`
	Enabled          *bool              `json:"enabled,omitempty" yaml:"enabled,omitempty"`
	Calculation      *MetricCalculation `json:"calculation,omitempty" yaml:"calculation,omitempty"`
	Name             string             `json:"name" yaml:"name"`
}

type EvaluationBinding struct {
	Version         string                    `json:"version,omitempty" yaml:"version,omitempty"`
	Name            string                    `json:"name" yaml:"name"`
	TemplateID      string                    `json:"template_id" yaml:"template_id"`
	TemplateVersion string                    `json:"template_version" yaml:"template_version"`
	Parameters      map[string]any            `json:"parameters,omitempty" yaml:"parameters,omitempty"`
	Metrics         []EvaluationMetricBinding `json:"metrics,omitempty" yaml:"metrics,omitempty"`
	Slices          []SliceSelector           `json:"slices,omitempty" yaml:"slices,omitempty"`
}

func (binding EvaluationBinding) Validate() error {
	if strings.TrimSpace(binding.Name) == "" || strings.TrimSpace(binding.TemplateID) == "" || strings.TrimSpace(binding.TemplateVersion) == "" {
		return errors.New("evaluation binding name, template_id, and template_version are required")
	}
	if binding.Version != "" && binding.Version != EvaluationBindingVersion {
		return fmt.Errorf("unsupported evaluation binding version %q", binding.Version)
	}
	for index := range binding.Metrics {
		metric := binding.Metrics[index]
		if strings.TrimSpace(metric.Name) == "" {
			return fmt.Errorf("evaluation binding metrics[%d].name is required", index)
		}
	}
	return nil
}

type ResolvedMetricDefinition struct {
	EvaluationMetricDefinition
	BindingName       string `json:"binding_name"`
	TemplateID        string `json:"template_id"`
	TemplateVersion   string `json:"template_version"`
	ResolvedDirection string `json:"resolved_direction"`
}

type ResolvedEvaluationBinding struct {
	Version           string                     `json:"version"`
	Name              string                     `json:"name"`
	TemplateID        string                     `json:"template_id"`
	TemplateVersion   string                     `json:"template_version"`
	MethodKind        EvaluationMethodKind       `json:"method_kind"`
	ReferencePolicy   ReferencePolicy            `json:"reference_policy"`
	Parameters        map[string]any             `json:"parameters,omitempty"`
	Metrics           []ResolvedMetricDefinition `json:"metrics"`
	Slices            []SliceSelector            `json:"slices,omitempty"`
	Plugin            *PluginReference           `json:"plugin,omitempty"`
	HumanReview       *HumanReviewConfig         `json:"human_review,omitempty"`
	ReferenceCoverage ReferenceCoverage          `json:"reference_coverage"`
	RequiredRefPaths  []string                   `json:"required_reference_paths,omitempty"`
}

type ReferenceCoverage struct {
	Required      bool `json:"required"`
	EligibleCases int  `json:"eligible_cases"`
	MissingCases  int  `json:"missing_cases"`
}

func (template EvaluationTemplate) ResolveBinding(binding EvaluationBinding) (ResolvedEvaluationBinding, error) {
	if err := template.Validate(); err != nil {
		return ResolvedEvaluationBinding{}, err
	}
	if err := binding.Validate(); err != nil {
		return ResolvedEvaluationBinding{}, err
	}
	if binding.TemplateID != template.ID || binding.TemplateVersion != template.Version {
		return ResolvedEvaluationBinding{}, fmt.Errorf(
			"evaluation binding references %s@%s but resolved template is %s@%s",
			binding.TemplateID,
			binding.TemplateVersion,
			template.ID,
			template.Version,
		)
	}
	parameters, err := resolveTemplateParameters(template.Parameters, binding.Parameters)
	if err != nil {
		return ResolvedEvaluationBinding{}, err
	}
	metricBindings := make(map[string]EvaluationMetricBinding, len(binding.Metrics))
	for _, metric := range binding.Metrics {
		if _, exists := metricBindings[metric.Name]; exists {
			return ResolvedEvaluationBinding{}, fmt.Errorf("duplicate metric binding %s", metric.Name)
		}
		found := false
		for _, definition := range template.Metrics {
			if definition.Name == metric.Name {
				found = true
			}
		}
		if !found {
			return ResolvedEvaluationBinding{}, fmt.Errorf("unknown metric %s", metric.Name)
		}
		metricBindings[metric.Name] = metric
	}
	resolved := ResolvedEvaluationBinding{
		Version:          EvaluationBindingVersion,
		Name:             binding.Name,
		TemplateID:       template.ID,
		TemplateVersion:  template.Version,
		MethodKind:       template.MethodKind,
		ReferencePolicy:  effectiveReferencePolicy(template),
		Parameters:       parameters,
		Slices:           append([]SliceSelector(nil), binding.Slices...),
		Plugin:           template.Plugin,
		RequiredRefPaths: append([]string(nil), template.RequiredRefPaths...),
	}
	if template.MethodKind == EvaluationMethodHumanReview {
		humanReview, resolveErr := template.HumanReview.Resolve(parameters)
		if resolveErr != nil {
			return ResolvedEvaluationBinding{}, resolveErr
		}
		resolved.HumanReview = &humanReview
	}
	for _, definition := range template.Metrics {
		metricBinding, hasBinding := metricBindings[definition.Name]
		if !hasBinding {
			metricBinding = EvaluationMetricBinding{Name: definition.Name}
		}
		if metricBinding.Enabled != nil && !*metricBinding.Enabled {
			continue
		}
		if definition.Calculation != nil && definition.Calculation.Engine == formula.VariableEngine && metricBinding.Calculation != nil {
			return ResolvedEvaluationBinding{}, fmt.Errorf("metric %s: formula belongs to template; configure variable_bindings", definition.Name)
		}
		if metricBinding.Calculation != nil {
			definition.Calculation = metricBinding.Calculation
		}
		if definition.Calculation != nil {
			calculation, bindErr := formula.Bind(*definition.Calculation, metricBinding.VariableBindings)
			if bindErr != nil {
				return ResolvedEvaluationBinding{}, fmt.Errorf("metric %s: %w", definition.Name, bindErr)
			}
			definition.Calculation = &calculation
		} else if len(metricBinding.VariableBindings) != 0 {
			return ResolvedEvaluationBinding{}, fmt.Errorf("metric %s has no formula variables", definition.Name)
		}
		if err := definition.Validate(); err != nil {
			return ResolvedEvaluationBinding{}, fmt.Errorf("metric %s: %w", definition.Name, err)
		}
		resolved.Metrics = append(resolved.Metrics, ResolvedMetricDefinition{
			EvaluationMetricDefinition: definition,
			BindingName:                binding.Name,
			TemplateID:                 template.ID,
			TemplateVersion:            template.Version,
			ResolvedDirection:          definition.Direction,
		})
	}
	if len(resolved.Metrics) == 0 {
		return ResolvedEvaluationBinding{}, errors.New("select at least one metric")
	}
	if template.MethodKind == EvaluationMethodDeterministic || template.MethodKind == EvaluationMethodPerformanceCost {
		selectionChanged := false
		hasFormula := false
		for _, metric := range binding.Metrics {
			selectionChanged = selectionChanged || metric.Enabled != nil
		}
		for _, metric := range resolved.Metrics {
			hasFormula = hasFormula || metric.Calculation != nil
		}
		if selectionChanged && !hasFormula {
			return ResolvedEvaluationBinding{}, errors.New("metric selection requires explicit calculations; select a formula template or configure all enabled metrics")
		}
	}
	return resolved, nil
}

func effectiveReferencePolicy(template EvaluationTemplate) ReferencePolicy {
	if template.ReferencePolicy != "" {
		return template.ReferencePolicy
	}
	if len(template.RequiredRefPaths) > 0 {
		return ReferencePolicyRequired
	}
	return ReferencePolicyNone
}

func numericInt(value any) (int, bool) {
	switch typed := value.(type) {
	case int:
		return typed, true
	case int32:
		return int(typed), true
	case int64:
		return int(typed), true
	case float64:
		if typed != float64(int(typed)) {
			return 0, false
		}
		return int(typed), true
	case json.Number:
		parsed, err := typed.Int64()
		return int(parsed), err == nil
	default:
		return 0, false
	}
}

type SolutionRevisionRef struct {
	SolutionID          string `json:"solution_id" yaml:"solution_id"`
	Version             string `json:"version" yaml:"version"`
	CandidateSnapshotID string `json:"candidate_snapshot_id,omitempty" yaml:"candidate_snapshot_id,omitempty"`
}

func (reference SolutionRevisionRef) Validate() error {
	if strings.TrimSpace(reference.SolutionID) == "" || strings.TrimSpace(reference.Version) == "" {
		return errors.New("solution revision solution_id and version are required")
	}
	return nil
}

type PlanSnapshot struct {
	Version           string                      `json:"version" yaml:"version"`
	Task              TaskRevisionRef             `json:"task" yaml:"task"`
	DatasetVersionID  string                      `json:"dataset_version_id" yaml:"dataset_version_id"`
	Solutions         []SolutionRevisionRef       `json:"solutions" yaml:"solutions"`
	Evaluations       []ResolvedEvaluationBinding `json:"evaluations" yaml:"evaluations"`
	Repetitions       int                         `json:"repetitions" yaml:"repetitions"`
	RandomSeed        int64                       `json:"random_seed" yaml:"random_seed"`
	Slices            []SliceSelector             `json:"slices,omitempty" yaml:"slices,omitempty"`
	ExecutionPolicy   ExecutionPolicy             `json:"execution_parameters" yaml:"execution_parameters"`
	ConfigurationHash string                      `json:"configuration_hash" yaml:"configuration_hash"`
}

func (snapshot PlanSnapshot) Validate() error {
	if snapshot.Version != "" && snapshot.Version != PlanSnapshotVersion {
		return fmt.Errorf("unsupported plan snapshot version %q", snapshot.Version)
	}
	if err := snapshot.Task.Validate(); err != nil {
		return err
	}
	if strings.TrimSpace(snapshot.DatasetVersionID) == "" {
		return errors.New("plan snapshot dataset_version_id is required")
	}
	if len(snapshot.Solutions) == 0 {
		return errors.New("plan snapshot requires at least one solution revision")
	}
	for index, solution := range snapshot.Solutions {
		if err := solution.Validate(); err != nil {
			return fmt.Errorf("solutions[%d]: %w", index, err)
		}
	}
	if len(snapshot.Evaluations) == 0 {
		return errors.New("plan snapshot requires at least one evaluation binding")
	}
	for index, evaluation := range snapshot.Evaluations {
		if evaluation.Name == "" || evaluation.TemplateID == "" || evaluation.TemplateVersion == "" {
			return fmt.Errorf("evaluations[%d] identity is incomplete", index)
		}
		if len(evaluation.Metrics) == 0 {
			return fmt.Errorf("evaluations[%d] requires at least one metric", index)
		}
	}
	if snapshot.Repetitions < 1 {
		return errors.New("plan snapshot repetitions must be at least 1")
	}
	return nil
}

func (snapshot PlanSnapshot) ComputeHash() (string, error) {
	copySnapshot := snapshot
	copySnapshot.ConfigurationHash = ""
	return canonicalHash(copySnapshot)
}

func (snapshot PlanSnapshot) MetricConfig() MetricConfig {
	config := MetricConfig{Version: MetricConfigVersion}
	for _, evaluation := range snapshot.Evaluations {
		for _, metric := range evaluation.Metrics {
			if metric.Evaluator == nil {
				continue
			}
			evaluator := *metric.Evaluator
			if evaluator.Name == "" {
				evaluator.Name = metric.Name
			}
			config.Evaluators = append(config.Evaluators, evaluator)
		}
	}
	return config
}

func (task Task) ValidateContract() error {
	if strings.TrimSpace(task.ID) == "" || strings.TrimSpace(task.Name) == "" || strings.TrimSpace(task.Version) == "" {
		return errors.New("task id, name, and version are required")
	}
	switch task.Kind {
	case TaskKindTextClassification:
		if len(task.Labels) < 2 {
			return errors.New("text classification tasks require at least two labels")
		}
	case TaskKindSingleStage, TaskKindOCR, TaskKindASR, TaskKindTTS:
	default:
		return fmt.Errorf("unsupported task kind %q", task.Kind)
	}
	return nil
}

func resolveTemplateParameters(
	definitions []TemplateParameter,
	provided map[string]any,
) (map[string]any, error) {
	resolved := make(map[string]any, len(definitions))
	for index, definition := range definitions {
		if strings.TrimSpace(definition.Name) == "" {
			return nil, fmt.Errorf("parameters[%d].name is required", index)
		}
		value, exists := provided[definition.Name]
		if !exists || value == nil {
			if definition.Required && definition.Default == nil {
				return nil, fmt.Errorf("required template parameter %q is missing", definition.Name)
			}
			value = definition.Default
		}
		if value == nil {
			continue
		}
		if err := validateTemplateParameterValue(definition, value); err != nil {
			return nil, fmt.Errorf("parameter %q: %w", definition.Name, err)
		}
		resolved[definition.Name] = value
	}
	for name := range provided {
		if _, exists := resolved[name]; exists {
			continue
		}
		return nil, fmt.Errorf("unknown template parameter %q", name)
	}
	return resolved, nil
}

func validateTemplateParameters(parameters []TemplateParameter) error {
	seen := map[string]struct{}{}
	for index, parameter := range parameters {
		if strings.TrimSpace(parameter.Name) == "" || strings.TrimSpace(parameter.Description) == "" {
			return fmt.Errorf("parameters[%d] require name and description", index)
		}
		if _, exists := seen[parameter.Name]; exists {
			return fmt.Errorf("template parameter %q is duplicated", parameter.Name)
		}
		seen[parameter.Name] = struct{}{}
		switch parameter.Type {
		case TemplateParameterString, TemplateParameterStringList, TemplateParameterBoolean,
			TemplateParameterObject, TemplateParameterInteger, TemplateParameterNumber:
		default:
			return fmt.Errorf("template parameter %q has unsupported type %q", parameter.Name, parameter.Type)
		}
	}
	return nil
}

func validateTemplateParameterValue(definition TemplateParameter, value any) error {
	switch definition.Type {
	case TemplateParameterString:
		text, ok := value.(string)
		if !ok {
			return fmt.Errorf("expected string")
		}
		if definition.Required && strings.TrimSpace(text) == "" {
			return fmt.Errorf("must not be empty")
		}
		if len(definition.Options) > 0 && !containsString(definition.Options, text) {
			return fmt.Errorf("value %q is not one of the allowed options", text)
		}
	case TemplateParameterStringList:
		values, ok := value.([]any)
		if !ok {
			if strings, stringOK := value.([]string); stringOK {
				values = make([]any, len(strings))
				for index := range strings {
					values[index] = strings[index]
				}
			} else {
				return fmt.Errorf("expected string list")
			}
		}
		if definition.MinItems > 0 && len(values) < definition.MinItems {
			return fmt.Errorf("requires at least %d items", definition.MinItems)
		}
		for _, item := range values {
			if _, ok := item.(string); !ok {
				return fmt.Errorf("contains a non-string item")
			}
		}
	case TemplateParameterBoolean:
		if _, ok := value.(bool); !ok {
			return fmt.Errorf("expected boolean")
		}
	case TemplateParameterObject:
		if _, ok := value.(map[string]any); !ok {
			return fmt.Errorf("expected object")
		}
	case TemplateParameterInteger:
		number, err := integerValue(value)
		if err != nil {
			return fmt.Errorf("expected integer")
		}
		return validateNumericRange(definition, float64(number))
	case TemplateParameterNumber:
		number, err := numberValue(value)
		if err != nil {
			return fmt.Errorf("expected number")
		}
		return validateNumericRange(definition, number)
	}
	return nil
}

func validateNumericRange(definition TemplateParameter, value float64) error {
	if definition.Minimum != nil && value < *definition.Minimum {
		return fmt.Errorf("must be greater than or equal to %s", formatRangeBound(*definition.Minimum))
	}
	if definition.Maximum != nil && value > *definition.Maximum {
		return fmt.Errorf("must be less than or equal to %s", formatRangeBound(*definition.Maximum))
	}
	return nil
}

func formatRangeBound(value float64) string {
	if value == math.Trunc(value) {
		return strconv.FormatInt(int64(value), 10)
	}
	return strconv.FormatFloat(value, 'g', -1, 64)
}

func resolveTemplateValue(value any, parameters map[string]any) (any, error) {
	switch typed := value.(type) {
	case string:
		if strings.HasPrefix(typed, "{{") && strings.HasSuffix(typed, "}}") && strings.Count(typed, "{{") == 1 {
			name := strings.TrimSpace(strings.TrimSuffix(strings.TrimPrefix(typed, "{{"), "}}"))
			resolved, exists := parameters[name]
			if !exists {
				return nil, fmt.Errorf("template references unknown parameter %q", name)
			}
			return resolved, nil
		}
		result := typed
		for name, parameter := range parameters {
			text, ok := parameter.(string)
			if !ok {
				continue
			}
			result = strings.ReplaceAll(result, "{{"+name+"}}", text)
			result = strings.ReplaceAll(result, "{{ "+name+" }}", text)
		}
		if strings.Contains(result, "{{") {
			return nil, fmt.Errorf("template contains an unresolved parameter")
		}
		return result, nil
	case map[string]any:
		result := make(map[string]any, len(typed))
		for key, item := range typed {
			resolved, err := resolveTemplateValue(item, parameters)
			if err != nil {
				return nil, fmt.Errorf("%s: %w", key, err)
			}
			result[key] = resolved
		}
		return result, nil
	case []any:
		result := make([]any, len(typed))
		for index, item := range typed {
			resolved, err := resolveTemplateValue(item, parameters)
			if err != nil {
				return nil, fmt.Errorf("[%d]: %w", index, err)
			}
			result[index] = resolved
		}
		return result, nil
	default:
		return value, nil
	}
}

func decodeResolvedManifest(value any) (SolutionManifest, error) {
	encoded, err := json.Marshal(value)
	if err != nil {
		return SolutionManifest{}, fmt.Errorf("marshal resolved manifest: %w", err)
	}
	var manifest SolutionManifest
	if err := json.Unmarshal(encoded, &manifest); err != nil {
		return SolutionManifest{}, fmt.Errorf("decode resolved manifest: %w", err)
	}
	return manifest, nil
}

func canonicalHash(value any) (string, error) {
	encoded, err := json.Marshal(value)
	if err != nil {
		return "", fmt.Errorf("marshal canonical value: %w", err)
	}
	sum := sha256.Sum256(encoded)
	return "sha256:" + hex.EncodeToString(sum[:]), nil
}

func containsString(values []string, target string) bool {
	for _, value := range values {
		if value == target {
			return true
		}
	}
	return false
}

func stringListValue(value any) ([]string, error) {
	switch typed := value.(type) {
	case []string:
		return append([]string(nil), typed...), nil
	case []any:
		result := make([]string, 0, len(typed))
		for index, item := range typed {
			text, ok := item.(string)
			if !ok {
				return nil, fmt.Errorf("item %d is not a string", index)
			}
			result = append(result, text)
		}
		return result, nil
	default:
		return nil, fmt.Errorf("expected a string list")
	}
}

func integerValue(value any) (int, error) {
	switch typed := value.(type) {
	case int:
		return typed, nil
	case int32:
		return int(typed), nil
	case int64:
		return int(typed), nil
	case float64:
		if typed != float64(int(typed)) {
			return 0, errors.New("must be an integer")
		}
		return int(typed), nil
	case json.Number:
		parsed, err := typed.Int64()
		if err != nil {
			return 0, errors.New("must be an integer")
		}
		return int(parsed), nil
	default:
		return 0, errors.New("must be an integer")
	}
}

func numberValue(value any) (float64, error) {
	switch typed := value.(type) {
	case int:
		return float64(typed), nil
	case int32:
		return float64(typed), nil
	case int64:
		return float64(typed), nil
	case float32:
		return float64(typed), nil
	case float64:
		return typed, nil
	case json.Number:
		parsed, err := typed.Float64()
		if err != nil {
			return 0, errors.New("must be a number")
		}
		return parsed, nil
	default:
		return 0, errors.New("must be a number")
	}
}

func NormalizeEvaluationTemplates(templates []EvaluationTemplate) {
	sort.Slice(templates, func(i, j int) bool {
		if templates[i].ID == templates[j].ID {
			return templates[i].Version < templates[j].Version
		}
		return templates[i].ID < templates[j].ID
	})
}

func CloneTemplateValue(value any) any {
	if value == nil {
		return nil
	}
	typed := reflect.ValueOf(value)
	if !typed.IsValid() {
		return nil
	}
	encoded, err := json.Marshal(value)
	if err != nil {
		return value
	}
	var cloned any
	if err := json.Unmarshal(encoded, &cloned); err != nil {
		return value
	}
	return cloned
}
