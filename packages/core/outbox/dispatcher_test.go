package outbox

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

func TestDispatcherPublishesAndRetries(t *testing.T) {
	t.Parallel()

	repository := store.NewMemoryRepository()
	run := model.Run{ID: "run_1", IdempotencyKey: "idem", ConfigurationHash: "sha256:outbox"}
	if _, err := repository.CreateRun(
		context.Background(),
		run,
		model.RunEvent{Type: "run.queued", Status: model.RunQueued},
		model.OutboxMessage{
			Topic:          "run:execute",
			AggregateType:  "run",
			AggregateID:    run.ID,
			IdempotencyKey: "outbox-1",
			Payload:        map[string]any{"run_id": run.ID},
		},
	); err != nil {
		t.Fatal(err)
	}

	attempts := 0
	dispatcher := Dispatcher{
		Repository: repository,
		Publisher: FuncPublisher(func(context.Context, model.OutboxMessage) error {
			attempts++
			if attempts == 1 {
				return errors.New("temporary failure")
			}
			return nil
		}),
	}
	if err := dispatcher.DispatchOnce(context.Background()); err == nil {
		t.Fatal("DispatchOnce() succeeded on publisher failure")
	}
	messages, err := repository.ListOutbox(context.Background(), 10)
	if err != nil {
		t.Fatal(err)
	}
	if len(messages) != 0 {
		t.Fatalf("failed message was immediately eligible: %#v", messages)
	}

	// Move the failed message into the past to model retry eligibility without sleeping.
	time.Sleep(1100 * time.Millisecond)
	if err := dispatcher.DispatchOnce(context.Background()); err != nil {
		t.Fatalf("DispatchOnce() retry error = %v", err)
	}
	messages, err = repository.ListOutbox(context.Background(), 10)
	if err != nil {
		t.Fatal(err)
	}
	if len(messages) != 0 {
		t.Fatalf("published message remains in outbox: %#v", messages)
	}
}
