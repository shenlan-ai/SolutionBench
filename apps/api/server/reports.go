package server

import (
	"io"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"

	"github.com/shenlan-ai/SolutionBench/packages/core/report"
)

func (app *App) getRunReport(context *gin.Context) {
	runID := context.Param("runId")
	document, err := report.Build(context, app.Repository, runID)
	if err != nil {
		mapStoreError(context, app, err, "run report")
		return
	}
	format := strings.ToLower(strings.TrimSpace(context.Query("format")))
	contentType, err := report.RenderTo(io.Discard, document, format)
	if err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_report_format", err.Error(), nil)
		return
	}
	if format == "" {
		format = report.FormatJSON
	}
	context.Header("Content-Disposition", `attachment; filename="`+runID+`.`+format+`"`)
	context.Status(http.StatusOK)
	context.Header("Content-Type", contentType)
	if _, err := report.RenderTo(context.Writer, document, format); err != nil {
		app.Logger.Error("stream run report", "run_id", runID, "error", err)
	}
}
