package coderunner

import (
	"context"
	"net"
	"os/exec"
	"path/filepath"
	"runtime"
	"testing"

	"google.golang.org/grpc"

	runnerv1 "github.com/shenlan-ai/SolutionBench/packages/contracts/gen/runner/v1"
	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	localrunner "github.com/shenlan-ai/SolutionBench/runners/local"
)

func TestProviderExecutesCodeInSubprocess(t *testing.T) {
	python, err := exec.LookPath("python")
	if err != nil {
		t.Skip("python is not available on PATH")
	}
	provider := NewProvider(Config{
		Python:     python,
		ModulePath: ".",
	})
	result := provider.Execute(context.Background(), execution.Request{
		Input: map[string]any{"text": "hello"},
		Manifest: model.SolutionManifest{
			Provider: model.ProviderPythonCode,
			Code:     "def run(case):\n    return {\"label\": case[\"text\"].upper()}\n",
			Output:   &model.OutputMapping{Format: "json", LabelPath: "$.label"},
			Runtime:  model.RuntimeLimits{TimeoutSeconds: 5},
		},
	})
	if result.Error != nil {
		t.Fatalf("Execute() error = %#v", result.Error)
	}
	if result.NormalizedOutput["label"] != "HELLO" {
		t.Fatalf("Execute() output = %#v", result.NormalizedOutput)
	}
}

func TestProviderRejectsUnsupportedLocalResourceLimits(t *testing.T) {
	if runtime.GOOS == "linux" || runtime.GOOS == "darwin" || runtime.GOOS == "freebsd" {
		t.Skip("POSIX resource limits are supported on this host")
	}
	python, err := exec.LookPath("python")
	if err != nil {
		t.Skip("python is not available on PATH")
	}
	provider := NewProvider(Config{Python: python, ModulePath: "."})
	result := provider.Execute(context.Background(), execution.Request{
		Input: map[string]any{},
		Manifest: model.SolutionManifest{
			Provider: model.ProviderPythonCode,
			Code:     "def run(case): return {}",
			Runtime:  model.RuntimeLimits{TimeoutSeconds: 5, MemoryMB: 128},
		},
	})
	if result.Error == nil || result.Error.Code != "resource_limits_unsupported" {
		t.Fatalf("Execute() error = %#v, want resource_limits_unsupported", result.Error)
	}
}

func TestProviderUsesRunnerV1GRPCOverUnixSocket(t *testing.T) {
	socketPath := filepath.Join(t.TempDir(), "runner.sock")
	listener, err := net.Listen("unix", socketPath)
	if err != nil {
		t.Skipf("unix sockets are unavailable: %v", err)
	}
	grpcServer := grpc.NewServer()
	runnerv1.RegisterRunnerServiceServer(grpcServer, localrunner.NewServer(
		"code-runner-test",
		localrunner.ExecutorFunc(func(
			_ context.Context,
			request *runnerv1.ExecuteRequest,
		) (*runnerv1.ExecuteCompleted, error) {
			return &runnerv1.ExecuteCompleted{
				JobId:           request.GetJobId(),
				RawJson:         []byte(`{"label":"positive"}`),
				NormalizedJson:  []byte(`{"label":"positive"}`),
				EnvironmentHash: "sha256:grpc-test",
			}, nil
		}),
	))
	go func() {
		_ = grpcServer.Serve(listener)
	}()
	defer grpcServer.Stop()

	provider := NewProvider(Config{Mode: "grpc", Socket: socketPath})
	result := provider.Execute(context.Background(), execution.Request{
		RunID:      "run-1",
		CaseID:     "case-1",
		SolutionID: "solution-1",
		Provider:   model.ProviderPythonCode,
		Input:      map[string]any{"text": "hello"},
		Manifest: model.SolutionManifest{
			Code:   "def run(case): return {'label': 'positive'}",
			Output: &model.OutputMapping{Format: "json", LabelPath: "$.label"},
			Runtime: model.RuntimeLimits{
				TimeoutSeconds: 5,
			},
		},
	})
	if result.Error != nil {
		t.Fatalf("Execute() error = %#v", result.Error)
	}
	if result.NormalizedOutput["label"] != "positive" {
		t.Fatalf("Execute() output = %#v", result.NormalizedOutput)
	}
}
