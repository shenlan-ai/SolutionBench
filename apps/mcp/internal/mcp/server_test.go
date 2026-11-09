package mcp

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	sdk "github.com/shenlan-ai/SolutionBench/packages/sdk-go"
)

func TestPlanIsRequiredBeforeCreateRun(t *testing.T) {
	t.Parallel()

	apiServer := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, request *http.Request) {
		if request.URL.Path != "/api/v1/runs" {
			t.Errorf("path = %q", request.URL.Path)
		}
		writer.WriteHeader(http.StatusCreated)
		_, _ = writer.Write([]byte(`{"id":"run-1","status":"queued"}`))
	}))
	defer apiServer.Close()

	input := strings.Join([]string{
		`{"jsonrpc":"2.0","id":1,"method":"initialize"}`,
		`{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"create_run","arguments":{}}}`,
		`{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"plan_run","arguments":{"task_id":"task","dataset_version_id":"dsv","solution_id":"solution"}}}`,
	}, "\n") + "\n"
	var output bytes.Buffer
	server := &Server{
		Client: sdk.New(apiServer.URL),
		Input:  strings.NewReader(input),
		Output: &output,
	}
	if err := server.Serve(context.Background()); err != nil {
		t.Fatal(err)
	}
	lines := strings.Split(strings.TrimSpace(output.String()), "\n")
	if len(lines) != 3 {
		t.Fatalf("responses = %q", output.String())
	}
	var createResponse struct {
		Error *rpcError `json:"error"`
	}
	if err := json.Unmarshal([]byte(lines[1]), &createResponse); err != nil {
		t.Fatal(err)
	}
	if createResponse.Error == nil || !strings.Contains(createResponse.Error.Message, "plan") {
		t.Fatalf("create_run response = %s", lines[1])
	}
}

func TestCreateRunAppliesPlanThroughPlatformAPI(t *testing.T) {
	t.Parallel()

	var calls int
	apiServer := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, request *http.Request) {
		calls++
		if request.URL.Path != "/api/v1/runs" {
			t.Errorf("path = %q", request.URL.Path)
		}
		if request.Header.Get("Idempotency-Key") == "" {
			t.Error("MCP create_run did not send an idempotency key")
		}
		writer.WriteHeader(http.StatusCreated)
		_, _ = writer.Write([]byte(`{"id":"run-2","status":"queued"}`))
	}))
	defer apiServer.Close()

	server := &Server{Client: sdk.New(apiServer.URL)}
	planResult, rpcErr := server.callTool(context.Background(), json.RawMessage(`{
		"name":"plan_run",
		"arguments":{"task_id":"task","dataset_version_id":"dsv","solution_id":"solution"}
	}`))
	if rpcErr != nil {
		t.Fatalf("plan_run error = %#v", rpcErr)
	}
	encoded, err := json.Marshal(planResult)
	if err != nil {
		t.Fatal(err)
	}
	var envelope struct {
		Content []struct {
			Text string `json:"text"`
		} `json:"content"`
	}
	if err := json.Unmarshal(encoded, &envelope); err != nil {
		t.Fatal(err)
	}
	var planResponse struct {
		PlanID string `json:"plan_id"`
	}
	if err := json.Unmarshal([]byte(envelope.Content[0].Text), &planResponse); err != nil {
		t.Fatal(err)
	}
	if _, rpcErr := server.callTool(context.Background(), json.RawMessage(`{
		"name":"create_run",
		"arguments":{"plan_id":"`+planResponse.PlanID+`"}
	}`)); rpcErr != nil {
		t.Fatalf("create_run error = %#v", rpcErr)
	}
	if calls != 1 {
		t.Fatalf("Platform API calls = %d", calls)
	}
}
