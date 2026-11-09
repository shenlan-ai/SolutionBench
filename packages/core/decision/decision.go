package decision

import (
	"fmt"
	"sort"
	"strings"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/statistics"
)

type Candidate struct {
	Run           model.Run
	Metrics       []model.MetricResult
	Results       []model.CaseResult
	Snapshot      *model.CandidateSnapshot
	Judge         []model.JudgeResult
	ForecastCases int
}

type ConstraintResult struct {
	Metric        string            `json:"metric"`
	MetricVersion string            `json:"metric_version,omitempty"`
	Slice         map[string]string `json:"slice,omitempty"`
	Direction     string            `json:"direction"`
	Threshold     float64           `json:"threshold"`
	Actual        *float64          `json:"actual,omitempty"`
	SampleCount   int               `json:"sample_count"`
	Passed        bool              `json:"passed"`
	Required      bool              `json:"required"`
	Reason        string            `json:"reason"`
}

type CandidateReport struct {
	RunID               string             `json:"run_id"`
	SolutionID          string             `json:"solution_id"`
	CandidateSnapshotID string             `json:"candidate_snapshot_id,omitempty"`
	SuccessRate         float64            `json:"success_rate"`
	FailureRate         float64            `json:"failure_rate"`
	Availability        float64            `json:"availability"`
	TotalCostUSD        float64            `json:"total_cost_usd"`
	CostPerSuccessUSD   float64            `json:"cost_per_success_usd"`
	QualityPerDollar    float64            `json:"quality_per_dollar"`
	LatencyP50MS        float64            `json:"latency_p50_ms"`
	LatencyP95MS        float64            `json:"latency_p95_ms"`
	LatencyP99MS        float64            `json:"latency_p99_ms"`
	ThroughputAvailable bool               `json:"throughput_available"`
	ThroughputPerSecond float64            `json:"throughput_per_second"`
	Quality             map[string]float64 `json:"quality"`
	Objectives          map[string]float64 `json:"objectives"`
	ErrorClasses        map[string]int     `json:"error_classes"`
	Eligible            bool               `json:"eligible"`
	EligibilityReasons  []string           `json:"eligibility_reasons"`
	Constraints         []ConstraintResult `json:"constraints"`
	Pareto              bool               `json:"pareto"`
	WeightedScore       *float64           `json:"weighted_score,omitempty"`
	Forecast            CostForecast       `json:"forecast"`
	Slices              []SliceEvidence    `json:"slices"`
	ConfidenceIntervals []MetricInterval   `json:"confidence_intervals"`
}

type CostForecast struct {
	DurationBasis       string  `json:"duration_basis"`
	BasisSamples        int     `json:"basis_samples"`
	ForecastCases       int     `json:"forecast_cases"`
	ExpectedCostUSD     float64 `json:"expected_cost_usd"`
	ExpectedDurationMS  float64 `json:"expected_duration_ms"`
	ExpectedSuccessRate float64 `json:"expected_success_rate"`
}

type SliceEvidence struct {
	Metric      string            `json:"metric"`
	Slice       map[string]string `json:"slice"`
	Value       float64           `json:"value"`
	SampleCount int               `json:"sample_count"`
}

type MetricInterval struct {
	MetricName    string   `json:"metric_name"`
	MetricVersion string   `json:"metric_version"`
	Value         float64  `json:"value"`
	Lower         *float64 `json:"lower,omitempty"`
	Upper         *float64 `json:"upper,omitempty"`
	Confidence    float64  `json:"confidence"`
	SampleCount   int      `json:"sample_count"`
	Available     bool     `json:"available"`
	Reason        string   `json:"reason,omitempty"`
}

type Recommendation struct {
	RunID  string `json:"run_id,omitempty"`
	Status string `json:"status"`
	Reason string `json:"reason"`
}

type Report struct {
	APIVersion     string               `json:"api_version"`
	GeneratedAt    time.Time            `json:"generated_at"`
	PlanID         string               `json:"plan_id,omitempty"`
	ExecutionID    string               `json:"execution_id,omitempty"`
	BaselineRunID  string               `json:"baseline_run_id"`
	Policy         model.DecisionPolicy `json:"policy"`
	Candidates     []CandidateReport    `json:"candidates"`
	ParetoRunIDs   []string             `json:"pareto_run_ids"`
	Recommendation Recommendation       `json:"recommendation"`
	Warnings       []string             `json:"warnings"`
}

func Evaluate(
	policy model.DecisionPolicy,
	baselineRunID string,
	candidates []Candidate,
	generatedAt time.Time,
) (Report, error) {
	if err := policy.Validate(); err != nil {
		return Report{}, err
	}
	if baselineRunID == "" {
		return Report{}, fmt.Errorf("baseline run id is required")
	}
	if len(candidates) == 0 {
		return Report{}, fmt.Errorf("at least one candidate is required")
	}
	if generatedAt.IsZero() {
		generatedAt = time.Now().UTC()
	}
	policy = normalizePolicy(policy, candidates)
	report := Report{
		APIVersion:    "solutionbench/decision/v1",
		GeneratedAt:   generatedAt,
		BaselineRunID: baselineRunID,
		Policy:        policy,
	}
	for _, candidate := range candidates {
		item := summarizeCandidate(policy, candidate)
		report.Candidates = append(report.Candidates, item)
		if len(item.EligibilityReasons) > 0 {
			report.Warnings = append(report.Warnings, item.RunID+": "+strings.Join(item.EligibilityReasons, "; "))
		}
	}
	report.ParetoRunIDs = paretoRunIDs(policy, report.Candidates)
	for index := range report.Candidates {
		for _, runID := range report.ParetoRunIDs {
			if report.Candidates[index].RunID == runID {
				report.Candidates[index].Pareto = true
				break
			}
		}
	}
	report.Recommendation = recommend(policy, report.Candidates, report.ParetoRunIDs)
	return report, nil
}

func normalizePolicy(policy model.DecisionPolicy, candidates []Candidate) model.DecisionPolicy {
	if policy.Version == "" {
		policy.Version = model.DecisionPolicyVersion
	}
	if len(policy.Objectives) == 0 {
		metric := commonHigherMetric(candidates)
		policy.Objectives = []model.DecisionObjective{
			{Name: "quality", Metric: metric, Direction: model.MetricDirectionHigher, Normalize: "higher"},
			{Name: "cost", Metric: "cost_per_successful_case", Direction: model.MetricDirectionLower, Normalize: "lower"},
			{Name: "tail_latency", Metric: "latency_ms_p95", Direction: model.MetricDirectionLower, Normalize: "lower"},
		}
	}
	return policy
}

func summarizeCandidate(policy model.DecisionPolicy, candidate Candidate) CandidateReport {
	report := CandidateReport{
		RunID:               candidate.Run.ID,
		SolutionID:          candidate.Run.SolutionID,
		CandidateSnapshotID: candidate.Run.CandidateSnapshotID,
		Quality:             map[string]float64{},
		Objectives:          map[string]float64{},
		ErrorClasses:        map[string]int{},
		Eligible:            true,
	}
	metricValues := map[string]float64{}
	for _, metric := range candidate.Metrics {
		if metric.Scope == "slice" {
			report.Slices = append(report.Slices, SliceEvidence{
				Metric:      metric.MetricName,
				Slice:       metric.Slice,
				Value:       metric.Value,
				SampleCount: metric.SampleCount,
			})
			continue
		}
		if metric.Scope != "aggregate" || len(metric.Slice) > 0 {
			continue
		}
		metricValues[metric.MetricName] = metric.Value
		report.Quality[metric.MetricName] = metric.Value
	}
	sort.Slice(report.Slices, func(i, j int) bool {
		if report.Slices[i].Metric == report.Slices[j].Metric {
			return fmt.Sprint(report.Slices[i].Slice) < fmt.Sprint(report.Slices[j].Slice)
		}
		return report.Slices[i].Metric < report.Slices[j].Metric
	})
	total := len(candidate.Results)
	succeeded := 0
	latencies := make([]float64, 0, total)
	for _, result := range candidate.Results {
		report.TotalCostUSD += result.CostUSD
		if result.Status == "succeeded" && result.Error == nil {
			succeeded++
			latency := result.TotalLatencyMS
			if latency == 0 {
				latency = result.LatencyMS
			}
			latencies = append(latencies, float64(latency))
			continue
		}
		if result.Error != nil {
			report.ErrorClasses[result.Error.Class]++
		}
	}
	if total > 0 {
		report.SuccessRate = float64(succeeded) / float64(total)
		report.FailureRate = float64(total-succeeded) / float64(total)
	}
	report.Availability = report.SuccessRate
	if succeeded > 0 {
		report.CostPerSuccessUSD = report.TotalCostUSD / float64(succeeded)
	}
	report.QualityPerDollar = qualityPerDollar(metricValues, report.CostPerSuccessUSD)
	report.ConfidenceIntervals = confidenceIntervals(candidate.Metrics, candidate.Results)
	sort.Float64s(latencies)
	report.LatencyP50MS = percentile(latencies, 0.50)
	report.LatencyP95MS = percentile(latencies, 0.95)
	report.LatencyP99MS = percentile(latencies, 0.99)
	report.ThroughputPerSecond, report.ThroughputAvailable = statistics.RunThroughput(candidate.Run, total)
	report.Forecast = forecast(report, candidate, total, latencies)
	metricValues["success_rate"] = report.SuccessRate
	metricValues["availability"] = report.Availability
	metricValues["cost_per_successful_case"] = report.CostPerSuccessUSD
	metricValues["quality_per_dollar"] = report.QualityPerDollar
	metricValues["latency_ms_p50"] = report.LatencyP50MS
	metricValues["latency_ms_p95"] = report.LatencyP95MS
	metricValues["latency_ms_p99"] = report.LatencyP99MS
	metricValues["throughput_cases_per_second"] = report.ThroughputPerSecond
	if policy.MinimumSampleCount > 0 && succeeded < policy.MinimumSampleCount {
		report.EligibilityReasons = append(
			report.EligibilityReasons,
			fmt.Sprintf("minimum successful samples: got %d, require %d", succeeded, policy.MinimumSampleCount),
		)
	}
	for _, failureClass := range policy.UnacceptableFailureClasses {
		if report.ErrorClasses[failureClass] > 0 {
			report.EligibilityReasons = append(
				report.EligibilityReasons,
				fmt.Sprintf("unacceptable failure class %s occurred %d time(s)", failureClass, report.ErrorClasses[failureClass]),
			)
		}
	}
	for _, constraint := range policy.HardConstraints {
		check := evaluateConstraint(constraint, candidate.Metrics, derivedEvidence(metricValues, total))
		report.Constraints = append(report.Constraints, check)
		if check.Required && !check.Passed {
			report.EligibilityReasons = append(report.EligibilityReasons, check.Reason)
		}
	}
	for _, objective := range policy.Objectives {
		metric, err := selectEvidence(candidate.Metrics, derivedEvidence(metricValues, total), objective.Metric, objective.MetricVersion, nil)
		if objective.Metric == "throughput_cases_per_second" && !report.ThroughputAvailable {
			err = fmt.Errorf("execution window unavailable")
		}
		if err != nil {
			report.EligibilityReasons = append(report.EligibilityReasons, "objective "+objective.Name+": "+err.Error())
			continue
		}
		report.Objectives[objective.Name] = metric.Value
	}
	report.Eligible = len(report.EligibilityReasons) == 0
	return report
}

func confidenceIntervals(metrics []model.MetricResult, _ []model.CaseResult) []MetricInterval {
	intervals := make([]MetricInterval, 0)
	for _, metric := range metrics {
		if metric.Scope != "aggregate" || len(metric.Slice) > 0 {
			continue
		}
		interval, reason := statistics.MetricInterval(metric, metrics)
		item := MetricInterval{MetricName: metric.MetricName, MetricVersion: metric.MetricVersion, Value: metric.Value, Confidence: .95, SampleCount: interval.Samples, Reason: reason}
		if reason == "" {
			item.Lower = &interval.Lower
			item.Upper = &interval.Upper
			item.Available = true
		}
		intervals = append(intervals, item)
	}
	sort.Slice(intervals, func(i, j int) bool {
		return intervals[i].MetricName+"@"+intervals[i].MetricVersion < intervals[j].MetricName+"@"+intervals[j].MetricVersion
	})
	return intervals
}

func forecast(
	report CandidateReport,
	candidate Candidate,
	total int,
	latencies []float64,
) CostForecast {
	forecastCases := candidate.ForecastCases
	if forecastCases <= 0 {
		forecastCases = total
	}
	result := CostForecast{
		BasisSamples:        total,
		ForecastCases:       forecastCases,
		ExpectedSuccessRate: report.SuccessRate,
	}
	if total == 0 {
		return result
	}
	averageCost := report.TotalCostUSD / float64(total)
	result.ExpectedCostUSD = averageCost * float64(forecastCases)
	var totalLatency float64
	for _, latency := range latencies {
		totalLatency += latency
	}
	if len(latencies) > 0 {
		concurrency := max(1, candidate.Run.MaxConcurrency, candidate.Run.ExecutionPolicy.Concurrency)
		rate := candidate.Run.ExecutionPolicy.RateLimitPerSecond
		throughput := float64(concurrency) / (totalLatency / float64(len(latencies)) / 1000)
		result.DurationBasis = "configured_concurrency"
		if observed, available := statistics.RunThroughput(candidate.Run, total); available {
			throughput = observed
			result.DurationBasis = "observed_window"
		}
		if rate > 0 && rate < throughput {
			throughput = rate
		}
		if throughput > 0 {
			result.ExpectedDurationMS = float64(forecastCases) / throughput * 1000
		}
	}
	return result
}

func evaluateConstraint(
	constraint model.DecisionConstraint,
	metrics []model.MetricResult, derived []model.MetricResult,
) ConstraintResult {
	check := ConstraintResult{
		Metric:        constraint.Metric,
		MetricVersion: constraint.MetricVersion,
		Slice:         constraint.Slice,
		Direction:     constraint.Direction,
		Threshold:     constraint.Threshold,
		Required:      constraint.Required,
	}
	metric, err := selectEvidence(metrics, derived, constraint.Metric, constraint.MetricVersion, constraint.Slice)
	if err != nil {
		check.Reason = err.Error()
		return check
	}
	check.SampleCount = metric.SampleCount
	if metric.SampleCount < constraint.MinimumSamples {
		check.Reason = "insufficient samples for metric " + constraint.Metric
		return check
	}
	actual := metric.Value
	check.Actual = &actual
	check.Passed = compare(actual, constraint.Threshold, constraint.Direction)
	if check.Passed {
		check.Reason = "constraint satisfied"
	} else {
		check.Reason = fmt.Sprintf(
			"constraint failed: %s %.6f is not %s %.6f",
			constraint.Metric,
			actual,
			constraint.Direction,
			constraint.Threshold,
		)
	}
	return check
}

func paretoRunIDs(policy model.DecisionPolicy, candidates []CandidateReport) []string {
	result := make([]string, 0)
	for index, candidate := range candidates {
		if !candidate.Eligible {
			continue
		}
		dominated := false
		for otherIndex, other := range candidates {
			if index == otherIndex || !other.Eligible {
				continue
			}
			if dominates(policy, other, candidate) {
				dominated = true
				break
			}
		}
		if !dominated {
			result = append(result, candidate.RunID)
		}
	}
	sort.Strings(result)
	return result
}

func dominates(policy model.DecisionPolicy, left, right CandidateReport) bool {
	strict := false
	for _, objective := range policy.Objectives {
		leftValue := left.Objectives[objective.Name]
		rightValue := right.Objectives[objective.Name]
		if objective.Direction == model.MetricDirectionHigher {
			if leftValue < rightValue {
				return false
			}
			if leftValue > rightValue {
				strict = true
			}
			continue
		}
		if leftValue > rightValue {
			return false
		}
		if leftValue < rightValue {
			strict = true
		}
	}
	return strict
}

func recommend(
	policy model.DecisionPolicy,
	candidates []CandidateReport,
	pareto []string,
) Recommendation {
	eligible := make([]CandidateReport, 0, len(candidates))
	for _, candidate := range candidates {
		if candidate.Eligible {
			eligible = append(eligible, candidate)
		}
	}
	if len(eligible) == 0 {
		return Recommendation{Status: "ineligible", Reason: "no candidate satisfies all required constraints"}
	}
	if len(pareto) == 1 {
		return Recommendation{Status: "recommended", RunID: pareto[0], Reason: "single eligible non-dominated candidate"}
	}
	if !policy.AllowWeightedRecommendation {
		return Recommendation{Status: "tradeoff", Reason: "multiple Pareto-optimal candidates; inspect objective trade-offs"}
	}
	scored := append([]CandidateReport(nil), eligible...)
	for index := range scored {
		score := weightedScore(policy, scored[index])
		scored[index].WeightedScore = &score
	}
	sort.Slice(scored, func(i, j int) bool {
		return *scored[i].WeightedScore > *scored[j].WeightedScore
	})
	return Recommendation{
		Status: "recommended",
		RunID:  scored[0].RunID,
		Reason: "highest explicit weighted score",
	}
}

func weightedScore(policy model.DecisionPolicy, candidate CandidateReport) float64 {
	var totalWeight float64
	score := 0.0
	for _, objective := range policy.Objectives {
		weight := objective.Weight
		if weight <= 0 {
			continue
		}
		value := candidate.Objectives[objective.Name]
		score += normalized(objective, value) * weight
		totalWeight += weight
	}
	if totalWeight == 0 {
		return 0
	}
	return score / totalWeight
}

func normalized(objective model.DecisionObjective, value float64) float64 {
	if objective.Normalize == "lower" || objective.Direction == model.MetricDirectionLower {
		if value == 0 {
			return 1
		}
		return 1 / (1 + value)
	}
	if value < 0 {
		return 0
	}
	if value > 1 {
		return 1
	}
	return value
}

func compare(actual, threshold float64, direction string) bool {
	switch direction {
	case model.MetricDirectionLower:
		return actual <= threshold
	case model.MetricDirectionTarget:
		return actual == threshold
	default:
		return actual >= threshold
	}
}

func commonHigherMetric(candidates []Candidate) string {
	preferred := []string{"accuracy", "macro_f1", "score", "exact_match"}
	for _, name := range preferred {
		for _, candidate := range candidates {
			for _, metric := range candidate.Metrics {
				if metric.Scope == "aggregate" && metric.MetricName == name {
					return name
				}
			}
		}
	}
	return "success_rate"
}

func qualityPerDollar(metrics map[string]float64, costPerSuccess float64) float64 {
	if costPerSuccess <= 0 {
		return 0
	}
	for _, name := range []string{"accuracy", "macro_f1", "score", "exact_match"} {
		if value, ok := metrics[name]; ok {
			return value / costPerSuccess
		}
	}
	return metrics["success_rate"] / costPerSuccess
}

func percentile(sorted []float64, percentile float64) float64 {
	if len(sorted) == 0 {
		return 0
	}
	position := percentile * float64(len(sorted)-1)
	lower := int(position)
	upper := lower + 1
	if upper >= len(sorted) {
		return sorted[lower]
	}
	weight := position - float64(lower)
	return sorted[lower]*(1-weight) + sorted[upper]*weight
}
