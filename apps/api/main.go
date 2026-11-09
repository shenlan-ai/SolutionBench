package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/hibiken/asynq"
	"github.com/redis/go-redis/v9"

	"github.com/shenlan-ai/SolutionBench/apps/api/server"
	"github.com/shenlan-ai/SolutionBench/packages/core/artifact"
	"github.com/shenlan-ai/SolutionBench/packages/core/cancellation"
	"github.com/shenlan-ai/SolutionBench/packages/core/migrations"
	"github.com/shenlan-ai/SolutionBench/packages/core/outbox"
	"github.com/shenlan-ai/SolutionBench/packages/core/regression"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
	"github.com/shenlan-ai/SolutionBench/packages/core/telemetry"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	slog.SetDefault(logger)

	config := server.LoadConfig()
	if !config.IsLoopback() && !config.TrustedNetwork {
		logger.Warn(
			"Platform API is binding outside loopback without authentication",
			"address", config.Address,
			"requirement", "deploy only on a trusted network or set SOLUTIONBENCH_TRUSTED_NETWORK=true",
		)
	}
	if config.APIToken != "" {
		logger.Info("optional single-user API token is enabled")
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	telemetryRuntime, err := telemetry.Init(ctx, "solutionbench-api")
	if err != nil {
		logger.Warn("OpenTelemetry initialization failed", "error", err)
	}
	if telemetryRuntime != nil {
		defer func() {
			shutdownContext, cancel := context.WithTimeout(context.Background(), 5*time.Second)
			defer cancel()
			if err := telemetryRuntime.Shutdown(shutdownContext); err != nil {
				logger.Warn("OpenTelemetry shutdown failed", "error", err)
			}
		}()
	}

	repository, cleanup, err := createRepository(ctx)
	if err != nil {
		logger.Error("initialize repository", "error", err)
		os.Exit(1) //nolint:gocritic // Process termination is the intended startup failure path.
	}
	defer cleanup()

	artifactStore, err := createArtifactStore(ctx)
	if err != nil {
		logger.Error("initialize artifact store", "error", err)
		os.Exit(1)
	}

	var (
		bus         cancellation.Bus
		dispatcher  *outbox.Dispatcher
		redisClient *redis.Client
	)
	redisAddress := os.Getenv("SOLUTIONBENCH_REDIS_ADDR")
	if redisAddress != "" {
		redisClient = redis.NewClient(&redis.Options{Addr: redisAddress})
		bus = cancellation.NewRedisBus(redisClient)
		asynqClient := asynq.NewClient(asynq.RedisClientOpt{Addr: redisAddress})
		dispatcher = &outbox.Dispatcher{
			Repository: repository,
			Publisher:  outbox.AsynqPublisher{Client: asynqClient},
			Logger:     logger,
		}
		go func() {
			if err := dispatcher.Run(ctx); err != nil {
				logger.Error("outbox dispatcher stopped", "error", err)
			}
		}()
	} else {
		localBus := cancellation.NewLocalBus()
		bus = localBus
		go func() {
			if err := localBus.Subscribe(ctx, func(string) {}); err != nil {
				logger.Error("local cancellation bus stopped", "error", err)
			}
		}()
	}
	if redisClient != nil {
		defer redisClient.Close()
	}

	app := &server.App{
		Repository:   repository,
		Artifacts:    artifactStore,
		Cancellation: bus,
		Health:       redisHealth(redisClient),
		Config:       config,
		Logger:       logger,
	}
	router, err := server.NewRouter(app, gin.ReleaseMode)
	if err != nil {
		logger.Error("initialize API router", "error", err)
		os.Exit(1)
	}

	go (regression.Service{Repository: repository}).Run(ctx, func(err error) { logger.Error("regression scheduler", "error", err) })
	httpServer := &http.Server{
		Addr:              config.Address,
		Handler:           router,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       5 * time.Minute,
		WriteTimeout:      0,
		IdleTimeout:       2 * time.Minute,
	}
	serverErrors := make(chan error, 1)
	go func() {
		logger.Info("Platform API listening", "address", config.Address, "loopback", config.IsLoopback())
		serverErrors <- httpServer.ListenAndServe()
	}()

	select {
	case <-ctx.Done():
	case serveErr := <-serverErrors:
		if serveErr != nil && !errors.Is(serveErr, http.ErrServerClosed) {
			logger.Error("Platform API stopped", "error", serveErr)
			os.Exit(1)
		}
	}

	shutdownContext, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	if err := httpServer.Shutdown(shutdownContext); err != nil {
		logger.Error("graceful shutdown failed", "error", err)
	}
}

func createRepository(ctx context.Context) (store.Repository, func(), error) {
	databaseURL := os.Getenv("SOLUTIONBENCH_DATABASE_URL")
	if databaseURL == "" {
		if os.Getenv("SOLUTIONBENCH_ALLOW_MEMORY") != "true" {
			return nil, nil, errors.New("SOLUTIONBENCH_DATABASE_URL is required unless SOLUTIONBENCH_ALLOW_MEMORY=true")
		}
		return store.NewMemoryRepository(), func() {}, nil
	}
	if os.Getenv("SOLUTIONBENCH_SKIP_MIGRATIONS") != "true" {
		if err := migrations.Up(databaseURL); err != nil {
			return nil, nil, err
		}
	}
	repository, err := store.OpenPostgres(ctx, databaseURL)
	if err != nil {
		return nil, nil, err
	}
	cleanup := func() {
		database, dbErr := repository.DB().DB()
		if dbErr == nil {
			_ = database.Close()
		}
	}
	return repository, cleanup, nil
}

func createArtifactStore(ctx context.Context) (artifact.Store, error) {
	endpoint := os.Getenv("SOLUTIONBENCH_MINIO_ENDPOINT")
	if endpoint == "" {
		return artifact.NewMemoryStore(), nil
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

func redisHealth(client *redis.Client) []server.HealthChecker {
	if client == nil {
		return nil
	}
	return []server.HealthChecker{redisChecker{client: client}}
}

type redisChecker struct {
	client *redis.Client
}

func (checker redisChecker) Health(ctx context.Context) error {
	if err := checker.client.Ping(ctx).Err(); err != nil {
		return fmt.Errorf("redis health check: %w", err)
	}
	return nil
}

func envDefault(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
