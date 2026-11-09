package main

import (
	"context"
	"flag"
	"fmt"
	"os"
	"os/signal"
	"syscall"

	"github.com/shenlan-ai/SolutionBench/apps/mcp/internal/mcp"
	sdk "github.com/shenlan-ai/SolutionBench/packages/sdk-go"
)

var version = "dev"

func main() {
	apiURL := flag.String("api-url", envDefault("SOLUTIONBENCH_API_URL", "http://127.0.0.1:8080"), "Platform API base URL")
	flag.Parse()
	client := sdk.New(*apiURL)
	client.ClientType = "mcp"
	client.CorrelationID = "mcp"
	client.APIToken = os.Getenv("SOLUTIONBENCH_API_TOKEN")
	server := &mcp.Server{Client: client, Input: os.Stdin, Output: os.Stdout, Version: version}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	if err := server.Serve(ctx); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1) //nolint:gocritic // Process termination is the intended server failure path.
	}
}

func envDefault(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
