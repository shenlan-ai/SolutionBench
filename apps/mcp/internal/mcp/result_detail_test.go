package mcp

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	sdk "github.com/shenlan-ai/SolutionBench/packages/sdk-go"
)

func TestGetRunResultEvidenceAndOwnership(t *testing.T) {
	t.Parallel()
	var calls int
	api := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls++
		w.Header().Set("Content-Type", "application/json")
		if r.Method != http.MethodGet || r.Header.Get("X-SolutionBench-Client") != "mcp" {
			t.Errorf("request = %s, client = %q", r.Method, r.Header.Get("X-SolutionBench-Client"))
		}
		switch r.URL.Path {
		case "/api/v1/runs/run-1/results/result-1":
			_, _ = w.Write([]byte(`{"case":{"external_id":"sample-1","input":{"prompt":"date"}},"result":{"id":"result-1","run_id":"run-1","status":"succeeded","latency_ms":42,"output":{"text":"2024-01-01"}}}`))
		case "/api/v1/runs/other-run/results/result-1":
			w.WriteHeader(http.StatusNotFound)
			_, _ = w.Write([]byte(`{"error":{"code":"not_found","message":"result not found"}}`))
		default:
			t.Errorf("unexpected path %q", r.URL.Path)
		}
	}))
	defer api.Close()
	client := sdk.New(api.URL)
	client.ClientType = "mcp"
	server := &Server{Client: client}
	result, rpcErr := server.callTool(context.Background(), json.RawMessage(`{"name":"get_run_result","arguments":{"run_id":"run-1","result_id":"result-1"}}`))
	if rpcErr != nil {
		t.Fatal(rpcErr)
	}
	encoded, err := json.Marshal(result)
	if err != nil {
		t.Fatal(err)
	}
	for _, expected := range []string{`"structuredContent"`, `"prompt":"date"`, `"text":"2024-01-01"`, `"latency_ms":42`} {
		if !strings.Contains(string(encoded), expected) {
			t.Errorf("missing %s in %s", expected, encoded)
		}
	}
	_, rpcErr = server.callTool(context.Background(), json.RawMessage(`{"name":"get_run_result","arguments":{"run_id":"run-1"}}`))
	if rpcErr == nil || calls != 1 {
		t.Fatalf("missing result_id was not rejected before API: error=%v calls=%d", rpcErr, calls)
	}
	_, rpcErr = server.callTool(context.Background(), json.RawMessage(`{"name":"get_run_result","arguments":{"run_id":"other-run","result_id":"result-1"}}`))
	if rpcErr == nil || !strings.Contains(rpcErr.Message, "not_found") || calls != 2 {
		t.Fatalf("ownership error = %#v, calls=%d", rpcErr, calls)
	}
}
