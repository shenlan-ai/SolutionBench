package execution

import (
	"context"
	"errors"
	"testing"
)

func TestRetryOnlyRepeatsTransientErrors(t *testing.T) {
	t.Parallel()

	attempts := 0
	err := Retry(context.Background(), 3, func() error {
		attempts++
		if attempts == 1 {
			return NewError(ErrorTransient, "temporary", "temporary failure", nil)
		}
		return nil
	})
	if err != nil || attempts != 2 {
		t.Fatalf("Retry() error=%v attempts=%d", err, attempts)
	}

	attempts = 0
	businessErr := NewError(ErrorConfiguration, "invalid", "invalid configuration", nil)
	err = Retry(context.Background(), 3, func() error {
		attempts++
		return businessErr
	})
	if !errors.Is(err, businessErr) || attempts != 1 {
		t.Fatalf("Retry() business error=%v attempts=%d", err, attempts)
	}
}
