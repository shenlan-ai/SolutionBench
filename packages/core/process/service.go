package process

import (
	"context"
	"errors"
	"fmt"
	"sort"
	"strings"
	"time"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/mapping"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/resource"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

type Service struct {
	Repository store.Repository
}

func NewService(repository store.Repository) *Service {
	return &Service{Repository: resource.GuardRepository(repository)}
}

func (service *Service) ListSolutionTemplates(
	ctx context.Context,
	provider model.ProviderType,
) ([]model.SolutionTemplate, error) {
	items, err := service.Repository.ListSolutionTemplates(ctx, provider)
	if err != nil {
		return nil, err
	}
	return items, nil
}

func (service *Service) GetSolutionTemplate(
	ctx context.Context,
	id string,
	version string,
) (model.SolutionTemplate, error) {
	if template, ok := builtinSolutionTemplate(id, version); ok {
		if hash, hashErr := template.ComputeHash(); hashErr == nil {
			template.ContentHash = hash
		}
		return template, nil
	}
	return service.Repository.GetSolutionTemplate(ctx, id, version)
}

func (service *Service) CreateSolutionTemplate(
	ctx context.Context,
	template model.SolutionTemplate,
) (model.SolutionTemplate, error) {
	template.ID = strings.TrimSpace(template.ID)
	if template.ID == "" {
		template.ID = common.NewKebabID("template")
	}
	if _, reserved := builtinSolutionTemplate(template.ID, template.Version); reserved {
		return model.SolutionTemplate{}, errors.New("built-in solution template IDs and versions are reserved")
	}
	template.Source = model.TemplateSourceUser
	var err error
	template, err = template.ForAuthoring()
	if err != nil {
		return model.SolutionTemplate{}, err
	}
	if err := template.ValidateForAuthoring(); err != nil {
		return model.SolutionTemplate{}, err
	}
	return service.Repository.CreateSolutionTemplate(ctx, template)
}

func (service *Service) InstantiateSolution(
	ctx context.Context,
	templateID string,
	templateVersion string,
	taskID string,
	taskVersion string,
	parameters map[string]any,
	now time.Time,
) (model.Solution, error) {
	template, err := service.GetSolutionTemplate(ctx, templateID, templateVersion)
	if err != nil {
		return model.Solution{}, err
	}
	task, err := service.Repository.GetTask(ctx, taskID)
	if err != nil {
		return model.Solution{}, err
	}
	if taskVersion != "" && taskVersion != task.Version {
		return model.Solution{}, fmt.Errorf("task revision mismatch: requested %s, available %s", taskVersion, task.Version)
	}
	solution, err := service.InstantiateSolutionPreview(template, task, parameters, now)
	if err != nil {
		return model.Solution{}, err
	}
	if solution.ID == "" {
		solution.ID = common.NewID("solution")
	}
	return service.Repository.CreateSolution(ctx, solution)
}

func (service *Service) InstantiateSolutionPreview(
	template model.SolutionTemplate,
	task model.Task,
	parameters map[string]any,
	now time.Time,
) (model.Solution, error) {
	solution, err := template.Resolve(parameters, task, now)
	if err != nil {
		return model.Solution{}, err
	}
	if _, err := mapping.Compile(solution.Manifest.Mapping); err != nil {
		return model.Solution{}, fmt.Errorf("invalid solution mapping: %w", err)
	}
	return solution, nil
}

func (service *Service) ListEvaluationTemplates(
	ctx context.Context,
	methodKind model.EvaluationMethodKind,
) ([]model.EvaluationTemplate, error) {
	items, err := service.Repository.ListEvaluationTemplates(ctx, methodKind)
	if err != nil {
		return nil, err
	}
	return items, nil
}

func (service *Service) GetEvaluationTemplate(
	ctx context.Context,
	id string,
	version string,
) (model.EvaluationTemplate, error) {
	if template, ok := builtinEvaluationTemplate(id, version); ok {
		if hash, hashErr := template.ComputeHash(); hashErr == nil {
			template.ContentHash = hash
		}
		return template, nil
	}
	return service.Repository.GetEvaluationTemplate(ctx, id, version)
}

func (service *Service) CreateEvaluationTemplate(
	ctx context.Context,
	template model.EvaluationTemplate,
) (model.EvaluationTemplate, error) {
	template.ID = strings.TrimSpace(template.ID)
	if template.ID == "" {
		template.ID = common.NewKebabID("eval-template")
	}
	if _, reserved := builtinEvaluationTemplate(template.ID, template.Version); reserved {
		return model.EvaluationTemplate{}, errors.New("built-in evaluation template IDs and versions are reserved")
	}
	template.Source = model.TemplateSourceUser
	return service.Repository.CreateEvaluationTemplate(ctx, template)
}

func (service *Service) ResolveEvaluationBinding(
	ctx context.Context,
	binding model.EvaluationBinding,
) (model.ResolvedEvaluationBinding, error) {
	template, err := service.GetEvaluationTemplate(ctx, binding.TemplateID, binding.TemplateVersion)
	if err != nil {
		return model.ResolvedEvaluationBinding{}, err
	}
	return template.ResolveBinding(binding)
}

func (service *Service) BuildPlanSnapshot(
	ctx context.Context,
	plan model.BenchmarkPlan,
) (model.PlanSnapshot, error) {
	if plan.TaskID == "" || plan.TaskVersion == "" || plan.DatasetVersionID == "" {
		return model.PlanSnapshot{}, errors.New("plan task and dataset references are required")
	}
	if len(plan.SolutionRevisions) == 0 {
		return model.PlanSnapshot{}, errors.New("plan requires solution_revisions")
	}
	if len(plan.EvaluationBindings) == 0 {
		return model.PlanSnapshot{}, errors.New("plan requires evaluation_bindings")
	}
	datasetVersion, err := service.Repository.GetDatasetVersion(ctx, plan.DatasetVersionID)
	if err != nil {
		return model.PlanSnapshot{}, fmt.Errorf("load plan dataset version %q: %w", plan.DatasetVersionID, err)
	}
	if datasetVersion.Status != model.DatasetVersionActive {
		return model.PlanSnapshot{}, errors.New("plan requires an active dataset version")
	}
	cases, err := service.Repository.ListCases(ctx, plan.DatasetVersionID)
	if err != nil {
		return model.PlanSnapshot{}, fmt.Errorf("load plan dataset cases: %w", err)
	}
	for _, reference := range plan.SolutionRevisions {
		solution, err := service.Repository.GetSolution(ctx, reference.SolutionID)
		if err != nil {
			return model.PlanSnapshot{}, fmt.Errorf("load plan solution %s: %w", reference.SolutionID, err)
		}
		if solution.TaskID != plan.TaskID || solution.TaskVersion != plan.TaskVersion || solution.Version != reference.Version {
			return model.PlanSnapshot{}, fmt.Errorf("solution %s@%s is incompatible with the plan task revision", reference.SolutionID, reference.Version)
		}
		if solution.LegacyPublicModel {
			return model.PlanSnapshot{}, fmt.Errorf("solution %s@%s uses the legacy public model and must be recreated from a SolutionTemplate", reference.SolutionID, reference.Version)
		}
	}
	evaluations := make([]model.ResolvedEvaluationBinding, 0, len(plan.EvaluationBindings))
	for _, binding := range plan.EvaluationBindings {
		resolved, err := service.ResolveEvaluationBinding(ctx, binding)
		if err != nil {
			return model.PlanSnapshot{}, fmt.Errorf("evaluation binding %q: %w", binding.Name, err)
		}
		hasFormulas := false
		paths := []string{}
		seenPaths := map[string]bool{}
		for _, metric := range resolved.Metrics {
			if metric.Calculation != nil {
				hasFormulas = true
				for _, path := range metric.Calculation.Bindings {
					if strings.HasPrefix(path, "answer.") {
						referencePath := "reference_output." + strings.TrimPrefix(path, "answer.")
						if !seenPaths[referencePath] {
							paths = append(paths, referencePath)
							seenPaths[referencePath] = true
						}
					}
				}
			}
		}
		if hasFormulas {
			sort.Strings(paths)
			resolved.RequiredRefPaths = paths
			if len(paths) == 0 {
				resolved.ReferencePolicy = model.ReferencePolicyNone
			}
		}
		if err := applyReferenceCoverage(&resolved, cases); err != nil {
			return model.PlanSnapshot{}, fmt.Errorf("evaluation binding %q: %w", binding.Name, err)
		}
		evaluations = append(evaluations, resolved)
	}
	task, err := service.Repository.GetTask(ctx, plan.TaskID)
	if err != nil {
		return model.PlanSnapshot{}, err
	}
	if task.Version != plan.TaskVersion {
		return model.PlanSnapshot{}, errors.New("task version does not match")
	}
	if err := ValidateMetricSources(task, evaluations); err != nil {
		return model.PlanSnapshot{}, err
	}
	snapshot := model.PlanSnapshot{
		Version:          model.PlanSnapshotVersion,
		Task:             model.TaskRevisionRef{ID: plan.TaskID, Version: plan.TaskVersion},
		DatasetVersionID: plan.DatasetVersionID,
		Solutions:        append([]model.SolutionRevisionRef(nil), plan.SolutionRevisions...),
		Evaluations:      evaluations,
		Repetitions:      plan.Repetitions,
		RandomSeed:       plan.RandomSeed,
		Slices:           append([]model.SliceSelector(nil), plan.Slices...),
		ExecutionPolicy:  plan.ExecutionPolicy.Normalized(),
	}
	if err := snapshot.Validate(); err != nil {
		return model.PlanSnapshot{}, err
	}
	hash, err := snapshot.ComputeHash()
	if err != nil {
		return model.PlanSnapshot{}, err
	}
	snapshot.ConfigurationHash = hash
	return snapshot, nil
}

func applyReferenceCoverage(binding *model.ResolvedEvaluationBinding, cases []model.Case) error {
	binding.ReferenceCoverage.Required = binding.ReferencePolicy == model.ReferencePolicyRequired
	if binding.ReferencePolicy == model.ReferencePolicyNone {
		binding.ReferenceCoverage.EligibleCases = len(cases)
		return nil
	}
	if len(binding.RequiredRefPaths) == 0 {
		if binding.ReferencePolicy == model.ReferencePolicyRequired {
			return errors.New("reference_policy=required but the template declares no required reference paths")
		}
		binding.ReferenceCoverage.EligibleCases = len(cases)
		return nil
	}
	missing := 0
	for _, item := range cases {
		if !hasReferencePaths(item.ReferenceOutput, binding.RequiredRefPaths) {
			missing++
		}
	}
	binding.ReferenceCoverage.EligibleCases = len(cases) - missing
	binding.ReferenceCoverage.MissingCases = missing
	if binding.ReferencePolicy == model.ReferencePolicyRequired && missing > 0 {
		return fmt.Errorf("%d selected cases are missing required reference paths %v", missing, binding.RequiredRefPaths)
	}
	return nil
}

func hasReferencePaths(output map[string]any, paths []string) bool {
	for _, path := range paths {
		if !hasReferencePath(output, path) {
			return false
		}
	}
	return true
}

func hasReferencePath(output map[string]any, path string) bool {
	path = strings.TrimSpace(path)
	path = strings.TrimPrefix(path, "$.")
	path = strings.TrimPrefix(path, "case.")
	path = strings.TrimPrefix(path, "reference_output.")
	if path == "" {
		return false
	}
	var current any = output
	for _, segment := range strings.Split(path, ".") {
		object, ok := current.(map[string]any)
		if !ok {
			return false
		}
		current, ok = object[segment]
		if !ok || current == nil {
			return false
		}
	}
	return true
}

func (service *Service) LegacyMigration(kind string) string {
	switch strings.TrimSpace(strings.ToLower(kind)) {
	case "provider":
		return "Provider is now an internal SolutionTemplate implementation detail; use /api/v1/solution-templates"
	case "stage-kit":
		return "Stage Kit was replaced by SolutionTemplate, EvaluationTemplate, and example projects"
	case "rubric":
		return "Rubric configuration is now part of an EvaluationTemplate with method_kind=llm-judge"
	case "template":
		return "Generic templates were replaced by typed /api/v1/solution-templates and /api/v1/evaluation-templates"
	default:
		return "the requested concept is not part of the public workflow"
	}
}

func builtinSolutionTemplate(id string, version string) (model.SolutionTemplate, bool) {
	for _, template := range BuiltinSolutionTemplateRevisions() {
		if template.ID == id && (version == "" || template.Version == version) {
			return template, true
		}
	}
	return model.SolutionTemplate{}, false
}

func builtinEvaluationTemplate(id string, version string) (model.EvaluationTemplate, bool) {
	for _, template := range BuiltinEvaluationTemplates() {
		if template.ID == id && (version == "" || template.Version == version) {
			return template, true
		}
	}
	return model.EvaluationTemplate{}, false
}
