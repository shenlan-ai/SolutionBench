package execution

import (
	"context"
	"errors"
	"math"
	"math/rand"
	"time"
)

func Retry(ctx context.Context, attempts int, operation func() error) error {
	if attempts < 1 {
		attempts = 1
	}
	var lastErr error
	for attempt := 1; attempt <= attempts; attempt++ {
		err := operation()
		if err == nil {
			return nil
		}
		lastErr = err
		if attempt == attempts || !Retryable(err) {
			return err
		}
		delay := time.Duration(math.Pow(2, float64(attempt-1))) * 100 * time.Millisecond
		var classified *ClassifiedError
		if errors.As(err, &classified) && classified.RetryAfter > 0 {
			delay = classified.RetryAfter
		} else {
			jitter := time.Duration(rand.Int63n(max(int64(delay/5), 1))) //nolint:gosec // Retry jitter does not require cryptographic randomness.
			delay += jitter
		}
		timer := time.NewTimer(delay)
		select {
		case <-ctx.Done():
			timer.Stop()
			return errors.Join(ctx.Err(), lastErr)
		case <-timer.C:
		}
	}
	return lastErr
}
