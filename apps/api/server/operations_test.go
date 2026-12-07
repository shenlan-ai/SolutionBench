package server

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"net/http"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestRunGroupBaselineAndSavedComparison(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()

	task := postJSON(t, api.server.URL+"/api/v1/tasks", map[string]any{
		"id":            "task-group",
		"name":          "group-task",
		"version":       "1",
		"task_kind":     "text-classification",
		"labels":        []string{"positive", "negative"},
		"input_schema":  map[string]any{"type": "object"},
		"output_schema": map[string]any{"type": "object"},
	}, http.StatusCreated)
	group := postJSON(t, api.server.URL+"/api/v1/run-groups", map[string]any{
		"name":    "experiment-1",
		"task_id": task["id"],
	}, http.StatusCreated)
	groupID := group["id"].(string)
	now := time.Now().UTC()
	for _, id := range []string{"run_base", "run_candidate"} {
		if _, err := api.repository.CreateRun(t.Context(), model.Run{
			ID:                id,
			TaskID:            task["id"].(string),
			Status:            model.RunSucceeded,
			IdempotencyKey:    "idem-" + id,
			ConfigurationHash: "sha256:" + id,
			CreatedAt:         now,
			Summary:           model.RunSummary{Metrics: []model.MetricAggregate{}},
		}, model.RunEvent{}, model.OutboxMessage{}); err != nil {
			t.Fatal(err)
		}
		postJSON(t, api.server.URL+"/api/v1/run-groups/"+groupID+"/runs", map[string]any{"run_id": id}, http.StatusOK)
	}
	updated := postJSON(t, api.server.URL+"/api/v1/run-groups/"+groupID+"/baseline", map[string]any{
		"run_id": "run_base",
	}, http.StatusOK)
	if updated["baseline_run_id"] != "run_base" {
		t.Fatalf("baseline = %#v", updated)
	}
	if _, err := api.repository.SaveComparison(t.Context(), model.SavedComparison{
		ID:            "comparison_1",
		RunGroupID:    groupID,
		BaselineRunID: "run_base",
		CandidateIDs:  []string{"run_candidate"},
		Document:      map[string]any{"compatible": true},
		CreatedAt:     now,
	}); err != nil {
		t.Fatal(err)
	}
	saved := postJSON(t, api.server.URL+"/api/v1/run-groups/"+groupID+"/comparisons", map[string]any{
		"name":              "saved",
		"candidate_run_ids": []string{"run_candidate"},
	}, http.StatusCreated)
	if saved["baseline_run_id"] != "run_base" {
		t.Fatalf("saved comparison = %#v", saved)
	}
}

func TestResumableUploadAndAuditQuery(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()

	content := []byte("hello upload")
	hash := sha256.Sum256(content)
	session := postJSON(t, api.server.URL+"/api/v1/uploads", map[string]any{
		"kind":          "dataset-source",
		"filename":      "data.csv",
		"media_type":    "text/csv",
		"declared_size": len(content),
		"expected_hash": "sha256:" + hex.EncodeToString(hash[:]),
	}, http.StatusCreated)
	uploadID := session["id"].(string)
	request, err := http.NewRequest(http.MethodPut, api.server.URL+"/api/v1/uploads/"+uploadID+"/chunks?offset=0", bytes.NewReader(content))
	if err != nil {
		t.Fatal(err)
	}
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	_ = response.Body.Close()
	if response.StatusCode != http.StatusOK {
		t.Fatalf("chunk status = %d", response.StatusCode)
	}
	completed := postJSON(t, api.server.URL+"/api/v1/uploads/"+uploadID+"/complete", nil, http.StatusOK)
	if completed["status"] != "completed" {
		t.Fatalf("upload = %#v", completed)
	}
	events := getJSON(t, api.server.URL+"/api/v1/audit-events", http.StatusOK)
	if len(events["items"].([]any)) == 0 {
		t.Fatalf("audit response = %#v", events)
	}
}

func TestRetentionCleanupDryRun(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()

	expired := time.Now().UTC().Add(-time.Hour)
	record := model.Artifact{
		ID:                 "artifact_expired",
		Kind:               model.ArtifactMedia,
		URI:                "memory://expired",
		ObjectKey:          "expired",
		ContentHash:        "sha256:test",
		MediaType:          "text/plain",
		RetentionExpiresAt: &expired,
		CreatedAt:          time.Now().UTC(),
	}
	// The test repository is concrete; create through its public API.
	if _, err := api.repository.CreateArtifact(t.Context(), record); err != nil {
		t.Fatal(err)
	}
	result := postJSON(t, api.server.URL+"/api/v1/maintenance/retention/cleanup", map[string]any{"dry_run": true}, http.StatusOK)
	if result["dry_run"] != true {
		t.Fatalf("cleanup result = %#v", result)
	}
}
