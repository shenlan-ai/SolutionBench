package execution

import (
	"context"
	"errors"
	"fmt"
	"io"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

type Request struct {
	RunID            string
	CaseID           string
	SolutionID       string
	Provider         model.ProviderType
	Input            map[string]any
	Manifest         model.SolutionManifest
	SecretResolver   SecretResolver
	ResourceResolver ResourceResolver
}

type Result struct {
	MappingOutput     map[string]any
	RawOutput         map[string]any
	NormalizedOutput  map[string]any
	Usage             model.Usage
	CostUSD           float64
	Latency           time.Duration
	TotalLatency      time.Duration
	EnvironmentHash   string
	Error             *model.ExecutionError
	Attempts          int
	AttemptErrors     []model.ExecutionError
	ProviderRequestID string
}

type SecretResolver interface {
	Resolve(ctx context.Context, reference string) (string, error)
}

type Resource struct {
	Data      []byte
	Filename  string
	MediaType string
	SizeBytes int64
	Open      func() (io.ReadCloser, error)
	OpenRange func(start, length int64) (io.ReadCloser, error)
}

type ResourceResolver interface {
	ResolveResource(ctx context.Context, reference string) (Resource, error)
}

type Provider interface {
	Execute(ctx context.Context, request Request) Result
}

type ErrorClass string

const (
	ErrorTransient     ErrorClass = "transient"
	ErrorRateLimit     ErrorClass = "rate_limit"
	ErrorTimeout       ErrorClass = "timeout"
	ErrorAuth          ErrorClass = "auth"
	ErrorInvalid       ErrorClass = "invalid_output"
	ErrorConfiguration ErrorClass = "configuration"
	ErrorCancelled     ErrorClass = "cancelled"
	ErrorInternal      ErrorClass = "internal"
)

type ClassifiedError struct {
	Class      ErrorClass
	Code       string
	Message    string
	Retryable  bool
	RetryAfter time.Duration
	Cause      error
}

func (err *ClassifiedError) Error() string {
	if err == nil {
		return ""
	}
	if err.Cause == nil {
		return fmt.Sprintf("%s: %s", err.Code, err.Message)
	}
	return fmt.Sprintf("%s: %s: %v", err.Code, err.Message, err.Cause)
}

func (err *ClassifiedError) Unwrap() error {
	if err == nil {
		return nil
	}
	return err.Cause
}

func NewError(class ErrorClass, code, message string, cause error) error {
	retryable := class == ErrorTransient || class == ErrorRateLimit || class == ErrorTimeout
	return &ClassifiedError{
		Class:     class,
		Code:      code,
		Message:   message,
		Retryable: retryable,
		Cause:     cause,
	}
}

func NewErrorWithRetryAfter(
	class ErrorClass,
	code string,
	message string,
	retryAfter time.Duration,
	cause error,
) error {
	return &ClassifiedError{
		Class:      class,
		Code:       code,
		Message:    message,
		Retryable:  class == ErrorTransient || class == ErrorRateLimit || class == ErrorTimeout,
		RetryAfter: retryAfter,
		Cause:      cause,
	}
}

func Classify(err error) *model.ExecutionError {
	if err == nil {
		return nil
	}
	var classified *ClassifiedError
	if errors.As(err, &classified) {
		return &model.ExecutionError{
			Class:     string(classified.Class),
			Code:      classified.Code,
			Message:   classified.Message,
			Retryable: classified.Retryable,
		}
	}
	if errors.Is(err, context.DeadlineExceeded) {
		return &model.ExecutionError{
			Class:     string(ErrorTimeout),
			Code:      "deadline_exceeded",
			Message:   err.Error(),
			Retryable: true,
		}
	}
	if errors.Is(err, context.Canceled) {
		return &model.ExecutionError{
			Class:     string(ErrorCancelled),
			Code:      "cancelled",
			Message:   err.Error(),
			Retryable: false,
		}
	}
	return &model.ExecutionError{
		Class:     string(ErrorInternal),
		Code:      "internal_error",
		Message:   err.Error(),
		Retryable: false,
	}
}

func Retryable(err error) bool {
	var classified *ClassifiedError
	return errors.As(err, &classified) && classified.Retryable
}
