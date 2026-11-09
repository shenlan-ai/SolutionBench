package mapping

import (
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestProgramMapsNestedInputAndTransformsOutput(t *testing.T) {
	t.Parallel()

	program, err := Compile(model.MappingSpec{
		Version: model.MappingVersionV1,
		Input: map[string]any{
			"query":   "$.case.input.text",
			"case_id": "$.case.external_id",
			"meta": map[string]any{
				"channel": "$.case.input.channel",
			},
		},
		Output: map[string]any{
			"label": "$.response.choices[0].message.content | json | $.label | trim | lower",
		},
	})
	if err != nil {
		t.Fatalf("Compile() error = %v", err)
	}
	item := model.Case{
		ID:         "case-1",
		ExternalID: "external-1",
		Input: map[string]any{
			"text":    "Invoice request",
			"channel": "email",
		},
	}
	input, err := program.MapInput(item)
	if err != nil {
		t.Fatalf("MapInput() error = %v", err)
	}
	if input["query"] != "Invoice request" || input["case_id"] != "external-1" {
		t.Fatalf("MapInput() = %#v", input)
	}
	meta, ok := input["meta"].(map[string]any)
	if !ok || meta["channel"] != "email" {
		t.Fatalf("MapInput() nested value = %#v", input["meta"])
	}

	output, err := program.MapOutput(item, map[string]any{
		"choices": []any{
			map[string]any{
				"message": map[string]any{
					"content": `{"label":"BILLING"}`,
				},
			},
		},
	})
	if err != nil {
		t.Fatalf("MapOutput() error = %v", err)
	}
	if output["label"] != "billing" {
		t.Fatalf("MapOutput() = %#v", output)
	}
}

func TestProgramRendersTemplateAndDefaults(t *testing.T) {
	t.Parallel()

	program, err := Compile(model.MappingSpec{
		Version: model.MappingVersionV1,
		Input: map[string]any{
			"prompt": "Case {{ $.case.external_id }}: {{ $.case.input.text }}",
			"locale": "$.case.input.locale | default(\"en\")",
		},
		Output: map[string]any{
			"label": "$.response.label",
		},
	})
	if err != nil {
		t.Fatal(err)
	}
	mapped, err := program.MapInput(model.Case{
		ExternalID: "42",
		Input:      map[string]any{"text": "hello"},
	})
	if err != nil {
		t.Fatal(err)
	}
	if mapped["prompt"] != "Case 42: hello" || mapped["locale"] != "en" {
		t.Fatalf("MapInput() = %#v", mapped)
	}
}

func TestCompileRejectsInvalidExpression(t *testing.T) {
	t.Parallel()

	_, err := Compile(model.MappingSpec{
		Version: model.MappingVersionV1,
		Input:   map[string]any{"text": "$.case.input.text | unknown"},
		Output:  map[string]any{"label": "$.response.label"},
	})
	if err == nil {
		t.Fatal("Compile() accepted an unknown transform")
	}
}

func TestOptionalOutputDoesNotInventUsageOrHideTransformErrors(t *testing.T) {
	program, err := Compile(model.MappingSpec{Version: model.MappingVersionV1, Input: map[string]any{"input": "$.case.input"}, Output: map[string]any{"text": "$.response.text", "total_tokens": "$.response.usage.total_tokens | optional"}})
	if err != nil {
		t.Fatal(err)
	}
	output, err := program.MapOutput(model.Case{}, map[string]any{"text": "hello"})
	if err != nil {
		t.Fatal(err)
	}
	if len(output) != 1 || output["text"] != "hello" {
		t.Fatalf("unexpected output %#v", output)
	}
	program, err = Compile(model.MappingSpec{Version: model.MappingVersionV1, Input: map[string]any{"input": "$.case.input"}, Output: map[string]any{"tokens": "$.response.tokens | integer | optional"}})
	if err != nil {
		t.Fatal(err)
	}
	if _, err = program.MapOutput(model.Case{}, map[string]any{"tokens": "invalid number"}); err == nil {
		t.Fatal("optional must not hide a conversion error")
	}
}
