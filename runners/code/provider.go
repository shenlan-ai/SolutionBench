package coderunner

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"

	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"

	runnerv1 "github.com/shenlan-ai/SolutionBench/packages/contracts/gen/runner/v1"
	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

const protocolVersion = "runner.v1"

type Config struct {
	Python         string
	ModulePath     string
	UV             string
	Docker         string
	ContainerImage string
	Mode           string
	CacheDir       string
	Socket         string
}

type Provider struct {
	Config Config
}

func NewProvider(config Config) *Provider {
	if config.Python == "" {
		config.Python = "python"
	}
	if config.Mode == "" {
		config.Mode = "local"
	}
	if config.CacheDir == "" {
		config.CacheDir = filepath.Join(os.TempDir(), "solutionbench-uv-cache")
	}
	return &Provider{Config: config}
}

func (provider *Provider) Execute(ctx context.Context, request execution.Request) execution.Result {
	started := time.Now()
	timeout := time.Duration(request.Manifest.Runtime.TimeoutSeconds) * time.Second
	if timeout <= 0 {
		timeout = 30 * time.Second
	}
	runContext, cancel := context.WithTimeout(ctx, timeout)
	defer cancel()
	if request.Manifest.Config["execution_mode"] == "service-adapter" {
		broker, adapter, err := provider.startAdapter(runContext, request)
		if err != nil {
			return failedResult(started, execution.NewError(execution.ErrorConfiguration, "adapter_configuration", err.Error(), nil))
		}
		defer broker.close()
		return broker.sanitize(provider.executeGRPC(runContext, request, started, adapter), request)
	}
	if provider.Config.Mode == "grpc" || provider.Config.Mode == "unix" {
		return provider.executeGRPC(runContext, request, started, nil)
	}

	payload, err := json.Marshal(map[string]any{
		"protocol_version": protocolVersion,
		"code":             request.Manifest.Code,
		"input":            request.Input,
		"dependencies":     request.Manifest.Dependencies,
		"runtime":          request.Manifest.Runtime,
	})
	if err != nil {
		return failedResult(started, execution.NewError(execution.ErrorConfiguration, "encode_request", err.Error(), err))
	}

	var command *exec.Cmd
	if provider.Config.Mode == "docker" {
		command, err = provider.dockerCommand(runContext, request.Manifest.Runtime)
	} else {
		command, err = provider.localCommand(runContext, request.Manifest)
	}
	if err != nil {
		return failedResult(started, err)
	}
	command.Stdin = bytes.NewReader(payload)
	var stdout, stderr bytes.Buffer
	command.Stdout = &stdout
	command.Stderr = &stderr
	if len(command.Env) == 0 {
		command.Env = os.Environ()
	}
	command.Env = append(command.Env,
		"PYTHONHASHSEED=0",
		"UV_CACHE_DIR="+provider.Config.CacheDir,
	)

	if err := command.Run(); err != nil {
		if errors.Is(runContext.Err(), context.DeadlineExceeded) {
			return failedResult(started, execution.NewError(execution.ErrorTimeout, "runner_timeout", "Python runner timed out", err))
		}
		if errors.Is(runContext.Err(), context.Canceled) {
			return failedResult(started, execution.NewError(execution.ErrorCancelled, "cancelled", "Python runner was cancelled", err))
		}
		var response runnerResponse
		if json.Unmarshal(bytes.TrimSpace(stdout.Bytes()), &response) == nil && response.Status == "failed" && response.Error.Code != "" {
			return execution.Result{
				RawOutput:        map[string]any{},
				NormalizedOutput: map[string]any{},
				Latency:          time.Since(started),
				EnvironmentHash:  response.EnvironmentHash,
				Error:            &response.Error,
			}
		}
		message := strings.TrimSpace(stderr.String())
		if message == "" {
			message = err.Error()
		}
		return failedResult(started, execution.NewError(execution.ErrorInternal, "runner_process_failed", message, err))
	}

	var response runnerResponse
	if err := json.Unmarshal(bytes.TrimSpace(stdout.Bytes()), &response); err != nil {
		return failedResult(
			started,
			execution.NewError(execution.ErrorInvalid, "invalid_runner_response", err.Error(), err),
		)
	}
	result := execution.Result{
		RawOutput:        response.RawOutput,
		NormalizedOutput: response.NormalizedOutput,
		Latency:          time.Since(started),
		EnvironmentHash:  response.EnvironmentHash,
	}
	if response.Status != "succeeded" {
		result.Error = &response.Error
		if result.Error.Message == "" {
			result.Error.Message = strings.TrimSpace(stderr.String())
		}
	}
	return result
}

func (provider *Provider) executeGRPC(
	ctx context.Context,
	request execution.Request,
	started time.Time,
	adapter map[string]any,
) execution.Result {
	if provider.Config.Socket == "" {
		return failedResult(
			started,
			execution.NewError(
				execution.ErrorConfiguration,
				"runner_socket_missing",
				"grpc mode requires Config.Socket",
				nil,
			),
		)
	}
	connection, err := grpc.NewClient(
		"unix:"+provider.Config.Socket,
		grpc.WithTransportCredentials(insecure.NewCredentials()),
		grpc.WithDefaultCallOptions(grpc.MaxCallRecvMsgSize(32<<20), grpc.MaxCallSendMsgSize(32<<20)),
	)
	if err != nil {
		return failedResult(
			started,
			execution.NewError(execution.ErrorConfiguration, "runner_connect_failed", err.Error(), err),
		)
	}
	defer connection.Close()
	client := runnerv1.NewRunnerServiceClient(connection)

	inputJSON, err := json.Marshal(request.Input)
	if err != nil {
		return failedResult(
			started,
			execution.NewError(execution.ErrorConfiguration, "encode_input", err.Error(), err),
		)
	}
	configurationJSON, err := json.Marshal(map[string]any{
		"code":         request.Manifest.Code,
		"dependencies": request.Manifest.Dependencies,
		"adapter":      adapter,
	})
	if err != nil {
		return failedResult(
			started,
			execution.NewError(execution.ErrorConfiguration, "encode_configuration", err.Error(), err),
		)
	}
	jobID := commonID(request.RunID, request.CaseID, request.SolutionID)
	stream, err := client.Execute(ctx, &runnerv1.ExecuteRequest{
		JobId:             jobID,
		RunId:             request.RunID,
		CaseId:            request.CaseID,
		SolutionId:        request.SolutionID,
		Provider:          string(request.Provider),
		InputJson:         inputJSON,
		ConfigurationJson: configurationJSON,
		TimeoutSeconds:    int32Limit(request.Manifest.Runtime.TimeoutSeconds),
		MemoryMb:          int32Limit(request.Manifest.Runtime.MemoryMB),
		Cpus:              request.Manifest.Runtime.CPUs,
		Network:           request.Manifest.Runtime.Network,
	})
	if err != nil {
		return failedResult(
			started,
			execution.NewError(execution.ErrorTransient, "runner_rpc_failed", err.Error(), err),
		)
	}
	result := execution.Result{
		RawOutput:        map[string]any{},
		NormalizedOutput: map[string]any{},
		EnvironmentHash:  "sha256:unavailable",
	}
	for {
		event, receiveErr := stream.Recv()
		if errors.Is(receiveErr, io.EOF) {
			break
		}
		if receiveErr != nil {
			switch {
			case errors.Is(ctx.Err(), context.DeadlineExceeded):
				result.Error = execution.Classify(execution.NewError(execution.ErrorTimeout, "runner_timeout", receiveErr.Error(), receiveErr))
			case errors.Is(ctx.Err(), context.Canceled):
				result.Error = execution.Classify(execution.NewError(execution.ErrorCancelled, "cancelled", receiveErr.Error(), receiveErr))
			default:
				result.Error = execution.Classify(execution.NewError(execution.ErrorTransient, "runner_stream_failed", receiveErr.Error(), receiveErr))
			}
			result.Latency = time.Since(started)
			return result
		}
		switch {
		case event.GetCompleted() != nil:
			completed := event.GetCompleted()
			if err := json.Unmarshal(completed.GetRawJson(), &result.RawOutput); err != nil {
				result.Error = execution.Classify(execution.NewError(execution.ErrorInvalid, "decode_raw_output", err.Error(), err))
			} else if err := json.Unmarshal(completed.GetNormalizedJson(), &result.NormalizedOutput); err != nil {
				result.Error = execution.Classify(execution.NewError(execution.ErrorInvalid, "decode_normalized_output", err.Error(), err))
			} else {
				result.Usage = model.Usage{
					InputTokens:  int(completed.GetUsage().GetInputTokens()),
					OutputTokens: int(completed.GetUsage().GetOutputTokens()),
					TotalTokens:  int(completed.GetUsage().GetTotalTokens()),
				}
				result.CostUSD = completed.GetCostUsd()
				result.EnvironmentHash = completed.GetEnvironmentHash()
			}
		case event.GetFailed() != nil:
			runnerError := event.GetFailed().GetError()
			result.Error = &model.ExecutionError{
				Class:       runnerError.GetClass(),
				Code:        runnerError.GetCode(),
				Message:     runnerError.GetMessage(),
				Retryable:   runnerError.GetRetryable(),
				ProviderRaw: runnerError.GetProviderRaw(),
			}
		case event.GetCancelled() != nil:
			result.Error = &model.ExecutionError{
				Class:     string(execution.ErrorCancelled),
				Code:      "cancelled",
				Message:   event.GetCancelled().GetReason(),
				Retryable: false,
			}
		}
	}
	result.Latency = time.Since(started)
	return result
}

func commonID(parts ...string) string {
	return "job_" + strings.ReplaceAll(strings.Join(parts, "-"), " ", "-")
}

func int32Limit(value int) int32 {
	if value > 2147483647 {
		return 2147483647
	}
	if value < -2147483648 {
		return -2147483648
	}
	return int32(value)
}

func (provider *Provider) localCommand(
	ctx context.Context,
	manifest model.SolutionManifest,
) (*exec.Cmd, error) {
	modulePath := provider.Config.ModulePath
	if modulePath == "" {
		modulePath = strings.TrimSpace(os.Getenv("SOLUTIONBENCH_CODE_RUNNER_PATH"))
	}
	if modulePath == "" {
		return nil, execution.NewError(
			execution.ErrorConfiguration,
			"runner_path_missing",
			"SOLUTIONBENCH_CODE_RUNNER_PATH or Config.ModulePath is required",
			nil,
		)
	}
	sourcePath := filepath.Join(modulePath, "src")
	args := []string{"-s", "-m", "solutionbench_runner"}
	executable := provider.Config.Python
	if len(manifest.Dependencies) > 0 {
		if provider.Config.UV == "" {
			return nil, execution.NewError(
				execution.ErrorConfiguration,
				"uv_missing",
				"dependencies require the uv executable",
				nil,
			)
		}
		executable = provider.Config.UV
		args = []string{"run", "--no-project", "--python", provider.Config.Python}
		for _, dependency := range manifest.Dependencies {
			args = append(args, "--with", dependency)
		}
		args = append(args, "python", "-s", "-m", "solutionbench_runner")
	}
	command := exec.CommandContext(ctx, executable, args...)
	command.Env = append(os.Environ(), "PYTHONPATH="+sourcePath)
	return command, nil
}

func (provider *Provider) dockerCommand(
	ctx context.Context,
	runtime model.RuntimeLimits,
) (*exec.Cmd, error) {
	if provider.Config.Docker == "" || provider.Config.ContainerImage == "" {
		return nil, execution.NewError(
			execution.ErrorConfiguration,
			"docker_runner_config_missing",
			"docker mode requires Docker and ContainerImage",
			nil,
		)
	}
	memory := runtime.MemoryMB
	if memory <= 0 {
		memory = 512
	}
	cpus := runtime.CPUs
	if cpus <= 0 {
		cpus = 1
	}
	network := runtime.Network
	if network == "" {
		network = "none"
	}
	args := []string{
		"run",
		"--rm",
		"--interactive",
		"--network", network,
		"--memory", fmt.Sprintf("%dm", memory),
		"--cpus", fmt.Sprintf("%.2f", cpus),
		"--pids-limit", "128",
		"--read-only",
		"--tmpfs", "/tmp:rw,noexec,nosuid,size=64m",
		provider.Config.ContainerImage,
	}
	return exec.CommandContext(ctx, provider.Config.Docker, args...), nil //nolint:gosec // Docker executable comes from operator configuration.
}

type runnerResponse struct {
	Status           string               `json:"status"`
	RawOutput        map[string]any       `json:"raw_output"`
	NormalizedOutput map[string]any       `json:"normalized_output"`
	Error            model.ExecutionError `json:"error"`
	Usage            model.Usage          `json:"usage"`
	CostUSD          float64              `json:"cost_usd"`
	LatencyMS        int64                `json:"latency_ms"`
	EnvironmentHash  string               `json:"environment_hash"`
}

func failedResult(started time.Time, err error) execution.Result {
	classified := execution.Classify(err)
	return execution.Result{
		RawOutput:        map[string]any{},
		NormalizedOutput: map[string]any{},
		Latency:          time.Since(started),
		Error:            classified,
	}
}

var _ execution.Provider = (*Provider)(nil)
