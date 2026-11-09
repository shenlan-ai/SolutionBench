package statistics

import (
	"fmt"
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestRatioIntervalUsesPairedContributions(t *testing.T) {
	t.Parallel()
	aggregate := model.MetricResult{MetricName: "word_error_rate", MetricVersion: "v2", Scope: "aggregate", Numerator: 5, Denominator: 500, Value: .01}
	samples := make([]model.MetricResult, 0, 5)
	for i := range 5 {
		id := fmt.Sprint(i)
		denominator := 1.0
		if i == 4 {
			denominator = 496
		}
		samples = append(samples, model.MetricResult{MetricName: aggregate.MetricName, MetricVersion: "v2", Scope: "case", CaseResultID: &id, Numerator: 1, Denominator: denominator, Value: 1 / denominator})
	}
	interval, reason := MetricInterval(aggregate, samples)
	if reason != "" || interval.Lower >= .01 || interval.Upper <= .01 || interval.Upper != 1 {
		t.Fatalf("ratio interval = %#v %s", interval, reason)
	}
	samples[0].Denominator = 0
	if _, reason = MetricInterval(aggregate, samples); reason == "" {
		t.Fatal("incompatible contributions accepted")
	}
	aggregate.MetricName = "macro_f1"
	if _, reason = MetricInterval(aggregate, samples); reason != "unsupported_statistic" {
		t.Fatal(reason)
	}
}
