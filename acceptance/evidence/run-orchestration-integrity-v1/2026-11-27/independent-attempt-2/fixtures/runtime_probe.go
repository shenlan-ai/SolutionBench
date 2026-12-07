//go:build ignore

package main

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	sdk "github.com/shenlan-ai/SolutionBench/packages/sdk-go"
)

type fixture struct {
	TaskID     string   `json:"task_id"`
	VersionID  string   `json:"dataset_version_id"`
	SolutionID string   `json:"solution_id"`
	RunIDs     []string `json:"run_ids,omitempty"`
}

func main() {
	if len(os.Args) < 2 {
		fatalf("usage: runtime_probe <setup|create-run|concurrent-create|get-run|wait-running|wait-terminal|cancel|list-results|create-plan|plan-info>")
	}
	base := env("SOLUTIONBENCH_TEST_API_URL", "http://127.0.0.1:18080")
	client := sdk.New(base)
	client.APIToken = os.Getenv("SOLUTIONBENCH_TEST_API_TOKEN")
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Minute)
	defer cancel()

	switch os.Args[1] {
	case "setup":
		setup(ctx, client, os.Args[2:])
	case "create-run":
		createRun(ctx, client, os.Args[2:])
	case "concurrent-create":
		concurrentCreate(ctx, base, client.APIToken, os.Args[2:])
	case "get-run":
		getRun(ctx, client, os.Args[2:])
	case "wait-running":
		waitRun(ctx, client, os.Args[2:], model.RunRunning)
	case "wait-terminal":
		waitTerminal(ctx, client, os.Args[2:])
	case "cancel":
		cancelRun(ctx, client, os.Args[2:])
	case "list-results":
		listResults(ctx, client, os.Args[2:])
	case "create-plan":
		createPlan(ctx, client, os.Args[2:])
	case "plan-info":
		planInfo(ctx, client, os.Args[2:])
	default:
		fatalf("unknown command %q", os.Args[1])
	}
}

func setup(ctx context.Context, client *sdk.Client, args []string) {
	flags := flag.NewFlagSet("setup", flag.ExitOnError)
	output := flags.String("output", "", "fixture JSON output path")
	delay := flags.Int("delay", 30, "per-case delay seconds")
	_ = flags.Parse(args)
	suffix := fmt.Sprintf("%d", time.Now().UnixNano())
	task, err := client.CreateTask(ctx, map[string]any{
		"id":            "fun-task-" + suffix,
		"name":          "FUN runtime " + suffix,
		"version":       "1",
		"task_kind":     "text-classification",
		"labels":        []string{"positive", "negative"},
		"input_schema":  map[string]any{"type": "object", "required": []string{"text"}},
		"output_schema": map[string]any{"type": "object", "required": []string{"label"}, "properties": map[string]any{"label": map[string]any{"type": "string", "enum": []string{"positive", "negative"}}}},
	})
	must(err)
	dataset, err := client.CreateDataset(ctx, map[string]any{"name": "FUN runtime " + suffix, "description": "run-orchestration-integrity evidence"})
	must(err)
	session, err := client.ImportDataset(ctx, dataset.ID, sdk.ImportRequest{
		Format: "csv", IDField: "case_id", LabelField: "label", Filename: "fun-runtime.csv",
		Reader: strings.NewReader("case_id,text,label\n1,slow positive,positive\n2,slow negative,negative\n"),
	})
	must(err)
	version, err := client.ConfirmImport(ctx, session.ID, map[string]any{
		"id_field":         session.Schema.IDField,
		"label_field":      session.Schema.LabelField,
		"fields":           session.Schema.Fields,
		"slice_candidates": session.Schema.SliceCandidates,
	})
	must(err)
	manifest := model.SolutionManifest{
		APIVersion: "solutionbench/v1",
		Kind:       "Solution",
		Name:       "FUN slow code " + suffix,
		Version:    "1",
		Provider:   model.ProviderPythonCode,
		Task:       model.ManifestTaskRef{ID: "placeholder", Version: "1"},
		Mapping: model.MappingSpec{
			Version: model.MappingVersionV1,
			Input:   map[string]any{"text": "$.case.input.text"},
			Output:  map[string]any{"label": "$.response.label"},
		},
		Code: fmt.Sprintf("import time\n\ndef run(input_data):\n    time.sleep(%d)\n    return {\"label\": \"negative\" if \"negative\" in input_data[\"text\"] else \"positive\"}\n", *delay),
	}
	manifest.Runtime.TimeoutSeconds = *delay + 30
	templateID := "fun-template-" + suffix
	_, err = client.CreateSolutionTemplate(ctx, model.SolutionTemplate{
		ID: templateID, Version: "1", Name: manifest.Name, Source: model.TemplateSourceUser, Manifest: manifest,
	})
	must(err)
	solution, err := client.InstantiateSolution(ctx, templateID, "1", task.ID, task.Version, map[string]any{"name": manifest.Name})
	must(err)
	result := fixture{TaskID: task.ID, VersionID: version.ID, SolutionID: solution.ID}
	writeJSON(result, *output)
}

func createRun(ctx context.Context, client *sdk.Client, args []string) {
	flags := flag.NewFlagSet("create-run", flag.ExitOnError)
	fixturePath := flags.String("fixture", "", "fixture JSON path")
	key := flags.String("key", "", "idempotency key")
	maxTokens := flags.Int64("max-tokens", 0, "max tokens")
	priority := flags.String("priority", "batch", "priority")
	_ = flags.Parse(args)
	f := readFixture(*fixturePath)
	run, err := client.CreateRun(ctx, map[string]any{
		"task_id": f.TaskID, "dataset_version_id": f.VersionID, "solution_id": f.SolutionID,
		"priority": *priority, "max_tokens": *maxTokens,
	}, *key)
	must(err)
	writeJSON(run, "")
}

func concurrentCreate(ctx context.Context, base, token string, args []string) {
	flags := flag.NewFlagSet("concurrent-create", flag.ExitOnError)
	fixturePath := flags.String("fixture", "", "fixture JSON path")
	key := flags.String("key", "", "idempotency key")
	count := flags.Int("count", 20, "request count")
	_ = flags.Parse(args)
	f := readFixture(*fixturePath)
	payload, err := json.Marshal(map[string]any{
		"task_id": f.TaskID, "dataset_version_id": f.VersionID, "solution_id": f.SolutionID,
		"priority": "batch", "tags": map[string]string{"concurrency": "same"},
	})
	must(err)
	type response struct {
		Index  int    `json:"index"`
		Status int    `json:"status"`
		RunID  string `json:"run_id"`
		Body   string `json:"body"`
		Err    string `json:"error,omitempty"`
	}
	results := make([]response, *count)
	var wg sync.WaitGroup
	start := make(chan struct{})
	for i := 0; i < *count; i++ {
		wg.Add(1)
		go func(index int) {
			defer wg.Done()
			<-start
			request, reqErr := http.NewRequestWithContext(ctx, http.MethodPost, strings.TrimRight(base, "/")+"/api/v1/runs", strings.NewReader(string(payload)))
			if reqErr != nil {
				results[index] = response{Index: index, Err: reqErr.Error()}
				return
			}
			request.Header.Set("Content-Type", "application/json")
			request.Header.Set("Idempotency-Key", *key)
			if token != "" {
				request.Header.Set("Authorization", "Bearer "+token)
			}
			reply, reqErr := http.DefaultClient.Do(request)
			if reqErr != nil {
				results[index] = response{Index: index, Err: reqErr.Error()}
				return
			}
			defer reply.Body.Close()
			var body map[string]any
			_ = json.NewDecoder(reply.Body).Decode(&body)
			runID, _ := body["id"].(string)
			encoded, _ := json.Marshal(body)
			results[index] = response{Index: index, Status: reply.StatusCode, RunID: runID, Body: string(encoded)}
		}(i)
	}
	close(start)
	wg.Wait()
	writeJSON(results, "")
}

func getRun(ctx context.Context, client *sdk.Client, args []string) {
	flags := flag.NewFlagSet("get-run", flag.ExitOnError)
	runID := flags.String("run", "", "run ID")
	_ = flags.Parse(args)
	run, err := client.GetRun(ctx, *runID)
	must(err)
	writeJSON(run, "")
}

func waitRun(ctx context.Context, client *sdk.Client, args []string, status model.RunStatus) {
	flags := flag.NewFlagSet("wait-running", flag.ExitOnError)
	runID := flags.String("run", "", "run ID")
	timeout := flags.Duration("timeout", 60*time.Second, "wait timeout")
	_ = flags.Parse(args)
	deadline := time.Now().Add(*timeout)
	for {
		run, err := client.GetRun(ctx, *runID)
		must(err)
		if run.Status == status {
			writeJSON(run, "")
			return
		}
		if model.IsTerminalRunStatus(run.Status) {
			fatalf("run reached terminal status %s while waiting for %s", run.Status, status)
		}
		if time.Now().After(deadline) {
			fatalf("timed out waiting for %s; last status %s", status, run.Status)
		}
		time.Sleep(200 * time.Millisecond)
	}
}

func waitTerminal(ctx context.Context, client *sdk.Client, args []string) {
	flags := flag.NewFlagSet("wait-terminal", flag.ExitOnError)
	runID := flags.String("run", "", "run ID")
	timeout := flags.Duration("timeout", 90*time.Second, "wait timeout")
	_ = flags.Parse(args)
	deadline := time.Now().Add(*timeout)
	for {
		run, err := client.GetRun(ctx, *runID)
		must(err)
		if model.IsTerminalRunStatus(run.Status) {
			writeJSON(run, "")
			return
		}
		if time.Now().After(deadline) {
			fatalf("timed out waiting for terminal status; last status %s", run.Status)
		}
		time.Sleep(250 * time.Millisecond)
	}
}

func cancelRun(ctx context.Context, client *sdk.Client, args []string) {
	flags := flag.NewFlagSet("cancel", flag.ExitOnError)
	runID := flags.String("run", "", "run ID")
	_ = flags.Parse(args)
	run, err := client.CancelRun(ctx, *runID)
	must(err)
	writeJSON(run, "")
}

func listResults(ctx context.Context, client *sdk.Client, args []string) {
	flags := flag.NewFlagSet("list-results", flag.ExitOnError)
	runID := flags.String("run", "", "run ID")
	_ = flags.Parse(args)
	results, err := client.ListRunResults(ctx, *runID)
	must(err)
	writeJSON(results, "")
}

func createPlan(ctx context.Context, client *sdk.Client, args []string) {
	flags := flag.NewFlagSet("create-plan", flag.ExitOnError)
	fixturePath := flags.String("fixture", "", "fixture JSON path")
	key := flags.String("key", "", "execution idempotency key")
	_ = flags.Parse(args)
	f := readFixture(*fixturePath)
	suffix := fmt.Sprintf("%d", time.Now().UnixNano())
	task, err := client.GetTask(ctx, f.TaskID)
	must(err)
	solution, err := client.GetSolution(ctx, f.SolutionID)
	must(err)
	plan, err := client.CreateBenchmarkPlan(ctx, model.BenchmarkPlan{
		ID: "fun-plan-" + suffix, Name: "FUN plan " + suffix, Version: "1",
		TaskID: task.ID, TaskVersion: task.Version, DatasetVersionID: f.VersionID,
		SolutionRevisions:  []model.SolutionRevisionRef{{SolutionID: solution.ID, Version: solution.Version}},
		EvaluationBindings: []model.EvaluationBinding{{Name: "performance", TemplateID: "classification-evaluation", TemplateVersion: "1"}},
		Repetitions:        1,
		ExecutionPolicy:    model.ExecutionPolicy{Version: model.ExecutionPolicyVersion, Concurrency: 1},
	})
	must(err)
	execution, err := client.ExecuteBenchmarkPlan(ctx, plan.ID, *key)
	must(err)
	writeJSON(execution, "")
}

func planInfo(ctx context.Context, client *sdk.Client, args []string) {
	flags := flag.NewFlagSet("plan-info", flag.ExitOnError)
	executionID := flags.String("execution", "", "plan execution ID")
	_ = flags.Parse(args)
	info, err := client.GetPlanExecution(ctx, *executionID)
	must(err)
	writeJSON(info, "")
}

func readFixture(path string) fixture {
	data, err := os.ReadFile(path)
	must(err)
	var f fixture
	must(json.Unmarshal(data, &f))
	if f.TaskID == "" || f.VersionID == "" || f.SolutionID == "" {
		fatalf("invalid fixture %s", path)
	}
	return f
}

func writeJSON(value any, path string) {
	data, err := json.MarshalIndent(value, "", "  ")
	must(err)
	data = append(data, '\n')
	if path == "" || path == "-" {
		_, _ = os.Stdout.Write(data)
		return
	}
	must(os.WriteFile(path, data, 0o600))
}

func env(name, fallback string) string {
	if value := os.Getenv(name); value != "" {
		return value
	}
	return fallback
}

func must(err error) {
	if err != nil {
		fatalf("%v", err)
	}
}

func fatalf(format string, args ...any) {
	_, _ = fmt.Fprintf(os.Stderr, format+"\n", args...)
	var apiErr *sdk.APIError
	if errors.As(fmt.Errorf(format, args...), &apiErr) {
		_, _ = fmt.Fprintf(os.Stderr, "API status=%d code=%s correlation=%s\n", apiErr.StatusCode, apiErr.Code, apiErr.CorrelationID)
	}
	os.Exit(1)
}
