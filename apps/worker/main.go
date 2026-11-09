package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log/slog"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/hibiken/asynq"
	"github.com/redis/go-redis/v9"

	"github.com/shenlan-ai/SolutionBench/packages/core/artifact"
	"github.com/shenlan-ai/SolutionBench/packages/core/cancellation"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/resource"
	"github.com/shenlan-ai/SolutionBench/packages/core/secrets"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
	"github.com/shenlan-ai/SolutionBench/packages/core/telemetry"
	"github.com/shenlan-ai/SolutionBench/packages/core/worker"
	coderunner "github.com/shenlan-ai/SolutionBench/runners/code"
	httprunner "github.com/shenlan-ai/SolutionBench/runners/http"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	slog.SetDefault(logger)

	databaseURL := os.Getenv("SOLUTIONBENCH_DATABASE_URL")
	redisAddress := os.Getenv("SOLUTIONBENCH_REDIS_ADDR")
	if databaseURL == "" || redisAddress == "" {
		logger.Error("missing worker configuration", "required", []string{"SOLUTIONBENCH_DATABASE_URL", "SOLUTIONBENCH_REDIS_ADDR"})
		os.Exit(2)
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	telemetryRuntime, err := telemetry.Init(ctx, "solutionbench-worker")
	if err != nil {
		logger.Warn("OpenTelemetry initialization failed", "error", err)
	} else if telemetryRuntime != nil {
		defer func() {
			shutdownContext, cancel := context.WithTimeout(context.Background(), 5*time.Second)
			defer cancel()
			_ = telemetryRuntime.Shutdown(shutdownContext)
		}()
	}

	repository, err := store.OpenPostgres(ctx, databaseURL)
	if err != nil {
		logger.Error("open database", "error", err)
		os.Exit(1) //nolint:gocritic // Process termination is the intended startup failure path.
	}
	redisClient := asynq.NewClient(asynq.RedisClientOpt{Addr: redisAddress})
	defer redisClient.Close()
	redisPinger := redis.NewClient(&redis.Options{Addr: redisAddress})
	defer redisPinger.Close()
	artifactStore, err := createArtifactStore(ctx)
	if err != nil {
		logger.Error("initialize artifact store", "error", err)
		os.Exit(1)
	}
	cancelRegistry := worker.NewCancelFuncRegistry()
	go func() {
		bus := cancellation.NewRedisBus(redisPinger)
		if err := bus.Subscribe(ctx, func(runID string) {
			_ = cancelRegistry.Cancel(runID)
		}); err != nil {
			logger.Error("cancellation subscriber stopped", "error", err)
		}
	}()

	service := &worker.Service{
		Repository:    repository,
		Secrets:       secrets.Resolver{AllowedFileRoot: os.Getenv("SOLUTIONBENCH_SECRET_ROOT")},
		Resources:     resource.Resolver{Repository: repository, Artifacts: artifactStore},
		Workers:       4,
		MediaRoot:     os.Getenv("SOLUTIONBENCH_MEDIA_TEMP_DIR"),
		Cancellations: cancelRegistry,
		Providers: ProviderRegistry{
			OpenAI: httprunner.NewOpenAIProvider(nil),
			HTTP:   httprunner.NewHTTPProvider(),
			Code: coderunner.NewProvider(coderunner.Config{
				Python:     os.Getenv("SOLUTIONBENCH_PYTHON"),
				ModulePath: os.Getenv("SOLUTIONBENCH_CODE_RUNNER_PATH"),
				UV:         os.Getenv("SOLUTIONBENCH_UV"),
				Docker:     os.Getenv("SOLUTIONBENCH_DOCKER"),
				Mode:       os.Getenv("SOLUTIONBENCH_CODE_RUNNER_MODE"),
				CacheDir:   os.Getenv("SOLUTIONBENCH_UV_CACHE"),
				Socket:     os.Getenv("SOLUTIONBENCH_CODE_RUNNER_SOCKET"),
			}),
		},
	}

	server := asynq.NewServer(
		asynq.RedisClientOpt{Addr: redisAddress},
		asynq.Config{
			Concurrency: 4,
			Queues:      map[string]int{"interactive": 20, "runs": 10, "default": 1},
		},
	)
	mux := asynq.NewServeMux()
	mux.HandleFunc("run:execute", func(taskCtx context.Context, task *asynq.Task) error {
		var payload struct {
			RunID       string `json:"run_id"`
			Traceparent string `json:"traceparent"`
			Tracestate  string `json:"tracestate"`
		}
		if err := json.Unmarshal(task.Payload(), &payload); err != nil {
			return fmt.Errorf("decode run:execute payload: %w", err)
		}
		if payload.RunID == "" {
			return fmt.Errorf("run:execute run_id is empty")
		}
		return service.ProcessRun(telemetry.ExtractPayload(taskCtx, map[string]any{"traceparent": payload.Traceparent, "tracestate": payload.Tracestate}), payload.RunID)
	})
	mux.HandleFunc("run:judge", func(taskCtx context.Context, task *asynq.Task) error {
		var payload struct {
			RunID  string            `json:"run_id"`
			Policy model.JudgePolicy `json:"policy"`
		}
		if err := json.Unmarshal(task.Payload(), &payload); err != nil {
			return fmt.Errorf("decode run:judge payload: %w", err)
		}
		if payload.RunID == "" {
			return fmt.Errorf("run:judge run_id is empty")
		}
		return service.ExecuteJudge(taskCtx, payload.RunID, payload.Policy)
	})
	if err := server.Run(mux); err != nil {
		logger.Error("run worker", "error", err)
		os.Exit(1)
	}
}

func createArtifactStore(ctx context.Context) (artifact.Store, error) {
	endpoint := os.Getenv("SOLUTIONBENCH_MINIO_ENDPOINT")
	if endpoint == "" {
		if os.Getenv("SOLUTIONBENCH_ALLOW_MEMORY") == "true" {
			return artifact.NewMemoryStore(), nil
		}
		return nil, fmt.Errorf("SOLUTIONBENCH_MINIO_ENDPOINT is required unless SOLUTIONBENCH_ALLOW_MEMORY=true")
	}
	if os.Getenv("SOLUTIONBENCH_MINIO_ACCESS_KEY") == "" || os.Getenv("SOLUTIONBENCH_MINIO_SECRET_KEY") == "" {
		return nil, fmt.Errorf("SOLUTIONBENCH_MINIO_ACCESS_KEY and SOLUTIONBENCH_MINIO_SECRET_KEY are required")
	}
	return artifact.NewMinIOStore(ctx, artifact.MinIOConfig{
		Endpoint:  endpoint,
		AccessKey: os.Getenv("SOLUTIONBENCH_MINIO_ACCESS_KEY"),
		SecretKey: os.Getenv("SOLUTIONBENCH_MINIO_SECRET_KEY"),
		Bucket:    envDefault("SOLUTIONBENCH_MINIO_BUCKET", "solutionbench"),
		UseSSL:    os.Getenv("SOLUTIONBENCH_MINIO_USE_SSL") == "true",
		Region:    os.Getenv("SOLUTIONBENCH_MINIO_REGION"),
	})
}

func envDefault(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
