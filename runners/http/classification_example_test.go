package httprunner

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"reflect"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/mapping"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	processpkg "github.com/shenlan-ai/SolutionBench/packages/core/process"
)

func TestClassificationExampleSendsOnlyTextAndDecodesLabel(t *testing.T) {
	t.Parallel()
	data, err := os.ReadFile("../../examples/solution-templates/sentiment-classification-chat.json")
	if err != nil {
		t.Fatal(err)
	}
	var template model.SolutionTemplate
	if err := json.Unmarshal(data, &template); err != nil {
		t.Fatal(err)
	}
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var body struct {
			Messages []struct {
				Role    string `json:"role"`
				Content string `json:"content"`
			} `json:"messages"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			t.Errorf("request decode: %v", err)
		}
		if len(body.Messages) != 2 || body.Messages[1].Role != "user" {
			t.Errorf("messages: %#v", body.Messages)
			w.WriteHeader(http.StatusBadRequest)
			return
		}
		var input map[string]any
		if err := json.Unmarshal([]byte(body.Messages[1].Content), &input); err != nil {
			t.Errorf("user payload decode: %v", err)
		}
		if !reflect.DeepEqual(input, map[string]any{"text": "I love this product."}) {
			t.Errorf("reference leaked into provider input: %#v", input)
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"choices":[{"message":{"content":"{\"label\":\"positive\"}"}}],"usage":{"total_tokens":12}}`))
	}))
	defer server.Close()
	solution, err := template.Resolve(map[string]any{"name": "classification-test", "base_url": server.URL, "model": "test-model"}, model.Task{
		ID: "classification", Name: "分类", Version: "1", Kind: model.TaskKindTextClassification,
		Labels:      []string{"positive", "negative"},
		InputSchema: json.RawMessage(`{"type":"object"}`), OutputSchema: json.RawMessage(`{"type":"object"}`),
	}, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	program, err := mapping.Compile(solution.Manifest.Mapping)
	if err != nil {
		t.Fatal(err)
	}
	item := model.Case{Input: map[string]any{"id": "case-1", "text": "I love this product.", "label": "negative"}, ReferenceOutput: map[string]any{"label": "negative"}}
	input, err := program.MapInput(item)
	if err != nil {
		t.Fatal(err)
	}
	result := NewOpenAIProvider(nil).Execute(context.Background(), execution.Request{Input: input, Manifest: solution.Manifest})
	if result.Error != nil {
		t.Fatal(result.Error)
	}
	output, err := program.MapOutput(item, result.RawOutput)
	if err != nil || output["label"] != "positive" || result.RawOutput["choices"] == nil || result.Usage.TotalTokens != 12 {
		t.Fatalf("output=%#v error=%v raw=%#v", output, err, result.RawOutput)
	}
}

func TestGenericOpenAIClassificationMapping(t *testing.T) {
	t.Parallel()
	for _, testCase := range []struct {
		name    string
		content string
		invalid bool
	}{
		{name: "json label", content: `{"label":"positive"}`},
		{name: "malformed json", content: "positive", invalid: true},
	} {
		t.Run(testCase.name, func(t *testing.T) {
			t.Parallel()
			server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				var body struct {
					Model    string `json:"model"`
					Messages []struct {
						Role    string `json:"role"`
						Content string `json:"content"`
					} `json:"messages"`
				}
				if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
					t.Errorf("request decode: %v", err)
					w.WriteHeader(http.StatusBadRequest)
					return
				}
				if body.Model != "test-model" || len(body.Messages) != 2 || body.Messages[1].Role != "user" {
					t.Errorf("unexpected request: %#v", body)
					w.WriteHeader(http.StatusBadRequest)
					return
				}
				var input map[string]any
				if err := json.Unmarshal([]byte(body.Messages[1].Content), &input); err != nil {
					t.Errorf("user payload decode: %v", err)
				}
				if !reflect.DeepEqual(input, map[string]any{"input": "I love this product."}) {
					t.Errorf("unexpected fields or reference leak: %#v", input)
				}
				w.Header().Set("Content-Type", "application/json")
				_ = json.NewEncoder(w).Encode(map[string]any{
					"choices": []any{map[string]any{"message": map[string]any{"content": testCase.content}}},
					"usage":   map[string]any{"total_tokens": 12},
				})
			}))
			defer server.Close()
			var template model.SolutionTemplate
			for _, candidate := range processpkg.BuiltinSolutionTemplates() {
				if candidate.ID == "openai-compatible-chat" && candidate.Version == "2" {
					template = candidate
				}
			}
			solution, err := template.Resolve(map[string]any{
				"name": "sentiment", "base_url": server.URL, "model": "test-model",
				"system_prompt": "Classify sentiment as positive or negative. Return JSON with a label field.",
				"input_path":    "$.case.input.text", "output_field": "label",
				"response_path": "$.response.choices[0].message.content | json | $.label",
			}, model.Task{
				ID: "classification", Name: "Classification", Version: "1", Kind: model.TaskKindTextClassification,
				Labels: []string{"positive", "negative"}, InputSchema: json.RawMessage(`{"type":"object"}`),
				OutputSchema: json.RawMessage(`{"type":"object"}`),
			}, time.Now())
			if err != nil {
				t.Fatal(err)
			}
			if solution.Name != "sentiment" || solution.SolutionTemplateVer != "2" {
				t.Fatalf("solution provenance: %#v", solution)
			}
			program, err := mapping.Compile(solution.Manifest.Mapping)
			if err != nil {
				t.Fatal(err)
			}
			item := model.Case{
				Input:           map[string]any{"text": "I love this product.", "label": "negative", "id": "private-case-id"},
				ReferenceOutput: map[string]any{"label": "negative"},
			}
			input, err := program.MapInput(item)
			if err != nil {
				t.Fatal(err)
			}
			result := NewOpenAIProvider(nil).Execute(context.Background(), execution.Request{Input: input, Manifest: solution.Manifest})
			if result.Error != nil {
				t.Fatal(result.Error)
			}
			output, err := program.MapOutput(item, result.RawOutput)
			if testCase.invalid {
				if err == nil {
					t.Fatalf("malformed JSON accepted: %#v", output)
				}
			} else if err != nil || !reflect.DeepEqual(output, map[string]any{"label": "positive"}) {
				t.Fatalf("output=%#v err=%v", output, err)
			}
			if result.RawOutput["choices"] == nil || result.Usage.TotalTokens != 12 {
				t.Fatalf("raw evidence or usage missing: %#v", result)
			}
		})
	}
}
