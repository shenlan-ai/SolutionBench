package sdk

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestDeletionTransportPreservesExplicitConfirmation(t *testing.T) {
	confirmed := []bool{}
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/api/v1/plans/plan-1/availability" {
			_, _ = w.Write([]byte(`{"executable":false,"blockers":[{"kind":"tasks","id":"task-1"}]}`))
			return
		}
		if r.Method != http.MethodPost {
			t.Errorf("method=%s", r.Method)
		}
		var body model.ResourceDeletionRequest
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			t.Error(err)
		}
		if body.Resource.Kind != "solution-templates" || body.Resource.Version != "2" {
			t.Errorf("resource=%+v", body.Resource)
		}
		if r.URL.Path == "/api/v1/resource-deletions/plan" {
			_, _ = w.Write([]byte(`{"fingerprint":"preview-1","affected_plans":[],"resource":{"kind":"solution-templates","id":"chat","version":"2"}}`))
			return
		}
		if r.URL.Path != "/api/v1/resource-deletions/apply" || body.Fingerprint != "preview-1" {
			t.Errorf("apply=%+v path=%s", body, r.URL.Path)
		}
		confirmed = append(confirmed, body.Confirmed)
		_, _ = w.Write([]byte(`{"kind":"solution-templates","resource_id":"chat","version":"2","fingerprint":"preview-1"}`))
	}))
	defer server.Close()
	client := New(server.URL)
	ref := model.ResourceRef{Kind: "solution-templates", ID: "chat", Version: "2"}
	preview, err := client.PlanResourceDeletion(context.Background(), ref)
	if err != nil || preview.Fingerprint != "preview-1" {
		t.Fatalf("preview=%+v err=%v", preview, err)
	}
	for _, confirm := range []bool{false, true} {
		result, err := client.ApplyResourceDeletion(context.Background(), model.ResourceDeletionRequest{Resource: ref, Fingerprint: preview.Fingerprint, Confirmed: confirm})
		if err != nil || result.Version != "2" {
			t.Fatalf("result=%+v err=%v", result, err)
		}
	}
	if len(confirmed) != 2 || confirmed[0] || !confirmed[1] {
		t.Fatal(confirmed)
	}
	availability, err := client.GetPlanAvailability(context.Background(), "plan-1")
	if err != nil || availability.Executable || len(availability.Blockers) != 1 {
		t.Fatalf("availability=%+v err=%v", availability, err)
	}
}
