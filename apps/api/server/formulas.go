package server

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/shenlan-ai/SolutionBench/packages/core/formula"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

type metricPreviewRequest struct {
	Calculation model.MetricCalculation `json:"calculation"`
	Samples     []map[string]any        `json:"samples"`
}

func (app *App) previewMetric(context *gin.Context) {
	context.Request.Body = http.MaxBytesReader(context.Writer, context.Request.Body, 1<<20)
	var request metricPreviewRequest
	if !app.bindJSON(context, &request) {
		return
	}
	if len(request.Samples) < 1 || len(request.Samples) > 100 {
		app.writeError(context, http.StatusBadRequest, "invalid_preview", "provide 1..100 samples", nil)
		return
	}
	program, err := formula.Compile(request.Calculation)
	if err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_calculation", err.Error(), nil)
		return
	}
	result, err := program.Batch(request.Samples)
	if err != nil {
		app.writeError(context, http.StatusUnprocessableEntity, "calculation_failed", err.Error(), result)
		return
	}
	context.JSON(http.StatusOK, result)
}

func (app *App) metricFields(context *gin.Context) {
	context.JSON(http.StatusOK, gin.H{"engine": formula.VariableEngine, "engines": []string{formula.Engine, formula.SingleExpressionEngine, formula.VariableEngine}, "aggregate_functions": []string{"mean", "sum", "count", "rate", "percentile", "ratio_of_sums", "macro_precision", "macro_recall", "macro_f1"}, "record": formula.RecordFields, "functions": []string{"equal", "contains", "lower", "trim", "normalize", "char_errors", "word_errors", "char_length", "word_length", "abs", "min", "max"}, "aggregations": []string{"mean", "sum", "count", "rate", "percentile", "ratio-of-sums", "macro-precision", "macro-recall", "macro-f1"}})
}
