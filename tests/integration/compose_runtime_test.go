package integration

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	sdk "github.com/shenlan-ai/SolutionBench/packages/sdk-go"
)

func TestComposeRuntimeSmoke(t *testing.T) {
	base := os.Getenv("SOLUTIONBENCH_TEST_API_URL")
	if base == "" {
		t.Skip("SOLUTIONBENCH_TEST_API_URL is unset")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 90*time.Second)
	defer cancel()
	client := sdk.New(base)
	client.APIToken = os.Getenv("SOLUTIONBENCH_TEST_API_TOKEN")
	suffix := fmt.Sprint(time.Now().UnixNano())
	task, err := client.CreateTask(ctx, map[string]any{"id": "smoke-task-" + suffix, "name": "smoke classification " + suffix, "version": "1", "task_kind": "text-classification", "labels": []string{"positive", "negative"}, "input_schema": map[string]any{"type": "object"}, "output_schema": map[string]any{"type": "object"}})
	if err != nil {
		t.Fatal(err)
	}
	dataset, err := client.CreateDataset(ctx, map[string]any{"name": "smoke-" + suffix, "description": "durable artifact smoke"})
	if err != nil {
		t.Fatal(err)
	}
	session, err := client.ImportDataset(ctx, dataset.ID, sdk.ImportRequest{Format: "csv", IDField: "case_id", LabelField: "label", Filename: "smoke.csv", Reader: strings.NewReader("case_id,text,label\n1,great,positive\n2,bad,negative\n")})
	if err != nil {
		t.Fatal(err)
	}
	version, err := client.ConfirmImport(ctx, session.ID, map[string]any{"id_field": session.Schema.IDField, "label_field": session.Schema.LabelField, "fields": session.Schema.Fields, "slice_candidates": session.Schema.SliceCandidates})
	if err != nil {
		t.Fatal(err)
	}
	for _, provider := range []model.ProviderType{model.ProviderHTTP, model.ProviderPythonCode} {
		manifest := model.SolutionManifest{APIVersion: "solutionbench/v1", Kind: "Solution", Name: "smoke-" + string(provider) + suffix, Version: "1", Provider: provider, Task: model.ManifestTaskRef{ID: "placeholder", Version: "1"}, Mapping: model.MappingSpec{Version: model.MappingVersionV1, Input: map[string]any{"text": "$.case.input.text"}, Output: map[string]any{"label": "$.response.label"}}}
		if provider == model.ProviderHTTP {
			manifest.Config = map[string]any{"url": "http://mock-provider:8000/classify", "request": map[string]any{"encoding": "json"}, "response": map[string]any{"encoding": "json"}}
			manifest.Runtime.AllowNetwork = []string{"mock-provider"}
		} else {
			manifest.Code = `def run(input_data):
    return {"label": "negative" if input_data["text"] == "bad" else "positive"}
`
			manifest.Runtime.TimeoutSeconds = 10
		}
		templateID := "smoke-" + string(provider) + suffix
		_, err := client.CreateSolutionTemplate(ctx, model.SolutionTemplate{ID: templateID, Version: "1", Name: manifest.Name, Source: model.TemplateSourceUser, Manifest: manifest})
		if err != nil {
			t.Fatal(err)
		}
		solution, err := client.InstantiateSolution(ctx, templateID, "1", task.ID, task.Version, map[string]any{"name": manifest.Name})
		if err != nil {
			t.Fatal(err)
		}
		plan, err := client.CreateBenchmarkPlan(ctx, model.BenchmarkPlan{ID: "smoke-plan-" + string(provider) + suffix, Name: manifest.Name, Version: "1", TaskID: task.ID, TaskVersion: task.Version, DatasetVersionID: version.ID, SolutionRevisions: []model.SolutionRevisionRef{{SolutionID: solution.ID, Version: solution.Version}}, EvaluationBindings: []model.EvaluationBinding{{Name: "performance", TemplateID: "classification-evaluation", TemplateVersion: "1"}}, Repetitions: 1, ExecutionPolicy: model.ExecutionPolicy{Version: model.ExecutionPolicyVersion, Concurrency: 1}})
		if err != nil {
			t.Fatal(err)
		}
		execution, err := client.ExecuteBenchmarkPlan(ctx, plan.ID, "smoke-execution-"+string(provider)+suffix)
		if err != nil {
			t.Fatal(err)
		}
		repeated, err := client.ExecuteBenchmarkPlan(ctx, plan.ID, "smoke-execution-"+string(provider)+suffix)
		if err != nil || repeated.ID != execution.ID {
			t.Fatalf("execution retry: %+v %v", repeated, err)
		}
		var runID string
		for {
			info, err := client.GetPlanExecution(ctx, execution.ID)
			if err != nil {
				t.Fatal(err)
			}
			matrix := info["matrix"].([]any)
			if len(matrix) != 1 {
				t.Fatal(info)
			}
			runID = matrix[0].(map[string]any)["run_id"].(string)
			run, err := client.GetRun(ctx, runID)
			if err != nil {
				t.Fatal(err)
			}
			if model.IsTerminalRunStatus(run.Status) {
				if run.Status != model.RunSucceeded {
					t.Fatalf("%s run failed: %+v", provider, run)
				}
				break
			}
			select {
			case <-ctx.Done():
				t.Fatal(ctx.Err())
			case <-time.After(200 * time.Millisecond):
			}
		}
		results, err := client.ListRunResults(ctx, runID)
		if err != nil || len(results) != 2 {
			t.Fatalf("results: %v %v", results, err)
		}
		report, _, err := client.GetRunReportBytes(ctx, runID, "csv")
		if err != nil || len(report) == 0 {
			t.Fatalf("report: %v", err)
		}
		terminal := errors.New("terminal received")
		err = client.RunEvents(ctx, runID, 0, func(event map[string]any) error {
			if event["status"] == "succeeded" {
				return terminal
			}
			return nil
		})
		if !errors.Is(err, terminal) {
			t.Fatalf("SSE terminal: %v", err)
		}
		t.Logf("%s real worker execution and authenticated report/SSE passed: %s", provider, runID)
		if gateway := os.Getenv("SOLUTIONBENCH_TEST_WEB_URL"); gateway != "" {
			browser := sdk.New(gateway)
			data, _, err := browser.GetRunReportBytes(ctx, runID, "csv")
			if err != nil || len(data) == 0 {
				t.Fatalf("gateway report: %v", err)
			}
			err = browser.RunEvents(ctx, runID, 0, func(event map[string]any) error {
				if event["status"] == "succeeded" {
					return terminal
				}
				return nil
			})
			if !errors.Is(err, terminal) {
				t.Fatalf("gateway SSE: %v", err)
			}
		}
	}
	gateway := os.Getenv("SOLUTIONBENCH_TEST_WEB_URL")
	if gateway != "" {
		response, err := http.Get(gateway + "/api/v1/tasks")
		if err != nil {
			t.Fatal(err)
		}
		defer response.Body.Close()
		if response.StatusCode != http.StatusOK {
			t.Fatalf("gateway token injection: %d", response.StatusCode)
		}
		request, err := http.NewRequestWithContext(ctx, http.MethodGet, gateway, nil)
		if err != nil {
			t.Fatal(err)
		}
		html, err := http.DefaultClient.Do(request)
		if err != nil {
			t.Fatal(err)
		}
		defer html.Body.Close()
		data, _ := io.ReadAll(html.Body)
		if bytes.Contains(data, []byte(client.APIToken)) {
			t.Fatal("token appeared in HTML")
		}
	}
}
