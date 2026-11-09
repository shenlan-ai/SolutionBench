package resource

import (
	"context"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

func filterTemplates[T any](ctx context.Context, repository store.Repository, items []T, reference func(T) model.ResourceRef) ([]T, error) {
	deletions, err := repository.ListResourceDeletions(ctx)
	if err != nil {
		return nil, err
	}
	deleted := make(map[string]bool, len(deletions))
	for _, item := range deletions {
		deleted[(model.ResourceRef{Kind: item.Kind, ID: item.ResourceID, Version: item.Version}).Key()] = true
	}
	active := make([]T, 0, len(items))
	for _, item := range items {
		if !deleted[reference(item).Key()] {
			active = append(active, item)
		}
	}
	return active, nil
}

func FilterSolutionTemplates(ctx context.Context, repository store.Repository, items []model.SolutionTemplate) ([]model.SolutionTemplate, error) {
	return filterTemplates(ctx, repository, items, func(item model.SolutionTemplate) model.ResourceRef {
		return model.ResourceRef{Kind: "solution-templates", ID: item.ID, Version: item.Version}
	})
}

func FilterEvaluationTemplates(ctx context.Context, repository store.Repository, items []model.EvaluationTemplate) ([]model.EvaluationTemplate, error) {
	return filterTemplates(ctx, repository, items, func(item model.EvaluationTemplate) model.ResourceRef {
		return model.ResourceRef{Kind: "evaluation-templates", ID: item.ID, Version: item.Version}
	})
}
