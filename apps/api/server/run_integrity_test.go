package server

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/shenlan-ai/SolutionBench/packages/core/artifact"
	"github.com/shenlan-ai/SolutionBench/packages/core/cancellation"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

type runIntegrityAPI struct {
	server     *httptest.Server
	repository *store.MemoryRepository
	app        *App
}

func newRunIntegrityAPI(t *testing.T, bus cancellation.Bus) runIntegrityAPI {
	t.Helper()
	repository := store.NewMemoryRepository()
	app := &App{
		Repository:   repository,
		Artifacts:    artifact.NewMemoryStore(),
		Cancellation: bus,
		Config:       Config{UploadLimitBytes: 1024 * 1024, SSEPollInterval: 10 * time.Millisecond, SSEHeartbeat: time.Second, EnableAudit: true},
	}
	router, err := NewRouter(app, gin.TestMode)
	if err != nil {
		t.Fatal(err)
	}
	server := httptest.NewServer(router)
	t.Cleanup(server.Close)
	return runIntegrityAPI{server: server, repository: repository, app: app}
}

func seedRunIntegrityResources(t *testing.T, repository *store.MemoryRepository) (string, string, string) {
	t.Helper()
	ctx := context.Background()
	now := time.Now().UTC()

	task := model.Task{
		ID:           "task-run-integrity",
		Name:         "run integrity task",
		Version:      "1",
		Kind:         model.TaskKindTextClassification,
		Labels:       []string{"positive", "negative"},
		InputSchema:  []byte(`{"type":"object"}`),
		OutputSchema: []byte(`{"type":"object"}`),
		CreatedAt:    now,
	}
	if _, err := repository.CreateTask(ctx, task); err != nil {
		t.Fatal(err)
	}

	dataset := model.Dataset{ID: "dataset-run-integrity", Name: "run integrity dataset", CreatedAt: now, UpdatedAt: now}
	if _, err := repository.CreateDataset(ctx, dataset); err != nil {
		t.Fatal(err)
	}
	session := model.ImportSession{
		ID:        "import-run-integrity",
		DatasetID: dataset.ID,
		Status:    "preview",
		Schema:    model.DatasetSchema{IDField: "case_id", Confirmed: true},
		CreatedAt: now,
	}
	if _, err := repository.CreateImportSession(ctx, session); err != nil {
		t.Fatal(err)
	}
	version := model.DatasetVersion{
		ID:          "version-run-integrity",
		DatasetID:   dataset.ID,
		Version:     1,
		Status:      model.DatasetVersionActive,
		Schema:      session.Schema,
		CaseCount:   1,
		ContentHash: "sha256:dataset-run-integrity",
		CreatedAt:   now,
		ConfirmedAt: &now,
	}
	cases := []model.Case{{
		ID:               "case-run-integrity",
		DatasetVersionID: version.ID,
		ExternalID:       "1",
		Input:            map[string]any{"text": "hello"},
		ReferenceOutput:  map[string]any{"label": "positive"},
		Ordinal:          0,
	}}
	if _, err := repository.ConfirmImport(ctx, session.ID, version, cases); err != nil {
		t.Fatal(err)
	}

	solution := model.Solution{
		ID:       "solution-run-integrity",
		Name:     "run integrity solution",
		Version:  "1",
		TaskID:   task.ID,
		Provider: model.ProviderHTTP,
		Manifest: model.SolutionManifest{
			APIVersion: "solutionbench/v1",
			Kind:       "Solution",
			Name:       "run integrity solution",
			Version:    "1",
			Provider:   model.ProviderHTTP,
			Task:       model.ManifestTaskRef{ID: task.ID, Kind: string(task.Kind), Version: task.Version},
			Mapping: model.MappingSpec{
				Version: model.MappingVersionV1,
				Input:   map[string]any{"text": "$.case.input.text"},
				Output:  map[string]any{"label": "$.response.label"},
			},
			Config: map[string]any{"url": "http://127.0.0.1:1"},
		},
		CreatedAt: now,
		UpdatedAt: now,
	}
	if _, err := repository.CreateSolution(ctx, solution); err != nil {
		t.Fatal(err)
	}
	return task.ID, version.ID, solution.ID
}

func runIntegrityPayload(taskID, versionID, solutionID string) map[string]any {
	return map[string]any{
		"task_id":            taskID,
		"dataset_version_id": versionID,
		"solution_id":        solutionID,
	}
}

func createRunIntegrityRecord(t *testing.T, repository *store.MemoryRepository, run model.Run) model.Run {
	t.Helper()
	if run.CreatedAt.IsZero() {
		run.CreatedAt = time.Now().UTC()
	}
	if run.IdempotencyKey == "" {
		run.IdempotencyKey = "idem-" + run.ID
	}
	if run.ConfigurationHash == "" {
		run.ConfigurationHash = "sha256:" + run.ID
	}
	created, err := repository.CreateRun(
		context.Background(),
		run,
		model.RunEvent{RunID: run.ID, Type: "run.queued", Status: run.Status},
		model.OutboxMessage{
			Topic:          "run:execute",
			AggregateType:  "run",
			AggregateID:    run.ID,
			IdempotencyKey: "run-execute:" + run.ID,
		},
	)
	if err != nil {
		t.Fatal(err)
	}
	return created
}

func postRunIntegrityBytes(client *http.Client, url string, payload []byte, idempotencyKey string) (int, []byte, error) {
	request, err := http.NewRequest(http.MethodPost, url, bytes.NewReader(payload))
	if err != nil {
		return 0, nil, err
	}
	request.Header.Set("Content-Type", "application/json")
	if idempotencyKey != "" {
		request.Header.Set("Idempotency-Key", idempotencyKey)
	}
	response, err := client.Do(request)
	if err != nil {
		return 0, nil, err
	}
	defer response.Body.Close()
	data, readErr := io.ReadAll(response.Body)
	return response.StatusCode, data, readErr
}

func responseErrorCode(t *testing.T, response map[string]any) string {
	t.Helper()
	errorBody, ok := response["error"].(map[string]any)
	if !ok {
		t.Fatalf("response has no error object: %#v", response)
	}
	code, _ := errorBody["code"].(string)
	return code
}

func TestRunIntegrityCreateIdempotencyAndConflict(t *testing.T) {
	t.Parallel()
	api := newRunIntegrityAPI(t, nil)
	taskID, versionID, solutionID := seedRunIntegrityResources(t, api.repository)
	payload := runIntegrityPayload(taskID, versionID, solutionID)
	encoded, err := json.Marshal(payload)
	if err != nil {
		t.Fatal(err)
	}

	const attempts = 8
	const key = "run-integrity-shared-key"
	client := &http.Client{Timeout: 10 * time.Second}
	responses := make(chan struct {
		status int
		body   []byte
		err    error
	}, attempts)
	var wait sync.WaitGroup
	for index := 0; index < attempts; index++ {
		wait.Go(func() {
			status, body, err := postRunIntegrityBytes(client, api.server.URL+"/api/v1/runs", encoded, key)
			responses <- struct {
				status int
				body   []byte
				err    error
			}{status: status, body: body, err: err}
		})
	}
	wait.Wait()
	close(responses)

	var runID string
	for response := range responses {
		if response.err != nil {
			t.Fatalf("concurrent create error: %v", response.err)
		}
		if response.status != http.StatusCreated {
			t.Fatalf("concurrent create status=%d body=%s", response.status, response.body)
		}
		var created struct {
			ID string `json:"id"`
		}
		if err := json.Unmarshal(response.body, &created); err != nil {
			t.Fatalf("decode concurrent create: %v body=%s", err, response.body)
		}
		if runID == "" {
			runID = created.ID
		} else if created.ID != runID {
			t.Fatalf("concurrent create returned %q and %q", runID, created.ID)
		}
	}
	if runID == "" {
		t.Fatal("concurrent create returned no run id")
	}

	runs, err := api.repository.ListRuns(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if len(runs) != 1 || runs[0].ID != runID {
		t.Fatalf("persisted runs = %#v, want one %q", runs, runID)
	}
	outbox, err := api.repository.ListOutbox(context.Background(), 100)
	if err != nil {
		t.Fatal(err)
	}
	if len(outbox) != 1 || outbox[0].Topic != "run:execute" {
		t.Fatalf("run create outbox = %#v", outbox)
	}
	events, err := api.repository.ListEventsAfter(context.Background(), runID, 0)
	if err != nil {
		t.Fatal(err)
	}
	if len(events) != 1 || events[0].Type != "run.queued" {
		t.Fatalf("run create events = %#v", events)
	}

	headers := http.Header{}
	headers.Set("Idempotency-Key", key)
	postJSON(t, api.server.URL+"/api/v1/runs", payload, http.StatusCreated, headers)
	different := runIntegrityPayload(taskID, versionID, solutionID)
	different["tags"] = map[string]any{"environment": "different"}
	conflict := postJSON(t, api.server.URL+"/api/v1/runs", different, http.StatusConflict, headers)
	if code := responseErrorCode(t, conflict); code != "conflict" {
		t.Fatalf("different configuration error code=%q body=%#v", code, conflict)
	}
}

type failingRunCancellationBus struct{}

func (failingRunCancellationBus) RequestCancel(context.Context, string) error {
	return fmt.Errorf("redis unavailable")
}

func (failingRunCancellationBus) Subscribe(context.Context, func(string)) error { return nil }

type blockingRunCancellationBus struct {
	started  chan struct{}
	deadline chan bool
}

func (bus *blockingRunCancellationBus) RequestCancel(ctx context.Context, _ string) error {
	close(bus.started)
	_, hasDeadline := ctx.Deadline()
	bus.deadline <- hasDeadline
	<-ctx.Done()
	return ctx.Err()
}

func (*blockingRunCancellationBus) Subscribe(context.Context, func(string)) error { return nil }

func TestRunIntegrityCancellationIsDatabaseAuthoritative(t *testing.T) {
	t.Run("redis failure still returns cancelled", func(t *testing.T) {
		api := newRunIntegrityAPI(t, failingRunCancellationBus{})
		run := createRunIntegrityRecord(t, api.repository, model.Run{ID: "run-cancel-bus-failure", Status: model.RunQueued})
		response := postJSON(t, api.server.URL+"/api/v1/runs/"+run.ID+"/cancel", nil, http.StatusOK)
		if response["status"] != string(model.RunCancelled) {
			t.Fatalf("cancel response = %#v", response)
		}
		stored, err := api.repository.GetRun(context.Background(), run.ID)
		if err != nil {
			t.Fatal(err)
		}
		if stored.Status != model.RunCancelled {
			t.Fatalf("stored run status = %q, want cancelled", stored.Status)
		}
	})

	t.Run("blocked redis publish does not block response", func(t *testing.T) {
		bus := &blockingRunCancellationBus{started: make(chan struct{}), deadline: make(chan bool, 1)}
		api := newRunIntegrityAPI(t, bus)
		run := createRunIntegrityRecord(t, api.repository, model.Run{ID: "run-cancel-bus-blocked", Status: model.RunRunning})
		started := time.Now()
		status, body, err := postRunIntegrityBytes(
			&http.Client{Timeout: 3 * time.Second},
			api.server.URL+"/api/v1/runs/"+run.ID+"/cancel",
			nil,
			"",
		)
		elapsed := time.Since(started)
		if err != nil {
			t.Fatalf("cancel request: %v", err)
		}
		if status != http.StatusOK {
			t.Fatalf("cancel status=%d body=%s", status, body)
		}
		if elapsed >= 2*time.Second {
			t.Fatalf("cancel response took %s, want bounded publish timeout", elapsed)
		}
		select {
		case <-bus.started:
		default:
			t.Fatal("cancellation bus was not invoked")
		}
		if !<-bus.deadline {
			t.Fatal("cancellation publish context had no deadline")
		}
		var response map[string]any
		if err := json.Unmarshal(body, &response); err != nil {
			t.Fatalf("decode cancel response: %v", err)
		}
		if response["status"] != string(model.RunCancelled) {
			t.Fatalf("cancel response = %#v", response)
		}
		stored, err := api.repository.GetRun(context.Background(), run.ID)
		if err != nil {
			t.Fatal(err)
		}
		if stored.Status != model.RunCancelled {
			t.Fatalf("stored run status = %q, want cancelled", stored.Status)
		}
	})

	t.Run("nil bus still cancels", func(t *testing.T) {
		api := newRunIntegrityAPI(t, nil)
		run := createRunIntegrityRecord(t, api.repository, model.Run{ID: "run-cancel-nil-bus", Status: model.RunQueued})
		postJSON(t, api.server.URL+"/api/v1/runs/"+run.ID+"/cancel", nil, http.StatusOK)
		stored, err := api.repository.GetRun(context.Background(), run.ID)
		if err != nil {
			t.Fatal(err)
		}
		if stored.Status != model.RunCancelled {
			t.Fatalf("stored run status = %q, want cancelled", stored.Status)
		}
	})

	t.Run("terminal run returns conflict", func(t *testing.T) {
		api := newRunIntegrityAPI(t, nil)
		run := createRunIntegrityRecord(t, api.repository, model.Run{ID: "run-cancel-terminal", Status: model.RunSucceeded})
		response := postJSON(t, api.server.URL+"/api/v1/runs/"+run.ID+"/cancel", nil, http.StatusConflict)
		if code := responseErrorCode(t, response); code != "invalid_state" {
			t.Fatalf("terminal cancel error code=%q body=%#v", code, response)
		}
	})
}

func TestRunIntegrityManualJudgeRequiresSucceeded(t *testing.T) {
	t.Parallel()
	api := newRunIntegrityAPI(t, nil)
	running := createRunIntegrityRecord(t, api.repository, model.Run{ID: "run-judge-running", Status: model.RunRunning})
	response := postJSON(t, api.server.URL+"/api/v1/runs/"+running.ID+"/judge", map[string]any{}, http.StatusConflict)
	if code := responseErrorCode(t, response); code != "run_not_succeeded" {
		t.Fatalf("non-succeeded judge error code=%q body=%#v", code, response)
	}
	results, err := api.repository.ListJudgeResults(context.Background(), running.ID)
	if err != nil {
		t.Fatal(err)
	}
	if len(results) != 0 {
		t.Fatalf("non-succeeded judge created results: %#v", results)
	}
	outbox, err := api.repository.ListOutbox(context.Background(), 100)
	if err != nil {
		t.Fatal(err)
	}
	for _, message := range outbox {
		if message.Topic == "run:judge" {
			t.Fatalf("non-succeeded judge created outbox: %#v", message)
		}
	}

	succeeded := createRunIntegrityRecord(t, api.repository, model.Run{ID: "run-judge-succeeded", Status: model.RunSucceeded})
	accepted := postJSON(t, api.server.URL+"/api/v1/runs/"+succeeded.ID+"/judge", map[string]any{
		"rubric_id":          "rubric-run-integrity",
		"mode":               "pointwise",
		"judge_solution_ids": []string{"judge-run-integrity"},
	}, http.StatusAccepted)
	if accepted["status"] != "queued" {
		t.Fatalf("succeeded judge response = %#v", accepted)
	}
	outbox, err = api.repository.ListOutbox(context.Background(), 100)
	if err != nil {
		t.Fatal(err)
	}
	judgeMessages := 0
	for _, message := range outbox {
		if message.Topic == "run:judge" {
			judgeMessages++
		}
	}
	if judgeMessages != 1 {
		t.Fatalf("succeeded judge outbox count = %d, messages=%#v", judgeMessages, outbox)
	}
}
