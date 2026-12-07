//go:build ignore

package main

import (
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"os"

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
	queue := flag.String("queue", "runs", "asynq queue")
	taskID := flag.String("task", "", "asynq task ID")
	flag.Parse()
	if *taskID == "" {
		return errors.New("-task is required")
	}
	inspector := asynq.NewInspector(asynq.RedisClientOpt{Addr: *addr})
	defer inspector.Close()

	queueInfo, err := inspector.GetQueueInfo(*queue)
	if err != nil {
		return fmt.Errorf("get queue info: %w", err)
	}
	taskInfo, err := inspector.GetTaskInfo(*queue, *taskID)
	if err != nil {
		return fmt.Errorf("get task info: %w", err)
	}
	output := map[string]any{
		"queue": map[string]any{
			"name":      queueInfo.Queue,
			"size":      queueInfo.Size,
			"active":    queueInfo.Active,
			"pending":   queueInfo.Pending,
			"scheduled": queueInfo.Scheduled,
			"retry":     queueInfo.Retry,
			"archived":  queueInfo.Archived,
			"completed": queueInfo.Completed,
			"failed":    queueInfo.Failed,
			"paused":    queueInfo.Paused,
		},
		"task": map[string]any{
			"id":             taskInfo.ID,
			"type":           taskInfo.Type,
			"state":          taskInfo.State.String(),
			"max_retry":      taskInfo.MaxRetry,
			"retried":        taskInfo.Retried,
			"last_error":     taskInfo.LastErr,
			"last_failed_at": taskInfo.LastFailedAt,
			"completed_at":   taskInfo.CompletedAt,
		},
	}
	encoder := json.NewEncoder(os.Stdout)
	encoder.SetIndent("", "  ")
	if err := encoder.Encode(output); err != nil {
		return fmt.Errorf("encode output: %w", err)
	}
	return nil
}
