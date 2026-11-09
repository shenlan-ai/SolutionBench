package templates

import (
	"testing"

	"gopkg.in/yaml.v3"

	"github.com/shenlan-ai/SolutionBench/packages/core/mapping"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestBuiltInTemplates(t *testing.T) {
	t.Parallel()

	infos := List()
	if len(infos) != 4 {
		t.Fatalf("List() count = %d", len(infos))
	}
	for _, info := range infos {
		template, err := Get(info.Name)
		if err != nil {
			t.Fatalf("Get(%q) error = %v", info.Name, err)
		}
		for _, required := range []string{"README.md", "dataset.csv", "solution-http.yaml", "task.json"} {
			if template.Files[required] == "" {
				t.Errorf("template %q is missing %s", info.Name, required)
			}
		}
	}
}

func TestBuiltInSolutionMappingsAcceptOptionalMediaFields(t *testing.T) {
	t.Parallel()

	testCases := []struct {
		name    string
		input   map[string]any
		missing []string
	}{
		{
			name: "ocr",
			input: map[string]any{
				"image_artifact_id": "artifact-image",
			},
			missing: []string{"image_url", "language"},
		},
		{
			name: "asr",
			input: map[string]any{
				"audio_artifact_id": "artifact-audio",
			},
			missing: []string{"audio_url", "language"},
		},
		{
			name: "tts",
			input: map[string]any{
				"text": "hello",
			},
			missing: []string{"voice", "language"},
		},
	}
	for _, testCase := range testCases {
		testCase := testCase
		t.Run(testCase.name, func(t *testing.T) {
			t.Parallel()

			template, err := Get(testCase.name)
			if err != nil {
				t.Fatal(err)
			}
			var manifest model.SolutionManifest
			if err := yaml.Unmarshal([]byte(template.Files["solution-http.yaml"]), &manifest); err != nil {
				t.Fatal(err)
			}
			program, err := mapping.Compile(manifest.Mapping)
			if err != nil {
				t.Fatal(err)
			}
			mapped, err := program.MapInput(model.Case{Input: testCase.input})
			if err != nil {
				t.Fatal(err)
			}
			for _, field := range testCase.missing {
				if value, ok := mapped[field]; !ok || value != "" {
					t.Fatalf("%s mapped value = %#v", field, value)
				}
			}
		})
	}
}
