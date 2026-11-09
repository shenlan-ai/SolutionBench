package report

import (
	"bytes"
	"context"
	"encoding/csv"
	"encoding/json"
	"fmt"
	"html/template"
	"io"
	"strconv"
	"strings"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/statistics"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

const (
	FormatJSON = "json"
	FormatHTML = "html"
	FormatCSV  = "csv"
)

func Build(ctx context.Context, repository store.Repository, runID string) (model.RunReport, error) {
	run, err := repository.GetRun(ctx, runID)
	if err != nil {
		return model.RunReport{}, err
	}
	task, err := repository.GetTask(ctx, run.TaskID)
	if err != nil {
		return model.RunReport{}, err
	}
	version, err := repository.GetDatasetVersion(ctx, run.DatasetVersionID)
	if err != nil {
		return model.RunReport{}, err
	}
	solution, err := repository.GetSolution(ctx, run.SolutionID)
	if err != nil {
		return model.RunReport{}, err
	}
	metrics, err := repository.ListMetricResults(ctx, runID)
	if err != nil {
		return model.RunReport{}, err
	}
	caseResults, err := repository.ListCaseResults(ctx, runID)
	if err != nil {
		return model.RunReport{}, err
	}
	for index := range caseResults {
		caseResults[index] = redactResult(caseResults[index], version.Schema.SensitiveFields)
	}
	sessions, err := repository.ListReviewSessions(ctx, runID)
	if err != nil {
		return model.RunReport{}, err
	}
	reviews := make([]model.ReviewReport, 0, len(sessions))
	for _, session := range sessions {
		items, err := repository.ListReviewItems(ctx, session.ID)
		if err != nil {
			return model.RunReport{}, err
		}
		for index := range items {
			items[index] = redactReview(items[index], version.Schema.SensitiveFields)
		}
		reviews = append(reviews, model.ReviewReport{Session: session, Items: items})
	}
	return model.RunReport{
		APIVersion:          "solutionbench/report/v1",
		GeneratedAt:         time.Now().UTC(),
		Run:                 run,
		Task:                task,
		DatasetVersion:      version,
		Solution:            solution,
		Metrics:             metrics,
		ConfidenceIntervals: confidenceIntervals(metrics),
		CaseResults:         caseResults,
		Reviews:             reviews,
	}, nil
}

func confidenceIntervals(metrics []model.MetricResult) []model.MetricConfidenceInterval {
	result := make([]model.MetricConfidenceInterval, 0)
	for _, metric := range metrics {
		if metric.Scope != "aggregate" {
			continue
		}
		interval, reason := statistics.MetricInterval(metric, metrics)
		item := model.MetricConfidenceInterval{MetricName: metric.MetricName, MetricVersion: metric.MetricVersion, Slice: metric.Slice, Value: metric.Value, Confidence: .95, SampleCount: interval.Samples, Reason: reason}
		if reason == "" {
			item.Lower = &interval.Lower
			item.Upper = &interval.Upper
			item.Available = true
		}
		result = append(result, item)
	}
	return result
}

func redactMap(value map[string]any, fields []string) map[string]any {
	if value == nil || len(fields) == 0 {
		return value
	}
	result := make(map[string]any, len(value))
	for key, item := range value {
		if contains(fields, key) {
			result[key] = "[REDACTED]"
			continue
		}
		result[key] = redactValue(item, fields)
	}
	return result
}

func redactValue(value any, fields []string) any {
	switch typed := value.(type) {
	case map[string]any:
		return redactMap(typed, fields)
	case []any:
		result := make([]any, len(typed))
		for index, item := range typed {
			result[index] = redactValue(item, fields)
		}
		return result
	default:
		return value
	}
}

func contains(values []string, candidate string) bool {
	for _, value := range values {
		if value == candidate {
			return true
		}
	}
	return false
}

func Render(document model.RunReport, format string) ([]byte, string, error) {
	var buffer bytes.Buffer
	contentType, err := RenderTo(&buffer, document, format)
	if err != nil {
		return nil, "", err
	}
	return buffer.Bytes(), contentType, nil
}

// RenderTo writes a redacted report directly to the destination.
func RenderTo(destination io.Writer, document model.RunReport, format string) (string, error) {
	document = redactDocument(document)
	switch strings.ToLower(strings.TrimSpace(format)) {
	case "", FormatJSON:
		encoder := json.NewEncoder(destination)
		encoder.SetIndent("", "  ")
		return "application/json; charset=utf-8", encoder.Encode(document)
	case FormatHTML:
		return "text/html; charset=utf-8", renderHTMLTo(destination, document)
	case FormatCSV:
		return "text/csv; charset=utf-8", renderCSVTo(destination, document)
	default:
		return "", fmt.Errorf("unsupported report format %q", format)
	}
}

func renderHTMLTo(destination io.Writer, document model.RunReport) error {
	return reportTemplate.Execute(destination, document)
}

var reportTemplate = template.Must(template.New("report").Funcs(template.FuncMap{
	"formatMetric": func(value float64) string { return strconv.FormatFloat(value, 'f', 6, 64) },
	"formatJSON": func(value any) string {
		data, _ := json.Marshal(value)
		return string(data)
	},
}).Parse(`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>SolutionBench {{.Run.ID}}</title>
  <style>
    body { font-family: sans-serif; margin: 32px; color: #18212f; }
    table { border-collapse: collapse; width: 100%; margin: 18px 0 28px; }
    th, td { border: 1px solid #d8dee3; padding: 7px 9px; text-align: left; vertical-align: top; }
    th { background: #f2f5f7; }
    code, pre { font-family: monospace; white-space: pre-wrap; overflow-wrap: anywhere; }
  </style>
</head>
<body>
  <h1>SolutionBench Run Report</h1>
  <p>Run: <code>{{.Run.ID}}</code></p>
  <p>Status: <strong>{{.Run.Status}}</strong>, cases {{.Run.CompletedCases}}/{{.Run.TotalCases}}, failed {{.Run.FailedCases}}</p>
  <p>Task: {{.Task.ID}}@{{.Task.Version}} ({{.Task.Kind}}), DatasetVersion: {{.DatasetVersion.ID}}, Solution: {{.Solution.ID}}</p>
  <p>Configuration: <code>{{.Run.ConfigurationHash}}</code>, Environment: <code>{{.Run.EnvironmentHash}}</code></p>

  <h2>Metrics</h2>
  <table>
    <thead><tr><th>Name</th><th>Version</th><th>Scope</th><th>Value</th><th>Samples</th></tr></thead>
    <tbody>{{range .Metrics}}<tr><td>{{.MetricName}}</td><td>{{.MetricVersion}}</td><td>{{.Scope}}</td><td>{{formatMetric .Value}}</td><td>{{.SampleCount}}</td></tr>{{end}}</tbody>
  </table>

  {{if .Run.Summary.Computations}}<h2>有效计算与覆盖</h2>
  {{range .Run.Summary.Computations}}<h3>{{.Name}}</h3><p>参与 {{.Evaluated}}/{{.Total}}，跳过 {{.Skipped}}，错误 {{.ErrorCount}}</p><pre>{{formatJSON .Calculation}}</pre>{{range .Errors}}<p>{{.}}</p>{{end}}{{end}}{{end}}
  <h2>Confidence Intervals</h2>
  <table>
    <thead><tr><th>Metric</th><th>Value</th><th>Lower</th><th>Upper</th><th>Confidence</th><th>Samples</th><th>Status</th></tr></thead>
    <tbody>{{range .ConfidenceIntervals}}<tr><td>{{.MetricName}}</td><td>{{formatMetric .Value}}</td><td>{{if .Lower}}{{formatMetric .Lower}}{{else}}unavailable{{end}}</td><td>{{if .Upper}}{{formatMetric .Upper}}{{else}}unavailable{{end}}</td><td>{{formatMetric .Confidence}}</td><td>{{.SampleCount}}</td><td>{{if .Available}}available{{else}}{{.Reason}}{{end}}</td></tr>{{end}}</tbody>
  </table>

  <h2>Cases</h2>
  <table>
    <thead><tr><th>Case</th><th>Status</th><th>Latency</th><th>Cost</th><th>Normalized Output</th></tr></thead>
    <tbody>{{range .CaseResults}}<tr><td>{{.CaseID}}</td><td>{{.Status}}</td><td>{{.LatencyMS}} ms</td><td>{{.CostUSD}}</td><td><code>{{formatJSON .NormalizedOutput}}</code></td></tr>{{end}}</tbody>
  </table>

  <h2>Human Review</h2>
  {{if .Reviews}}{{range .Reviews}}
  <h3>{{.Session.Name}} ({{.Session.Status}})</h3>
  <p>Completion {{formatMetric .Session.Summary.CompletionRate}}, reviewed {{.Session.Summary.Reviewed}}/{{.Session.Summary.Total}}.</p>
  <table>
    <thead><tr><th>Case</th><th>Verdict</th><th>Score</th><th>Reviewer</th><th>Notes</th></tr></thead>
    <tbody>{{range .Items}}<tr><td>{{.ExternalID}}</td><td>{{.Verdict}}</td><td>{{if .Score}}{{.Score}}{{end}}</td><td>{{.Reviewer}}</td><td>{{.Notes}}</td></tr>{{end}}</tbody>
  </table>
  {{end}}{{else}}<p>No review sessions.</p>{{end}}
</body>
</html>`))

func renderCSVTo(destination io.Writer, document model.RunReport) error {
	reviewByResult := make(map[string]model.ReviewItem)
	for _, review := range document.Reviews {
		for _, item := range review.Items {
			if existing, ok := reviewByResult[item.CaseResultID]; !ok || existing.ReviewedAt == nil {
				reviewByResult[item.CaseResultID] = item
			}
		}
	}
	writer := csv.NewWriter(destination)
	header := []string{
		"run_id", "case_result_id", "case_id", "status", "error_code", "latency_ms", "cost_usd",
		"normalized_output", "review_verdict", "review_score", "review_reviewer", "review_notes",
	}
	if err := writer.Write(header); err != nil {
		return err
	}
	for _, result := range document.CaseResults {
		output, _ := json.Marshal(result.NormalizedOutput)
		errorCode := ""
		if result.Error != nil {
			errorCode = result.Error.Code
		}
		review := reviewByResult[result.ID]
		score := ""
		if review.Score != nil {
			score = strconv.Itoa(*review.Score)
		}
		row := []string{
			result.RunID,
			result.ID,
			result.CaseID,
			result.Status,
			errorCode,
			strconv.FormatInt(result.LatencyMS, 10),
			strconv.FormatFloat(result.CostUSD, 'f', -1, 64),
			string(output),
			string(review.Verdict),
			score,
			review.Reviewer,
			review.Notes,
		}
		if err := writer.Write(row); err != nil {
			return err
		}
	}
	writer.Flush()
	if err := writer.Error(); err != nil {
		return err
	}
	return nil
}
