package server

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	processpkg "github.com/shenlan-ai/SolutionBench/packages/core/process"
	"github.com/shenlan-ai/SolutionBench/packages/core/resource"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

type solutionTemplateInstantiateRequest struct {
	TaskID      string         `json:"task_id"`
	TaskVersion string         `json:"task_version"`
	Parameters  map[string]any `json:"parameters"`
}

type solutionFromTemplateRequest struct {
	TemplateID      string         `json:"template_id"`
	TemplateVersion string         `json:"template_version"`
	TaskID          string         `json:"task_id"`
	TaskVersion     string         `json:"task_version"`
	Parameters      map[string]any `json:"parameters"`
}

type solutionTemplateCreateRequest struct {
	model.SolutionTemplate
	RemovedKind json.RawMessage `json:"kind"`
}

func (app *App) legacyConcept(concept string) gin.HandlerFunc {
	return func(context *gin.Context) {
		app.writeError(
			context,
			http.StatusGone,
			"migration_required",
			app.Process.LegacyMigration(concept),
			gin.H{"concept": concept},
		)
	}
}

func (app *App) listSolutionTemplates(context *gin.Context) {
	provider := model.ProviderType(strings.TrimSpace(context.Query("provider")))
	items, err := app.Process.ListSolutionTemplates(context, provider)
	if err != nil {
		mapStoreError(context, app, err, "solution templates")
		return
	}
	items = append(items, builtinSolutionTemplates(provider)...)
	items, err = resource.FilterSolutionTemplates(context, app.Repository, items)
	if err != nil {
		mapStoreError(context, app, err, "resource lifecycle")
		return
	}
	context.JSON(http.StatusOK, gin.H{"items": items})
}

func (app *App) createSolutionTemplate(context *gin.Context) {
	var request solutionTemplateCreateRequest
	if !app.bindJSON(context, &request) {
		return
	}
	if len(request.RemovedKind) > 0 {
		app.writeError(
			context,
			http.StatusBadRequest,
			"migration_required",
			"SolutionTemplate top-level kind has been removed; use manifest.provider",
			gin.H{"field": "kind"},
		)
		return
	}
	template := request.SolutionTemplate
	if template.CreatedAt.IsZero() {
		template.CreatedAt = time.Now().UTC()
	}
	created, err := app.Process.CreateSolutionTemplate(context, template)
	if err != nil {
		if errors.Is(err, store.ErrConflict) || errors.Is(err, resource.ErrDeleted) {
			mapStoreError(context, app, err, "solution template")
			return
		}
		app.writeError(context, http.StatusBadRequest, "invalid_solution_template", err.Error(), nil)
		return
	}
	context.JSON(http.StatusCreated, created)
}

func (app *App) getSolutionTemplate(context *gin.Context) {
	template, err := app.Process.GetSolutionTemplate(
		context,
		context.Param("templateId"),
		context.Query("version"),
	)
	if err != nil {
		mapStoreError(context, app, err, "solution template")
		return
	}
	if !app.requireActiveResource(context, model.ResourceRef{Kind: "solution-templates", ID: template.ID, Version: template.Version}) {
		return
	}
	context.JSON(http.StatusOK, template)
}

func (app *App) instantiateSolutionTemplate(context *gin.Context) {
	var request solutionTemplateInstantiateRequest
	if !app.bindJSON(context, &request) {
		return
	}
	created, err := app.Process.InstantiateSolution(
		context,
		context.Param("templateId"),
		context.Query("version"),
		request.TaskID,
		request.TaskVersion,
		request.Parameters,
		time.Now().UTC(),
	)
	if err != nil {
		if errors.Is(err, resource.ErrDeleted) {
			mapStoreError(context, app, err, "solution instance")
			return
		}
		app.writeError(context, http.StatusBadRequest, "invalid_solution_instance", err.Error(), nil)
		return
	}
	context.JSON(http.StatusCreated, created)
}

func (app *App) createSolutionFromTemplate(context *gin.Context) {
	var request solutionFromTemplateRequest
	if !app.bindJSON(context, &request) {
		return
	}
	created, err := app.Process.InstantiateSolution(
		context,
		request.TemplateID,
		request.TemplateVersion,
		request.TaskID,
		request.TaskVersion,
		request.Parameters,
		time.Now().UTC(),
	)
	if err != nil {
		if errors.Is(err, resource.ErrDeleted) {
			mapStoreError(context, app, err, "solution instance")
			return
		}
		app.writeError(context, http.StatusBadRequest, "invalid_solution_instance", err.Error(), nil)
		return
	}
	context.JSON(http.StatusCreated, created)
}

func (app *App) listEvaluationTemplates(context *gin.Context) {
	methodKind := model.EvaluationMethodKind(strings.TrimSpace(context.Query("method_kind")))
	items, err := app.Process.ListEvaluationTemplates(context, methodKind)
	if err != nil {
		mapStoreError(context, app, err, "evaluation templates")
		return
	}
	items = append(items, builtinEvaluationTemplates()...)
	items, err = resource.FilterEvaluationTemplates(context, app.Repository, items)
	if err != nil {
		mapStoreError(context, app, err, "resource lifecycle")
		return
	}
	context.JSON(http.StatusOK, gin.H{"items": items})
}

func (app *App) createEvaluationTemplate(context *gin.Context) {
	var template model.EvaluationTemplate
	if !app.bindJSON(context, &template) {
		return
	}
	if template.CreatedAt.IsZero() {
		template.CreatedAt = time.Now().UTC()
	}
	created, err := app.Process.CreateEvaluationTemplate(context, template)
	if err != nil {
		if errors.Is(err, store.ErrConflict) || errors.Is(err, resource.ErrDeleted) {
			mapStoreError(context, app, err, "evaluation template")
			return
		}
		app.writeError(context, http.StatusBadRequest, "invalid_evaluation_template", err.Error(), nil)
		return
	}
	context.JSON(http.StatusCreated, created)
}

func (app *App) getEvaluationTemplate(context *gin.Context) {
	template, err := app.Process.GetEvaluationTemplate(
		context,
		context.Param("templateId"),
		context.Query("version"),
	)
	if err != nil {
		mapStoreError(context, app, err, "evaluation template")
		return
	}
	if !app.requireActiveResource(context, model.ResourceRef{Kind: "evaluation-templates", ID: template.ID, Version: template.Version}) {
		return
	}
	context.JSON(http.StatusOK, template)
}

func builtinSolutionTemplates(provider model.ProviderType) []model.SolutionTemplate {
	items := processpkg.BuiltinSolutionTemplates()
	if provider != "" {
		filtered := make([]model.SolutionTemplate, 0, len(items))
		for _, item := range items {
			if item.Manifest.Provider == provider {
				filtered = append(filtered, item)
			}
		}
		items = filtered
	}
	for index := range items {
		hash, err := items[index].ComputeHash()
		if err == nil {
			items[index].ContentHash = hash
		}
	}
	return items
}

func builtinEvaluationTemplates() []model.EvaluationTemplate {
	items := processpkg.BuiltinEvaluationTemplates()
	for index := range items {
		hash, err := items[index].ComputeHash()
		if err == nil {
			items[index].ContentHash = hash
		}
	}
	return items
}
