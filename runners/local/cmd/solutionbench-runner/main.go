package main

import (
	"context"
	"flag"
	"fmt"
	"os"
	"os/signal"
	"syscall"

	runnerv1 "github.com/shenlan-ai/SolutionBench/packages/contracts/gen/runner/v1"
	localrunner "github.com/shenlan-ai/SolutionBench/runners/local"
)

func main() {
	address := flag.String("address", "127.0.0.1:50051", "gRPC listen address")
	runnerID := flag.String("id", "local-runner", "stable runner identifier")
	flag.Parse()

	service := localrunner.NewServer(*runnerID, localrunner.ExecutorFunc(func(
		context.Context,
		*runnerv1.ExecuteRequest,
	) (*runnerv1.ExecuteCompleted, error) {
		return nil, fmt.Errorf("the base runner has no executor; use the code or HTTP runner implementation")
	}))
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	if err := localrunner.Serve(ctx, *address, service); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1) //nolint:gocritic // Process termination is the intended server failure path.
	}
}
