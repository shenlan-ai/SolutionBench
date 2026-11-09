package server

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"

	datasetpkg "github.com/shenlan-ai/SolutionBench/packages/core/dataset"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func (app *App) datasetVersionDiff(context *gin.Context) {
	baselineID := context.Param("versionId")
	against := strings.TrimSpace(context.Query("against"))
	if against == "" {
		app.writeError(context, http.StatusBadRequest, "missing_against", "against is required", nil)
		return
	}
	baselineVersion, err := app.Repository.GetDatasetVersion(context, baselineID)
	if err != nil {
		mapStoreError(context, app, err, "dataset version")
		return
	}
	againstVersion, err := app.Repository.GetDatasetVersion(context, against)
	if err != nil {
		mapStoreError(context, app, err, "dataset version")
		return
	}
	if baselineVersion.DatasetID != againstVersion.DatasetID {
		app.writeError(context, http.StatusBadRequest, "cross_dataset_diff", "dataset versions must belong to the same Dataset", nil)
		return
	}
	baselineCases, err := app.Repository.ListCases(context, baselineID)
	if err != nil {
		mapStoreError(context, app, err, "dataset cases")
		return
	}
	againstCases, err := app.Repository.ListCases(context, against)
	if err != nil {
		mapStoreError(context, app, err, "dataset cases")
		return
	}
	context.JSON(http.StatusOK, datasetpkg.DiffCases(baselineCases, againstCases))
}

func (app *App) datasetVersionQuality(context *gin.Context) {
	versionID := context.Param("versionId")
	cases, err := app.Repository.ListCases(context, versionID)
	if err != nil {
		mapStoreError(context, app, err, "dataset cases")
		return
	}
	trainingID := strings.TrimSpace(context.Query("training_version"))
	var trainingCases []model.Case
	if trainingID != "" {
		trainingCases, err = app.Repository.ListCases(context, trainingID)
		if err != nil {
			mapStoreError(context, app, err, "training dataset cases")
			return
		}
	}
	issues := datasetpkg.DetectQualityIssues(cases, trainingCases)
	drift := []datasetpkg.DriftFinding{}
	if len(trainingCases) > 0 {
		threshold := 0.1
		if raw := strings.TrimSpace(context.Query("drift_threshold")); raw != "" {
			if parsed, parseErr := strconv.ParseFloat(raw, 64); parseErr == nil && parsed > 0 && parsed <= 1 {
				threshold = parsed
			}
		}
		drift = datasetpkg.DetectDrift(trainingCases, cases, threshold)
	}
	context.JSON(http.StatusOK, gin.H{"issues": issues, "drift": drift})
}
