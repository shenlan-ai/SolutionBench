package contracts

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"gopkg.in/yaml.v3"
)

func TestOpenAPIContainsRequiredPaths(t *testing.T) {
	t.Parallel()

	document, err := OpenAPI()
	if err != nil {
		t.Fatal(err)
	}
	required := []string{
		"/api/v1/tasks",
		"/api/v1/resource-deletions/plan",
		"/api/v1/resource-deletions/apply",
		"/api/v1/plans/{planId}/availability",
		"/api/v1/datasets/{datasetId}/imports",
		"/api/v1/solutions/{solutionId}/validate",
		"/api/v1/runs",
		"/api/v1/runs/{runId}/cancel",
		"/api/v1/runs/{runId}/report",
		"/api/v1/runs/{runId}/events",
		"/api/v1/runs/{runId}/reviews",
		"/api/v1/runs/{runId}/reviews/{reviewId}/items/{itemId}",
		"/api/v1/runs/{runId}/reviews/{reviewId}/publish",
		"/api/v1/reports/compare",
		"/api/v1/solution-templates",
		"/api/v1/solution-templates/{templateId}",
		"/api/v1/solution-templates/{templateId}/instantiate",
		"/api/v1/evaluation-templates",
		"/api/v1/evaluation-templates/{templateId}",
		"/api/v1/plans",
		"/api/v1/plans/{planId}/execute",
		"/api/v1/plans/{planId}/trends",
		"/api/v1/plan-executions/{executionId}/decision-report",
		"/api/v1/candidate-snapshots/{snapshotId}",
		"/api/v1/decision-reports",
		"/api/v1/decision-reports/{reportId}/export",
		"/api/v1/regression-schedules/{scheduleId}/trigger",
		"/api/v1/system/diagnostics",
	}
	for _, path := range required {
		if !contains(string(document), path) {
			t.Errorf("OpenAPI is missing %s", path)
		}
	}

	var spec struct {
		Components struct {
			Schemas map[string]struct {
				Required []string `json:"required"`
			} `json:"schemas"`
		} `json:"components"`
	}
	if err := yaml.Unmarshal(document, &spec); err != nil {
		t.Fatal(err)
	}
	for _, field := range spec.Components.Schemas["TaskCreate"].Required {
		if field == "labels" {
			t.Error("OpenAPI TaskCreate must not require labels for multimodal task kinds")
		}
		if field == "id" {
			t.Error("OpenAPI TaskCreate must allow the server to generate a missing identity")
		}
	}
}

func TestJSONSchemaFixtures(t *testing.T) {
	t.Parallel()

	for _, testCase := range []struct {
		schema string
		valid  string
		bad    string
		fn     func(any) error
	}{
		{"task.schema.json", "task.valid.json", "task.invalid.json", ValidateTask},
		{"solution.schema.json", "solution.valid.json", "solution.invalid.json", ValidateSolution},
	} {
		valid := readFixture(t, testCase.valid)
		if err := testCase.fn(valid); err != nil {
			t.Errorf("%s valid fixture error = %v", testCase.schema, err)
		}
		invalid := readFixture(t, testCase.bad)
		if err := testCase.fn(invalid); err == nil {
			t.Errorf("%s invalid fixture was accepted", testCase.schema)
		}
	}

	invalidMapping := readFixture(t, "solution.invalid-mapping.json")
	if err := ValidateSolution(invalidMapping); err == nil {
		t.Error("solution invalid mapping fixture was accepted")
	}
	singleStage := readFixture(t, "task.single-stage.valid.json")
	if err := ValidateTask(singleStage); err != nil {
		t.Errorf("single-stage task fixture error = %v", err)
	}

	for _, path := range []string{
		"../core/templates/builtins/ocr/task.json",
		"../core/templates/builtins/asr/task.json",
		"../core/templates/builtins/tts/task.json",
	} {
		data, err := os.ReadFile(path)
		if err != nil {
			t.Fatal(err)
		}
		var value any
		if err := json.Unmarshal(data, &value); err != nil {
			t.Fatal(err)
		}
		if err := ValidateTask(value); err != nil {
			t.Errorf("ValidateTask(%s) error = %v", path, err)
		}
	}

	acceptanceFixtures := []struct {
		path string
		fn   func(any) error
	}{
		{"../../acceptance/fixtures/evaluation-depth/metric-task.json", ValidateTask},
		{"../../acceptance/fixtures/evaluation-depth/http-provider-solution.yaml", ValidateSolution},
	}
	for _, fixture := range acceptanceFixtures {
		data, err := os.ReadFile(fixture.path)
		if err != nil {
			t.Fatal(err)
		}
		var value any
		if strings.HasSuffix(fixture.path, ".yaml") {
			if err := yaml.Unmarshal(data, &value); err != nil {
				t.Fatal(err)
			}
			value = normalizeYAML(value)
		} else if err := json.Unmarshal(data, &value); err != nil {
			t.Fatal(err)
		}
		if err := fixture.fn(value); err != nil {
			t.Errorf("%s error = %v", fixture.path, err)
		}
	}
}

func normalizeYAML(value any) any {
	switch typed := value.(type) {
	case map[string]any:
		result := make(map[string]any, len(typed))
		for key, child := range typed {
			result[key] = normalizeYAML(child)
		}
		return result
	case map[any]any:
		result := make(map[string]any, len(typed))
		for key, child := range typed {
			result[fmt.Sprint(key)] = normalizeYAML(child)
		}
		return result
	case []any:
		result := make([]any, len(typed))
		for index, child := range typed {
			result[index] = normalizeYAML(child)
		}
		return result
	default:
		return value
	}
}

func readFixture(t *testing.T, name string) any {
	t.Helper()
	data, err := os.ReadFile(filepath.Join("schemas", "fixtures", name))
	if err != nil {
		t.Fatal(err)
	}
	var value any
	if err := json.Unmarshal(data, &value); err != nil {
		t.Fatal(err)
	}
	return value
}

func contains(value, substring string) bool {
	for index := 0; index+len(substring) <= len(value); index++ {
		if value[index:index+len(substring)] == substring {
			return true
		}
	}
	return false
}
