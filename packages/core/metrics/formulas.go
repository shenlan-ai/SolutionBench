package metrics

import (
	"fmt"
	"sort"
	"strings"
	"time"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/formula"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func FormulaMode(bindings []model.ResolvedEvaluationBinding) bool {
	for _, binding := range bindings {
		for _, metric := range binding.Metrics {
			if metric.Calculation != nil {
				return true
			}
		}
	}
	return false
}

func Record(result model.CaseResult) map[string]any {
	errorType, errorMessage := "", ""
	if result.Error != nil {
		errorType = result.Error.Class
		errorMessage = result.Error.Message
	}
	return map[string]any{"latency_ms": result.LatencyMS, "queue_latency_ms": result.QueueLatencyMS, "total_latency_ms": result.TotalLatencyMS, "status": result.Status, "error_type": errorType, "error_message": errorMessage, "timeout": result.Timeout}
}

func ComputeFormulas(e Evaluation) ([]model.MetricResult, model.RunSummary, error) {
	createdAt := e.CreatedAt
	if createdAt.IsZero() {
		createdAt = time.Now().UTC()
	}
	byCase := map[string]model.Case{}
	for _, item := range e.Cases {
		byCase[item.ID] = item
	}
	rows := []model.MetricResult{}
	summary := model.RunSummary{Metrics: []model.MetricAggregate{}}
	for _, binding := range e.Evaluations {
		if binding.MethodKind != model.EvaluationMethodDeterministic && binding.MethodKind != model.EvaluationMethodPerformanceCost {
			continue
		}
		for _, definition := range binding.Metrics {
			if definition.Calculation == nil {
				return nil, summary, fmt.Errorf("metric %s requires a calculation in formula mode", definition.Name)
			}
			program, err := formula.Compile(*definition.Calculation)
			if err != nil {
				return nil, summary, err
			}
			hash, err := common.HashJSON(map[string]any{"calculation": definition.Calculation, "parameters": binding.Parameters, "version": definition.Version, "unit": definition.Unit, "direction": definition.ResolvedDirection})
			if err != nil {
				return nil, summary, err
			}
			version := definition.Calculation.Engine + ":" + definition.Version + ":" + strings.TrimPrefix(hash, "sha256:")
			sources := make([]map[string]any, 0, len(e.Results))
			results := []model.CaseResult{}
			groups := map[string][]map[string]any{}
			for _, result := range e.Results {
				item, ok := byCase[result.CaseID]
				if !ok {
					continue
				}
				selected := true
				for _, selector := range binding.Slices {
					if len(selector.Values) > 0 {
						found := false
						for _, v := range selector.Values {
							if item.Slices[selector.Field] == v {
								found = true
							}
						}
						if !found {
							selected = false
						}
					}
				}
				if !selected {
					continue
				}
				output := result.NormalizedOutput
				if result.Status != "succeeded" || result.Error != nil {
					output = map[string]any{}
				}
				source := map[string]any{"input": item.Input, "answer": item.ReferenceOutput, "output": output, "record": Record(result), "params": binding.Parameters}
				sources = append(sources, source)
				results = append(results, result)
				for field, value := range item.Slices {
					key := field + "\x00" + value
					groups[key] = append(groups[key], source)
				}
			}
			aggregate, err := program.Batch(sources)
			if err != nil {
				return nil, summary, fmt.Errorf("metric %s: %w", definition.Name, err)
			}
			summary.Computations = append(summary.Computations, model.MetricComputation{Name: definition.Name, BindingName: binding.Name, DefinitionHash: hash, Calculation: *definition.Calculation, Total: len(sources), Evaluated: aggregate.Evaluated, Skipped: aggregate.Skipped, ErrorCount: aggregate.ErrorCount, Errors: aggregate.Errors})
			makeRow := func(a formula.Aggregate, scope string, slice map[string]string) model.MetricResult {
				row := aggregateMetric(e.RunID, definition.Name, a.Numerator, a.Denominator, a.Evaluated, createdAt, e.InputResultVersion)
				row.Scope = scope
				row.Slice = slice
				row.MetricVersion = version
				row.Direction = definition.ResolvedDirection
				if a.Value != nil {
					row.Value = *a.Value
				}
				sliceHash, _ := common.HashJSON(slice)
				row.ID = common.DeterministicID("metric", e.RunID, binding.Name, definition.Name, scope, sliceHash)
				return row
			}
			if aggregate.Value != nil {
				row := makeRow(aggregate, "aggregate", nil)
				rows = append(rows, row)
				summary.Metrics = append(summary.Metrics, model.MetricAggregate{Name: row.MetricName, Version: row.MetricVersion, Direction: row.Direction, Value: row.Value, Numerator: row.Numerator, Denominator: row.Denominator, SampleCount: row.SampleCount})
			}
			if !strings.HasPrefix(program.Calculation.Aggregation, "macro-") {
				for _, v := range aggregate.Samples {
					n, _ := formula.Number(v.Value)
					d := float64(1)
					if program.Calculation.Aggregation == "ratio-of-sums" {
						d, _ = formula.Number(v.Denominator)
						if d == 0 {
							continue
						}
					}
					row := caseRatioMetricWithDirection(e.RunID, results[v.Index].ID, definition.Name, n, d, definition.ResolvedDirection, createdAt, e.InputResultVersion)
					row.MetricVersion = version
					row.Direction = definition.ResolvedDirection
					row.ID = common.DeterministicID("metric", e.RunID, binding.Name, definition.Name, results[v.Index].ID)
					rows = append(rows, row)
				}
			}
			keys := make([]string, 0, len(groups))
			for key := range groups {
				keys = append(keys, key)
			}
			sort.Strings(keys)
			for _, key := range keys {
				a, err := program.Batch(groups[key])
				if err != nil {
					return nil, summary, err
				}
				if a.Value != nil {
					parts := strings.SplitN(key, "\x00", 2)
					rows = append(rows, makeRow(a, "slice", map[string]string{parts[0]: parts[1]}))
				}
			}
		}
	}
	return rows, summary, nil
}
