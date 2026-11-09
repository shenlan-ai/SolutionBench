package process

import (
	"context"
	"encoding/json"
	"reflect"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

func TestOpenAITemplateRevisionCompatibility(t *testing.T) {
	t.Parallel()
	service := NewService(store.NewMemoryRepository())
	ctx := context.Background()
	legacy, err := service.GetSolutionTemplate(ctx, "openai-compatible-chat", "1")
	if err != nil {
		t.Fatal(err)
	}
	if legacy.ContentHash != "sha256:98d6a5450d2e7400858ee7da884c61cd63b5de0593d5b8dd03931c92031c02ef" {
		t.Fatalf("published v1 content changed: %s", legacy.ContentHash)
	}
	current, err := service.GetSolutionTemplate(ctx, "openai-compatible-chat", "")
	if err != nil || current.Version != "4" {
		t.Fatalf("current revision=%s err=%v", current.Version, err)
	}
	task := model.Task{
		ID: "classification", Name: "Classification", Version: "1", Kind: model.TaskKindTextClassification,
		Labels: []string{"positive", "negative"}, InputSchema: json.RawMessage(`{"type":"object"}`),
		OutputSchema: json.RawMessage(`{"type":"object"}`),
	}
	parameters := map[string]any{"name": "Test instance", "base_url": "https://example.test/v1", "model": "test-model"}
	before, err := legacy.Resolve(parameters, task, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	after, err := current.Resolve(parameters, task, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	if after.Manifest.Config["user_content_format"] != "json" {
		t.Fatal("default user content format must preserve JSON input")
	}
	delete(after.Manifest.Config, "user_content_format")
	if !reflect.DeepEqual(before.Manifest.Mapping, after.Manifest.Mapping) ||
		!reflect.DeepEqual(before.Manifest.Config, after.Manifest.Config) {
		t.Fatalf("default execution changed: before=%#v after=%#v", before.Manifest, after.Manifest)
	}
	if before.Version != "1" || after.Version != "4" || after.SolutionTemplateVer != "4" {
		t.Fatalf("incorrect revision provenance: before=%#v after=%#v", before, after)
	}
	previous, err := service.GetSolutionTemplate(ctx, "openai-compatible-chat", "3")
	if err != nil || previous.ContentHash != "sha256:a065298e3e587deb9919a4c1b6f873e4d427e152612270e14347cff77fbe7ab3" {
		t.Fatalf("published v3 content changed: %s err=%v", previous.ContentHash, err)
	}
}

func TestOpenAITemplateRejectsInvalidMappingParameters(t *testing.T) {
	t.Parallel()
	template := openAIChatTemplate("2", time.Unix(0, 0).UTC())
	task := model.Task{
		ID: "classification", Name: "Classification", Version: "1", Kind: model.TaskKindTextClassification,
		Labels: []string{"positive", "negative"}, InputSchema: json.RawMessage(`{"type":"object"}`),
		OutputSchema: json.RawMessage(`{"type":"object"}`),
	}
	for _, testCase := range []struct{ parameter, value string }{
		{"input_path", "$.case.input.text | unsupported_operation"},
		{"response_path", "$.response.choices[0].message.content | unsupported_operation"},
		{"output_field", ""},
	} {
		t.Run(testCase.parameter, func(t *testing.T) {
			_, err := NewService(store.NewMemoryRepository()).InstantiateSolutionPreview(template, task, map[string]any{
				"name":     "Test instance",
				"base_url": "https://example.test/v1", "model": "test-model",
				testCase.parameter: testCase.value,
			}, time.Now())
			if err == nil {
				t.Fatal("invalid mapping parameter was accepted")
			}
		})
	}
}

func TestOpenAITemplateRejectsInvalidContentFormat(t *testing.T) {
	t.Parallel()
	service := NewService(store.NewMemoryRepository())
	template, err := service.GetSolutionTemplate(context.Background(), "openai-compatible-chat", "4")
	if err != nil {
		t.Fatal(err)
	}
	_, err = template.Resolve(map[string]any{
		"name": "Invalid format", "base_url": "https://example.test/v1", "model": "test-model", "user_content_format": "xml",
	}, model.Task{ID: "task", Name: "Task", Version: "1", Kind: model.TaskKindSingleStage,
		InputSchema: json.RawMessage(`{"type":"object"}`), OutputSchema: json.RawMessage(`{"type":"object"}`)}, time.Now())
	if err == nil {
		t.Fatal("invalid user content format accepted")
	}
}
