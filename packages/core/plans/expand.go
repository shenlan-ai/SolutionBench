package plans

import (
	"fmt"
	"hash/fnv"
	"sort"
	"time"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

type Expansion struct {
	Execution model.PlanExecution
	Group     model.RunGroup
	Items     []model.PlanMatrixItem
	Runs      []model.Run
	Events    []model.RunEvent
	Outbox    []model.OutboxMessage
}

func Expand(
	plan model.BenchmarkPlan,
	snapshots map[string]model.CandidateSnapshot,
	cases []model.Case,
	idempotencyKey string,
	correlationID string,
	now time.Time,
) (Expansion, error) {
	if err := plan.Validate(); err != nil {
		return Expansion{}, err
	}
	if idempotencyKey == "" {
		return Expansion{}, fmt.Errorf("idempotency key is required")
	}
	if now.IsZero() {
		now = time.Now().UTC()
	}
	executionID := common.DeterministicID("planexec", plan.ID, plan.ConfigurationHash, idempotencyKey)
	groupID := common.DeterministicID("group", executionID)
	expansion := Expansion{
		Execution: model.PlanExecution{
			ID:             executionID,
			PlanID:         plan.ID,
			PlanVersion:    plan.Version,
			RunGroupID:     groupID,
			IdempotencyKey: idempotencyKey,
			Status:         model.PlanExecutionQueued,
			CreatedAt:      now,
		},
		Group: model.RunGroup{
			ID:        groupID,
			Name:      fmt.Sprintf("%s %s", plan.Name, executionID),
			TaskID:    plan.TaskID,
			Tags:      map[string]string{"plan_id": plan.ID, "plan_version": plan.Version},
			CreatedAt: now,
			UpdatedAt: now,
		},
	}
	selectors := plan.Slices
	if len(selectors) == 0 {
		selectors = []model.SliceSelector{{}}
	}
	matrixIndex := 0
	for candidateIndex, solutionID := range plan.CandidateSolutionIDs {
		snapshot, ok := snapshots[solutionID]
		if !ok {
			return Expansion{}, fmt.Errorf("candidate snapshot missing for solution %s", solutionID)
		}
		for repetition := 0; repetition < plan.Repetitions; repetition++ {
			for selectorIndex, selector := range selectors {
				seed := derivedSeed(plan.RandomSeed, candidateIndex, repetition, selectorIndex)
				selectedCases := SelectCases(cases, selector, seed, plan.ExecutionPolicy.CaseLimit)
				if len(selectedCases) == 0 {
					return Expansion{}, fmt.Errorf("slice selection produced no cases for %s", solutionID)
				}
				slice := selectorValues(selector)
				runID := common.DeterministicID(
					"run",
					executionID,
					plan.ID,
					solutionID,
					fmt.Sprint(repetition),
					fmt.Sprint(seed),
					sliceKey(slice),
				)
				matrixItemID := common.DeterministicID("matrix", executionID, runID)
				tags := map[string]string{
					"plan_id":      plan.ID,
					"plan_version": plan.Version,
					"matrix_item":  matrixItemID,
					"solution_id":  solutionID,
					"repetition":   fmt.Sprint(repetition),
					"seed":         fmt.Sprint(seed),
				}
				configurationHash, err := common.HashJSON(map[string]any{
					"plan_configuration": plan.ConfigurationHash,
					"solution_id":        solutionID,
					"snapshot_id":        snapshot.ID,
					"snapshot_hash":      snapshot.ContentHash,
					"repetition":         repetition,
					"seed":               seed,
					"slice":              slice,
					"execution_policy":   plan.ExecutionPolicy.Normalized(),
				})
				if err != nil {
					return Expansion{}, fmt.Errorf("hash run configuration: %w", err)
				}
				run := model.Run{
					ID:                  runID,
					TaskID:              plan.TaskID,
					DatasetVersionID:    plan.DatasetVersionID,
					SolutionID:          solutionID,
					Status:              model.RunQueued,
					Tags:                tags,
					IdempotencyKey:      executionID + ":" + matrixItemID,
					CorrelationID:       correlationID,
					TotalCases:          len(selectedCases),
					CreatedAt:           now,
					ConfigurationHash:   configurationHash,
					EnvironmentHash:     snapshot.EnvironmentHash,
					Priority:            "batch",
					QueueName:           "runs",
					PlanID:              plan.ID,
					PlanExecutionID:     executionID,
					MatrixItemID:        matrixItemID,
					CandidateSnapshotID: snapshot.ID,
					Repetition:          repetition,
					RandomSeed:          seed,
					Slice:               slice,
					MaxConcurrency:      plan.ExecutionPolicy.Concurrency,
					RetryLimit:          plan.ExecutionPolicy.RetryLimit,
					ColdStart:           plan.ExecutionPolicy.ColdStart,
					WarmupCount:         plan.ExecutionPolicy.WarmupCount,
					CaseLimit:           plan.ExecutionPolicy.CaseLimit,
					GracefulFailure:     plan.ExecutionPolicy.GracefulFailure,
					ExecutionPolicy:     plan.ExecutionPolicy.Normalized(),
					JudgePolicy:         plan.JudgePolicy,
					Budget:              model.RunBudget{},
				}
				item := model.PlanMatrixItem{
					ID:                  matrixItemID,
					ExecutionID:         executionID,
					PlanID:              plan.ID,
					SolutionID:          solutionID,
					CandidateSnapshotID: snapshot.ID,
					RunID:               runID,
					Repetition:          repetition,
					RandomSeed:          seed,
					Slice:               slice,
					ColdStart:           plan.ExecutionPolicy.ColdStart && repetition == 0,
					Status:              model.RunQueued,
					CreatedAt:           now,
				}
				expansion.Runs = append(expansion.Runs, run)
				expansion.Items = append(expansion.Items, item)
				expansion.Events = append(expansion.Events, model.RunEvent{
					RunID:         runID,
					Type:          "run.queued",
					Status:        model.RunQueued,
					Message:       "Plan matrix Run queued for execution",
					CorrelationID: correlationID,
					Data: map[string]any{
						"plan_id":           plan.ID,
						"plan_execution_id": executionID,
						"matrix_item_id":    matrixItemID,
						"repetition":        repetition,
						"seed":              seed,
					},
				})
				expansion.Outbox = append(expansion.Outbox, model.OutboxMessage{
					Topic:          "run:execute",
					AggregateType:  "run",
					AggregateID:    runID,
					IdempotencyKey: "run-execute:" + runID,
					Payload: map[string]any{
						"run_id": runID,
						"queue":  run.QueueName,
						"plan":   plan.ID,
					},
				})
				if matrixIndex == 0 {
					expansion.Group.BaselineRunID = runID
				}
				matrixIndex++
			}
		}
	}
	expansion.Execution.ItemCount = len(expansion.Items)
	return expansion, nil
}

func SelectCases(
	cases []model.Case,
	selector model.SliceSelector,
	seed int64,
	limit int,
) []model.Case {
	selected := make([]model.Case, 0, len(cases))
	for _, item := range cases {
		if selector.Field == "" {
			selected = append(selected, item)
			continue
		}
		value, exists := item.Slices[selector.Field]
		if !exists {
			continue
		}
		if len(selector.Values) == 0 {
			selected = append(selected, item)
			continue
		}
		for _, expected := range selector.Values {
			if value == expected {
				selected = append(selected, item)
				break
			}
		}
	}
	sort.Slice(selected, func(i, j int) bool {
		left := hashString(selected[i].ID + fmt.Sprint(seed))
		right := hashString(selected[j].ID + fmt.Sprint(seed))
		if left == right {
			return selected[i].Ordinal < selected[j].Ordinal
		}
		return left < right
	})
	if limit > 0 && len(selected) > limit {
		selected = stratifiedSample(selected, selector.Field, seed, limit)
	}
	sort.Slice(selected, func(i, j int) bool { return selected[i].Ordinal < selected[j].Ordinal })
	return selected
}

func stratifiedSample(cases []model.Case, field string, seed int64, limit int) []model.Case {
	if field == "" || limit <= 0 || len(cases) <= limit {
		if limit > 0 && len(cases) > limit {
			return cases[:limit]
		}
		return cases
	}
	groups := map[string][]model.Case{}
	for _, item := range cases {
		value := item.Slices[field]
		groups[value] = append(groups[value], item)
	}
	keys := make([]string, 0, len(groups))
	for key := range groups {
		keys = append(keys, key)
	}
	sort.Strings(keys)
	if len(keys) > limit {
		keys = keys[:limit]
	}
	type allocation struct {
		key       string
		count     int
		remainder float64
	}
	allocations := make([]allocation, 0, len(keys))
	allocated := 0
	for _, key := range keys {
		exact := float64(len(groups[key])) / float64(len(cases)) * float64(limit)
		count := int(exact)
		if count < 1 {
			count = 1
		}
		allocations = append(allocations, allocation{key: key, count: count, remainder: exact - float64(count)})
		allocated += count
	}
	sort.SliceStable(allocations, func(i, j int) bool {
		return allocations[i].remainder > allocations[j].remainder
	})
	for allocated < limit {
		progressed := false
		for index := 0; index < len(allocations) && allocated < limit; index++ {
			capacity := len(groups[allocations[index].key])
			if allocations[index].count >= capacity {
				continue
			}
			allocations[index].count++
			allocated++
			progressed = true
		}
		if !progressed {
			break
		}
	}
	selected := make([]model.Case, 0, limit)
	for _, allocation := range allocations {
		group := groups[allocation.key]
		sort.Slice(group, func(i, j int) bool {
			left := hashString(group[i].ID + fmt.Sprint(seed) + allocation.key)
			right := hashString(group[j].ID + fmt.Sprint(seed) + allocation.key)
			if left == right {
				return group[i].Ordinal < group[j].Ordinal
			}
			return left < right
		})
		if allocation.count > len(group) {
			allocation.count = len(group)
		}
		selected = append(selected, group[:allocation.count]...)
	}
	if len(selected) > limit {
		selected = selected[:limit]
	}
	return selected
}

func derivedSeed(base int64, candidate, repetition, selector int) int64 {
	if base == 0 {
		base = 42
	}
	value := base + int64(candidate+1)*1009 + int64(repetition+1)*9176 + int64(selector+1)*7919
	return (value << 1) >> 1
}

func selectorValues(selector model.SliceSelector) map[string]string {
	if selector.Field == "" {
		return nil
	}
	value := ""
	if len(selector.Values) > 0 {
		value = selector.Values[0]
	}
	return map[string]string{selector.Field: value}
}

func sliceKey(slice map[string]string) string {
	if len(slice) == 0 {
		return ""
	}
	keys := make([]string, 0, len(slice))
	for key := range slice {
		keys = append(keys, key)
	}
	sort.Strings(keys)
	result := ""
	for _, key := range keys {
		result += key + "=" + slice[key] + ";"
	}
	return result
}

func hashString(value string) uint64 {
	hasher := fnv.New64a()
	_, _ = hasher.Write([]byte(value))
	return hasher.Sum64()
}
