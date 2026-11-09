package integration

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"

	apiserver "github.com/shenlan-ai/SolutionBench/apps/api/server"
	"github.com/shenlan-ai/SolutionBench/packages/core/artifact"
	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
	"github.com/shenlan-ai/SolutionBench/packages/core/worker"
	sdk "github.com/shenlan-ai/SolutionBench/packages/sdk-go"
	httprunner "github.com/shenlan-ai/SolutionBench/runners/http"
)

type integrationProviderFactory struct {
	provider execution.Provider
}

func (factory integrationProviderFactory) For(_ model.Task) (execution.Provider, error) {
	return factory.provider, nil
}

func TestRunLifecycleEventsAndMetrics(t *testing.T) {
	gin.SetMode(gin.TestMode)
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
	server := httptest.NewServer(router)
	defer server.Close()
	providerServer := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, request *http.Request) {
		var body map[string]any
		if err := json.NewDecoder(request.Body).Decode(&body); err != nil {
			t.Errorf("decode provider request: %v", err)
		}
		input, _ := body["input"].(map[string]any)
		text, _ := input["text"].(string)
		if text != "great" && text != "bad" {
			t.Errorf("provider request body = %#v", body)
		}
		writer.Header().Set("Content-Type", "application/json")
		if text == "great" {
			_, _ = writer.Write([]byte(`{"label":"positive"}`))
		} else {
			_, _ = writer.Write([]byte(`{"label":"negative"}`))
		}
	}))
	defer providerServer.Close()

	client := sdk.New(server.URL)
	ctx := context.Background()
	if _, err := client.CreateTask(ctx, map[string]any{
		"id":            "text-classification",
		"name":          "文本分类",
		"version":       "1",
		"task_kind":     "text-classification",
		"labels":        []string{"positive", "negative"},
		"input_schema":  map[string]any{"type": "object"},
		"output_schema": map[string]any{"type": "object"},
	}); err != nil {
		t.Fatal(err)
	}
	dataset, err := client.CreateDataset(ctx, map[string]any{"name": "seed"})
	if err != nil {
		t.Fatal(err)
	}
	session, err := client.ImportDataset(ctx, dataset.ID, sdk.ImportRequest{
		Format:     "csv",
		IDField:    "case_id",
		LabelField: "output",
		Filename:   "seed.csv",
		Reader:     bytes.NewBufferString("case_id,text,output\n1,great,positive\n2,bad,negative\n"),
	})
	if err != nil {
		t.Fatal(err)
	}
	version, err := client.ConfirmImport(ctx, session.ID, map[string]any{
		"id_field":         session.Schema.IDField,
		"label_field":      session.Schema.LabelField,
		"fields":           session.Schema.Fields,
		"slice_candidates": session.Schema.SliceCandidates,
	})
	if err != nil {
		t.Fatal(err)
	}
	if _, err := client.CreateSolutionTemplate(ctx, model.SolutionTemplate{
		ID:          "integration-http",
		Version:     "1",
		Name:        "Integration HTTP",
		Description: "Custom HTTP solution used to verify provider execution after built-in template reduction.",
		Source:      model.TemplateSourceUser,
		Manifest: model.SolutionManifest{
			APIVersion: "solutionbench/v1",
			Kind:       "Solution",
			Name:       "integration-http",
			Version:    "1",
			Provider:   model.ProviderHTTP,
			Task:       model.ManifestTaskRef{ID: "placeholder", Version: "1"},
			Mapping: model.MappingSpec{
				Version: model.MappingVersionV1,
				Input:   map[string]any{"input": "$.case.input"},
				Output:  map[string]any{"label": "$.response.label"},
			},
			Config: map[string]any{
				"url":      providerServer.URL,
				"request":  map[string]any{"encoding": "json"},
				"response": map[string]any{"encoding": "json"},
			},
			Runtime: model.RuntimeLimits{
				AllowNetwork: []string{"127.0.0.1"},
			},
		},
	}); err != nil {
		t.Fatal(err)
	}
	solution, err := client.InstantiateSolution(
		ctx,
		"integration-http",
		"1",
		"text-classification",
		"1",
		map[string]any{"name": "Integration HTTP"},
	)
	if err != nil {
		t.Fatal(err)
	}
	evaluationTemplate, err := client.CreateEvaluationTemplate(ctx, model.EvaluationTemplate{
		ID:              "integration-exact-label",
		Version:         "1",
		Name:            "Integration exact label",
		Description:     "Compare the normalized label with the imported reference label.",
		MethodKind:      model.EvaluationMethodDeterministic,
		ReferencePolicy: model.ReferencePolicyRequired,
		Metrics: []model.EvaluationMetricDefinition{
			{
				Name:        "accuracy",
				Version:     "1",
				Direction:   model.MetricDirectionHigher,
				Scope:       "aggregate",
				Aggregation: "rate",
				Evaluator: &model.EvaluatorSpec{
					Name:          "accuracy",
					Type:          "exact-match",
					ReferencePath: "reference_output.label",
					OutputPath:    "label",
				},
			},
		},
		RequiredInputPaths: []string{"input"},
		RequiredRefPaths:   []string{"reference_output.label"},
	})
	if err != nil {
		t.Fatal(err)
	}
	plan, err := client.CreateBenchmarkPlan(ctx, model.BenchmarkPlan{
		ID:               "integration-plan",
		Name:             "integration plan",
		Version:          "1",
		TaskID:           "text-classification",
		TaskVersion:      "1",
		DatasetVersionID: version.ID,
		SolutionRevisions: []model.SolutionRevisionRef{
			{SolutionID: solution.ID, Version: solution.Version},
		},
		EvaluationBindings: []model.EvaluationBinding{
			{
				Name:            "quality",
				TemplateID:      evaluationTemplate.ID,
				TemplateVersion: evaluationTemplate.Version,
			},
			{
				Name:            "annotation",
				TemplateID:      "human-review",
				TemplateVersion: "1",
				Parameters: map[string]any{
					"publish_mapping": map[string]any{"label": "label"},
				},
			},
		},
		Repetitions: 1,
		ExecutionPolicy: model.ExecutionPolicy{
			Version:     model.ExecutionPolicyVersion,
			Concurrency: 2,
		},
	})
	if err != nil {
		t.Fatal(err)
	}
	execution, err := client.ExecuteBenchmarkPlan(ctx, plan.ID, "integration-plan-execution")
	if err != nil {
		t.Fatal(err)
	}
	runIDs, err := repository.ListRunGroupMembers(ctx, execution.RunGroupID)
	if err != nil || len(runIDs) != 1 {
		t.Fatalf("plan run members = %#v, error = %v", runIDs, err)
	}
	run, err := client.GetRun(ctx, runIDs[0])
	if err != nil {
		t.Fatal(err)
	}
	service := worker.Service{
		Repository: repository,
		Providers:  integrationProviderFactory{provider: httprunner.NewHTTPProvider()},
		Workers:    2,
	}
	if err := service.ProcessRun(ctx, run.ID); err != nil {
		t.Fatal(err)
	}
	finished, err := client.GetRun(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	if finished.Status != model.RunSucceeded || finished.Summary.Metrics == nil {
		caseResults, _ := client.ListRunResults(ctx, run.ID)
		for _, result := range caseResults {
			t.Logf("case %s error: %#v raw=%#v normalized=%#v", result.CaseID, result.Error, result.RawOutput, result.NormalizedOutput)
		}
		t.Fatalf("finished run = %#v", finished)
	}
	metricResults, err := client.ListRunMetrics(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	if len(metricResults) == 0 {
		t.Fatal("metric results are empty")
	}
	caseResults, err := client.ListRunResults(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	if len(caseResults) != 2 {
		t.Fatalf("case result count = %d", len(caseResults))
	}
	reviews, err := client.ListReviews(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	if len(reviews) != 1 {
		t.Fatalf("reviews = %#v", reviews)
	}
	review := reviews[0]
	if review.EvaluationTemplateID != "human-review" || review.ReviewConfig == nil {
		t.Fatalf("review provenance = %#v", review)
	}
	reviewItems, err := client.ListReviewItems(ctx, run.ID, review.ID)
	if err != nil {
		t.Fatal(err)
	}
	for _, item := range reviewItems {
		if _, _, err := client.UpdateReviewItem(ctx, run.ID, review.ID, item.ID, map[string]any{
			"verdict":       "pass",
			"score":         5,
			"reviewer":      "integration",
			"notes":         "verified",
			"review_output": map[string]any{"verdict": "pass", "score": 5, "label": "positive"},
		}); err != nil {
			t.Fatal(err)
		}
	}
	completedReview, err := client.CompleteReview(ctx, run.ID, review.ID)
	if err != nil {
		t.Fatal(err)
	}
	if completedReview.Status != model.ReviewStatusCompleted {
		t.Fatalf("completed review = %#v", completedReview)
	}
	derivedVersion, err := client.PublishReview(ctx, run.ID, review.ID)
	if err != nil {
		t.Fatal(err)
	}
	if derivedVersion.Lineage == nil || derivedVersion.Lineage.ReviewSessionID != review.ID {
		t.Fatalf("derived dataset version = %#v", derivedVersion)
	}
	reportDocument, err := client.GetRunReport(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	if reportDocument.APIVersion != "solutionbench/report/v1" || len(reportDocument.Reviews) != 1 {
		t.Fatalf("report = %#v", reportDocument)
	}
	htmlReport, contentType, err := client.GetRunReportBytes(ctx, run.ID, "html")
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(contentType, "text/html") || !strings.Contains(string(htmlReport), "SolutionBench Run Report") {
		t.Fatalf("HTML report = %q %q", contentType, htmlReport)
	}

	events := make([]map[string]any, 0)
	if err := client.RunEvents(ctx, run.ID, 0, func(event map[string]any) error {
		events = append(events, event)
		return nil
	}); err != nil {
		t.Fatal(err)
	}
	if len(events) < 3 {
		t.Fatalf("event count = %d", len(events))
	}
}
