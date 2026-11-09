package stagekits

import (
	"testing"
	"time"
)

func TestInstantiateStageKits(t *testing.T) {
	t.Parallel()
	fixedTime := time.Date(2026, 9, 25, 0, 0, 0, 0, time.UTC)
	for _, info := range List() {
		info := info
		t.Run(info.ID, func(t *testing.T) {
			parameters := map[string]any{}
			for _, parameter := range info.Parameters {
				if parameter.Default != nil {
					parameters[parameter.Name] = parameter.Default
				}
			}
			request := InstantiateRequest{
				TaskID:           "task-" + info.ID,
				TaskName:         info.Name,
				DatasetVersionID: "dataset-version",
				CandidateSolutionIDs: []string{
					"solution-a",
					"solution-b",
				},
				Parameters:     parameters,
				InstantiatedAt: fixedTime,
			}
			first, err := Instantiate(info.ID, request)
			if err != nil {
				t.Fatal(err)
			}
			second, err := Instantiate(info.ID, request)
			if err != nil {
				t.Fatal(err)
			}
			if first.ParameterHash != second.ParameterHash ||
				string(first.TaskDocument) != string(second.TaskDocument) ||
				first.Provenance.InstantiatedAt != fixedTime {
				t.Fatalf("instantiation is not deterministic:\n%#v\n%#v", first, second)
			}
			if first.Plan.SourceStageKit == nil || first.Plan.SourceStageKit.KitID != info.ID {
				t.Fatalf("plan provenance = %#v", first.Plan.SourceStageKit)
			}
			if first.Task.ID != request.TaskID || first.Rubric.TaskID != request.TaskID {
				t.Fatalf("instantiated resources = %#v %#v", first.Task, first.Rubric)
			}
		})
	}
}

func TestInstantiateRejectsMissingRequiredParameter(t *testing.T) {
	t.Parallel()
	_, err := Instantiate("text-extraction", InstantiateRequest{
		Parameters: map[string]any{"extraction_fields": []string{}},
	})
	if err == nil {
		t.Fatal("missing required parameter was accepted")
	}
}
