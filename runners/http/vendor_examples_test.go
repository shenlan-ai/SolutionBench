package httprunner

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"reflect"
	"strings"
	"testing"
	"time"

	"go.opentelemetry.io/otel/trace"

	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/mapping"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestImportableVendorExamples(t *testing.T) {
	for _, vendor := range []struct {
		id, header, response, text, field string
		tokens                            int
	}{
		{"azure-read-sync", "Ocp-Apim-Subscription-Key", `{"readResult":{"blocks":[{"lines":[{"text":"first"},{"text":"second"}]}]}}`, "first\nsecond", "image_url", 0},
		{"anthropic-messages-sync", "x-api-key", `{"content":[{"type":"thinking","thinking":"hidden"},{"type":"text","text":"first"},{"type":"text","text":"second"}],"usage":{"input_tokens":10,"output_tokens":4}}`, "first\nsecond", "text", 14},
	} {
		t.Run(vendor.id, func(t *testing.T) {
			data, err := os.ReadFile("../../examples/providers/" + vendor.id + ".json")
			if err != nil {
				t.Fatal(err)
			}
			var template model.SolutionTemplate
			if err := json.Unmarshal(data, &template); err != nil {
				t.Fatal(err)
			}
			server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				if !strings.Contains(r.Header.Get("traceparent"), "00112233445566778899aabbccddeeff") {
					t.Error("provider trace context missing")
				}
				if r.Header.Get(vendor.header) != "resolved-key" {
					t.Errorf("secret header missing")
				}
				if vendor.id == "anthropic-messages-sync" && r.Header.Get("anthropic-version") != "2023-06-01" {
					t.Error("version missing")
				}
				var body map[string]any
				if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
					t.Error(err)
				}
				if vendor.id == "azure-read-sync" && body["url"] != "case-value" {
					t.Errorf("body: %#v", body)
				}
				if vendor.id == "anthropic-messages-sync" {
					messages := body["messages"].([]any)
					if messages[0].(map[string]any)["content"] != "case-value" {
						t.Error("message input missing")
					}
				}
				w.Header().Set("Content-Type", "application/json")
				_, _ = fmt.Fprint(w, vendor.response)
			}))
			defer server.Close()
			task := model.Task{ID: "task", Name: "OCR", Version: "1", Kind: model.TaskKindSingleStage, InputSchema: json.RawMessage(`{"type":"object"}`), OutputSchema: json.RawMessage(`{"type":"object"}`)}
			solution, err := template.Resolve(map[string]any{"name": vendor.id + "-test", "url": server.URL, "api_key": "secret://vendor-key", "allow_network": []string{"127.0.0.1"}}, task, time.Now())
			if err != nil {
				t.Fatal(err)
			}
			program, err := mapping.Compile(solution.Manifest.Mapping)
			if err != nil {
				t.Fatal(err)
			}
			item := model.Case{Input: map[string]any{vendor.field: "case-value"}}
			input, err := program.MapInput(item)
			if err != nil {
				t.Fatal(err)
			}
			traceID, _ := trace.TraceIDFromHex("00112233445566778899aabbccddeeff")
			spanID, _ := trace.SpanIDFromHex("0011223344556677")
			ctx := trace.ContextWithSpanContext(context.Background(), trace.NewSpanContext(trace.SpanContextConfig{TraceID: traceID, SpanID: spanID, TraceFlags: trace.FlagsSampled}))
			result := NewHTTPProvider().Execute(ctx, execution.Request{Input: input, Manifest: solution.Manifest, SecretResolver: testSecretResolver{"secret://vendor-key": "resolved-key"}})
			if result.Error != nil {
				t.Fatal(result.Error)
			}
			output, err := program.MapOutput(item, result.MappingOutput)
			if err != nil || output["text"] != vendor.text {
				t.Fatalf("output %#v, %v", output, err)
			}
			var raw map[string]any
			_ = json.Unmarshal([]byte(vendor.response), &raw)
			raw["_http_status"] = 200
			if !reflect.DeepEqual(raw, result.RawOutput) {
				t.Fatal("raw evidence mutated")
			}
			if result.Usage.TotalTokens != vendor.tokens {
				t.Fatalf("usage %#v", result.Usage)
			}
		})
	}
}

func TestPipelineSortingPreservesRawEvidence(t *testing.T) {
	raw := map[string]any{"items": []any{map[string]any{"rank": 2.0}, map[string]any{"rank": 1.0}}}
	_, err := applyResponsePipeline(raw, []responseStep{{Operation: "select", Path: "$.items"}, {Operation: "sort", By: "$.rank"}, {Operation: "first"}})
	if err != nil {
		t.Fatal(err)
	}
	if raw["items"].([]any)[0].(map[string]any)["rank"] != 2.0 {
		t.Fatal("raw order mutated")
	}
	if _, added := raw["value"]; added {
		t.Fatal("projection leaked into raw response")
	}
}
