package statistics

import (
	"math"
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestPairedComparisonDefaultIterations(t *testing.T) {
	t.Parallel()
	baseline := []float64{1, 2, 3, 4}
	defaults, ok := PairedComparison(baseline, baseline, 0.95, 0, 42)
	explicit, _ := PairedComparison(baseline, baseline, 0.95, 2000, 42)
	if !ok || defaults.PValue == nil || *defaults.PValue != *explicit.PValue || *defaults.Interval != *explicit.Interval {
		t.Fatalf("default comparison = %#v, explicit = %#v", defaults, explicit)
	}
}

func TestBootstrapAndPairedComparisonAreDeterministic(t *testing.T) {
	t.Parallel()

	samples := []float64{0.8, 0.9, 1.0, 0.7, 0.95}
	first, ok := BootstrapMean(samples, 0.95, 500, 42)
	if !ok {
		t.Fatal("bootstrap returned no interval")
	}
	second, _ := BootstrapMean(samples, 0.95, 500, 42)
	if first != second || first.Lower > first.Upper {
		t.Fatalf("intervals = %#v %#v", first, second)
	}

	paired, ok := PairedComparison(
		[]float64{0.5, 0.6, 0.7, 0.8},
		[]float64{0.7, 0.8, 0.9, 1.0},
		0.95,
		500,
		7,
	)
	if !ok || math.Abs(paired.Delta-0.2) > 0.0001 || paired.PValue == nil {
		t.Fatalf("paired result = %#v", paired)
	}
}

func TestEvaluateGateUsesDirectionAndSlices(t *testing.T) {
	t.Parallel()

	baseline := []model.MetricResult{
		{MetricName: "word_error_rate", Scope: "aggregate", Direction: model.MetricDirectionLower, Value: 0.1, SampleCount: 10},
		{MetricName: "accuracy", Scope: "slice", Slice: map[string]string{"language": "zh"}, Direction: model.MetricDirectionHigher, Value: 0.9, SampleCount: 5},
	}
	candidate := []model.MetricResult{
		{MetricName: "word_error_rate", Scope: "aggregate", Direction: model.MetricDirectionLower, Value: 0.12, SampleCount: 10},
		{MetricName: "accuracy", Scope: "slice", Slice: map[string]string{"language": "zh"}, Direction: model.MetricDirectionHigher, Value: 0.85, SampleCount: 5},
	}
	result := EvaluateGate(baseline, candidate, []GateRule{
		{Metric: "word_error_rate", Direction: model.MetricDirectionLower, Threshold: 0.01, Required: true},
		{Metric: "accuracy", Slice: map[string]string{"language": "zh"}, Direction: model.MetricDirectionHigher, Threshold: 0.02, Required: true},
	})
	if result.Passed || len(result.Checks) != 2 || result.Checks[0].Passed || result.Checks[1].Passed {
		t.Fatalf("gate result = %#v", result)
	}
}

func TestEvaluateGateRejectsIncompatibleMetricVersions(t *testing.T) {
	t.Parallel()

	result := EvaluateGate(
		[]model.MetricResult{{
			MetricName: "character_accuracy", MetricVersion: "transcript-v2",
			Scope: "aggregate", Direction: model.MetricDirectionHigher, Value: 0.9,
		}},
		[]model.MetricResult{{
			MetricName: "character_accuracy", MetricVersion: "transcript-v3",
			Scope: "aggregate", Direction: model.MetricDirectionHigher, Value: 0.8,
		}},
		[]GateRule{{Metric: "character_accuracy", Direction: model.MetricDirectionHigher, Required: true}},
	)
	if result.Passed || len(result.Checks) != 1 || result.Checks[0].Reason != "metric versions are incompatible" {
		t.Fatalf("gate result = %#v", result)
	}
}
