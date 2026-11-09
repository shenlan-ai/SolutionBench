package model

import "testing"

func TestCalculateReviewSummaryWithMultipleReviewers(t *testing.T) {
	t.Parallel()

	pass := ReviewVerdictPass
	fail := ReviewVerdictFail
	item := ReviewItem{
		ID: "item-1",
		Decisions: []ReviewDecision{
			{Reviewer: "alice", Verdict: ReviewVerdictPass},
			{Reviewer: "bob", Verdict: ReviewVerdictFail},
		},
	}
	summary := CalculateReviewSummary([]ReviewItem{item})
	if summary.MultiReviewerItems != 1 || summary.ConflictedItems != 1 || summary.UnresolvedConflicts != 1 {
		t.Fatalf("conflicted summary = %#v", summary)
	}
	if summary.Agreement == nil || *summary.Agreement != 0 {
		t.Fatalf("agreement = %#v", summary.Agreement)
	}

	item.FinalVerdict = &pass
	summary = CalculateReviewSummary([]ReviewItem{item})
	if summary.UnresolvedConflicts != 0 || summary.Passed != 1 || summary.PassRate == nil || *summary.PassRate != 1 {
		t.Fatalf("adjudicated summary = %#v", summary)
	}

	item.FinalVerdict = nil
	item.Decisions = []ReviewDecision{
		{Reviewer: "alice", Verdict: fail},
		{Reviewer: "bob", Verdict: fail},
	}
	second := ReviewItem{
		ID: "item-2",
		Decisions: []ReviewDecision{
			{Reviewer: "alice", Verdict: fail},
			{Reviewer: "bob", Verdict: fail},
		},
	}
	summary = CalculateReviewSummary([]ReviewItem{item, second})
	if summary.ConflictedItems != 0 || summary.ConsistentItems != 2 || summary.Kappa == nil || *summary.Kappa != 1 {
		t.Fatalf("consistent summary = %#v", summary)
	}
}

func TestCalculateReviewSummaryMarksInsufficientAgreementSample(t *testing.T) {
	t.Parallel()

	summary := CalculateReviewSummary([]ReviewItem{{
		ID: "item-1",
		Decisions: []ReviewDecision{
			{Reviewer: "alice", Verdict: ReviewVerdictPass},
			{Reviewer: "bob", Verdict: ReviewVerdictFail},
		},
	}})
	if summary.AgreementStatus != "insufficient_sample" || summary.Kappa != nil {
		t.Fatalf("summary = %#v", summary)
	}
}

func TestValidateReviewCompletionRequiresConfiguredReviewersAndResolvedOutput(t *testing.T) {
	t.Parallel()

	session := ReviewSession{
		ID:     "review-1",
		Status: ReviewStatusOpen,
		ReviewConfig: &HumanReviewConfig{
			Mode:             HumanReviewLabelAnnotation,
			ReviewersPerCase: 2,
			Visibility:       HumanReviewBlindOutput,
			OutputSchema:     map[string]any{"type": "object"},
		},
	}
	item := ReviewItem{
		ID:         "item-1",
		ExternalID: "row-1",
		Decisions: []ReviewDecision{{
			Reviewer:     "alice",
			Verdict:      ReviewVerdictPass,
			ReviewOutput: map[string]any{"label": "positive"},
		}},
	}
	if err := ValidateReviewCompletion(session, []ReviewItem{item}); err == nil {
		t.Fatal("completion accepted fewer reviewers than configured")
	}
	item.Decisions = append(item.Decisions, ReviewDecision{
		Reviewer:     "bob",
		Verdict:      ReviewVerdictFail,
		ReviewOutput: map[string]any{"label": "negative"},
	})
	if err := ValidateReviewCompletion(session, []ReviewItem{item}); err == nil {
		t.Fatal("completion accepted unresolved conflict")
	}
	item.FinalVerdict = ptrReviewVerdict(ReviewVerdictFail)
	item.FinalReviewOutput = map[string]any{"label": "negative"}
	if err := ValidateReviewCompletion(session, []ReviewItem{item}); err != nil {
		t.Fatalf("resolved review rejected: %v", err)
	}
	if output, ok := ResolveFinalReviewOutput(item); !ok || output["label"] != "negative" {
		t.Fatalf("resolved output = %#v, %v", output, ok)
	}
}

func ptrReviewVerdict(value ReviewVerdict) *ReviewVerdict {
	return &value
}
