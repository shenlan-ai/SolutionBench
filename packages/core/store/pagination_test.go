package store

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestPageCursorStableAndScoped(t *testing.T) {
	repository := NewMemoryRepository()
	ctx := context.Background()
	now := time.Now().UTC()
	for _, id := range []string{"b", "a", "c"} {
		_, err := repository.CreateTask(ctx, model.Task{ID: id, Name: "needle", CreatedAt: now})
		if err != nil {
			t.Fatal(err)
		}
	}
	first, err := repository.PageTasks(ctx, PageQuery{Limit: 2, Search: "need"})
	if err != nil || len(first.Items) != 2 || first.Items[0].ID != "a" || first.NextCursor == "" {
		t.Fatalf("first: %+v %v", first, err)
	}
	_, err = repository.CreateTask(ctx, model.Task{ID: "0", Name: "needle", CreatedAt: now.Add(-time.Hour)})
	if err != nil {
		t.Fatal(err)
	}
	next, err := repository.PageTasks(ctx, PageQuery{Cursor: first.NextCursor, Limit: 2, Search: "need"})
	if err != nil || len(next.Items) != 1 || next.Items[0].ID != "c" {
		t.Fatalf("next: %+v %v", next, err)
	}
	if _, err := repository.PageDatasets(ctx, PageQuery{Cursor: first.NextCursor}); !errors.Is(err, ErrInvalidPage) {
		t.Fatal(err)
	}
	if _, err := repository.PageTasks(ctx, PageQuery{Cursor: "-1"}); !errors.Is(err, ErrInvalidPage) {
		t.Fatal(err)
	}
}
