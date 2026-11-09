package server

import (
	"errors"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	processpkg "github.com/shenlan-ai/SolutionBench/packages/core/process"
	"github.com/shenlan-ai/SolutionBench/packages/core/resource"
)

func (app *App) resourceLifecycle() resource.Service {
	return resource.Service{Repository: app.Repository, BuiltinSolutions: processpkg.BuiltinSolutionTemplateRevisions(), BuiltinEvaluations: processpkg.BuiltinEvaluationTemplates()}
}

func (app *App) planResourceDeletion(context *gin.Context) {
	var request struct {
		Resource model.ResourceRef `json:"resource"`
	}
	if !app.bindJSON(context, &request) {
		return
	}
	ref, err := request.Resource.Normalize()
	if err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_deletion_resource", err.Error(), nil)
		return
	}
	preview, err := app.resourceLifecycle().Preview(context, ref)
	if err != nil {
		mapStoreError(context, app, err, "evaluation resource")
		return
	}
	context.JSON(http.StatusOK, preview)
}

func (app *App) applyResourceDeletion(context *gin.Context) {
	var request model.ResourceDeletionRequest
	if !app.bindJSON(context, &request) {
		return
	}
	if _, err := request.Resource.Normalize(); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_deletion_resource", err.Error(), nil)
		return
	}
	deletion, err := app.resourceLifecycle().Apply(context, request, context.GetString("client_type"), context.GetString("correlation_id"), time.Now().UTC())
	if err != nil {
		mapStoreError(context, app, err, "evaluation resource")
		return
	}
	context.JSON(http.StatusOK, deletion)
}

func (app *App) requireActiveResource(context *gin.Context, ref model.ResourceRef) bool {
	if err := resource.RequireActive(context, app.Repository, ref); err != nil {
		if errors.Is(err, resource.ErrDeleted) {
			app.writeError(context, http.StatusGone, "resource_deleted", err.Error(), nil)
		} else {
			mapStoreError(context, app, err, "resource lifecycle")
		}
		return false
	}
	return true
}

func (app *App) getPlanAvailability(context *gin.Context) {
	plan, err := app.Repository.GetBenchmarkPlan(context, context.Param("planId"))
	if err != nil {
		mapStoreError(context, app, err, "plan")
		return
	}
	availability, err := resource.Availability(context, app.Repository, plan)
	if err != nil {
		mapStoreError(context, app, err, "plan availability")
		return
	}
	context.JSON(http.StatusOK, availability)
}
