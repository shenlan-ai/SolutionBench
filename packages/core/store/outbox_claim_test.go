package store

import (
	"context"
	"errors"
	"sync"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestOutboxClaimsFenceConcurrentAndStaleOwners(t *testing.T) {
	t.Parallel()
	repository := NewMemoryRepository()
	ctx := context.Background()
	message, err := repository.AppendOutbox(ctx, model.OutboxMessage{IdempotencyKey: "lease", AvailableAt: time.Now()})
	if err != nil {
		t.Fatal(err)
	}
	var wait sync.WaitGroup
	claims := make(chan []model.OutboxMessage, 2)
	for _, owner := range []string{"first", "second"} {
		wait.Add(1)
		go func() {
			defer wait.Done()
			items, claimErr := repository.ClaimOutbox(ctx, 1, owner, time.Minute)
			if claimErr != nil {
				t.Error(claimErr)
			}
			claims <- items
		}()
	}
	wait.Wait()
	close(claims)
	var claimed []model.OutboxMessage
	for items := range claims {
		claimed = append(claimed, items...)
	}
	if len(claimed) != 1 {
		t.Fatalf("claims = %#v", claimed)
	}
	oldOwner := claimed[0].ClaimedBy
	repository.mu.Lock()
	past := time.Now().Add(-time.Second)
	repository.outbox[0].ClaimedUntil = &past
	repository.mu.Unlock()
	reclaimed, err := repository.ClaimOutbox(ctx, 1, "recovered", time.Minute)
	if err != nil || len(reclaimed) != 1 {
		t.Fatalf("recovery = %#v, %v", reclaimed, err)
	}
	if err := repository.FinishOutboxClaim(ctx, message.ID, oldOwner, ""); !errors.Is(err, ErrConflict) {
		t.Fatalf("stale owner = %v", err)
	}
	if err := repository.FinishOutboxClaim(ctx, message.ID, "recovered", ""); err != nil {
		t.Fatal(err)
	}
	items, _ := repository.ClaimOutbox(ctx, 1, "again", time.Minute)
	if len(items) != 0 {
		t.Fatalf("published message reclaimed: %#v", items)
	}
}
