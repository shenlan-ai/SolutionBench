package store

import "github.com/shenlan-ai/SolutionBench/packages/core/model"

func mergeReviewDecisions(
	existing []model.ReviewDecision,
	incoming []model.ReviewDecision,
) ([]model.ReviewDecision, *model.ReviewDecision) {
	merged := append([]model.ReviewDecision(nil), existing...)
	var latest *model.ReviewDecision
	for _, decision := range incoming {
		replaced := false
		for index := range merged {
			if merged[index].Reviewer != decision.Reviewer {
				continue
			}
			merged[index] = decision
			replaced = true
			break
		}
		if !replaced {
			merged = append(merged, decision)
		}
		value := decision
		latest = &value
	}
	return merged, latest
}
