//go:build ignore

package main

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"os"
	"time"

	"github.com/hibiken/asynq"
)

func main() {
	os.Exit(runMain())
}

func runMain() int {
	if err := run(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		return 1
	}
	return 0
}

func run() error {
	addr := flag.String("addr", "127.0.0.1:16379", "redis address")
	runID := flag.String("run", "", "run ID")
	taskID := flag.String("task-id", "", "unique replay task ID")
	flag.Parse()
	if *runID == "" || *taskID == "" {
		return errors.New("-run and -task-id are required")
	}
	payload, err := json.Marshal(map[string]any{
		"run_id": *runID,
		"queue":  "runs",
		"plan":   "terminal-replay-probe",
	})
	if err != nil {
		return fmt.Errorf("marshal payload: %w", err)
	}
	client := asynq.NewClient(asynq.RedisClientOpt{Addr: *addr})
	defer client.Close()
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	task, err := client.EnqueueContext(ctx, asynq.NewTask("run:execute", payload, asynq.TaskID(*taskID)), asynq.Queue("runs"), asynq.Retention(10*time.Minute))
	if err != nil {
		return fmt.Errorf("enqueue replay: %w", err)
	}
	fmt.Printf("ENQUEUED_TASK=%s\n", task.ID)
	return nil
}
