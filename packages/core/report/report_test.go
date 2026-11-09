package report

import (
	"bytes"
	"strings"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestConfidenceIntervalsUseCaseMetricsDeterministically(t *testing.T) {
	t.Parallel()

	metrics := []model.MetricResult{{
		MetricName:    "character_accuracy",
		MetricVersion: "transcript-v3",
		Scope:         "aggregate",
		Value:         0.78,
		Numerator:     3.9,
		Denominator:   5,
	}}
	for index, value := range []float64{0.5, 0.7, 0.8, 0.9, 1.0} {
		metrics = append(metrics, model.MetricResult{
			CaseResultID:  pointer("case-" + string(rune('a'+index))),
			MetricName:    "character_accuracy",
			MetricVersion: "transcript-v3",
			Scope:         "case",
			Value:         value,
			Numerator:     value,
			Denominator:   1,
		})
	}
	first := confidenceIntervals(metrics)
	second := confidenceIntervals(metrics)
	if len(first) != 1 || !first[0].Available || first[0].Lower == nil || first[0].Upper == nil {
		t.Fatalf("confidence intervals = %#v", first)
	}
	if *first[0].Lower != *second[0].Lower || *first[0].Upper != *second[0].Upper {
		t.Fatalf("intervals are not deterministic: %#v %#v", first, second)
	}
}

func TestRenderHandlesMissingAdvancedMetricMetadata(t *testing.T) {
	t.Parallel()

	document := model.RunReport{
		APIVersion:  "solutionbench/report/v1",
		GeneratedAt: time.Now().UTC(),
		Run:         model.Run{ID: "run-1", Status: model.RunSucceeded},
		Metrics: []model.MetricResult{{
			MetricName:    "word_error_rate",
			MetricVersion: "transcript-v3",
			Scope:         "aggregate",
			Value:         0.2,
		}},
	}
	if _, _, err := Render(document, FormatJSON); err != nil {
		t.Fatal(err)
	}
	html, _, err := Render(document, FormatHTML)
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(string(html), "Confidence Intervals") {
		t.Fatalf("HTML report = %q", html)
	}
	if _, _, err := Render(document, FormatCSV); err != nil {
		t.Fatal(err)
	}
}

func TestRenderToWritesEquivalentRedactedJSON(t *testing.T) {
	t.Parallel()
	document := model.RunReport{
		APIVersion:  "solutionbench/report/v1",
		Run:         model.Run{ID: "run-1"},
		CaseResults: []model.CaseResult{{ID: "result-1", RawOutput: map[string]any{"email": "private"}}},
	}
	var output bytes.Buffer
	contentType, err := RenderTo(&output, document, FormatJSON)
	if err != nil || contentType != "application/json; charset=utf-8" {
		t.Fatalf("RenderTo() = %q, %v", contentType, err)
	}
	if !strings.Contains(output.String(), "result-1") {
		t.Fatalf("streamed report = %q", output.String())
	}
}

func TestReportRedactsSensitiveFieldsRecursively(t *testing.T) {
	t.Parallel()

	redacted := redactMap(map[string]any{
		"customer_id": "customer-1",
		"payload": map[string]any{
			"email": "person@example.com",
			"text":  "visible",
		},
		"items": []any{
			map[string]any{"phone": "123", "value": "visible"},
		},
	}, []string{"customer_id", "email", "phone"})
	if redacted["customer_id"] != "[REDACTED]" {
		t.Fatalf("customer_id = %#v", redacted["customer_id"])
	}
	payload := redacted["payload"].(map[string]any)
	if payload["email"] != "[REDACTED]" || payload["text"] != "visible" {
		t.Fatalf("payload = %#v", payload)
	}
	item := redacted["items"].([]any)[0].(map[string]any)
	if item["phone"] != "[REDACTED]" || item["value"] != "visible" {
		t.Fatalf("item = %#v", item)
	}
}

func pointer(value string) *string {
	return &value
}
