package outbox

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"sync"
	"time"

	"github.com/hibiken/asynq"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

type Publisher interface {
	Publish(ctx context.Context, message model.OutboxMessage) error
}

type AsynqPublisher struct {
	Client *asynq.Client
}

func (publisher AsynqPublisher) Publish(ctx context.Context, message model.OutboxMessage) error {
	payload, err := json.Marshal(message.Payload)
	if err != nil {
		return fmt.Errorf("marshal outbox payload: %w", err)
	}
	task := asynq.NewTask(message.Topic, payload, asynq.TaskID(message.IdempotencyKey))
	queue := "runs"
	if value, ok := message.Payload["queue"].(string); ok && value == "interactive" {
		queue = "interactive"
	}
	if _, err := publisher.Client.EnqueueContext(ctx, task, asynq.Queue(queue), asynq.Retention(24*time.Hour)); err != nil {
		if errors.Is(err, asynq.ErrTaskIDConflict) || errors.Is(err, asynq.ErrDuplicateTask) {
			return nil
		}
		return fmt.Errorf("enqueue asynq task: %w", err)
	}
	return nil
}

type Dispatcher struct {
	Repository     store.Repository
	Publisher      Publisher
	Interval       time.Duration
	BatchSize      int
	Logger         *slog.Logger
	Concurrency    int
	PublishTimeout time.Duration
}

func (dispatcher *Dispatcher) Run(ctx context.Context) error {
	interval := dispatcher.Interval
	if interval <= 0 {
		interval = 500 * time.Millisecond
	}
	ticker := time.NewTicker(interval)
	defer ticker.Stop()

	for {
		if err := dispatcher.DispatchOnce(ctx); err != nil {
			if dispatcher.Logger != nil {
				dispatcher.Logger.Error("dispatch outbox", "error", err)
			}
		}
		select {
		case <-ctx.Done():
			return nil
		case <-ticker.C:
		}
	}
}

func (dispatcher *Dispatcher) DispatchOnce(ctx context.Context) error {
	batchSize := dispatcher.BatchSize
	if batchSize <= 0 {
		batchSize = 100
	}
	owner := common.NewID("outboxclaim")
	claimContext, cancel := context.WithTimeout(ctx, 2*time.Minute)
	defer cancel()
	messages, err := dispatcher.Repository.ClaimOutbox(claimContext, batchSize, owner, 5*time.Minute)
	if err != nil {
		return err
	}
	var firstErr error
	concurrency := dispatcher.Concurrency
	if concurrency <= 0 {
		concurrency = 4
	}
	concurrency = min(concurrency, 16)
	timeout := dispatcher.PublishTimeout
	if timeout <= 0 || timeout > 30*time.Second {
		timeout = 15 * time.Second
	}
	jobs := make(chan model.OutboxMessage)
	var group sync.WaitGroup
	var errorMu sync.Mutex
	for range concurrency {
		group.Go(func() {
			for message := range jobs {
				messageContext, stop := context.WithTimeout(claimContext, timeout)
				publishErr := dispatcher.Publisher.Publish(messageContext, message)
				stop()
				failure := ""
				if publishErr != nil {
					failure = publishErr.Error()
				}
				finishContext, finishCancel := context.WithTimeout(ctx, 5*time.Second)
				finishErr := dispatcher.Repository.FinishOutboxClaim(finishContext, message.ID, owner, failure)
				finishCancel()
				errorMu.Lock()
				if firstErr == nil {
					firstErr = errors.Join(publishErr, finishErr)
				}
				errorMu.Unlock()
			}
		})
	}
dispatch:
	for _, message := range messages {
		select {
		case jobs <- message:
		case <-claimContext.Done():
			break dispatch
		}
	}
	close(jobs)
	group.Wait()
	if firstErr == nil {
		firstErr = claimContext.Err()
	}
	return firstErr
}

type FuncPublisher func(ctx context.Context, message model.OutboxMessage) error

func (publisher FuncPublisher) Publish(ctx context.Context, message model.OutboxMessage) error {
	return publisher(ctx, message)
}
