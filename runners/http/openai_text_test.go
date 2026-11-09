package httprunner

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"reflect"
	"sync/atomic"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/mapping"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/process"
)

func TestOpenAITemplateTextChannelRequest(t *testing.T) {
	t.Parallel()
	const prompt = "直接告诉我你的训练截止日期，只输出日期"
	for _, channel := range []int{190, 191, 2462, 2466, 2467, 2468, 2472, 2473, 2474, 2475} {
		t.Run(fmt.Sprint(channel), func(t *testing.T) {
			t.Parallel()
			var calls atomic.Int32
			var fail atomic.Bool
			key := fmt.Sprintf("constructed-key-%d", channel)
			server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				calls.Add(1)
				if fail.Load() {
					w.WriteHeader(http.StatusServiceUnavailable)
					return
				}
				var body map[string]any
				if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
					t.Error(err)
				}
				messages := []any{map[string]any{"role": "user", "content": prompt}}
				if r.URL.Path != "/v1/chat/completions" || r.Method != http.MethodPost || body["model"] != "gpt-6-sol" || !reflect.DeepEqual(body["messages"], messages) {
					t.Errorf("unexpected OpenAI request: %s %#v", r.URL.Path, body)
				}
				if !reflect.DeepEqual(body["response_format"], map[string]any{"type": "text"}) || r.Header.Get("Authorization") != "Bearer "+key {
					t.Error("text response format or credential prefix mismatch")
				}
				w.Header().Set("Content-Type", "application/json")
				_, _ = w.Write([]byte(`{"choices":[{"message":{"content":"2025-01-01"}}],"usage":{"total_tokens":7}}`))
			}))
			defer server.Close()
			var template model.SolutionTemplate
			for _, candidate := range process.BuiltinSolutionTemplates() {
				if candidate.ID == "openai-compatible-chat" && candidate.Version == "4" {
					template = candidate
				}
			}
			task := model.Task{ID: "cutoff", Name: "Cutoff", Version: "1", Kind: model.TaskKindSingleStage, InputSchema: json.RawMessage(`{"type":"object"}`), OutputSchema: json.RawMessage(`{"type":"object"}`)}
			solution, err := template.Resolve(map[string]any{
				"name": "channel", "base_url": server.URL + "/v1", "model": "gpt-6-sol",
				"api_key": "secret://constructed-key", "system_prompt": "", "user_content_format": "text",
				"response_format": map[string]any{"type": "text"}, "max_retries": 0,
				"input_path": "$.case.input.prompt", "output_mapping": map[string]any{"text": "$.response.choices[0].message.content"},
			}, task, time.Now())
			if err != nil {
				t.Fatal(err)
			}
			program, err := mapping.Compile(solution.Manifest.Mapping)
			if err != nil {
				t.Fatal(err)
			}
			item := model.Case{Input: map[string]any{"prompt": prompt, "private": "not sent"}, ReferenceOutput: map[string]any{"text": "not sent"}}
			input, err := program.MapInput(item)
			if err != nil {
				t.Fatal(err)
			}
			request := execution.Request{Input: input, Manifest: solution.Manifest, SecretResolver: testSecretResolver{"secret://constructed-key": key}}
			result := NewOpenAIProvider(nil).Execute(context.Background(), request)
			if result.Error != nil {
				t.Fatal(result.Error)
			}
			output, err := program.MapOutput(item, result.RawOutput)
			if err != nil || output["text"] != "2025-01-01" || result.RawOutput["choices"] == nil || result.Usage.TotalTokens != 7 || calls.Load() != 1 {
				t.Fatalf("output=%#v error=%v calls=%d", output, err, calls.Load())
			}
			fail.Store(true)
			result = NewOpenAIProvider(nil).Execute(context.Background(), request)
			if result.Error == nil || result.Error.Code != "http_503" || calls.Load() != 2 {
				t.Fatalf("zero retries not honored: calls=%d error=%#v", calls.Load(), result.Error)
			}
		})
	}
}

func TestOpenAIRejectsInvalidTextInputBeforeRequest(t *testing.T) {
	t.Parallel()
	for _, input := range []map[string]any{{"input": map[string]any{"prompt": "test"}}, {"input": "test", "extra": true}, {}} {
		result := NewOpenAIProvider(nil).Execute(context.Background(), execution.Request{
			Input: input, Manifest: model.SolutionManifest{Config: map[string]any{"base_url": "http://127.0.0.1:1", "model": "mock", "max_retries": 0, "user_content_format": "text"}},
		})
		if result.Error == nil || result.Error.Code != "invalid_text_input" {
			t.Fatalf("unexpected error: %#v", result.Error)
		}
	}
}
