package store

import (
	"context"
	"sort"
	"strings"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func templateKey(id string, version string) string {
	return id + "@" + version
}

func (repository *MemoryRepository) CreateSolutionTemplate(
	_ context.Context,
	template model.SolutionTemplate,
) (model.SolutionTemplate, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if err := template.Validate(); err != nil {
		return model.SolutionTemplate{}, err
	}
	key := templateKey(template.ID, template.Version)
	if _, exists := repository.solutionTemplates[key]; exists {
		return model.SolutionTemplate{}, ErrConflict
	}
	if template.Source == "" {
		template.Source = model.TemplateSourceUser
	}
	hash, err := template.ComputeHash()
	if err != nil {
		return model.SolutionTemplate{}, err
	}
	template.ContentHash = hash
	repository.solutionTemplates[key] = template
	return template, nil
}

func (repository *MemoryRepository) GetSolutionTemplate(
	_ context.Context,
	id string,
	version string,
) (model.SolutionTemplate, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if version != "" {
		template, exists := repository.solutionTemplates[templateKey(id, version)]
		if !exists {
			return model.SolutionTemplate{}, ErrNotFound
		}
		return template, nil
	}
	var latest model.SolutionTemplate
	for _, template := range repository.solutionTemplates {
		if template.ID != id {
			continue
		}
		if latest.ID == "" || template.CreatedAt.After(latest.CreatedAt) || template.Version > latest.Version {
			latest = template
		}
	}
	if latest.ID == "" {
		return model.SolutionTemplate{}, ErrNotFound
	}
	return latest, nil
}

func (repository *MemoryRepository) ListSolutionTemplates(
	_ context.Context,
	provider model.ProviderType,
) ([]model.SolutionTemplate, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	result := make([]model.SolutionTemplate, 0, len(repository.solutionTemplates))
	for _, template := range repository.solutionTemplates {
		if repository.isResourceDeleted("solution-templates", template.ID, template.Version) {
			continue
		}
		if provider != "" && template.Manifest.Provider != provider {
			continue
		}
		result = append(result, template)
	}
	sort.Slice(result, func(i, j int) bool {
		if result[i].ID == result[j].ID {
			return result[i].Version < result[j].Version
		}
		return result[i].ID < result[j].ID
	})
	return result, nil
}

func (repository *MemoryRepository) CreateEvaluationTemplate(
	_ context.Context,
	template model.EvaluationTemplate,
) (model.EvaluationTemplate, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if err := template.Validate(); err != nil {
		return model.EvaluationTemplate{}, err
	}
	key := templateKey(template.ID, template.Version)
	if _, exists := repository.evaluationTemplates[key]; exists {
		return model.EvaluationTemplate{}, ErrConflict
	}
	if template.Source == "" {
		template.Source = model.TemplateSourceUser
	}
	hash, err := template.ComputeHash()
	if err != nil {
		return model.EvaluationTemplate{}, err
	}
	template.ContentHash = hash
	repository.evaluationTemplates[key] = template
	return template, nil
}

func (repository *MemoryRepository) GetEvaluationTemplate(
	_ context.Context,
	id string,
	version string,
) (model.EvaluationTemplate, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if version != "" {
		template, exists := repository.evaluationTemplates[templateKey(id, version)]
		if !exists {
			return model.EvaluationTemplate{}, ErrNotFound
		}
		return template, nil
	}
	var latest model.EvaluationTemplate
	for _, template := range repository.evaluationTemplates {
		if template.ID != id {
			continue
		}
		if latest.ID == "" || template.CreatedAt.After(latest.CreatedAt) || template.Version > latest.Version {
			latest = template
		}
	}
	if latest.ID == "" {
		return model.EvaluationTemplate{}, ErrNotFound
	}
	return latest, nil
}

func (repository *MemoryRepository) ListEvaluationTemplates(
	_ context.Context,
	methodKind model.EvaluationMethodKind,
) ([]model.EvaluationTemplate, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	result := make([]model.EvaluationTemplate, 0, len(repository.evaluationTemplates))
	for _, template := range repository.evaluationTemplates {
		if repository.isResourceDeleted("evaluation-templates", template.ID, template.Version) {
			continue
		}
		if methodKind != "" && template.MethodKind != methodKind {
			continue
		}
		result = append(result, template)
	}
	sort.Slice(result, func(i, j int) bool {
		if result[i].ID == result[j].ID {
			return result[i].Version < result[j].Version
		}
		return result[i].ID < result[j].ID
	})
	return result, nil
}

//nolint:unused
func normalizeTemplateID(value string) string {
	return strings.TrimSpace(strings.ToLower(value))
}
