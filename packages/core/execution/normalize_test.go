package execution

import (
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestNormalizeClassification(t *testing.T) {
	t.Parallel()

	labels := []string{"positive", "negative"}
	result, err := NormalizeClassification(
		`{"label":"positive"}`,
		labels,
		model.OutputMapping{Format: "json", LabelPath: "$.label"},
	)
	if err != nil {
		t.Fatalf("NormalizeClassification() error = %v", err)
	}
	if result["label"] != "positive" {
		t.Fatalf("NormalizeClassification() = %#v", result)
	}

	_, err = NormalizeClassification("unknown", labels, model.OutputMapping{Format: "label"})
	if err == nil {
		t.Fatal("NormalizeClassification() accepted an unknown label")
	}
}
