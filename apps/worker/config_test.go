package main

import (
	"context"
	"testing"
)

func TestWorkerRequiresDurableArtifacts(t *testing.T) {
	t.Setenv("SOLUTIONBENCH_MINIO_ENDPOINT", "")
	t.Setenv("SOLUTIONBENCH_ALLOW_MEMORY", "")
	if _, err := createArtifactStore(context.Background()); err == nil {
		t.Fatal("missing durable storage was accepted")
	}
	t.Setenv("SOLUTIONBENCH_ALLOW_MEMORY", "true")
	if _, err := createArtifactStore(context.Background()); err != nil {
		t.Fatal(err)
	}
	t.Setenv("SOLUTIONBENCH_MINIO_ENDPOINT", "localhost:9000")
	t.Setenv("SOLUTIONBENCH_MINIO_ACCESS_KEY", "")
	t.Setenv("SOLUTIONBENCH_MINIO_SECRET_KEY", "")
	if _, err := createArtifactStore(context.Background()); err == nil {
		t.Fatal("missing credentials were accepted")
	}
}
