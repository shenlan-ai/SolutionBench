package judge

import (
	"reflect"
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestHardFailureOverridesModelVerdict(t *testing.T) {
	t.Parallel()
	threshold := 3.0
	rubric := model.Rubric{Dimensions: []model.RubricDimension{{
		Key: "faithfulness", ScaleMin: 0, ScaleMax: 5, HardFailBelow: &threshold,
	}}}
	parsed, err := ParseResponse(rubric, map[string]any{
		"dimensions": map[string]any{"faithfulness": 2}, "verdict": "pass",
	})
	if err != nil || parsed.Verdict != "fail" {
		t.Fatalf("hard failure = %#v, error = %v", parsed, err)
	}
}

func TestConsensusTiesAndThresholds(t *testing.T) {
	t.Parallel()
	results := []model.JudgeResult{
		{Verdict: "pass", Score: 4, Valid: true},
		{Verdict: "fail", Score: 2, Valid: true},
		{Verdict: "pass", Score: 99, Valid: false},
	}
	expected := BuildConsensus(results, 0.5)
	if expected.Verdict != "uncertain" || expected.Confidence != 0.5 || expected.Disagreement != 0.5 || expected.Score != 3 {
		t.Fatalf("tie = %#v", expected)
	}
	for index := 0; index < 1000; index++ {
		if actual := BuildConsensus(results, 0.5); !reflect.DeepEqual(actual, expected) {
			t.Fatalf("non-deterministic consensus: %#v", actual)
		}
	}
	results = append(results, model.JudgeResult{Verdict: "pass", Score: 3, Valid: true})
	if actual := BuildConsensus(results, 0.4); actual.Verdict != "pass" {
		t.Fatalf("unique majority = %#v", actual)
	}
	if actual := BuildConsensus(results, 0.8); actual.Verdict != "uncertain" {
		t.Fatalf("threshold = %#v", actual)
	}
	if actual := BuildConsensus([]model.JudgeResult{{Valid: false}}, 0.5); actual.Verdict != "uncertain" || actual.Confidence != 0 {
		t.Fatalf("invalid votes = %#v", actual)
	}
}

func TestParseAndCalibrate(t *testing.T) {
	t.Parallel()
	rubric := model.Rubric{
		Dimensions: []model.RubricDimension{
			{Key: "relevance", ScaleMin: 0, ScaleMax: 5, Weight: 1},
			{Key: "faithfulness", ScaleMin: 0, ScaleMax: 5, Weight: 3},
		},
	}
	parsed, err := ParseResponse(rubric, map[string]any{
		"dimensions": map[string]any{"relevance": 4, "faithfulness": 5},
		"verdict":    "pass",
		"confidence": 0.9,
	})
	if err != nil {
		t.Fatal(err)
	}
	if parsed.Score != 4.75 || parsed.Verdict != "pass" {
		t.Fatalf("parsed = %#v", parsed)
	}
	calibration := Calibrate(
		[]model.JudgeResult{{CaseID: "1", Verdict: "pass", Score: 5, Valid: true}},
		[]model.ReviewItem{{CaseID: "1", Verdict: model.ReviewVerdictFail}},
	)
	if calibration.Status != "available" || calibration.Agreement == nil || *calibration.Agreement != 0 {
		t.Fatalf("calibration = %#v", calibration)
	}
}

func TestDeterministicPosition(t *testing.T) {
	t.Parallel()
	first := DeterministicPosition(42, 0, "case")
	second := DeterministicPosition(42, 0, "case")
	if first != second {
		t.Fatal("position randomization is not deterministic")
	}
}
