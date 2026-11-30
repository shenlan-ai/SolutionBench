//go:build ignore

package main

import (
	"context"
	"encoding/json"
	"fmt"
	"os"
	"strings"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	sdk "github.com/shenlan-ai/SolutionBench/packages/sdk-go"
)

type fixture struct {
	TaskID     string `json:"task_id"`
	VersionID  string `json:"dataset_version_id"`
	SolutionID string `json:"solution_id"`
}

func main() {
	if len(os.Args) != 4 || os.Args[1] != "setup-invalid" || os.Args[2] != "--output" {
		fail("usage: fun01_runtime_probe setup-invalid --output fixture.json")
	}
	base := os.Getenv("SOLUTIONBENCH_TEST_API_URL")
	if base == "" {
		base = "http://127.0.0.1:18080"
	}
	client := sdk.New(base)
	client.APIToken = os.Getenv("SOLUTIONBENCH_TEST_API_TOKEN")
	ctx, cancel := context.WithTimeout(context.Background(), 4*time.Minute)
	defer cancel()

	suffix := fmt.Sprintf("%d", time.Now().UnixNano())
	task, err := client.CreateTask(ctx, map[string]any{
		"id":            "fun01-task-" + suffix,
		"name":          "FUN-01 output schema " + suffix,
		"version":       "1",
		"task_kind":     "text-classification",
		"labels":        []string{"positive", "negative"},
		"input_schema":  map[string]any{"type": "object", "required": []string{"text"}},
		"output_schema": map[string]any{"type": "object", "required": []string{"label"}, "properties": map[string]any{"label": map[string]any{"type": "string", "enum": []string{"positive", "negative"}}}},
	})
	must(err)
	dataset, err := client.CreateDataset(ctx, map[string]any{"name": "FUN-01 output schema " + suffix, "description": "independent acceptance fixture"})
	must(err)
	session, err := client.ImportDataset(ctx, dataset.ID, sdk.ImportRequest{
		Format:     "csv",
		IDField:    "case_id",
		LabelField: "label",
		Filename:   "fun01.csv",
		Reader:     strings.NewReader("case_id,text,label\n1,hello,positive\n"),
	})
	must(err)
	version, err := client.ConfirmImport(ctx, session.ID, map[string]any{
		"id_field":         session.Schema.IDField,
		"label_field":      session.Schema.LabelField,
		"fields":           session.Schema.Fields,
		"slice_candidates": session.Schema.SliceCandidates,
	})
	must(err)

	manifest := model.SolutionManifest{
		APIVersion: "solutionbench/v1",
		Kind:       "Solution",
		Name:       "FUN-01 invalid output " + suffix,
		Version:    "1",
		Provider:   model.ProviderPythonCode,
		Task:       model.ManifestTaskRef{ID: "placeholder", Version: "1"},
		Mapping: model.MappingSpec{
			Version: model.MappingVersionV1,
			Input:   map[string]any{"text": "$.case.input.text"},
			Output:  map[string]any{"label": "$.response.label"},
		},
		Code: "def run(input_data):\n    return {\"label\": \"other\"}\n",
	}
	manifest.Runtime.TimeoutSeconds = 30
	templateID := "fun01-template-" + suffix
	_, err = client.CreateSolutionTemplate(ctx, model.SolutionTemplate{ID: templateID, Version: "1", Name: manifest.Name, Source: model.TemplateSourceUser, Manifest: manifest})
	must(err)
	solution, err := client.InstantiateSolution(ctx, templateID, "1", task.ID, task.Version, map[string]any{"name": manifest.Name})
	must(err)

	writeJSON(fixture{TaskID: task.ID, VersionID: version.ID, SolutionID: solution.ID}, os.Args[3])
}

func must(err error) {
	if err != nil {
		fail("%v", err)
	}
}

func writeJSON(value any, path string) {
	data, err := json.MarshalIndent(value, "", "  ")
	must(err)
	data = append(data, '\n')
	must(os.WriteFile(path, data, 0o600))
}

func fail(format string, args ...any) {
	_, _ = fmt.Fprintf(os.Stderr, format+"\n", args...)
	os.Exit(1)
}
