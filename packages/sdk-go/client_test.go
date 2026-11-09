package sdk

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestClientUsesVersionedAPIPathAndHeaders(t *testing.T) {
	t.Parallel()

	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, request *http.Request) {
		if request.URL.Path != "/api/v1/runs/run-1" {
			t.Errorf("path = %q", request.URL.Path)
		}
		if request.Header.Get("X-SolutionBench-Client") != "cli-test" {
			t.Errorf("client type = %q", request.Header.Get("X-SolutionBench-Client"))
		}
		if request.Header.Get("X-Correlation-ID") != "corr-1" {
			t.Errorf("correlation id = %q", request.Header.Get("X-Correlation-ID"))
		}
		_ = json.NewEncoder(writer).Encode(model.Run{ID: "run-1", Status: model.RunSucceeded})
	}))
	defer server.Close()

	client := New(server.URL)
	client.ClientType = "cli-test"
	client.CorrelationID = "corr-1"
	run, err := client.GetRun(context.Background(), "run-1")
	if err != nil {
		t.Fatalf("GetRun() error = %v", err)
	}
	if run.ID != "run-1" || run.Status != model.RunSucceeded {
		t.Fatalf("GetRun() = %#v", run)
	}
}

func TestClientDecodesErrorEnvelope(t *testing.T) {
	t.Parallel()

	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, _ *http.Request) {
		writer.WriteHeader(http.StatusBadRequest)
		_, _ = writer.Write([]byte(`{"error":{"code":"invalid_task","message":"bad task","correlation_id":"corr-2"}}`))
	}))
	defer server.Close()

	_, err := New(server.URL).CreateTask(context.Background(), map[string]any{})
	var apiError *APIError
	ok := errors.As(err, &apiError)
	if !ok {
		t.Fatalf("error type = %T, want *APIError", err)
	}
	if apiError.Code != "invalid_task" || apiError.CorrelationID != "corr-2" {
		t.Fatalf("APIError = %#v", apiError)
	}
}
