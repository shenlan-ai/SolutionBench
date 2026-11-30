package server

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/shenlan-ai/SolutionBench/packages/core/artifact"
	"github.com/shenlan-ai/SolutionBench/packages/core/metrics"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

type testAPI struct {
	server     *httptest.Server
	repository *store.MemoryRepository
}

func newTestAPI(t *testing.T) testAPI {
	t.Helper()
	repository := store.NewMemoryRepository()
	app := &App{
		Repository: repository,
		Artifacts:  artifact.NewMemoryStore(),
		Config:     Config{UploadLimitBytes: 1024 * 1024, SSEPollInterval: 10 * time.Millisecond, SSEHeartbeat: time.Second, EnableAudit: true},
	}
	router, err := NewRouter(app, gin.TestMode)
	if err != nil {
		t.Fatal(err)
	}
	return testAPI{server: httptest.NewServer(router), repository: repository}
}

func TestHealthOpenAPIAndUnsupportedVersion(t *testing.T) {
	t.Parallel()

	api := newTestAPI(t)
	defer api.server.Close()

	response, err := http.Get(api.server.URL + "/healthz")
	if err != nil {
		t.Fatal(err)
	}
	if response.StatusCode != http.StatusOK {
		t.Fatalf("health status = %d", response.StatusCode)
	}
	_ = response.Body.Close()

	response, err = http.Get(api.server.URL + "/openapi.yaml")
	if err != nil {
		t.Fatal(err)
	}
	document, _ := io.ReadAll(response.Body)
	_ = response.Body.Close()
	if response.StatusCode != http.StatusOK || !strings.Contains(string(document), "/api/v1/runs") {
		t.Fatalf("OpenAPI response status=%d", response.StatusCode)
	}

	response, err = http.Get(api.server.URL + "/api/v2/tasks")
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()
	if response.StatusCode != http.StatusNotFound {
		t.Fatalf("unsupported version status = %d", response.StatusCode)
	}
	var envelope struct {
		Error struct {
			Code string `json:"code"`
		} `json:"error"`
	}
	if err := json.NewDecoder(response.Body).Decode(&envelope); err != nil {
		t.Fatal(err)
	}
	if envelope.Error.Code != "unsupported_api_version" {
		t.Fatalf("error code = %q", envelope.Error.Code)
	}

	legacy := getJSON(t, api.server.URL+"/api/v1/providers", http.StatusGone)
	legacyError := legacy["error"].(map[string]any)
	if legacyError["code"] != "migration_required" {
		t.Fatalf("legacy provider response = %#v", legacy)
	}
}

func TestVerticalSliceResourcesAndSSERecovery(t *testing.T) {
	t.Parallel()

	api := newTestAPI(t)
	defer api.server.Close()

	task := postJSON(t, api.server.URL+"/api/v1/tasks", map[string]any{
		"id":            "text-classification",
		"name":          "文本分类",
		"version":       "1",
		"task_kind":     "text-classification",
		"labels":        []string{"positive", "negative"},
		"input_schema":  map[string]any{"type": "object"},
		"output_schema": map[string]any{"type": "object"},
	}, http.StatusCreated)
	if task["id"] != "text-classification" {
		t.Fatalf("task response = %#v", task)
	}

	dataset := postJSON(t, api.server.URL+"/api/v1/datasets", map[string]any{
		"name":        "sentiment",
		"description": "test data",
	}, http.StatusCreated)
	datasetID := dataset["id"].(string)

	importSession := uploadDataset(t, api.server.URL+"/api/v1/datasets/"+datasetID+"/imports")
	importID := importSession["id"].(string)
	schema := importSession["schema"].(map[string]any)
	fields := schema["fields"].([]any)
	confirm := postJSON(t, api.server.URL+"/api/v1/import-sessions/"+importID+"/confirm", map[string]any{
		"id_field":    "case_id",
		"label_field": "label",
		"fields":      fields,
	}, http.StatusCreated)
	versionID := confirm["id"].(string)

	solution := postJSON(t, api.server.URL+"/api/v1/solution-templates/openai-compatible-chat/instantiate?version=1", map[string]any{
		"task_id":      "text-classification",
		"task_version": "1",
		"parameters": map[string]any{
			"name":     "Test instance",
			"base_url": "http://127.0.0.1:1/v1",
			"model":    "benchmark-model",
		},
	}, http.StatusCreated)
	solutionID := solution["id"].(string)

	postJSON(t, api.server.URL+"/api/v1/solutions/"+solutionID+"/validate", nil, http.StatusOK)
	runResponse := postJSON(t, api.server.URL+"/api/v1/runs", map[string]any{
		"task_id":            "text-classification",
		"dataset_version_id": versionID,
		"solution_id":        solutionID,
		"baseline":           true,
	}, http.StatusCreated)
	runID := runResponse["id"].(string)

	cases, err := api.repository.ListCases(context.Background(), versionID)
	if err != nil {
		t.Fatal(err)
	}
	started, err := api.repository.TransitionRun(
		context.Background(),
		runID,
		model.RunQueued,
		model.RunRunning,
		model.RunEvent{RunID: runID, Type: "run.started", Status: model.RunRunning},
	)
	if err != nil {
		t.Fatal(err)
	}
	results := []model.CaseResult{
		{ID: "result-1", RunID: runID, CaseID: cases[0].ID, Status: "succeeded", NormalizedOutput: map[string]any{"label": "positive"}, LatencyMS: 5},
		{ID: "result-2", RunID: runID, CaseID: cases[1].ID, Status: "succeeded", NormalizedOutput: map[string]any{"label": "positive"}, LatencyMS: 6},
	}
	computed, summary, err := metrics.ComputeClassification(metrics.Evaluation{RunID: runID, Cases: cases, Results: results})
	if err != nil {
		t.Fatal(err)
	}
	completedAt := time.Now().UTC()
	started.Status = model.RunSucceeded
	started.CompletedCases = len(cases)
	started.CompletedAt = &completedAt
	started.Summary = summary
	if _, err := api.repository.CompleteRun(
		context.Background(),
		started,
		results,
		computed,
		model.RunEvent{RunID: runID, Type: "run.succeeded", Status: model.RunSucceeded},
	); err != nil {
		t.Fatal(err)
	}

	run := getJSON(t, api.server.URL+"/api/v1/runs/"+runID, http.StatusOK)
	if run["status"] != "succeeded" {
		t.Fatalf("run = %#v", run)
	}
	resultPage := getJSON(t, api.server.URL+"/api/v1/runs/"+runID+"/results?limit=1", http.StatusOK)
	if len(resultPage["items"].([]any)) != 1 || resultPage["next_cursor"] == nil {
		t.Fatalf("result page = %#v", resultPage)
	}
	nextPage := getJSON(t, api.server.URL+"/api/v1/runs/"+runID+"/results?limit=1&cursor="+resultPage["next_cursor"].(string), http.StatusOK)
	if len(nextPage["items"].([]any)) != 1 || nextPage["total"].(float64) != 2 {
		t.Fatalf("next result page = %#v", nextPage)
	}
	detail := getJSON(t, api.server.URL+"/api/v1/runs/"+runID+"/results/"+results[0].ID, http.StatusOK)
	if detail["result"].(map[string]any)["id"] != results[0].ID || detail["case"].(map[string]any)["id"] != cases[0].ID {
		t.Fatalf("result detail = %#v", detail)
	}

	events := getText(t, api.server.URL+"/api/v1/runs/"+runID+"/events", "")
	if !strings.Contains(events, "event: run.queued") || !strings.Contains(events, "event: run.succeeded") {
		t.Fatalf("SSE stream = %q", events)
	}
	firstID := sseFirstID(events)
	if firstID == "" {
		t.Fatalf("SSE stream has no event id: %q", events)
	}
	recovered := getText(t, api.server.URL+"/api/v1/runs/"+runID+"/events?cursor="+firstID, "")
	if strings.Contains(recovered, "id: "+firstID+"\n") {
		t.Fatalf("cursor replay duplicated event %s: %q", firstID, recovered)
	}

	reviewID := "review-quality"
	if _, err := api.repository.CreateReviewSession(
		context.Background(),
		model.ReviewSession{
			ID:          reviewID,
			RunID:       runID,
			Name:        "quality",
			Status:      model.ReviewStatusOpen,
			Blind:       true,
			HideMetrics: true,
			CreatedAt:   time.Now().UTC(),
		},
		[]model.ReviewItem{
			{
				ID:               "review-item-1",
				SessionID:        reviewID,
				CaseResultID:     results[0].ID,
				CaseID:           cases[0].ID,
				ExternalID:       cases[0].ExternalID,
				Input:            cases[0].Input,
				ReferenceOutput:  cases[0].ReferenceOutput,
				NormalizedOutput: results[0].NormalizedOutput,
				LatencyMS:        results[0].LatencyMS,
				AutomaticMetrics: map[string]float64{"accuracy": 1},
				Verdict:          model.ReviewVerdictPending,
				Ordinal:          0,
				CreatedAt:        time.Now().UTC(),
			},
			{
				ID:               "review-item-2",
				SessionID:        reviewID,
				CaseResultID:     results[1].ID,
				CaseID:           cases[1].ID,
				ExternalID:       cases[1].ExternalID,
				Input:            cases[1].Input,
				ReferenceOutput:  cases[1].ReferenceOutput,
				NormalizedOutput: results[1].NormalizedOutput,
				LatencyMS:        results[1].LatencyMS,
				AutomaticMetrics: map[string]float64{"accuracy": 0},
				Verdict:          model.ReviewVerdictPending,
				Ordinal:          1,
				CreatedAt:        time.Now().UTC(),
			},
		},
	); err != nil {
		t.Fatal(err)
	}
	reviewBase := api.server.URL + "/api/v1/runs/" + runID + "/reviews/" + reviewID
	reviewItems := getJSON(t, reviewBase+"/items", http.StatusOK)
	items := reviewItems["items"].([]any)
	if len(items) != 2 {
		t.Fatalf("review items = %#v", reviewItems)
	}
	firstItem := items[0].(map[string]any)
	lastItem := items[1].(map[string]any)
	if _, exists := firstItem["solution_id"]; exists {
		t.Fatalf("blind review exposed solution identity: %#v", firstItem)
	}
	if metrics := firstItem["automatic_metrics"].(map[string]any); len(metrics) != 0 {
		t.Fatalf("blind review exposed automatic metrics: %#v", metrics)
	}
	patchJSON(
		t,
		reviewBase+"/items/"+firstItem["id"].(string),
		map[string]any{"verdict": "pass", "score": 5, "notes": "correct", "reviewer": "alice"},
		http.StatusOK,
	)
	update := patchJSON(
		t,
		reviewBase+"/items/"+lastItem["id"].(string),
		map[string]any{"verdict": "fail", "score": 2, "notes": "wrong", "reviewer": "alice"},
		http.StatusOK,
	)
	session := update["session"].(map[string]any)
	reviewSummary := session["summary"].(map[string]any)
	if reviewSummary["pass_rate"].(float64) != 0.5 || reviewSummary["completion_rate"].(float64) != 1 {
		t.Fatalf("review summary = %#v", reviewSummary)
	}
	conflict := patchJSON(
		t,
		reviewBase+"/items/"+firstItem["id"].(string),
		map[string]any{"verdict": "fail", "score": 1, "notes": "conflict", "reviewer": "bob"},
		http.StatusOK,
	)
	conflictSession := conflict["session"].(map[string]any)
	if conflictSession["summary"].(map[string]any)["unresolved_conflicts"].(float64) != 1 {
		t.Fatalf("conflict summary = %#v", conflictSession)
	}
	adjudicated := postJSON(
		t,
		reviewBase+"/items/"+firstItem["id"].(string)+"/adjudicate",
		map[string]any{"verdict": "pass", "adjudicator": "charlie"},
		http.StatusOK,
	)
	if adjudicated["item"].(map[string]any)["final_verdict"] != "pass" {
		t.Fatalf("adjudication = %#v", adjudicated)
	}
	completed := postJSON(t, reviewBase+"/complete", nil, http.StatusOK)
	if completed["status"] != "completed" {
		t.Fatalf("completed review = %#v", completed)
	}
	revealedItems := getJSON(t, reviewBase+"/items", http.StatusOK)["items"].([]any)
	revealedItem := revealedItems[0].(map[string]any)
	if revealedItem["solution_id"] == "" || revealedItem["solution_name"] == "" {
		t.Fatalf("completed review did not reveal solution identity: %#v", revealedItem)
	}
	if metrics := revealedItem["automatic_metrics"].(map[string]any); len(metrics) == 0 {
		t.Fatalf("completed review did not reveal automatic metrics: %#v", revealedItem)
	}

	reportJSON := getJSON(t, api.server.URL+"/api/v1/runs/"+runID+"/report?format=json", http.StatusOK)
	if reportJSON["api_version"] != "solutionbench/report/v1" || len(reportJSON["reviews"].([]any)) != 1 {
		t.Fatalf("JSON report = %#v", reportJSON)
	}
	htmlReport := getText(t, api.server.URL+"/api/v1/runs/"+runID+"/report?format=html", "")
	if !strings.Contains(htmlReport, "SolutionBench Run Report") || !strings.Contains(htmlReport, "alice") {
		t.Fatalf("HTML report = %q", htmlReport)
	}
	csvReport := getText(t, api.server.URL+"/api/v1/runs/"+runID+"/report?format=csv", "")
	if !strings.Contains(csvReport, "review_verdict") || !strings.Contains(csvReport, "alice") {
		t.Fatalf("CSV report = %q", csvReport)
	}
}

func TestCreateSolutionRejectsRawManifest(t *testing.T) {
	t.Parallel()

	api := newTestAPI(t)
	defer api.server.Close()

	postJSON(t, api.server.URL+"/api/v1/tasks", map[string]any{
		"id":            "raw-manifest",
		"name":          "Raw Manifest",
		"version":       "1",
		"task_kind":     "text-classification",
		"labels":        []string{"yes", "no"},
		"input_schema":  map[string]any{"type": "object"},
		"output_schema": map[string]any{"type": "object"},
	}, http.StatusCreated)
	response := postJSON(t, api.server.URL+"/api/v1/solutions", map[string]any{
		"api_version": "solutionbench/v1",
		"kind":        "Solution",
		"name":        "missing-mapping",
		"version":     "1",
		"provider":    "python-code",
		"task": map[string]any{
			"id":      "raw-manifest",
			"kind":    "text-classification",
			"version": "1",
		},
		"code": "def run(case): return {'label':'yes'}",
	}, http.StatusBadRequest)
	errorBody, _ := response["error"].(map[string]any)
	if errorBody["code"] != "invalid_solution_instance" {
		t.Fatalf("raw manifest response = %#v", response)
	}
}

func TestLegacyConceptsReturnMigrationErrors(t *testing.T) {
	t.Parallel()

	api := newTestAPI(t)
	defer api.server.Close()

	for _, path := range []string{
		"/api/v1/providers",
		"/api/v1/stage-kits",
		"/api/v1/templates",
		"/api/v1/rubrics",
	} {
		response := getJSON(t, api.server.URL+path, http.StatusGone)
		errorBody, _ := response["error"].(map[string]any)
		if errorBody["code"] != "migration_required" {
			t.Fatalf("%s response = %#v", path, response)
		}
	}
}

func TestDatasetImportResolvesMediaArtifact(t *testing.T) {
	t.Parallel()

	api := newTestAPI(t)
	defer api.server.Close()

	postJSON(t, api.server.URL+"/api/v1/tasks", map[string]any{
		"id":            "ocr",
		"name":          "OCR",
		"version":       "1",
		"task_kind":     "ocr",
		"input_schema":  map[string]any{"type": "object"},
		"output_schema": map[string]any{"type": "object", "required": []string{"text"}},
	}, http.StatusCreated)
	dataset := postJSON(t, api.server.URL+"/api/v1/datasets", map[string]any{"name": "media"}, http.StatusCreated)
	datasetID := dataset["id"].(string)
	artifactRecord := uploadArtifact(t, api.server.URL+"/api/v1/artifacts", "media", "receipt.png", []byte("png-data"))
	artifactID := artifactRecord["id"].(string)

	importSession := uploadText(t, api.server.URL+"/api/v1/datasets/"+datasetID+"/imports", "csv", "cases.csv",
		"case_id,image_artifact_id,text\nocr-1,"+artifactID+",hello\n")
	importID := importSession["id"].(string)
	schema := importSession["schema"].(map[string]any)
	confirmed := postJSON(t, api.server.URL+"/api/v1/import-sessions/"+importID+"/confirm", map[string]any{
		"id_field":    "case_id",
		"fields":      schema["fields"],
		"label_field": "",
	}, http.StatusCreated)
	versionID := confirmed["id"].(string)
	cases := getJSON(t, api.server.URL+"/api/v1/dataset-versions/"+versionID+"/cases", http.StatusOK)
	items := cases["items"].([]any)
	if len(items) != 1 {
		t.Fatalf("cases = %#v", cases)
	}
	item := items[0].(map[string]any)
	artifacts := item["artifacts"].([]any)
	if len(artifacts) != 1 || artifacts[0].(map[string]any)["uri"] == "" {
		t.Fatalf("case artifacts = %#v", artifacts)
	}
}

func TestDatasetFormatAdaptersAndGovernance(t *testing.T) {
	t.Parallel()

	api := newTestAPI(t)
	defer api.server.Close()

	dataset := postJSON(t, api.server.URL+"/api/v1/datasets", map[string]any{"name": "formats"}, http.StatusCreated)
	datasetID := dataset["id"].(string)
	coco := uploadText(t, api.server.URL+"/api/v1/datasets/"+datasetID+"/imports", "coco", "dataset.json", `{
		"images":[{"id":1,"file_name":"receipt.png","width":100,"height":50}],
		"categories":[{"id":1,"name":"total"}],
		"annotations":[{"id":1,"image_id":1,"category_id":1,"bbox":[1,2,3,4]}]
	}`)
	preview := coco["preview"].([]any)[0].(map[string]any)
	if preview["image_url"] != "receipt.png" || len(preview["boxes"].([]any)) != 1 {
		t.Fatalf("COCO preview = %#v", preview)
	}
	cocoSchema := coco["schema"].(map[string]any)
	confirmedCOCO := postJSON(t, api.server.URL+"/api/v1/import-sessions/"+coco["id"].(string)+"/confirm", map[string]any{
		"id_field": "case_id",
		"fields":   cocoSchema["fields"],
	}, http.StatusCreated)
	cocoVersionID := confirmedCOCO["id"].(string)

	artifactRecord := uploadArtifact(t, api.server.URL+"/api/v1/artifacts", "media", "audio.wav", []byte("audio"))
	subtitle := uploadTextFields(
		t,
		api.server.URL+"/api/v1/datasets/"+datasetID+"/imports",
		"srt",
		"captions.srt",
		"1\n00:00:01,000 --> 00:00:02,500\nhello world\n",
		map[string]string{"reference_fields": "text"},
	)
	subtitleSchema := subtitle["schema"].(map[string]any)
	confirmedSubtitle := postJSON(t, api.server.URL+"/api/v1/import-sessions/"+subtitle["id"].(string)+"/confirm", map[string]any{
		"id_field":         "case_id",
		"fields":           subtitleSchema["fields"],
		"reference_fields": []string{"text"},
	}, http.StatusCreated)
	subtitleVersionID := confirmedSubtitle["id"].(string)

	manifest := uploadTextFields(
		t,
		api.server.URL+"/api/v1/datasets/"+datasetID+"/imports",
		"jsonl",
		"manifest.jsonl",
		`{"case_id":"audio-1","audio_artifact_id":"`+artifactRecord["id"].(string)+`","text":"hello world","patient_name":"alice"}`+"\n",
		map[string]string{
			"sensitive_fields": "patient_name",
			"retention_days":   "30",
			"reference_fields": "text",
		},
	)
	manifestSchema := manifest["schema"].(map[string]any)
	if manifestSchema["retention_days"].(float64) != 30 {
		t.Fatalf("manifest schema = %#v", manifestSchema)
	}
	confirmedManifest := postJSON(t, api.server.URL+"/api/v1/import-sessions/"+manifest["id"].(string)+"/confirm", map[string]any{
		"id_field":         "case_id",
		"fields":           manifestSchema["fields"],
		"sensitive_fields": []string{"patient_name"},
		"retention_days":   30,
		"reference_fields": []string{"text"},
	}, http.StatusCreated)
	manifestVersionID := confirmedManifest["id"].(string)
	cases := getJSON(t, api.server.URL+"/api/v1/dataset-versions/"+manifestVersionID+"/cases", http.StatusOK)
	manifestCase := cases["items"].([]any)[0].(map[string]any)
	if manifestCase["input"].(map[string]any)["patient_name"] != "[redacted]" ||
		len(manifestCase["artifacts"].([]any)) != 1 {
		t.Fatalf("manifest case = %#v", manifestCase)
	}

	diff := getJSON(
		t,
		api.server.URL+"/api/v1/dataset-versions/"+manifestVersionID+"/diff?against="+cocoVersionID,
		http.StatusOK,
	)
	if len(diff["added"].([]any)) == 0 || len(diff["removed"].([]any)) == 0 {
		t.Fatalf("dataset diff = %#v", diff)
	}
	quality := getJSON(
		t,
		api.server.URL+"/api/v1/dataset-versions/"+manifestVersionID+"/quality?training_version="+subtitleVersionID,
		http.StatusOK,
	)
	if len(quality["issues"].([]any)) == 0 {
		t.Fatalf("dataset quality = %#v", quality)
	}
	otherDataset := postJSON(t, api.server.URL+"/api/v1/datasets", map[string]any{"name": "other"}, http.StatusCreated)
	otherImport := uploadText(
		t,
		api.server.URL+"/api/v1/datasets/"+otherDataset["id"].(string)+"/imports",
		"csv",
		"other.csv",
		"case_id,text\nother-1,other\n",
	)
	otherSchema := otherImport["schema"].(map[string]any)
	otherVersion := postJSON(t, api.server.URL+"/api/v1/import-sessions/"+otherImport["id"].(string)+"/confirm", map[string]any{
		"id_field": "case_id",
		"fields":   otherSchema["fields"],
	}, http.StatusCreated)
	getJSON(
		t,
		api.server.URL+"/api/v1/dataset-versions/"+manifestVersionID+"/diff?against="+otherVersion["id"].(string),
		http.StatusBadRequest,
	)
}

func postJSON(t *testing.T, url string, body any, wantStatus int, headers ...http.Header) map[string]any {
	t.Helper()
	var payload []byte
	if body != nil {
		var err error
		payload, err = json.Marshal(body)
		if err != nil {
			t.Fatal(err)
		}
	}
	request, err := http.NewRequest(http.MethodPost, url, bytes.NewReader(payload))
	if err != nil {
		t.Fatal(err)
	}
	request.Header.Set("Content-Type", "application/json")
	for _, header := range headers {
		for key, values := range header {
			for _, value := range values {
				request.Header.Add(key, value)
			}
		}
	}
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()
	data, _ := io.ReadAll(response.Body)
	if response.StatusCode != wantStatus {
		t.Fatalf("POST %s status=%d want=%d body=%s", url, response.StatusCode, wantStatus, data)
	}
	var decoded map[string]any
	if len(data) > 0 {
		if err := json.Unmarshal(data, &decoded); err != nil {
			t.Fatalf("decode response %s: %v", data, err)
		}
	}
	return decoded
}

func patchJSON(t *testing.T, url string, body any, wantStatus int) map[string]any {
	t.Helper()
	encoded, err := json.Marshal(body)
	if err != nil {
		t.Fatal(err)
	}
	request, err := http.NewRequest(http.MethodPatch, url, bytes.NewReader(encoded))
	if err != nil {
		t.Fatal(err)
	}
	request.Header.Set("Content-Type", "application/json")
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()
	payload, _ := io.ReadAll(response.Body)
	if response.StatusCode != wantStatus {
		t.Fatalf("PATCH %s status=%d body=%s", url, response.StatusCode, payload)
	}
	var decoded map[string]any
	if err := json.Unmarshal(payload, &decoded); err != nil {
		t.Fatal(err)
	}
	return decoded
}

func getJSON(t *testing.T, url string, wantStatus int) map[string]any {
	t.Helper()
	response, err := http.Get(url) //nolint:gosec // Tests use an httptest server URL.
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()
	data, _ := io.ReadAll(response.Body)
	if response.StatusCode != wantStatus {
		t.Fatalf("GET %s status=%d want=%d body=%s", url, response.StatusCode, wantStatus, data)
	}
	var decoded map[string]any
	if err := json.Unmarshal(data, &decoded); err != nil {
		t.Fatal(err)
	}
	return decoded
}

func getText(t *testing.T, url, cursor string) string { //nolint:unparam // Shared HTTP test helper supports SSE cursors.
	t.Helper()
	request, err := http.NewRequest(http.MethodGet, url, nil)
	if err != nil {
		t.Fatal(err)
	}
	if cursor != "" {
		request.Header.Set("Last-Event-ID", cursor)
	}
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()
	data, _ := io.ReadAll(response.Body)
	if response.StatusCode != http.StatusOK {
		t.Fatalf("GET %s status=%d body=%s", url, response.StatusCode, data)
	}
	return string(data)
}

func uploadDataset(t *testing.T, url string) map[string]any {
	t.Helper()
	body := &bytes.Buffer{}
	writer := multipart.NewWriter(body)
	if err := writer.WriteField("format", "csv"); err != nil {
		t.Fatal(err)
	}
	part, err := writer.CreateFormFile("file", "dataset.csv")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := part.Write([]byte("case_id,text,label\n1,hello,positive\n2,bye,negative\n")); err != nil {
		t.Fatal(err)
	}
	if err := writer.Close(); err != nil {
		t.Fatal(err)
	}
	request, err := http.NewRequest(http.MethodPost, url, body)
	if err != nil {
		t.Fatal(err)
	}
	request.Header.Set("Content-Type", writer.FormDataContentType())
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()
	data, _ := io.ReadAll(response.Body)
	if response.StatusCode != http.StatusAccepted {
		t.Fatalf("upload status=%d body=%s", response.StatusCode, data)
	}
	var decoded map[string]any
	if err := json.Unmarshal(data, &decoded); err != nil {
		t.Fatal(err)
	}
	return decoded
}

func uploadArtifact(t *testing.T, url, kind, filename string, data []byte) map[string]any {
	t.Helper()
	body := &bytes.Buffer{}
	writer := multipart.NewWriter(body)
	if err := writer.WriteField("kind", kind); err != nil {
		t.Fatal(err)
	}
	part, err := writer.CreateFormFile("file", filename)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := part.Write(data); err != nil {
		t.Fatal(err)
	}
	if err := writer.Close(); err != nil {
		t.Fatal(err)
	}
	request, err := http.NewRequest(http.MethodPost, url, body)
	if err != nil {
		t.Fatal(err)
	}
	request.Header.Set("Content-Type", writer.FormDataContentType())
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()
	payload, _ := io.ReadAll(response.Body)
	if response.StatusCode != http.StatusCreated {
		t.Fatalf("artifact upload status=%d body=%s", response.StatusCode, payload)
	}
	var decoded map[string]any
	if err := json.Unmarshal(payload, &decoded); err != nil {
		t.Fatal(err)
	}
	return decoded
}

func uploadText(t *testing.T, url, format, filename, content string) map[string]any {
	t.Helper()
	return uploadTextFields(t, url, format, filename, content, nil)
}

func uploadTextFields(
	t *testing.T,
	url string,
	format string,
	filename string,
	content string,
	fields map[string]string,
) map[string]any {
	t.Helper()
	body := &bytes.Buffer{}
	writer := multipart.NewWriter(body)
	if err := writer.WriteField("format", format); err != nil {
		t.Fatal(err)
	}
	for name, value := range fields {
		if err := writer.WriteField(name, value); err != nil {
			t.Fatal(err)
		}
	}
	part, err := writer.CreateFormFile("file", filename)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := part.Write([]byte(content)); err != nil {
		t.Fatal(err)
	}
	if err := writer.Close(); err != nil {
		t.Fatal(err)
	}
	request, err := http.NewRequest(http.MethodPost, url, body)
	if err != nil {
		t.Fatal(err)
	}
	request.Header.Set("Content-Type", writer.FormDataContentType())
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()
	payload, _ := io.ReadAll(response.Body)
	if response.StatusCode != http.StatusAccepted {
		t.Fatalf("text upload status=%d body=%s", response.StatusCode, payload)
	}
	var decoded map[string]any
	if err := json.Unmarshal(payload, &decoded); err != nil {
		t.Fatal(err)
	}
	return decoded
}

func sseFirstID(stream string) string {
	for _, line := range strings.Split(stream, "\n") {
		if strings.HasPrefix(line, "id: ") {
			return strings.TrimSpace(strings.TrimPrefix(line, "id: "))
		}
	}
	return ""
}
