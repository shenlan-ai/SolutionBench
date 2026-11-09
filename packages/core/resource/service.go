package resource

import (
	"context"
	"errors"
	"fmt"
	"sort"
	"time"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

var (
	ErrDeleted              = errors.New("evaluation resource has been deleted")
	ErrStalePreview         = errors.New("deletion impact changed; review a new preview")
	ErrConfirmationRequired = errors.New("explicit deletion confirmation and fingerprint are required")
)

type Service struct {
	Repository         store.Repository
	BuiltinSolutions   []model.SolutionTemplate
	BuiltinEvaluations []model.EvaluationTemplate
}

func DeletedReferences(ctx context.Context, repository store.Repository, refs []model.ResourceRef) ([]model.ResourceRef, error) {
	deletions, err := repository.ListResourceDeletions(ctx)
	if err != nil {
		return nil, err
	}
	deleted := make(map[string]bool, len(deletions))
	for _, item := range deletions {
		deleted[(model.ResourceRef{Kind: item.Kind, ID: item.ResourceID, Version: item.Version}).Key()] = true
	}
	blockers := []model.ResourceRef{}
	seen := map[string]bool{}
	for _, ref := range refs {
		if ref.ID == "" {
			continue
		}
		ref, err = ref.Normalize()
		if err != nil {
			return nil, err
		}
		if deleted[ref.Key()] && !seen[ref.Key()] {
			blockers = append(blockers, ref)
			seen[ref.Key()] = true
		}
	}
	sort.Slice(blockers, func(i, j int) bool { return blockers[i].Key() < blockers[j].Key() })
	return blockers, nil
}

func RequireActive(ctx context.Context, repository store.Repository, refs ...model.ResourceRef) error {
	blockers, err := DeletedReferences(ctx, repository, refs)
	if err != nil {
		return err
	}
	if len(blockers) > 0 {
		return fmt.Errorf("%w: %s/%s", ErrDeleted, blockers[0].Kind, blockers[0].ID)
	}
	return nil
}

func SolutionReferences(solution model.Solution) []model.ResourceRef {
	refs := []model.ResourceRef{{Kind: "solutions", ID: solution.ID}, {Kind: "tasks", ID: solution.TaskID}}
	if solution.SolutionTemplateID != "" {
		refs = append(refs, model.ResourceRef{Kind: "solution-templates", ID: solution.SolutionTemplateID, Version: solution.SolutionTemplateVer})
	}
	return refs
}

func PlanReferences(ctx context.Context, repository store.Repository, plan model.BenchmarkPlan) (map[model.ResourceRef]string, error) {
	refs := map[model.ResourceRef]string{}
	add := func(ref model.ResourceRef, reason string) {
		if ref.ID != "" {
			refs[ref] = reason
		}
	}
	add(model.ResourceRef{Kind: "plans", ID: plan.ID}, "plan")
	add(model.ResourceRef{Kind: "tasks", ID: plan.TaskID}, "task")
	add(model.ResourceRef{Kind: "tasks", ID: plan.PlanSnapshot.Task.ID}, "task")
	for _, versionID := range []string{plan.DatasetVersionID, plan.PlanSnapshot.DatasetVersionID} {
		if versionID == "" {
			continue
		}
		version, err := repository.GetDatasetVersion(ctx, versionID)
		if err != nil {
			return nil, err
		}
		add(model.ResourceRef{Kind: "datasets", ID: version.DatasetID}, "dataset_version")
	}
	solutions := map[string]bool{}
	for _, id := range plan.CandidateSolutionIDs {
		solutions[id] = true
	}
	for _, ref := range append(append([]model.SolutionRevisionRef{}, plan.SolutionRevisions...), plan.PlanSnapshot.Solutions...) {
		solutions[ref.SolutionID] = true
	}
	for id := range solutions {
		if id == "" {
			continue
		}
		solution, err := repository.GetSolution(ctx, id)
		if err != nil {
			return nil, err
		}
		for _, ref := range SolutionReferences(solution) {
			reason := "solution"
			if ref.Kind == "solution-templates" {
				reason = "solution_template"
			}
			if ref.Kind == "tasks" {
				reason = "task"
			}
			add(ref, reason)
		}
	}
	for _, binding := range plan.EvaluationBindings {
		add(model.ResourceRef{Kind: "evaluation-templates", ID: binding.TemplateID, Version: binding.TemplateVersion}, "evaluation_template")
	}
	for _, binding := range plan.PlanSnapshot.Evaluations {
		add(model.ResourceRef{Kind: "evaluation-templates", ID: binding.TemplateID, Version: binding.TemplateVersion}, "evaluation_template")
	}
	return refs, nil
}

func Availability(ctx context.Context, repository store.Repository, plan model.BenchmarkPlan) (model.PlanAvailability, error) {
	refs, err := PlanReferences(ctx, repository, plan)
	if err != nil {
		return model.PlanAvailability{}, err
	}
	list := make([]model.ResourceRef, 0, len(refs))
	for ref := range refs {
		list = append(list, ref)
	}
	blockers, err := DeletedReferences(ctx, repository, list)
	return model.PlanAvailability{Executable: len(blockers) == 0, Blockers: blockers}, err
}

func (service Service) target(ctx context.Context, ref model.ResourceRef) (name, version, hash string, err error) {
	var value any
	switch ref.Kind {
	case "datasets":
		var item model.Dataset
		item, err = service.Repository.GetDataset(ctx, ref.ID)
		name, value = item.Name, item
	case "tasks":
		var item model.Task
		item, err = service.Repository.GetTask(ctx, ref.ID)
		name, version, value = item.Name, item.Version, item
	case "solutions":
		var item model.Solution
		item, err = service.Repository.GetSolution(ctx, ref.ID)
		name, version, value = item.Name, item.Version, item
	case "plans":
		var item model.BenchmarkPlan
		item, err = service.Repository.GetBenchmarkPlan(ctx, ref.ID)
		name, version, value = item.Name, item.Version, item
	case "solution-templates":
		var item model.SolutionTemplate
		item, err = service.Repository.GetSolutionTemplate(ctx, ref.ID, ref.Version)
		if errors.Is(err, store.ErrNotFound) {
			for _, builtin := range service.BuiltinSolutions {
				if builtin.ID == ref.ID && builtin.Version == ref.Version {
					item, err = builtin, nil
					break
				}
			}
		}
		name, version, value = item.Name, item.Version, item
	case "evaluation-templates":
		var item model.EvaluationTemplate
		item, err = service.Repository.GetEvaluationTemplate(ctx, ref.ID, ref.Version)
		if errors.Is(err, store.ErrNotFound) {
			for _, builtin := range service.BuiltinEvaluations {
				if builtin.ID == ref.ID && builtin.Version == ref.Version {
					item, err = builtin, nil
					break
				}
			}
		}
		name, version, value = item.Name, item.Version, item
	}
	if err == nil {
		hash, err = common.HashJSON(value)
	}
	return
}

func (service Service) Preview(ctx context.Context, ref model.ResourceRef) (model.ResourceDeletionPlan, error) {
	ref, err := ref.Normalize()
	if err != nil {
		return model.ResourceDeletionPlan{}, err
	}
	if err = RequireActive(ctx, service.Repository, ref); err != nil {
		return model.ResourceDeletionPlan{}, err
	}
	name, version, hash, err := service.target(ctx, ref)
	if err != nil {
		return model.ResourceDeletionPlan{}, err
	}
	preview := model.ResourceDeletionPlan{Resource: ref, Name: name, Version: version, TargetHash: hash, AffectedPlans: []model.AffectedPlan{}}
	plans, err := service.Repository.ListBenchmarkPlans(ctx)
	if err != nil {
		return preview, err
	}
	planIDs := map[string]bool{}
	for _, plan := range plans {
		refs, refErr := PlanReferences(ctx, service.Repository, plan)
		if refErr != nil {
			return preview, refErr
		}
		if reason, matches := refs[ref]; matches {
			planHash, hashErr := common.HashJSON(plan)
			if hashErr != nil {
				return preview, hashErr
			}
			preview.AffectedPlans = append(preview.AffectedPlans, model.AffectedPlan{ID: plan.ID, Name: plan.Name, Version: plan.Version, ConfigurationHash: planHash, Reasons: []string{reason}})
			planIDs[plan.ID] = true
		}
	}
	sort.Slice(preview.AffectedPlans, func(i, j int) bool { return preview.AffectedPlans[i].ID < preview.AffectedPlans[j].ID })
	preview.AffectedPlanCount = len(preview.AffectedPlans)
	runs, err := service.Repository.ListRuns(ctx)
	if err != nil {
		return preview, err
	}
	for _, run := range runs {
		matches := planIDs[run.PlanID] || (ref.Kind == "plans" && run.PlanID == ref.ID)
		if !matches {
			refs, refErr := RunReferences(ctx, service.Repository, run)
			if refErr != nil {
				return preview, refErr
			}
			for _, runRef := range refs {
				if runRef == ref {
					matches = true
					break
				}
			}
		}
		if matches {
			preview.HistoricalRunCount++
			if !model.IsTerminalRunStatus(run.Status) {
				preview.ActiveRunCount++
			}
		}
	}
	preview.Fingerprint, err = common.HashJSON(preview)
	return preview, err
}

func RunReferences(ctx context.Context, repository store.Repository, run model.Run) ([]model.ResourceRef, error) {
	refs := []model.ResourceRef{{Kind: "tasks", ID: run.TaskID}, {Kind: "solutions", ID: run.SolutionID}}
	if run.PlanID != "" {
		refs = append(refs, model.ResourceRef{Kind: "plans", ID: run.PlanID})
	}
	if run.DatasetVersionID != "" {
		version, err := repository.GetDatasetVersion(ctx, run.DatasetVersionID)
		if err != nil {
			return nil, err
		}
		refs = append(refs, model.ResourceRef{Kind: "datasets", ID: version.DatasetID})
	}
	if run.SolutionID != "" {
		solution, err := repository.GetSolution(ctx, run.SolutionID)
		if err != nil {
			return nil, err
		}
		refs = append(refs, SolutionReferences(solution)...)
	}
	if run.PlanID != "" {
		plan, err := repository.GetBenchmarkPlan(ctx, run.PlanID)
		if err != nil {
			return nil, err
		}
		planRefs, err := PlanReferences(ctx, repository, plan)
		if err != nil {
			return nil, err
		}
		for ref := range planRefs {
			refs = append(refs, ref)
		}
	}
	return refs, nil
}

func (service Service) Apply(ctx context.Context, request model.ResourceDeletionRequest, clientType, correlationID string, now time.Time) (model.ResourceDeletion, error) {
	// Match PostgreSQL timestamp precision so the first response equals a persisted retry.
	now = now.UTC().Truncate(time.Microsecond)
	ref, err := request.Resource.Normalize()
	if err != nil {
		return model.ResourceDeletion{}, err
	}
	if !request.Confirmed || request.Fingerprint == "" {
		return model.ResourceDeletion{}, ErrConfirmationRequired
	}
	var result model.ResourceDeletion
	err = service.Repository.WithResourceLifecycle(ctx, func(repository store.Repository) error {
		items, listErr := repository.ListResourceDeletions(ctx)
		if listErr != nil {
			return listErr
		}
		for _, item := range items {
			if item.Kind == ref.Kind && item.ResourceID == ref.ID && item.Version == ref.Version {
				if item.Fingerprint != request.Fingerprint {
					return ErrStalePreview
				}
				result = item
				return nil
			}
		}
		current := service
		current.Repository = repository
		preview, previewErr := current.Preview(ctx, ref)
		if previewErr != nil {
			return previewErr
		}
		if preview.Fingerprint != request.Fingerprint {
			return ErrStalePreview
		}
		result = model.ResourceDeletion{Kind: ref.Kind, ResourceID: ref.ID, Version: ref.Version, Fingerprint: request.Fingerprint, DeletedAt: now}
		return repository.CommitResourceDeletion(ctx, result, model.AuditEvent{ClientType: clientType, CorrelationID: correlationID,
			Operation: "resource.delete", ResourceType: ref.Kind, ResourceID: ref.ID, Outcome: "succeeded", CreatedAt: now,
			Details: map[string]any{"version": ref.Version, "fingerprint": request.Fingerprint, "affected_plans": preview.AffectedPlans, "history_preserved": true}})
	})
	return result, err
}
