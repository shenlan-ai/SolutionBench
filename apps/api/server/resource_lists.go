package server

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

func serveResourcePage[T any](context *gin.Context, app *App, list func(store.PageQuery) (store.Page[T], error)) {
	limit := 50
	var err error
	if value := context.Query("limit"); value != "" {
		limit, err = strconv.Atoi(value)
	}
	if err != nil || limit < 1 || limit > 500 {
		app.writeError(context, http.StatusBadRequest, "invalid_pagination", errInvalidLimit.Error(), nil)
		return
	}
	page, err := list(store.PageQuery{Cursor: context.Query("cursor"), Limit: limit, Search: context.Query("q"), ParentID: context.Param("versionId"), Status: context.Query("status"), Scope: context.Query("scope")})
	if errors.Is(err, store.ErrInvalidPage) {
		app.writeError(context, http.StatusBadRequest, "invalid_pagination", err.Error(), nil)
		return
	}
	if err != nil {
		mapStoreError(context, app, err, "resources")
		return
	}
	context.JSON(http.StatusOK, page)
}
func (app *App) listTasks(context *gin.Context) {
	pager, ok := app.Repository.(store.ResourcePager)
	if !ok {
		app.writeError(context, http.StatusInternalServerError, "pagination_unavailable", "repository does not support pagination", nil)
		return
	}
	serveResourcePage(context, app, func(query store.PageQuery) (store.Page[model.Task], error) { return pager.PageTasks(context, query) })
}
func (app *App) listDatasets(context *gin.Context) {
	pager, ok := app.Repository.(store.ResourcePager)
	if !ok {
		app.writeError(context, http.StatusInternalServerError, "pagination_unavailable", "repository does not support pagination", nil)
		return
	}
	serveResourcePage(context, app, func(query store.PageQuery) (store.Page[model.Dataset], error) {
		return pager.PageDatasets(context, query)
	})
}
func (app *App) listSolutions(context *gin.Context) {
	pager, ok := app.Repository.(store.ResourcePager)
	if !ok {
		app.writeError(context, http.StatusInternalServerError, "pagination_unavailable", "repository does not support pagination", nil)
		return
	}
	serveResourcePage(context, app, func(query store.PageQuery) (store.Page[model.Solution], error) {
		return pager.PageSolutions(context, query)
	})
}
func (app *App) listRuns(context *gin.Context) {
	pager, ok := app.Repository.(store.ResourcePager)
	if !ok {
		app.writeError(context, http.StatusInternalServerError, "pagination_unavailable", "repository does not support pagination", nil)
		return
	}
	serveResourcePage(context, app, func(query store.PageQuery) (store.Page[model.Run], error) {
		page, err := pager.PageRuns(context, query)
		if err == nil {
			err = app.populateRunExecutionStatistics(context, page.Items)
		}
		return page, err
	})
}
func (app *App) listArtifacts(context *gin.Context) {
	pager, ok := app.Repository.(store.ResourcePager)
	if !ok {
		app.writeError(context, http.StatusInternalServerError, "pagination_unavailable", "repository does not support pagination", nil)
		return
	}
	serveResourcePage(context, app, func(query store.PageQuery) (store.Page[model.Artifact], error) {
		return pager.PageArtifacts(context, query)
	})
}
func (app *App) listDatasetCases(context *gin.Context) {
	if _, err := app.Repository.GetDatasetVersion(context, context.Param("versionId")); err != nil {
		mapStoreError(context, app, err, "dataset version")
		return
	}
	pager, ok := app.Repository.(store.ResourcePager)
	if !ok {
		app.writeError(context, http.StatusInternalServerError, "pagination_unavailable", "repository does not support pagination", nil)
		return
	}
	serveResourcePage(context, app, func(query store.PageQuery) (store.Page[model.Case], error) { return pager.PageCases(context, query) })
}
