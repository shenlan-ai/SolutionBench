package store

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestPageCaseIDsFingerprintNormalizesOrderAndDuplicates(t *testing.T) {
	t.Parallel()

	repository := NewMemoryRepository()
	ctx := context.Background()
	run := model.Run{ID: "run-page-case-ids"}
	repository.runs[run.ID] = run
	base := time.Date(2026, 11, 25, 12, 0, 0, 0, time.UTC)
	repository.caseResults[run.ID] = []model.CaseResult{
		{ID: "result-a", RunID: run.ID, CaseID: "case-a", Status: "succeeded", CreatedAt: base},
		{ID: "result-b", RunID: run.ID, CaseID: "case-b", Status: "succeeded", CreatedAt: base.Add(time.Second)},
		{ID: "result-c", RunID: run.ID, CaseID: "case-c", Status: "succeeded", CreatedAt: base.Add(2 * time.Second)},
	}

	first, err := repository.PageCaseResults(ctx, PageQuery{
		ParentID: run.ID,
		CaseIDs:  []string{"case-b", "case-a"},
		Limit:    1,
	})
	if err != nil {
		t.Fatal(err)
	}
	if len(first.Items) != 1 || first.Items[0].ID != "result-a" || first.NextCursor == "" {
		t.Fatalf("first page = %#v", first)
	}

	next, err := repository.PageCaseResults(ctx, PageQuery{
		ParentID: run.ID,
		CaseIDs:  []string{"case-a", "case-b", "case-a"},
		Cursor:   first.NextCursor,
		Limit:    1,
	})
	if err != nil {
		t.Fatalf("normalized cursor rejected: %v", err)
	}
	if len(next.Items) != 1 || next.Items[0].ID != "result-b" {
		t.Fatalf("next page = %#v", next)
	}

	_, err = repository.PageCaseResults(ctx, PageQuery{
		ParentID: run.ID,
		CaseIDs:  []string{"case-a"},
		Cursor:   first.NextCursor,
		Limit:    1,
	})
	if !errors.Is(err, ErrInvalidPage) {
		t.Fatalf("changed CaseIDs cursor error = %v", err)
	}
}
