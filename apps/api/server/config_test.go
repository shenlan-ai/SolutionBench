package server

import (
	"testing"
	"time"
)

func TestDefaultAPIConfigBindsLoopback(t *testing.T) {
	t.Setenv("SOLUTIONBENCH_API_ADDR", "")
	config := LoadConfig()
	if config.Address != "127.0.0.1:8080" || !config.IsLoopback() {
		t.Fatalf("LoadConfig() = %#v", config)
	}
}

func TestAPIConfigAllowsExplicitTrustedNetwork(t *testing.T) {
	t.Setenv("SOLUTIONBENCH_API_ADDR", "0.0.0.0:8080")
	t.Setenv("SOLUTIONBENCH_TRUSTED_NETWORK", "true")
	t.Setenv("SOLUTIONBENCH_SSE_POLL_INTERVAL", "10ms")
	config := LoadConfig()
	if config.IsLoopback() || !config.TrustedNetwork || config.SSEPollInterval != 10*time.Millisecond {
		t.Fatalf("LoadConfig() = %#v", config)
	}
}
