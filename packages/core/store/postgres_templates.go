package store

import (
	"context"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func (repository *PostgresRepository) CreateSolutionTemplate(
	ctx context.Context,
	template model.SolutionTemplate,
) (model.SolutionTemplate, error) {
	if err := template.Validate(); err != nil {
		return model.SolutionTemplate{}, err
	}
	if template.Source == "" {
		template.Source = model.TemplateSourceUser
	}
	if template.Parameters == nil {
		template.Parameters = []model.TemplateParameter{}
	}
	hash, err := template.ComputeHash()
	if err != nil {
		return model.SolutionTemplate{}, err
	}
	template.ContentHash = hash
	err = repository.db.WithContext(ctx).Create(&template).Error
	return template, translateError(err)
}

func (repository *PostgresRepository) GetSolutionTemplate(
	ctx context.Context,
	id string,
	version string,
) (model.SolutionTemplate, error) {
	var template model.SolutionTemplate
	query := repository.db.WithContext(ctx).Where("id = ?", id)
	if version != "" {
		query = query.Where("version = ?", version)
	}
	err := query.Order("created_at DESC, version DESC").First(&template).Error
	return template, translateError(err)
}

func (repository *PostgresRepository) ListSolutionTemplates(
	ctx context.Context,
	provider model.ProviderType,
) ([]model.SolutionTemplate, error) {
	var templates []model.SolutionTemplate
	query := activeResourceQuery(repository.db.WithContext(ctx).Model(&model.SolutionTemplate{}), "solution-templates", "solution_templates", true)
	if provider != "" {
		query = query.Where("manifest ->> 'provider' = ?", provider)
	}
	err := query.Order("id ASC, version ASC").Find(&templates).Error
	return templates, translateError(err)
}

func (repository *PostgresRepository) CreateEvaluationTemplate(
	ctx context.Context,
	template model.EvaluationTemplate,
) (model.EvaluationTemplate, error) {
	if err := template.Validate(); err != nil {
		return model.EvaluationTemplate{}, err
	}
	if template.Source == "" {
		template.Source = model.TemplateSourceUser
	}
	if template.Parameters == nil {
		template.Parameters = []model.TemplateParameter{}
	}
	if template.RequiredInputPaths == nil {
		template.RequiredInputPaths = []string{}
	}
	if template.RequiredRefPaths == nil {
		template.RequiredRefPaths = []string{}
	}
	if template.Metrics == nil {
		template.Metrics = []model.EvaluationMetricDefinition{}
	}
	hash, err := template.ComputeHash()
	if err != nil {
		return model.EvaluationTemplate{}, err
	}
	template.ContentHash = hash
	err = repository.db.WithContext(ctx).Create(&template).Error
	return template, translateError(err)
}

func (repository *PostgresRepository) GetEvaluationTemplate(
	ctx context.Context,
	id string,
	version string,
) (model.EvaluationTemplate, error) {
	var template model.EvaluationTemplate
	query := repository.db.WithContext(ctx).Where("id = ?", id)
	if version != "" {
		query = query.Where("version = ?", version)
	}
	err := query.Order("created_at DESC, version DESC").First(&template).Error
	return template, translateError(err)
}

func (repository *PostgresRepository) ListEvaluationTemplates(
	ctx context.Context,
	methodKind model.EvaluationMethodKind,
) ([]model.EvaluationTemplate, error) {
	var templates []model.EvaluationTemplate
	query := activeResourceQuery(repository.db.WithContext(ctx).Model(&model.EvaluationTemplate{}), "evaluation-templates", "evaluation_templates", true)
	if methodKind != "" {
		query = query.Where("method_kind = ?", methodKind)
	}
	err := query.Order("id ASC, version ASC").Find(&templates).Error
	return templates, translateError(err)
}
