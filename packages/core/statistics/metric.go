package statistics

import (
	"fmt"
	"math"
	"math/rand"
	"sort"
	"strings"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

// MetricInterval resamples paired contributions rather than per-case ratios.
func MetricInterval(aggregate model.MetricResult, metrics []model.MetricResult) (Interval, string) {
	if strings.HasPrefix(aggregate.MetricVersion, "metric-formula/") {
		return Interval{}, "formula_statistic_unavailable"
	}
	name := aggregate.MetricName
	switch name {
	case "accuracy":
		name = "case_correct"
	case "invalid_output_rate":
		name = "invalid_output"
	case "mean_confidence":
		name = "confidence"
	case "low_confidence_rate":
		name = "low_confidence"
	case "exact_match", "sentence_accuracy", "word_error_rate", "character_error_rate", "substitution_rate", "deletion_rate", "insertion_rate", "character_accuracy", "word_accuracy", "score", "box_iou":
	default:
		return Interval{}, "unsupported_statistic"
	}
	samples := make([]model.MetricResult, 0)
	for _, metric := range metrics {
		if metric.Scope == "case" && metric.MetricName == name && metric.MetricVersion == aggregate.MetricVersion && SameSlice(metric.Slice, aggregate.Slice) && metric.CaseResultID != nil {
			// A zero-denominator contribution explicitly marks an unavailable
			// case (for example an invalid prediction). It must not dilute the
			// aggregate denominator or be sampled as a zero-quality case.
			if metric.Denominator == 0 && metric.Numerator == 0 {
				continue
			}
			samples = append(samples, metric)
		}
	}
	sort.Slice(samples, func(i, j int) bool { return *samples[i].CaseResultID < *samples[j].CaseResultID })
	var numerator, denominator float64
	for _, sample := range samples {
		if !finite(sample.Numerator) || !finite(sample.Denominator) || sample.Denominator < 0 {
			return Interval{}, "invalid_contributions"
		}
		numerator += sample.Numerator
		denominator += sample.Denominator
	}
	if len(samples) < 5 {
		return Interval{Samples: len(samples)}, "minimum_samples"
	}
	// Old stored metrics may have different units or incomplete contributions.
	if denominator <= 0 || !closeNumber(numerator, aggregate.Numerator) || !closeNumber(denominator, aggregate.Denominator) || !closeNumber(numerator/denominator, aggregate.Value) {
		return Interval{Samples: len(samples)}, "incompatible_contributions"
	}
	random := rand.New(rand.NewSource(42)) //nolint:gosec // Reproducible statistics.
	values := make([]float64, 0, 2000)
	for range 2000 {
		var top, bottom float64
		for range samples {
			sample := samples[random.Intn(len(samples))]
			top += sample.Numerator
			bottom += sample.Denominator
		}
		if bottom <= 0 {
			return Interval{Samples: len(samples)}, "undefined_resample"
		}
		values = append(values, top/bottom)
	}
	sort.Float64s(values)
	return Interval{Lower: values[int(math.Floor(.025*1999))], Upper: values[int(math.Ceil(.975*1999))], Confidence: .95, Samples: len(samples)}, ""
}

func SameSlice(left, right map[string]string) bool {
	if len(left) != len(right) {
		return false
	}
	for key, value := range left {
		if other, ok := right[key]; !ok || other != value {
			return false
		}
	}
	return true
}

func SelectMetric(metrics []model.MetricResult, name, version string, slice map[string]string) (model.MetricResult, error) {
	var found model.MetricResult
	count := 0
	for _, metric := range metrics {
		if metric.MetricName != name || (version != "" && metric.MetricVersion != version) || !SameSlice(metric.Slice, slice) || (metric.Scope != "aggregate" && metric.Scope != "slice") {
			continue
		}
		found = metric
		count++
	}
	if count != 1 || !finite(found.Value) {
		return model.MetricResult{}, fmt.Errorf("evidence unavailable or ambiguous for metric %s@%s", name, version)
	}
	return found, nil
}

func finite(value float64) bool { return !math.IsNaN(value) && !math.IsInf(value, 0) }
func closeNumber(left, right float64) bool {
	return math.Abs(left-right) <= 1e-8*math.Max(1, math.Max(math.Abs(left), math.Abs(right)))
}
