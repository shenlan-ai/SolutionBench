package httprunner

import (
	"context"
	"encoding/base64"
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
)

func TestResponsePipelineProjectsAndJoinsBlocks(t *testing.T) {
	t.Parallel()

	steps, err := decodeResponsePipeline([]any{
		map[string]any{"op": "select", "path": "$.Blocks[*]"},
		map[string]any{"op": "filter", "path": "$.BlockType", "equals": "LINE"},
		map[string]any{"op": "sort", "by": "$.Top", "direction": "asc"},
		map[string]any{"op": "project", "path": "$.Text"},
		map[string]any{"op": "join", "separator": "\n", "target": "text"},
	})
	if err != nil {
		t.Fatal(err)
	}
	result, err := applyResponsePipeline(map[string]any{
		"Blocks": []any{
			map[string]any{"BlockType": "LINE", "Text": "second", "Top": 20},
			map[string]any{"BlockType": "WORD", "Text": "ignored", "Top": 1},
			map[string]any{"BlockType": "LINE", "Text": "first", "Top": 10},
		},
	}, steps)
	if err != nil {
		t.Fatal(err)
	}
	if result["text"] != "first\nsecond" {
		t.Fatalf("pipeline result = %#v", result)
	}
}

func TestResourceTransformEmbedsBase64(t *testing.T) {
	t.Parallel()

	provider := NewHTTPProvider()
	value, err := provider.resolveResourceValues(
		context.Background(),
		execution.Request{
			ResourceResolver: testResourceResolver{resource: execution.Resource{
				Data:      []byte("image-bytes"),
				MediaType: "image/png",
			}},
		},
		map[string]any{
			"image": map[string]any{
				"content": map[string]any{
					"$resource": map[string]any{
						"source":   "artifact://image",
						"encoding": "data-uri",
					},
				},
			},
		},
		1024,
	)
	if err != nil {
		t.Fatal(err)
	}
	image := value.(map[string]any)["image"].(map[string]any)
	content := image["content"].(string)
	expected := "data:image/png;base64," + base64.StdEncoding.EncodeToString([]byte("image-bytes"))
	if content != expected {
		t.Fatalf("content = %q", content)
	}
}
