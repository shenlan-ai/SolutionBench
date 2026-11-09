package cli

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/gin-gonic/gin"

	apiserver "github.com/shenlan-ai/SolutionBench/apps/api/server"
	"github.com/shenlan-ai/SolutionBench/packages/core/artifact"
	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
	"github.com/shenlan-ai/SolutionBench/packages/core/worker"
)

type cliProviderFactory struct{}

func (cliProviderFactory) For(_ model.Task) (execution.Provider, error) {
	return cliProvider{}, nil
}

type cliProvider struct{}

func (cliProvider) Execute(_ context.Context, _ execution.Request) execution.Result {
	return execution.Result{
		RawOutput:        map[string]any{"label": "positive"},
		NormalizedOutput: map[string]any{"label": "positive"},
		Latency:          5 * time.Millisecond,
		EnvironmentHash:  "sha256:cli-test",
	}
}

func TestCLIEndToEndWorkflow(t *testing.T) {
	repository := store.NewMemoryRepository()
	app := &apiserver.App{
		Repository: repository,
		Artifacts:  artifact.NewMemoryStore(),
		Config:     apiserver.Config{UploadLimitBytes: 1024 * 1024},
	}
	router, err := apiserver.NewRouter(app, gin.TestMode)
	if err != nil {
		t.Fatal(err)
	}
	httpServer := httptest.NewServer(router)
	defer httpServer.Close()

	tempDir := t.TempDir()
	datasetPath := filepath.Join(tempDir, "dataset.csv")
	if err := os.WriteFile(datasetPath, []byte("case_id,text,label\n1,great,positive\n2,bad,negative\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	runCLI(t, httpServer.URL, "task", "create")
	ocrTask := runCLIJSON(
		t,
		httpServer.URL,
		"task",
		"apply",
		"--file",
		filepath.Join("..", "..", "..", "..", "packages", "core", "templates", "builtins", "ocr", "task.json"),
	)
	if ocrTask["kind"] != "ocr" {
		t.Fatalf("OCR task = %#v", ocrTask)
	}
	version := runCLIJSON(t, httpServer.URL, "dataset", "import", "--yes", datasetPath)
	versionID := version["id"].(string)
	solution := runCLIJSON(
		t,
		httpServer.URL,
		"solution-template",
		"instantiate",
		"--task-id", "text-classification",
		"--parameters", `{"name":"cli-benchmark-solution","base_url":"http://127.0.0.1:1/v1","model":"benchmark-model"}`,
		"openai-compatible-chat",
	)
	solutionID := solution["id"].(string)
	validation := runCLIJSON(t, httpServer.URL, "solution", "validate", solutionID)
	if validation["valid"] != true {
		t.Fatalf("validation = %#v", validation)
	}
	run := runCLIJSON(
		t,
		httpServer.URL,
		"run",
		"start",
		"--task", "text-classification",
		"--dataset-version", versionID,
		"--solution", solutionID,
	)
	runID := run["id"].(string)

	service := worker.Service{
		Repository: repository,
		Providers:  cliProviderFactory{},
		Workers:    1,
	}
	if err := service.ProcessRun(context.Background(), runID); err != nil {
		t.Fatalf("ProcessRun() error = %v", err)
	}
	results := runCLIJSON(t, httpServer.URL, "results", runID)
	runResult, ok := results["run"].(map[string]any)
	if !ok || runResult["status"] != "succeeded" {
		t.Fatalf("results = %#v", results)
	}

	runRecord, err := repository.GetRun(context.Background(), runID)
	if err != nil {
		t.Fatal(err)
	}
	cases, err := repository.ListCases(context.Background(), runRecord.DatasetVersionID)
	if err != nil {
		t.Fatal(err)
	}
	caseResults, err := repository.ListCaseResults(context.Background(), runID)
	if err != nil {
		t.Fatal(err)
	}
	reviewID := "review-cli"
	reviewItems := make([]model.ReviewItem, 0, len(caseResults))
	casesByID := make(map[string]model.Case, len(cases))
	for _, item := range cases {
		casesByID[item.ID] = item
	}
	for index, result := range caseResults {
		item := casesByID[result.CaseID]
		reviewItems = append(reviewItems, model.ReviewItem{
			ID:               "review-item-cli-" + item.ID,
			SessionID:        reviewID,
			CaseResultID:     result.ID,
			CaseID:           result.CaseID,
			ExternalID:       item.ExternalID,
			Input:            item.Input,
			ReferenceOutput:  item.ReferenceOutput,
			NormalizedOutput: result.NormalizedOutput,
			Verdict:          model.ReviewVerdictPending,
			Ordinal:          index,
			CreatedAt:        time.Now().UTC(),
		})
	}
	if _, err := repository.CreateReviewSession(context.Background(), model.ReviewSession{
		ID:        reviewID,
		RunID:     runID,
		Name:      "quality",
		Status:    model.ReviewStatusOpen,
		CreatedAt: time.Now().UTC(),
	}, reviewItems); err != nil {
		t.Fatal(err)
	}
	reviewItemsOutput := runCLI(t, httpServer.URL, "results", "review", "items", runID, reviewID)
	var items []map[string]any
	if err := json.Unmarshal([]byte(reviewItemsOutput), &items); err != nil {
		t.Fatal(err)
	}
	if len(items) == 0 {
		t.Fatal("review items are empty")
	}
	for _, item := range items {
		runCLIJSON(
			t,
			httpServer.URL,
			"results",
			"review",
			"submit",
			"--verdict",
			"pass",
			"--score",
			"4",
			"--reviewer",
			"alice",
			runID,
			reviewID,
			item["id"].(string),
		)
	}
	firstReviewItemID := items[0]["id"].(string)
	runCLIJSON(
		t,
		httpServer.URL,
		"results",
		"review",
		"submit",
		"--verdict",
		"fail",
		"--score",
		"2",
		"--reviewer",
		"bob",
		runID,
		reviewID,
		firstReviewItemID,
	)
	adjudicated := runCLIJSON(
		t,
		httpServer.URL,
		"results",
		"review",
		"adjudicate",
		"--verdict",
		"pass",
		"--adjudicator",
		"charlie",
		runID,
		reviewID,
		firstReviewItemID,
	)
	adjudicatedItem := adjudicated["item"].(map[string]any)
	if adjudicatedItem["final_verdict"] != "pass" || adjudicatedItem["adjudicator"] != "charlie" {
		t.Fatalf("adjudication = %#v", adjudicated)
	}
	completedReview := runCLIJSON(t, httpServer.URL, "results", "review", "complete", runID, reviewID)
	if completedReview["status"] != "completed" {
		t.Fatalf("completed review = %#v", completedReview)
	}
	reportPath := filepath.Join(tempDir, "report.html")
	reportOutput := runCLIJSON(
		t,
		httpServer.URL,
		"report",
		"run",
		"--format",
		"html",
		"--output",
		reportPath,
		runID,
	)
	if reportOutput["path"] != reportPath {
		t.Fatalf("report output = %#v", reportOutput)
	}
	reportData, err := os.ReadFile(reportPath)
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Contains(reportData, []byte("SolutionBench Run Report")) {
		t.Fatalf("report = %s", reportData)
	}
	gateRules := filepath.Join(tempDir, "gate-pass.yaml")
	if err := os.WriteFile(gateRules, []byte(`
rules:
  - metric: accuracy
    direction: higher
    threshold: 0
    required: true
`), 0o600); err != nil {
		t.Fatal(err)
	}
	gate := runCLIJSON(
		t,
		httpServer.URL,
		"report",
		"gate",
		"--baseline",
		runID,
		"--candidate",
		runID,
		"--rules",
		gateRules,
	)
	if gate["passed"] != true {
		t.Fatalf("passing gate = %#v", gate)
	}
	failingRules := filepath.Join(tempDir, "gate-fail.yaml")
	if err := os.WriteFile(failingRules, []byte(`
rules:
  - metric: accuracy
    direction: lower
    threshold: -0.1
    required: true
`), 0o600); err != nil {
		t.Fatal(err)
	}
	var stdout, stderr bytes.Buffer
	exitCode := (CLI{Stdout: &stdout, Stderr: &stderr}).Run([]string{
		"--api-url", httpServer.URL, "--json",
		"report", "gate",
		"--baseline", runID,
		"--candidate", runID,
		"--rules", failingRules,
	})
	if exitCode == 0 || !bytes.Contains(stdout.Bytes(), []byte(`"passed": false`)) {
		t.Fatalf("failing gate exit=%d stdout=%s stderr=%s", exitCode, stdout.String(), stderr.String())
	}
}

func TestReadSolutionTemplateFileRejectsTopLevelKind(t *testing.T) {
	t.Parallel()

	path := filepath.Join(t.TempDir(), "solution-template.yaml")
	if err := os.WriteFile(path, []byte(`
id: legacy-kind
version: "1"
name: Legacy kind
kind: http
manifest:
  api_version: solutionbench/v1
  kind: Solution
  name: legacy-kind
  version: "1"
  provider: http
  task:
    id: task
    version: "1"
  mapping:
    version: solutionbench/mapping/v1
    input:
      text: case.input.text
    output:
      label: label
  config:
    url: https://example.test
`), 0o600); err != nil {
		t.Fatal(err)
	}
	_, err := readSolutionTemplateFile(path)
	if err == nil || !strings.Contains(err.Error(), "manifest.provider") {
		t.Fatalf("readSolutionTemplateFile() error = %v", err)
	}
}

func runCLI(t *testing.T, apiURL string, args ...string) string {
	t.Helper()
	var stdout, stderr bytes.Buffer
	allArgs := append([]string{"--api-url", apiURL, "--json"}, args...)
	if exitCode := (CLI{Stdout: &stdout, Stderr: &stderr}).Run(allArgs); exitCode != 0 {
		t.Fatalf("CLI %v exit=%d stdout=%s stderr=%s", args, exitCode, stdout.String(), stderr.String())
	}
	return stdout.String()
}

func runCLIJSON(t *testing.T, apiURL string, args ...string) map[string]any {
	t.Helper()
	output := runCLI(t, apiURL, args...)
	var decoded map[string]any
	if err := json.Unmarshal([]byte(output), &decoded); err != nil {
		t.Fatalf("decode CLI output %q: %v", output, err)
	}
	return decoded
}

func TestBuiltInTemplateCommands(t *testing.T) {
	t.Parallel()

	server := newCLITestServer(t)
	defer server.Close()
	var listed []map[string]any
	if err := json.Unmarshal(
		[]byte(runCLI(t, server.URL, "solution-template", "list")),
		&listed,
	); err != nil {
		t.Fatalf("decode solution template list: %v", err)
	}
	if len(listed) < 3 {
		t.Fatalf("solution template count = %d", len(listed))
	}

	shown := runCLIJSON(t, server.URL, "solution-template", "show", "openai-compatible-chat")
	manifest, manifestOK := shown["manifest"].(map[string]any)
	if !manifestOK || manifest["provider"] != "openai-compatible" || shown["content_hash"] == "" {
		t.Fatalf("solution template show = %#v", shown)
	}
	if _, exists := shown["kind"]; exists {
		t.Fatalf("solution template show = %#v", shown)
	}
	var evaluations []map[string]any
	if err := json.Unmarshal(
		[]byte(runCLI(t, server.URL, "evaluation-template", "list")),
		&evaluations,
	); err != nil {
		t.Fatalf("decode evaluation template list: %v", err)
	}
	if len(evaluations) < 4 {
		t.Fatalf("evaluation template count = %d", len(evaluations))
	}

	var stdout, stderr bytes.Buffer
	cli := CLI{Stdout: &stdout, Stderr: &stderr}
	if exitCode := cli.Run([]string{"stage-kit", "list"}); exitCode == 0 {
		t.Fatalf("legacy stage-kit command unexpectedly succeeded")
	}
}

func TestProviderCatalogCommand(t *testing.T) {
	t.Parallel()

	var stdout, stderr bytes.Buffer
	cli := CLI{Stdout: &stdout, Stderr: &stderr}
	if exitCode := cli.Run([]string{"provider", "list"}); exitCode == 0 {
		t.Fatalf("legacy provider command unexpectedly succeeded")
	}
}

func TestUserTemplateUploadExportAndInstantiate(t *testing.T) {
	t.Parallel()

	server := newCLITestServer(t)
	defer server.Close()

	templatePath := filepath.Join(t.TempDir(), "evaluation.yaml")
	if err := os.WriteFile(
		templatePath,
		[]byte("id: custom-output\nversion: \"1\"\nname: Custom output\nmethod_kind: deterministic\nmetrics:\n  - name: output_match\n    version: \"1\"\n    direction: higher\n    scope: aggregate\n"),
		0o600,
	); err != nil {
		t.Fatal(err)
	}

	created := runCLIJSON(t, server.URL, "evaluation-template", "apply", "--file", templatePath)
	if created["id"] != "custom-output" || created["source"] != "user" {
		t.Fatalf("created template = %#v", created)
	}
	shown := runCLIJSON(t, server.URL, "evaluation-template", "show", "custom-output")
	if shown["method_kind"] != "deterministic" {
		t.Fatalf("shown template = %#v", shown)
	}
}

func newCLITestServer(t *testing.T) *httptest.Server {
	t.Helper()
	repository := store.NewMemoryRepository()
	app := &apiserver.App{
		Repository: repository,
		Artifacts:  artifact.NewMemoryStore(),
		Config:     apiserver.Config{UploadLimitBytes: 1024 * 1024},
	}
	router, err := apiserver.NewRouter(app, gin.TestMode)
	if err != nil {
		t.Fatal(err)
	}
	return httptest.NewServer(router)
}
