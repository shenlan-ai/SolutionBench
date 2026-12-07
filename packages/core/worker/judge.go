package worker

import (
	"context"
	"fmt"
	"sort"
	"time"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/judge"
	"github.com/shenlan-ai/SolutionBench/packages/core/mapping"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

func (service *Service) ExecuteJudge(
	ctx context.Context,
	runID string,
	policy model.JudgePolicy,
) error {
	run, err := service.Repository.GetRun(ctx, runID)
	if err != nil {
		return err
	}
	if run.Status != model.RunSucceeded {
		return fmt.Errorf("%w: judge requires succeeded run", store.ErrInvalidState)
	}
	policy = policy.Normalized()
	if err := policy.Validate(); err != nil {
		return err
	}
	rubric, err := service.Repository.GetRubric(ctx, policy.RubricID)
	if err != nil {
		return err
	}
	existing, err := service.Repository.ListJudgeResults(ctx, runID)
	if err != nil {
		return err
	}
	existingIDs := make(map[string]struct{}, len(existing))
	for _, result := range existing {
		existingIDs[result.ID] = struct{}{}
	}
	var results []model.JudgeResult
	if policy.Mode == "pairwise" {
		results, err = service.executePairwiseJudge(ctx, run, rubric, policy, existingIDs)
	} else {
		results, err = service.executePointwiseJudge(ctx, run, rubric, policy, existingIDs)
	}
	if err != nil {
		return err
	}
	if len(results) == 0 {
		return nil
	}
	return service.Repository.CreateJudgeResults(ctx, results)
}

func (service *Service) executePointwiseJudge(
	ctx context.Context,
	run model.Run,
	rubric model.Rubric,
	policy model.JudgePolicy,
	existing map[string]struct{},
) ([]model.JudgeResult, error) {
	cases, err := loadCasesPaged(ctx, service.Repository, run.DatasetVersionID)
	if err != nil {
		return nil, err
	}
	caseByID := make(map[string]model.Case, len(cases))
	for _, item := range cases {
		caseByID[item.ID] = item
	}
	results, err := loadCaseResultsPaged(ctx, service.Repository, run.ID)
	if err != nil {
		return nil, err
	}
	limit := policy.MaxCases
	if limit <= 0 || limit > len(results) {
		limit = len(results)
	}
	samples := policy.Samples
	if samples <= 0 {
		samples = 1
	}
	var judged []model.JudgeResult
	for _, judgeSolutionID := range policy.EffectiveJudgeSolutionIDs() {
		for resultIndex := 0; resultIndex < limit; resultIndex++ {
			caseResult := results[resultIndex]
			item, ok := caseByID[caseResult.CaseID]
			if !ok {
				continue
			}
			for sampleIndex := 0; sampleIndex < samples; sampleIndex++ {
				resultID := common.DeterministicID(
					"judge",
					run.ID,
					rubric.ID,
					judgeSolutionID,
					caseResult.ID,
					fmt.Sprint(sampleIndex),
				)
				if _, exists := existing[resultID]; exists {
					continue
				}
				result := service.executeOneJudge(
					ctx,
					resultID,
					run.ID,
					"",
					rubric,
					judgeSolutionID,
					item,
					caseResult,
					nil,
					sampleIndex,
					"pointwise",
				)
				judged = append(judged, result)
			}
		}
	}
	return judged, nil
}

func (service *Service) executePairwiseJudge(
	ctx context.Context,
	run model.Run,
	rubric model.Rubric,
	policy model.JudgePolicy,
	existing map[string]struct{},
) ([]model.JudgeResult, error) {
	leftRun, err := service.Repository.GetRun(ctx, policy.CandidateRunIDs[0])
	if err != nil {
		return nil, err
	}
	rightRun, err := service.Repository.GetRun(ctx, policy.CandidateRunIDs[1])
	if err != nil {
		return nil, err
	}
	leftResults, err := loadCaseResultsPaged(ctx, service.Repository, leftRun.ID)
	if err != nil {
		return nil, err
	}
	rightResults, err := loadCaseResultsPaged(ctx, service.Repository, rightRun.ID)
	if err != nil {
		return nil, err
	}
	rightByCase := make(map[string]model.CaseResult, len(rightResults))
	for _, result := range rightResults {
		rightByCase[result.CaseID] = result
	}
	cases, err := loadCasesPaged(ctx, service.Repository, leftRun.DatasetVersionID)
	if err != nil {
		return nil, err
	}
	caseByID := make(map[string]model.Case, len(cases))
	for _, item := range cases {
		caseByID[item.ID] = item
	}
	limit := policy.MaxCases
	if limit <= 0 || limit > len(leftResults) {
		limit = len(leftResults)
	}
	samples := policy.Samples
	if samples <= 0 {
		samples = 1
	}
	var judged []model.JudgeResult
	for _, judgeSolutionID := range policy.EffectiveJudgeSolutionIDs() {
		for resultIndex := 0; resultIndex < limit; resultIndex++ {
			leftResult := leftResults[resultIndex]
			rightResult, ok := rightByCase[leftResult.CaseID]
			if !ok {
				continue
			}
			item, ok := caseByID[leftResult.CaseID]
			if !ok {
				continue
			}
			for sampleIndex := 0; sampleIndex < samples; sampleIndex++ {
				resultID := common.DeterministicID(
					"judge",
					run.ID,
					rubric.ID,
					judgeSolutionID,
					leftResult.ID,
					rightResult.ID,
					fmt.Sprint(sampleIndex),
				)
				if _, exists := existing[resultID]; exists {
					continue
				}
				leftFirst := true
				if policy.PositionRandomization {
					leftFirst = judge.DeterministicPosition(policy.Seed, sampleIndex, leftResult.CaseID)
				}
				first := leftResult
				firstRunID := leftRun.ID
				second := rightResult
				secondRunID := rightRun.ID
				position := "left-right"
				if !leftFirst {
					first, second = second, first
					firstRunID, secondRunID = secondRunID, firstRunID
					position = "right-left"
				}
				result := service.executeOneJudge(
					ctx,
					resultID,
					leftRun.ID,
					rightRun.ID,
					rubric,
					judgeSolutionID,
					item,
					first,
					&second,
					sampleIndex,
					"pairwise",
				)
				result.PositionVariant = position
				if result.WinnerRunID == "" {
					switch result.Verdict {
					case "a", "pass":
						result.WinnerRunID = firstRunID
					case "b", "fail":
						result.WinnerRunID = secondRunID
					}
				}
				judged = append(judged, result)
			}
		}
	}
	return judged, nil
}

func (service *Service) executeOneJudge(
	ctx context.Context,
	resultID string,
	runID string,
	candidateRunID string,
	rubric model.Rubric,
	judgeSolutionID string,
	item model.Case,
	candidate model.CaseResult,
	other *model.CaseResult,
	sampleIndex int,
	mode string,
) model.JudgeResult {
	now := time.Now().UTC()
	result := model.JudgeResult{
		ID:              resultID,
		RunID:           runID,
		CandidateRunID:  candidateRunID,
		RubricID:        rubric.ID,
		JudgeSolutionID: judgeSolutionID,
		CaseResultID:    candidate.ID,
		CaseID:          item.ID,
		Mode:            mode,
		SampleIndex:     sampleIndex,
		DimensionScores: map[string]float64{},
		RawOutput:       map[string]any{},
		CreatedAt:       now,
	}
	prompt, err := judge.RenderPrompt(rubric, item, candidate, other)
	if err != nil {
		result.Error = &model.ExecutionError{Class: "configuration", Code: "judge_prompt_failed", Message: err.Error()}
		return result
	}
	judgeSolution, err := service.Repository.GetSolution(ctx, judgeSolutionID)
	if err != nil {
		result.Error = &model.ExecutionError{Class: "configuration", Code: "judge_solution_unavailable", Message: err.Error()}
		return result
	}
	judgeTask, err := service.Repository.GetTask(ctx, judgeSolution.TaskID)
	if err != nil {
		result.Error = &model.ExecutionError{Class: "configuration", Code: "judge_task_unavailable", Message: err.Error()}
		return result
	}
	provider, err := service.Providers.For(judgeTask)
	if err != nil {
		result.Error = &model.ExecutionError{Class: "configuration", Code: "judge_provider_unavailable", Message: err.Error()}
		return result
	}
	judgeCase := model.Case{
		ID:              common.DeterministicID("judgecase", result.ID),
		ExternalID:      item.ExternalID,
		Input:           map[string]any{"prompt": prompt},
		ReferenceOutput: item.ReferenceOutput,
		Slices:          item.Slices,
	}
	executionResult := provider.Execute(ctx, execution.Request{
		RunID:            runID,
		CaseID:           judgeCase.ID,
		SolutionID:       judgeSolution.ID,
		Provider:         judgeSolution.Provider,
		Input:            judgeCase.Input,
		Manifest:         judgeSolution.Manifest,
		SecretResolver:   service.Secrets,
		ResourceResolver: service.Resources,
	})
	result.RawOutput = executionResult.RawOutput
	if executionResult.Error != nil {
		result.Error = executionResult.Error
		return result
	}
	normalized := executionResult.NormalizedOutput
	if !judgeSolution.Manifest.Mapping.IsZero() {
		program, compileErr := mapping.Compile(judgeSolution.Manifest.Mapping)
		if compileErr != nil {
			result.Error = &model.ExecutionError{Class: "configuration", Code: "judge_mapping_invalid", Message: compileErr.Error()}
			return result
		}
		normalized, err = program.MapOutput(judgeCase, executionResult.RawOutput)
		if err != nil {
			result.Error = &model.ExecutionError{Class: "invalid_output", Code: "judge_mapping_failed", Message: err.Error()}
			return result
		}
	}
	parsed, err := judge.ParseResponse(rubric, normalized)
	if err != nil {
		result.Error = &model.ExecutionError{Class: "invalid_output", Code: "judge_output_invalid", Message: err.Error()}
		return result
	}
	result.DimensionScores = parsed.DimensionScores
	result.Score = parsed.Score
	result.Verdict = parsed.Verdict
	result.WinnerRunID = parsed.WinnerRunID
	result.Confidence = parsed.Confidence
	result.Rationale = parsed.Rationale
	result.Valid = true
	result.InputHash, _ = common.HashJSON(map[string]any{"prompt": prompt, "rubric": rubric.ID})
	result.OutputHash, _ = common.HashJSON(normalized)
	return result
}

func SortJudgeResults(results []model.JudgeResult) {
	sort.Slice(results, func(i, j int) bool {
		if results[i].CaseID == results[j].CaseID {
			if results[i].JudgeSolutionID == results[j].JudgeSolutionID {
				return results[i].SampleIndex < results[j].SampleIndex
			}
			return results[i].JudgeSolutionID < results[j].JudgeSolutionID
		}
		return results[i].CaseID < results[j].CaseID
	})
}
