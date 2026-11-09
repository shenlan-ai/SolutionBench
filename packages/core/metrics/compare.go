package metrics

import (
	"fmt"
	"math"
	"sort"
	"strings"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/statistics"
)

type Comparison struct {
	Compatible    bool                  `json:"compatible"`
	BaselineRunID string                `json:"baseline_run_id"`
	Candidates    []CandidateComparison `json:"candidates"`
}

type CandidateComparison struct {
	RunID          string            `json:"run_id"`
	Metrics        []MetricDelta     `json:"metrics"`
	Quality        []MetricDelta     `json:"quality"`
	Latency        *MetricDelta      `json:"latency,omitempty"`
	Cost           *MetricDelta      `json:"cost,omitempty"`
	RealTimeFactor *MetricDelta      `json:"real_time_factor,omitempty"`
	Regressions    []SliceRegression `json:"regressions"`
}

type MetricDelta struct {
	Name              string                   `json:"name"`
	Version           string                   `json:"version"`
	Direction         string                   `json:"direction"`
	Baseline          float64                  `json:"baseline"`
	Candidate         float64                  `json:"candidate"`
	Delta             float64                  `json:"delta"`
	IsRegression      bool                     `json:"is_regression"`
	Statistical       *statistics.PairedResult `json:"statistical,omitempty"`
	StatisticalStatus string                   `json:"statistical_status"`
}

type SliceRegression struct {
	MetricName string            `json:"metric_name"`
	Slice      map[string]string `json:"slice"`
	Baseline   float64           `json:"baseline"`
	Candidate  float64           `json:"candidate"`
	Delta      float64           `json:"delta"`
}

func CompareRuns(
	baseline model.Run,
	baselineMetrics []model.MetricResult,
	baselineCaseResults []model.CaseResult,
	candidates []model.Run,
	candidateMetrics map[string][]model.MetricResult,
	candidateCaseResults map[string][]model.CaseResult,
) (Comparison, error) {
	comparison := Comparison{
		Compatible:    true,
		BaselineRunID: baseline.ID,
		Candidates:    make([]CandidateComparison, 0, len(candidates)),
	}
	baselineAggregates := aggregateByKey(baselineMetrics)
	baselineCaseValues := caseMetricValues(baselineMetrics, baselineCaseResults)
	for _, candidate := range candidates {
		if candidate.TaskID != baseline.TaskID || candidate.DatasetVersionID != baseline.DatasetVersionID {
			comparison.Compatible = false
			continue
		}
		candidateItem := CandidateComparison{RunID: candidate.ID}
		candidateAggregates := aggregateByKey(candidateMetrics[candidate.ID])
		candidateCaseValues := caseMetricValues(candidateMetrics[candidate.ID], candidateCaseResults[candidate.ID])
		keys := make([]string, 0, len(baselineAggregates))
		for key := range baselineAggregates {
			keys = append(keys, key)
		}
		sort.Strings(keys)
		for _, key := range keys {
			base := baselineAggregates[key]
			candidateMetric, ok := candidateAggregates[key]
			if !ok {
				comparison.Compatible = false
				continue
			}
			delta := candidateMetric.Value - base.Value
			regression := metricRegression(base, candidateMetric, delta)
			metricDelta := MetricDelta{
				Name:              base.MetricName,
				Version:           base.MetricVersion,
				Direction:         metricDirection(base, candidateMetric),
				Baseline:          base.Value,
				Candidate:         candidateMetric.Value,
				Delta:             delta,
				IsRegression:      regression,
				StatisticalStatus: "unavailable",
			}
			metricDelta.Statistical, metricDelta.StatisticalStatus = pairedMetricStatistics(
				metricStatisticsKey(base),
				baselineCaseValues,
				candidateCaseValues,
			)
			if strings.HasPrefix(base.MetricVersion, "metric-formula/") {
				metricDelta.Statistical = nil
				metricDelta.StatisticalStatus = "formula_statistic_unavailable"
			}
			candidateItem.Metrics = append(candidateItem.Metrics, metricDelta)
			switch base.MetricName {
			case "latency_ms_average":
				candidateItem.Latency = &metricDelta
			case "real_time_factor":
				candidateItem.RealTimeFactor = &metricDelta
			default:
				candidateItem.Quality = append(candidateItem.Quality, metricDelta)
			}
		}
		costDelta := costComparison(
			baseline,
			candidate,
			baselineCaseResults,
			candidateCaseResults[candidate.ID],
		)
		candidateItem.Cost = &costDelta
		candidateItem.Regressions = sliceRegressions(baselineMetrics, candidateMetrics[candidate.ID])
		comparison.Candidates = append(comparison.Candidates, candidateItem)
	}
	return comparison, nil
}

func pairedMetricStatistics(
	key string,
	baseline map[string]map[string]float64,
	candidate map[string]map[string]float64,
) (*statistics.PairedResult, string) {
	baselineValues := baseline[key]
	candidateValues := candidate[key]
	if len(baselineValues) == 0 || len(candidateValues) == 0 {
		return nil, "unavailable"
	}
	caseIDs := make([]string, 0)
	for caseID := range baselineValues {
		if _, ok := candidateValues[caseID]; ok {
			caseIDs = append(caseIDs, caseID)
		}
	}
	sort.Strings(caseIDs)
	if len(caseIDs) < 2 {
		return nil, "insufficient_sample"
	}
	baselineSamples := make([]float64, 0, len(caseIDs))
	candidateSamples := make([]float64, 0, len(caseIDs))
	for _, caseID := range caseIDs {
		baselineSamples = append(baselineSamples, baselineValues[caseID])
		candidateSamples = append(candidateSamples, candidateValues[caseID])
	}
	result, ok := statistics.PairedComparison(baselineSamples, candidateSamples, 0.95, 2000, 42)
	if !ok {
		return nil, "unavailable"
	}
	return &result, "available"
}

func caseMetricValues(
	metrics []model.MetricResult,
	results []model.CaseResult,
) map[string]map[string]float64 {
	resultCases := make(map[string]string, len(results))
	for _, result := range results {
		resultCases[result.ID] = result.CaseID
	}
	values := make(map[string]map[string]float64)
	for _, metric := range metrics {
		if metric.Scope != "case" || metric.CaseResultID == nil {
			continue
		}
		caseID := resultCases[*metric.CaseResultID]
		if caseID == "" {
			continue
		}
		key := metricStatisticsKey(metric)
		if values[key] == nil {
			values[key] = make(map[string]float64)
		}
		values[key][caseID] = metric.Value
	}
	return values
}

func metricStatisticsKey(metric model.MetricResult) string {
	return fmt.Sprintf("%s@%s|%v", metric.MetricName, metric.MetricVersion, metric.Slice)
}

func costComparison(
	baseline model.Run,
	candidate model.Run,
	baselineResults []model.CaseResult,
	candidateResults []model.CaseResult,
) MetricDelta {
	baselineCost := baseline.Summary.Cost.AverageUSD
	candidateCost := candidate.Summary.Cost.AverageUSD
	delta := MetricDelta{
		Name:              "cost_usd_average",
		Version:           "run-cost-v1",
		Direction:         model.MetricDirectionLower,
		Baseline:          baselineCost,
		Candidate:         candidateCost,
		Delta:             candidateCost - baselineCost,
		IsRegression:      candidateCost > baselineCost,
		StatisticalStatus: "unavailable",
	}
	baselineCases := make(map[string]float64, len(baselineResults))
	for _, result := range baselineResults {
		baselineCases[result.CaseID] = result.CostUSD
	}
	candidateCases := make(map[string]float64, len(candidateResults))
	for _, result := range candidateResults {
		candidateCases[result.CaseID] = result.CostUSD
	}
	caseIDs := make([]string, 0)
	for caseID := range baselineCases {
		if _, ok := candidateCases[caseID]; ok {
			caseIDs = append(caseIDs, caseID)
		}
	}
	sort.Strings(caseIDs)
	if len(caseIDs) >= 2 {
		baselineSamples := make([]float64, 0, len(caseIDs))
		candidateSamples := make([]float64, 0, len(caseIDs))
		for _, caseID := range caseIDs {
			baselineSamples = append(baselineSamples, baselineCases[caseID])
			candidateSamples = append(candidateSamples, candidateCases[caseID])
		}
		if paired, ok := statistics.PairedComparison(baselineSamples, candidateSamples, 0.95, 2000, 43); ok {
			delta.Statistical = &paired
			delta.StatisticalStatus = "available"
		} else {
			delta.StatisticalStatus = "insufficient_sample"
		}
	}
	return delta
}

func metricDirection(baseline, candidate model.MetricResult) string {
	if candidate.Direction != "" {
		return candidate.Direction
	}
	return baseline.Direction
}

func metricRegression(baseline, candidate model.MetricResult, delta float64) bool {
	direction := candidate.Direction
	if direction == "" {
		direction = baseline.Direction
	}
	switch direction {
	case model.MetricDirectionLower:
		return delta > 0
	case model.MetricDirectionTarget:
		target := candidate.Target
		if target == nil {
			target = baseline.Target
		}
		if target == nil {
			return delta < 0
		}
		return math.Abs(candidate.Value-*target) > math.Abs(baseline.Value-*target)
	default:
		return delta < 0
	}
}

func aggregateByKey(metrics []model.MetricResult) map[string]model.MetricResult {
	result := make(map[string]model.MetricResult)
	for _, metric := range metrics {
		if metric.Scope != "aggregate" {
			continue
		}
		result[metricKey(metric)] = metric
	}
	return result
}

func sliceRegressions(
	baselineMetrics []model.MetricResult,
	candidateMetrics []model.MetricResult,
) []SliceRegression {
	baselineSlices := map[string]model.MetricResult{}
	for _, metric := range baselineMetrics {
		if metric.Scope == "slice" {
			baselineSlices[metricKey(metric)] = metric
		}
	}
	var regressions []SliceRegression
	for _, metric := range candidateMetrics {
		if metric.Scope != "slice" {
			continue
		}
		base, ok := baselineSlices[metricKey(metric)]
		if !ok {
			continue
		}
		delta := metric.Value - base.Value
		if metricRegression(base, metric, delta) {
			regressions = append(regressions, SliceRegression{
				MetricName: metric.MetricName,
				Slice:      metric.Slice,
				Baseline:   base.Value,
				Candidate:  metric.Value,
				Delta:      delta,
			})
		}
	}
	sort.Slice(regressions, func(i, j int) bool {
		return fmt.Sprintf("%s:%v", regressions[i].MetricName, regressions[i].Slice) <
			fmt.Sprintf("%s:%v", regressions[j].MetricName, regressions[j].Slice)
	})
	return regressions
}

func metricKey(metric model.MetricResult) string {
	return fmt.Sprintf("%s@%s:%s|%v", metric.MetricName, metric.MetricVersion, metric.Scope, metric.Slice)
}
