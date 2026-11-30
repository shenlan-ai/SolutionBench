package main

import (
	"context"
	"testing"
	"time"
)

func TestCancellationPollInterval(t *testing.T) {
	tests := []struct {
		name    string
		value   string
		want    time.Duration
		wantErr bool
	}{
		{name: "default", value: "", want: defaultCancellationPollInterval},
		{name: "configured", value: "1s", want: time.Second},
		{name: "invalid", value: "not-a-duration", want: defaultCancellationPollInterval, wantErr: true},
		{name: "zero", value: "0s", want: defaultCancellationPollInterval, wantErr: true},
		{name: "negative", value: "-1s", want: defaultCancellationPollInterval, wantErr: true},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			got, err := cancellationPollInterval(test.value)
			if (err != nil) != test.wantErr {
				t.Fatalf("error = %v, wantErr=%t", err, test.wantErr)
			}
			if got != test.want {
				t.Fatalf("interval = %s, want %s", got, test.want)
			}
		})
	}
}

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
