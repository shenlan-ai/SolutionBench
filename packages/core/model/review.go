package model

import (
	"errors"
	"fmt"
	"math"
	"reflect"
	"strings"
	"time"
)

func CalculateReviewSummary(items []ReviewItem) ReviewSummary {
	summary := ReviewSummary{Total: len(items)}
	var scoreTotal float64
	var scoreCount int
	var scoreSumSquares float64
	var agreementCount, pairCount int
	var multiReviewerItems []map[ReviewVerdict]int
	for _, item := range items {
		decisions := reviewDecisions(item)
		if len(decisions) == 0 {
			summary.Pending++
			continue
		}
		summary.Reviewed++
		summary.IndependentReviews += len(decisions)
		distinct := map[ReviewVerdict]bool{}
		itemVerdicts := map[ReviewVerdict]int{}
		for index, decision := range decisions {
			distinct[decision.Verdict] = true
			itemVerdicts[decision.Verdict]++
			if decision.Score != nil {
				score := float64(*decision.Score)
				scoreTotal += score
				scoreSumSquares += score * score
				scoreCount++
			}
			for otherIndex := index + 1; otherIndex < len(decisions); otherIndex++ {
				pairCount++
				if decision.Verdict == decisions[otherIndex].Verdict {
					agreementCount++
				}
			}
		}
		if len(decisions) > 1 {
			multiReviewerItems = append(multiReviewerItems, itemVerdicts)
			summary.MultiReviewerItems++
			if len(distinct) == 1 {
				summary.ConsistentItems++
			} else {
				summary.ConflictedItems++
			}
		}
		final := item.FinalVerdict
		if final == nil && len(distinct) == 1 {
			for verdict := range distinct {
				value := verdict
				final = &value
			}
		}
		if final == nil && len(distinct) > 1 {
			summary.UnresolvedConflicts++
			continue
		}
		if final != nil {
			summary.FinalizedItems++
			switch *final {
			case ReviewVerdictPass:
				summary.Passed++
			case ReviewVerdictFail:
				summary.Failed++
			case ReviewVerdictUncertain:
				summary.Uncertain++
			case ReviewVerdictPending:
			}
		}
	}
	if summary.Total > 0 {
		summary.CompletionRate = float64(summary.Reviewed) / float64(summary.Total)
	}
	finalized := summary.Passed + summary.Failed + summary.Uncertain
	if finalized > 0 {
		value := float64(summary.Passed) / float64(finalized)
		summary.PassRate = &value
		summary.UncertainRate = float64(summary.Uncertain) / float64(finalized)
	}
	if scoreCount > 0 {
		value := scoreTotal / float64(scoreCount)
		summary.MeanScore = &value
		variance := scoreSumSquares/float64(scoreCount) - value*value
		if variance < 0 {
			variance = 0
		}
		deviation := math.Sqrt(variance)
		summary.ScoreStdDev = &deviation
	}
	if pairCount > 0 {
		observed := float64(agreementCount) / float64(pairCount)
		summary.Agreement = &observed
	}
	if len(multiReviewerItems) < 2 {
		summary.AgreementStatus = "insufficient_sample"
		return summary
	}
	kappa, ok := fleissKappa(multiReviewerItems)
	if !ok {
		summary.AgreementStatus = "insufficient_sample"
		return summary
	}
	summary.Kappa = &kappa
	summary.AgreementStatus = "available"
	return summary
}

func fleissKappa(items []map[ReviewVerdict]int) (float64, bool) {
	if len(items) == 0 {
		return 0, false
	}
	categoryTotals := map[ReviewVerdict]int{}
	totalRatings := 0
	observedTotal := 0.0
	for _, item := range items {
		itemRatings := 0
		itemSquares := 0
		for verdict, count := range item {
			categoryTotals[verdict] += count
			itemRatings += count
			itemSquares += count * count
		}
		if itemRatings < 2 {
			return 0, false
		}
		observedTotal += float64(itemSquares-itemRatings) / float64(itemRatings*(itemRatings-1))
		totalRatings += itemRatings
	}
	if totalRatings == 0 {
		return 0, false
	}
	expected := 0.0
	for _, count := range categoryTotals {
		proportion := float64(count) / float64(totalRatings)
		expected += proportion * proportion
	}
	observed := observedTotal / float64(len(items))
	if expected >= 1 {
		if observed >= 1 {
			return 1, true
		}
		return 0, false
	}
	return (observed - expected) / (1 - expected), true
}

func reviewDecisions(item ReviewItem) []ReviewDecision {
	if len(item.Decisions) > 0 {
		return item.Decisions
	}
	if item.Verdict == ReviewVerdictPending || item.Verdict == "" {
		return nil
	}
	reviewedAt := time.Time{}
	if item.ReviewedAt != nil {
		reviewedAt = *item.ReviewedAt
	}
	return []ReviewDecision{{
		ItemID:     item.ID,
		Reviewer:   item.Reviewer,
		Verdict:    item.Verdict,
		Score:      item.Score,
		Notes:      item.Notes,
		ReviewedAt: reviewedAt,
	}}
}

func ResolveFinalReviewOutput(item ReviewItem) (map[string]any, bool) {
	if len(item.FinalReviewOutput) > 0 {
		return cloneReviewOutput(item.FinalReviewOutput), true
	}
	decisions := reviewDecisions(item)
	if len(decisions) == 0 {
		return nil, false
	}
	output := decisions[0].ReviewOutput
	for _, decision := range decisions[1:] {
		if !reflect.DeepEqual(output, decision.ReviewOutput) {
			return nil, false
		}
	}
	if len(output) == 0 {
		return nil, false
	}
	return cloneReviewOutput(output), true
}

func ValidateReviewCompletion(session ReviewSession, items []ReviewItem) error {
	requiredReviewers := 1
	if session.ReviewConfig != nil && session.ReviewConfig.ReviewersPerCase > 0 {
		requiredReviewers = session.ReviewConfig.ReviewersPerCase
	}
	for _, item := range items {
		decisions := reviewDecisions(item)
		if len(decisions) == 0 {
			return fmt.Errorf("review item %s has no decision", reviewItemLabel(item))
		}
		reviewers := map[string]struct{}{}
		verdicts := map[ReviewVerdict]struct{}{}
		for _, decision := range decisions {
			reviewer := strings.TrimSpace(decision.Reviewer)
			if reviewer == "" {
				return fmt.Errorf("review item %s has a decision without a reviewer", reviewItemLabel(item))
			}
			reviewers[reviewer] = struct{}{}
			verdicts[decision.Verdict] = struct{}{}
		}
		if len(reviewers) < requiredReviewers && item.FinalVerdict == nil {
			return fmt.Errorf(
				"review item %s requires %d independent reviewers, got %d",
				reviewItemLabel(item),
				requiredReviewers,
				len(reviewers),
			)
		}
		if len(verdicts) > 1 && item.FinalVerdict == nil {
			return fmt.Errorf("review item %s has an unresolved conflict", reviewItemLabel(item))
		}
	}
	return nil
}

func ValidateReviewPublication(session ReviewSession, items []ReviewItem) error {
	if session.Status != ReviewStatusCompleted {
		return errors.New("review session must be completed before publication")
	}
	if session.ReviewConfig == nil {
		return errors.New("review session has no resolved configuration")
	}
	if len(session.ReviewConfig.PublishMapping) == 0 {
		return errors.New("review template has no publication mapping")
	}
	for _, item := range items {
		if _, ok := ResolveFinalReviewOutput(item); !ok {
			return fmt.Errorf("review item %s has no resolved structured output", reviewItemLabel(item))
		}
	}
	return nil
}

func reviewItemLabel(item ReviewItem) string {
	if strings.TrimSpace(item.ExternalID) != "" {
		return item.ExternalID
	}
	return item.ID
}

func cloneReviewOutput(output map[string]any) map[string]any {
	cloned := make(map[string]any, len(output))
	for key, value := range output {
		cloned[key] = value
	}
	return cloned
}
