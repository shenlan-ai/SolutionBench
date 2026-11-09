package cancellation

import (
	"context"
	"fmt"

	"github.com/redis/go-redis/v9"
)

type Bus interface {
	RequestCancel(ctx context.Context, runID string) error
	Subscribe(ctx context.Context, handler func(runID string)) error
}

type RedisBus struct {
	Client  *redis.Client
	Channel string
}

func NewRedisBus(client *redis.Client) *RedisBus {
	return &RedisBus{Client: client, Channel: "solutionbench:run-cancel"}
}

func (bus *RedisBus) RequestCancel(ctx context.Context, runID string) error {
	if runID == "" {
		return fmt.Errorf("run id is required")
	}
	return bus.Client.Publish(ctx, bus.Channel, runID).Err()
}

func (bus *RedisBus) Subscribe(ctx context.Context, handler func(runID string)) error {
	pubsub := bus.Client.Subscribe(ctx, bus.Channel)
	defer pubsub.Close()
	for {
		message, err := pubsub.ReceiveMessage(ctx)
		if err != nil {
			if ctx.Err() != nil {
				return nil
			}
			return err
		}
		handler(message.Payload)
	}
}

type LocalBus struct {
	requests chan string
}

func NewLocalBus() *LocalBus {
	return &LocalBus{requests: make(chan string, 128)}
}

func (bus *LocalBus) RequestCancel(ctx context.Context, runID string) error {
	select {
	case bus.requests <- runID:
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

func (bus *LocalBus) Subscribe(ctx context.Context, handler func(runID string)) error {
	for {
		select {
		case <-ctx.Done():
			return nil
		case runID := <-bus.requests:
			handler(runID)
		}
	}
}
