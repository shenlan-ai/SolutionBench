package statistics

import (
	"math"
	"math/rand"
	"sort"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

type Interval struct {
	Lower      float64 `json:"lower"`
	Upper      float64 `json:"upper"`
	Confidence float64 `json:"confidence"`
	Samples    int     `json:"samples"`
}

type PairedResult struct {
	Delta        float64   `json:"delta"`
	Interval     *Interval `json:"interval,omitempty"`
	PValue       *float64  `json:"p_value,omitempty"`
	Samples      int       `json:"samples"`
	Reproducible bool      `json:"reproducible"`
}

type GateRule struct {
	Metric         string            `json:"metric"`
	Slice          map[string]string `json:"slice,omitempty"`
	Direction      string            `json:"direction"`
	Threshold      float64           `json:"threshold"`
	MinimumSamples int               `json:"minimum_samples,omitempty"`
	Required       bool              `json:"required"`
}

type GateCheck struct {
	Metric           string            `json:"metric"`
	BaselineVersion  string            `json:"baseline_version,omitempty"`
	CandidateVersion string            `json:"candidate_version,omitempty"`
	Slice            map[string]string `json:"slice,omitempty"`
	Passed           bool              `json:"passed"`
	Required         bool              `json:"required"`
	Baseline         *float64          `json:"baseline,omitempty"`
	Candidate        *float64          `json:"candidate,omitempty"`
	Delta            *float64          `json:"delta,omitempty"`
	Reason           string            `json:"reason"`
}

type GateResult struct {
	Passed bool        `json:"passed"`
	Checks []GateCheck `json:"checks"`
}

func BootstrapMean(samples []float64, confidence float64, iterations int, seed int64) (Interval, bool) {
	if len(samples) == 0 {
		return Interval{}, false
	}
	if confidence <= 0 || confidence >= 1 {
		confidence = 0.95
	}
	if iterations <= 0 {
		iterations = 2000
	}
	random := rand.New(rand.NewSource(seed)) //nolint:gosec // Fixed seed makes evaluation reproducible.
	means := make([]float64, iterations)
	for iteration := 0; iteration < iterations; iteration++ {
		total := 0.0
		for index := 0; index < len(samples); index++ {
			total += samples[random.Intn(len(samples))]
		}
		means[iteration] = total / float64(len(samples))
	}
	sort.Float64s(means)
	alpha := (1 - confidence) / 2
	lowerIndex := int(math.Floor(alpha * float64(len(means)-1)))
	upperIndex := int(math.Ceil((1 - alpha) * float64(len(means)-1)))
	return Interval{
		Lower:      means[lowerIndex],
		Upper:      means[upperIndex],
		Confidence: confidence,
		Samples:    len(samples),
	}, true
}

func PairedComparison(
	baseline []float64,
	candidate []float64,
	confidence float64,
	iterations int,
	seed int64,
) (PairedResult, bool) {
	if len(baseline) == 0 || len(candidate) == 0 || len(baseline) != len(candidate) {
		return PairedResult{}, false
	}
	if iterations <= 0 {
		iterations = 2000
	}
	deltas := make([]float64, len(baseline))
	for index := range baseline {
		deltas[index] = candidate[index] - baseline[index]
	}
	interval, ok := BootstrapMean(deltas, confidence, iterations, seed)
	if !ok {
		return PairedResult{}, false
	}
	random := rand.New(rand.NewSource(seed + 1)) //nolint:gosec // Fixed seed makes significance reproducible.
	crossings := 0
	for iteration := 0; iteration < iterations; iteration++ {
		total := 0.0
		for index := 0; index < len(deltas); index++ {
			total += deltas[random.Intn(len(deltas))]
		}
		mean := total / float64(len(deltas))
		if mean <= 0 {
			crossings++
		}
	}
	tail := float64(crossings) / float64(max(iterations, 1))
	pValue := math.Min(1, 2*math.Min(tail, 1-tail))
	return PairedResult{
		Delta:        intervalMean(deltas),
		Interval:     &interval,
		PValue:       &pValue,
		Samples:      len(deltas),
		Reproducible: true,
	}, true
}

func EvaluateGate(
	baseline []model.MetricResult,
	candidate []model.MetricResult,
	rules []GateRule,
) GateResult {
	result := GateResult{Passed: true, Checks: make([]GateCheck, 0, len(rules))}
	for _, rule := range rules {
		check := evaluateRule(baseline, candidate, rule)
		if !check.Passed && check.Required {
			result.Passed = false
		}
		result.Checks = append(result.Checks, check)
	}
	return result
}

func evaluateRule(
	baseline []model.MetricResult,
	candidate []model.MetricResult,
	rule GateRule,
) GateCheck {
	check := GateCheck{
		Metric:   rule.Metric,
		Slice:    rule.Slice,
		Required: rule.Required,
	}
	baselineMetric, baseOK := findMetric(baseline, rule.Metric, rule.Slice)
	candidateMetric, candidateOK := findMetric(candidate, rule.Metric, rule.Slice)
	if !baseOK || !candidateOK {
		check.Reason = "metric is unavailable"
		return check
	}
	check.BaselineVersion = baselineMetric.MetricVersion
	check.CandidateVersion = candidateMetric.MetricVersion
	if baselineMetric.MetricVersion != candidateMetric.MetricVersion {
		check.Reason = "metric versions are incompatible"
		return check
	}
	if rule.MinimumSamples > 0 &&
		(baselineMetric.SampleCount < rule.MinimumSamples || candidateMetric.SampleCount < rule.MinimumSamples) {
		check.Reason = "minimum sample count was not met"
		return check
	}
	delta := candidateMetric.Value - baselineMetric.Value
	direction := rule.Direction
	if direction == "" {
		direction = candidateMetric.Direction
	}
	if direction == "" {
		direction = baselineMetric.Direction
	}
	check.Baseline = &baselineMetric.Value
	check.Candidate = &candidateMetric.Value
	check.Delta = &delta
	check.Passed = gatePass(direction, baselineMetric.Value, candidateMetric.Value, delta, rule.Threshold, candidateMetric.Target)
	if check.Passed {
		check.Reason = "threshold passed"
	} else {
		check.Reason = "threshold violated"
	}
	return check
}

func gatePass(
	direction string,
	baseline float64,
	candidate float64,
	delta float64,
	threshold float64,
	target *float64,
) bool {
	switch direction {
	case model.MetricDirectionLower:
		return delta <= threshold
	case model.MetricDirectionTarget:
		if target == nil {
			return delta >= -threshold && delta <= threshold
		}
		return math.Abs(candidate-*target) <= math.Abs(baseline-*target)+threshold
	default:
		return delta >= -threshold
	}
}

func findMetric(
	metrics []model.MetricResult,
	name string,
	slice map[string]string,
) (model.MetricResult, bool) {
	for _, metric := range metrics {
		if metric.MetricName != name {
			continue
		}
		if slice != nil && !sameSlice(metric.Slice, slice) {
			continue
		}
		if slice == nil && metric.Scope != "aggregate" {
			continue
		}
		if slice != nil && metric.Scope != "slice" {
			continue
		}
		return metric, true
	}
	return model.MetricResult{}, false
}

func sameSlice(left, right map[string]string) bool {
	if len(left) != len(right) {
		return false
	}
	for key, value := range right {
		if left[key] != value {
			return false
		}
	}
	return true
}

func intervalMean(values []float64) float64 {
	if len(values) == 0 {
		return 0
	}
	total := 0.0
	for _, value := range values {
		total += value
	}
	return total / float64(len(values))
}
