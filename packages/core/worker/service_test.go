package worker

import (
	"context"
	"os"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/mapping"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/schema"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

type fakeEvaluationExecutor struct {
	called  bool
	binding model.ResolvedEvaluationBinding
}

func (executor *fakeEvaluationExecutor) ExecuteEvaluationMethod(
	_ context.Context,
	_ model.Run,
	binding model.ResolvedEvaluationBinding,
	_ []model.Case,
	_ []model.CaseResult,
) ([]model.MetricResult, error) {
	executor.called = true
	executor.binding = binding
	return []model.MetricResult{{MetricName: binding.Name, MetricVersion: "fake-v1"}}, nil
}

func TestPlanEvaluationMethodDispatch(t *testing.T) {
	t.Parallel()

	repository := store.NewMemoryRepository()
	plan := model.BenchmarkPlan{
		ID:               "plan-dispatch",
		Name:             "dispatch",
		Version:          "1",
		TaskID:           "task",
		TaskVersion:      "1",
		DatasetVersionID: "dsv",
		CandidateSolutionIDs: []string{
			"solution",
		},
		EvaluationBindings: []model.EvaluationBinding{
			{Name: "judge", TemplateID: "judge", TemplateVersion: "1"},
		},
		PlanSnapshot: model.PlanSnapshot{
			Version:          model.PlanSnapshotVersion,
			Task:             model.TaskRevisionRef{ID: "task", Version: "1"},
			DatasetVersionID: "dsv",
			Solutions:        []model.SolutionRevisionRef{{SolutionID: "solution", Version: "1"}},
			Evaluations: []model.ResolvedEvaluationBinding{
				{
					Version:         model.EvaluationBindingVersion,
					Name:            "judge",
					TemplateID:      "judge",
					TemplateVersion: "1",
					MethodKind:      model.EvaluationMethodLLMJudge,
					Metrics: []model.ResolvedMetricDefinition{
						{
							EvaluationMetricDefinition: model.EvaluationMetricDefinition{
								Name:      "judge_score",
								Version:   "1",
								Direction: model.MetricDirectionHigher,
							},
							ResolvedDirection: model.MetricDirectionHigher,
						},
					},
				},
			},
			Repetitions: 1,
		},
		Repetitions: 1,
		CreatedAt:   time.Now().UTC(),
	}
	if _, err := repository.CreateBenchmarkPlan(context.Background(), plan); err != nil {
		t.Fatal(err)
	}
	executor := &fakeEvaluationExecutor{}
	service := Service{Repository: repository, Evaluations: executor}
	metrics, err := service.executePlanEvaluationMethods(
		context.Background(),
		&plan.PlanSnapshot,
		model.Run{ID: "run", PlanID: plan.ID},
		[]model.Case{{ID: "case", Ordinal: 0}},
		[]model.CaseResult{{ID: "result", RunID: "run", CaseID: "case", Status: "succeeded"}},
	)
	if err != nil {
		t.Fatal(err)
	}
	if !executor.called || len(metrics) != 1 || metrics[0].MetricName != "judge" {
		t.Fatalf("dispatch result = %#v, called=%t", metrics, executor.called)
	}
	service.Evaluations = nil
	_, err = service.executePlanEvaluationMethods(
		context.Background(),
		&plan.PlanSnapshot,
		model.Run{ID: "run", PlanID: plan.ID},
		nil,
		nil,
	)
	if err == nil {
		t.Fatalf("missing executor error = %v", err)
	}
}

type fakeProvider struct {
	label string
}

func (provider fakeProvider) Execute(_ context.Context, _ execution.Request) execution.Result {
	return execution.Result{
		RawOutput:        map[string]any{"label": provider.label},
		NormalizedOutput: map[string]any{"label": provider.label},
		Latency:          10 * time.Millisecond,
		EnvironmentHash:  "sha256:test",
	}
}

type fakeFactory struct {
	provider execution.Provider
}

func (factory fakeFactory) For(_ model.Task) (execution.Provider, error) {
	return factory.provider, nil
}

type blockingProvider struct {
	started chan struct{}
}

func (provider blockingProvider) Execute(ctx context.Context, _ execution.Request) execution.Result {
	close(provider.started)
	<-ctx.Done()
	return execution.Result{
		Error: &model.ExecutionError{
			Class:     string(execution.ErrorCancelled),
			Code:      "cancelled",
			Message:   ctx.Err().Error(),
			Retryable: false,
		},
	}
}

type invalidOutputProvider struct{}

func (invalidOutputProvider) Execute(context.Context, execution.Request) execution.Result {
	return execution.Result{
		RawOutput:       map[string]any{"label": "other"},
		EnvironmentHash: "sha256:test",
	}
}

func TestWorkerCompletesRunAndComputesMetrics(t *testing.T) {
	t.Parallel()

	ctx := context.Background()
	repository := store.NewMemoryRepository()
	task := model.Task{
		ID:           "task_1",
		Name:         "classification",
		Version:      "1",
		Kind:         model.TaskKindTextClassification,
		Labels:       []string{"positive", "negative"},
		OutputSchema: []byte(`{"type":"object","required":["label"],"properties":{"label":{"type":"string","enum":["positive","negative"]}}}`),
	}
	if _, err := repository.CreateTask(ctx, task); err != nil {
		t.Fatal(err)
	}
	version := model.DatasetVersion{ID: "dsv_1", DatasetID: "dataset_1", Version: 1, Status: model.DatasetVersionActive}
	session := model.ImportSession{ID: "import_1", DatasetID: "dataset_1", Status: "preview"}
	if _, err := repository.CreateImportSession(ctx, session); err != nil {
		t.Fatal(err)
	}
	cases := []model.Case{
		{ID: "case_1", DatasetVersionID: version.ID, Input: map[string]any{"text": "good"}, ReferenceOutput: map[string]any{"label": "positive"}},
		{ID: "case_2", DatasetVersionID: version.ID, Input: map[string]any{"text": "bad"}, ReferenceOutput: map[string]any{"label": "negative"}},
	}
	if _, err := repository.ConfirmImport(ctx, session.ID, version, cases); err != nil {
		t.Fatal(err)
	}
	solution := model.Solution{
		ID:       "solution_1",
		Name:     "fake",
		Version:  "1",
		TaskID:   task.ID,
		Provider: model.ProviderHTTP,
		Manifest: model.SolutionManifest{
			Provider: model.ProviderHTTP,
			Task:     model.ManifestTaskRef{ID: task.ID, Kind: string(task.Kind), Version: task.Version},
			Mapping: model.MappingSpec{
				Version: model.MappingVersionV1,
				Input: map[string]any{
					"text": "$.case.input.text",
				},
				Output: map[string]any{
					"label": "$.response.label",
				},
			},
		},
	}
	if _, err := repository.CreateSolution(ctx, solution); err != nil {
		t.Fatal(err)
	}
	run := model.Run{
		ID:                "run_1",
		TaskID:            task.ID,
		DatasetVersionID:  version.ID,
		SolutionID:        solution.ID,
		Status:            model.RunQueued,
		IdempotencyKey:    "idem",
		ConfigurationHash: "sha256:worker-success",
		TotalCases:        len(cases),
	}
	if _, err := repository.CreateRun(
		ctx,
		run,
		model.RunEvent{Type: "run.queued", Status: model.RunQueued},
		model.OutboxMessage{Topic: "run:execute", AggregateID: run.ID, IdempotencyKey: "outbox-1"},
	); err != nil {
		t.Fatal(err)
	}

	service := Service{
		Repository: repository,
		Providers:  fakeFactory{provider: fakeProvider{label: "positive"}},
		Workers:    2,
		MediaRoot:  t.TempDir(),
	}
	if err := service.ProcessRun(ctx, run.ID); err != nil {
		t.Fatalf("ProcessRun() error = %v", err)
	}
	finished, err := repository.GetRun(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	if finished.Status != model.RunSucceeded || len(finished.Summary.Metrics) == 0 || finished.Summary.Mapping == nil {
		t.Fatalf("finished run = %#v", finished)
	}
	results, err := repository.ListCaseResults(ctx, run.ID)
	if err != nil || len(results) != 2 {
		t.Fatalf("results = %d, %v", len(results), err)
	}
	assertDirectoryEmpty(t, service.MediaRoot)
}

func TestCreateReviewForBindingUsesResolvedConfiguration(t *testing.T) {
	t.Parallel()

	ctx := context.Background()
	repository := store.NewMemoryRepository()
	version := model.DatasetVersion{
		ID:        "dsv_review",
		DatasetID: "dataset_review",
		Version:   1,
		Status:    model.DatasetVersionActive,
	}
	session := model.ImportSession{ID: "import_review", DatasetID: version.DatasetID, Status: "preview"}
	if _, err := repository.CreateImportSession(ctx, session); err != nil {
		t.Fatal(err)
	}
	cases := []model.Case{
		{ID: "case_review_1", DatasetVersionID: version.ID, ExternalID: "row-1", Input: map[string]any{"text": "one"}},
		{ID: "case_review_2", DatasetVersionID: version.ID, ExternalID: "row-2", Input: map[string]any{"text": "two"}},
	}
	if _, err := repository.ConfirmImport(ctx, session.ID, version, cases); err != nil {
		t.Fatal(err)
	}
	run := model.Run{
		ID:                "run_review",
		TaskID:            "task_review",
		DatasetVersionID:  version.ID,
		SolutionID:        "solution_review",
		Status:            model.RunSucceeded,
		TotalCases:        len(cases),
		IdempotencyKey:    "run-review",
		ConfigurationHash: "sha256:worker-review",
	}
	if _, err := repository.CreateRun(
		ctx,
		run,
		model.RunEvent{Type: "run.succeeded", Status: model.RunSucceeded},
		model.OutboxMessage{Topic: "run:execute", AggregateID: run.ID, IdempotencyKey: "outbox-review"},
	); err != nil {
		t.Fatal(err)
	}
	service := Service{Repository: repository}
	binding := model.ResolvedEvaluationBinding{
		Name:            "annotate",
		TemplateID:      "human-review",
		TemplateVersion: "1",
		MethodKind:      model.EvaluationMethodHumanReview,
		Parameters:      map[string]any{"max_cases": float64(1)},
		HumanReview: &model.HumanReviewConfig{
			Mode:                model.HumanReviewLabelAnnotation,
			ReviewersPerCase:    2,
			RequireAdjudication: true,
			Visibility:          model.HumanReviewInputOnly,
			OutputSchema:        map[string]any{"type": "object"},
			PublishMapping:      map[string]string{"label": "label"},
		},
	}
	results := []model.CaseResult{
		{ID: "result_review_1", RunID: run.ID, CaseID: cases[0].ID, Status: "succeeded", NormalizedOutput: map[string]any{"label": "one"}},
		{ID: "result_review_2", RunID: run.ID, CaseID: cases[1].ID, Status: "succeeded", NormalizedOutput: map[string]any{"label": "two"}},
	}
	if err := service.createReviewForBinding(ctx, run, binding, cases, results); err != nil {
		t.Fatal(err)
	}
	sessions, err := repository.ListReviewSessions(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	if len(sessions) != 1 {
		t.Fatalf("sessions = %#v", sessions)
	}
	created := sessions[0]
	if created.EvaluationTemplateID != binding.TemplateID ||
		created.EvaluationTemplateVer != binding.TemplateVersion ||
		created.EvaluationBindingName != binding.Name ||
		created.ReviewConfig == nil ||
		created.ReviewConfig.Mode != model.HumanReviewLabelAnnotation ||
		created.ReviewConfig.ReviewersPerCase != 2 ||
		!created.Blind ||
		!created.HideMetrics {
		t.Fatalf("review session = %#v", created)
	}
	items, err := repository.ListReviewItems(ctx, created.ID)
	if err != nil {
		t.Fatal(err)
	}
	if len(items) != 1 || items[0].CaseID != cases[0].ID {
		t.Fatalf("review items = %#v", items)
	}
}

func TestWorkerCancelsAnActiveRun(t *testing.T) {
	t.Parallel()

	ctx := context.Background()
	repository := store.NewMemoryRepository()
	task := model.Task{
		ID:           "task_cancel",
		Name:         "classification",
		Version:      "1",
		Kind:         model.TaskKindTextClassification,
		Labels:       []string{"positive", "negative"},
		OutputSchema: []byte(`{"type":"object","required":["label"],"properties":{"label":{"type":"string"}}}`),
	}
	if _, err := repository.CreateTask(ctx, task); err != nil {
		t.Fatal(err)
	}
	session := model.ImportSession{ID: "import_cancel", DatasetID: "dataset_cancel", Status: "preview"}
	if _, err := repository.CreateImportSession(ctx, session); err != nil {
		t.Fatal(err)
	}
	version := model.DatasetVersion{ID: "dsv_cancel", DatasetID: session.DatasetID, Version: 1, Status: model.DatasetVersionActive}
	if _, err := repository.ConfirmImport(ctx, session.ID, version, []model.Case{{
		ID:               "case_cancel",
		DatasetVersionID: version.ID,
		Input:            map[string]any{"text": "good"},
		ReferenceOutput:  map[string]any{"label": "positive"},
	}}); err != nil {
		t.Fatal(err)
	}
	solution := model.Solution{ID: "solution_cancel", TaskID: task.ID, Provider: model.ProviderPythonCode}
	if _, err := repository.CreateSolution(ctx, solution); err != nil {
		t.Fatal(err)
	}
	run := model.Run{
		ID:                "run_cancel",
		TaskID:            task.ID,
		DatasetVersionID:  version.ID,
		SolutionID:        solution.ID,
		Status:            model.RunQueued,
		IdempotencyKey:    "cancel-idempotency",
		ConfigurationHash: "sha256:worker-cancel",
		TotalCases:        1,
	}
	if _, err := repository.CreateRun(
		ctx,
		run,
		model.RunEvent{Type: "run.queued", Status: model.RunQueued},
		model.OutboxMessage{Topic: "run:execute", AggregateID: run.ID, IdempotencyKey: "cancel-outbox"},
	); err != nil {
		t.Fatal(err)
	}

	registry := NewCancelFuncRegistry()
	provider := blockingProvider{started: make(chan struct{})}
	service := Service{
		Repository:               repository,
		Providers:                fakeFactory{provider: provider},
		Workers:                  1,
		Cancellations:            registry,
		CancellationPollInterval: 10 * time.Millisecond,
		MediaRoot:                t.TempDir(),
	}
	result := make(chan error, 1)
	go func() {
		result <- service.ProcessRun(ctx, run.ID)
	}()
	<-provider.started
	if _, err := repository.CancelRun(ctx, run.ID, model.RunEvent{
		RunID:   run.ID,
		Type:    "run.cancelled",
		Status:  model.RunCancelled,
		Message: "cancelled by test",
	}); err != nil {
		t.Fatal(err)
	}
	select {
	case err := <-result:
		if err != nil {
			t.Fatalf("ProcessRun() error = %v", err)
		}
	case <-time.After(2 * time.Second):
		t.Fatal("ProcessRun() did not observe database cancellation")
	}
	cancelled, err := repository.GetRun(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	if cancelled.Status != model.RunCancelled {
		t.Fatalf("run status = %s", cancelled.Status)
	}
	assertDirectoryEmpty(t, service.MediaRoot)
}

func TestWorkerCancelsAnActiveRunWithoutRegistry(t *testing.T) {
	t.Parallel()

	ctx := context.Background()
	repository := store.NewMemoryRepository()
	task := model.Task{
		ID:           "task_cancel_nil_registry",
		Name:         "classification",
		Version:      "1",
		Kind:         model.TaskKindTextClassification,
		Labels:       []string{"positive", "negative"},
		OutputSchema: []byte(`{"type":"object","required":["label"],"properties":{"label":{"type":"string"}}}`),
	}
	if _, err := repository.CreateTask(ctx, task); err != nil {
		t.Fatal(err)
	}
	session := model.ImportSession{ID: "import_cancel_nil_registry", DatasetID: "dataset_cancel_nil_registry", Status: "preview"}
	if _, err := repository.CreateImportSession(ctx, session); err != nil {
		t.Fatal(err)
	}
	version := model.DatasetVersion{ID: "dsv_cancel_nil_registry", DatasetID: session.DatasetID, Version: 1, Status: model.DatasetVersionActive}
	if _, err := repository.ConfirmImport(ctx, session.ID, version, []model.Case{{
		ID:               "case_cancel_nil_registry",
		DatasetVersionID: version.ID,
		Input:            map[string]any{"text": "good"},
		ReferenceOutput:  map[string]any{"label": "positive"},
	}}); err != nil {
		t.Fatal(err)
	}
	solution := model.Solution{ID: "solution_cancel_nil_registry", TaskID: task.ID, Provider: model.ProviderPythonCode}
	if _, err := repository.CreateSolution(ctx, solution); err != nil {
		t.Fatal(err)
	}
	run := model.Run{
		ID:                "run_cancel_nil_registry",
		TaskID:            task.ID,
		DatasetVersionID:  version.ID,
		SolutionID:        solution.ID,
		Status:            model.RunQueued,
		IdempotencyKey:    "cancel-nil-registry-idempotency",
		ConfigurationHash: "sha256:worker-cancel-nil-registry",
		TotalCases:        1,
	}
	if _, err := repository.CreateRun(
		ctx,
		run,
		model.RunEvent{Type: "run.queued", Status: model.RunQueued},
		model.OutboxMessage{Topic: "run:execute", AggregateID: run.ID, IdempotencyKey: "cancel-nil-registry-outbox"},
	); err != nil {
		t.Fatal(err)
	}

	provider := blockingProvider{started: make(chan struct{})}
	service := Service{
		Repository:               repository,
		Providers:                fakeFactory{provider: provider},
		Workers:                  1,
		CancellationPollInterval: 10 * time.Millisecond,
		MediaRoot:                t.TempDir(),
	}
	result := make(chan error, 1)
	go func() {
		result <- service.ProcessRun(ctx, run.ID)
	}()
	<-provider.started
	if _, err := repository.CancelRun(ctx, run.ID, model.RunEvent{
		RunID:   run.ID,
		Type:    "run.cancelled",
		Status:  model.RunCancelled,
		Message: "cancelled by test",
	}); err != nil {
		t.Fatal(err)
	}
	select {
	case err := <-result:
		if err != nil {
			t.Fatalf("ProcessRun() error = %v", err)
		}
	case <-time.After(2 * time.Second):
		t.Fatal("ProcessRun() did not observe database cancellation without a registry")
	}
	cancelled, err := repository.GetRun(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	if cancelled.Status != model.RunCancelled {
		t.Fatalf("run status = %s", cancelled.Status)
	}
	assertDirectoryEmpty(t, service.MediaRoot)
}
func TestWorkerCleansMediaAfterFailure(t *testing.T) {
	t.Parallel()

	ctx := context.Background()
	repository := store.NewMemoryRepository()
	run := model.Run{
		ID:                "run_missing_task",
		TaskID:            "missing",
		SolutionID:        "missing",
		Status:            model.RunQueued,
		IdempotencyKey:    "missing-task",
		ConfigurationHash: "sha256:worker-missing-task",
		TotalCases:        1,
	}
	if _, err := repository.CreateRun(
		ctx,
		run,
		model.RunEvent{Type: "run.queued", Status: model.RunQueued},
		model.OutboxMessage{Topic: "run:execute", AggregateID: run.ID, IdempotencyKey: "missing-task-outbox"},
	); err != nil {
		t.Fatal(err)
	}
	service := Service{
		Repository: repository,
		Providers:  fakeFactory{provider: fakeProvider{label: "positive"}},
		Workers:    1,
		MediaRoot:  t.TempDir(),
	}
	if err := service.ProcessRun(ctx, run.ID); err != nil {
		t.Fatalf("ProcessRun() error = %v", err)
	}
	failed, err := repository.GetRun(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	if failed.Status != model.RunFailed {
		t.Fatalf("run status = %s, want failed", failed.Status)
	}
	assertDirectoryEmpty(t, service.MediaRoot)
}

func assertDirectoryEmpty(t *testing.T, path string) {
	t.Helper()
	entries, err := os.ReadDir(path)
	if err != nil {
		t.Fatal(err)
	}
	if len(entries) != 0 {
		t.Fatalf("media directory contains %d entries after Run cleanup", len(entries))
	}
}

func TestExecuteCaseRejectsMappedOutputViolatingTaskSchema(t *testing.T) {
	t.Parallel()

	program, err := mapping.Compile(model.MappingSpec{
		Version: model.MappingVersionV1,
		Input:   map[string]any{"text": "$.case.input.text"},
		Output:  map[string]any{"label": "$.response.label"},
	})
	if err != nil {
		t.Fatal(err)
	}
	validator, err := schema.Compile([]byte(`{
		"type":"object",
		"required":["label"],
		"properties":{"label":{"enum":["positive","negative"]}}
	}`))
	if err != nil {
		t.Fatal(err)
	}
	service := Service{}
	result := service.executeCase(
		context.Background(),
		model.Run{ID: "run"},
		model.Solution{ID: "solution"},
		model.Case{ID: "case", Input: map[string]any{"text": "hello"}},
		invalidOutputProvider{},
		program,
		validator,
	)
	assertOutputSchemaFailure(t, result)
	if result.RawOutput["label"] != "other" {
		t.Fatalf("raw output was not preserved: %#v", result.RawOutput)
	}
}
