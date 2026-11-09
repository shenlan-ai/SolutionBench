package localrunner

import (
	"context"
	"errors"
	"fmt"
	"net"
	"strings"
	"sync"
	"time"

	"google.golang.org/grpc"

	runnerv1 "github.com/shenlan-ai/SolutionBench/packages/contracts/gen/runner/v1"
)

const ProtocolVersion = "runner.v1"

type Executor interface {
	Execute(ctx context.Context, request *runnerv1.ExecuteRequest) (*runnerv1.ExecuteCompleted, error)
}

type ExecutorFunc func(context.Context, *runnerv1.ExecuteRequest) (*runnerv1.ExecuteCompleted, error)

func (function ExecutorFunc) Execute(
	ctx context.Context,
	request *runnerv1.ExecuteRequest,
) (*runnerv1.ExecuteCompleted, error) {
	return function(ctx, request)
}

type Server struct {
	runnerv1.UnimplementedRunnerServiceServer
	Executor Executor
	RunnerID string

	mu      sync.Mutex
	jobs    map[string]context.CancelFunc
	cancels map[string]bool
}

func NewServer(runnerID string, executor Executor) *Server {
	return &Server{
		Executor: executor,
		RunnerID: runnerID,
		jobs:     make(map[string]context.CancelFunc),
		cancels:  make(map[string]bool),
	}
}

func (server *Server) Handshake(
	_ context.Context,
	request *runnerv1.HandshakeRequest,
) (*runnerv1.HandshakeResponse, error) {
	accepted := compatibleProtocol(request.GetProtocolVersion())
	message := "accepted"
	if !accepted {
		message = fmt.Sprintf("unsupported protocol %q; expected %s", request.GetProtocolVersion(), ProtocolVersion)
	}
	return &runnerv1.HandshakeResponse{
		Accepted:        accepted,
		ProtocolVersion: ProtocolVersion,
		RunnerId:        server.RunnerID,
		Message:         message,
	}, nil
}

func (server *Server) Execute(
	request *runnerv1.ExecuteRequest,
	stream grpc.ServerStreamingServer[runnerv1.ExecuteResponse],
) error {
	if request.GetJobId() == "" {
		return errors.New("job_id is required")
	}
	if server.Executor == nil {
		return errors.New("runner executor is not configured")
	}
	jobContext, cancel := context.WithCancel(stream.Context())
	defer cancel()
	server.registerJob(request.GetJobId(), cancel)
	defer server.unregisterJob(request.GetJobId())

	if err := stream.Send(startedResponse(request.GetJobId())); err != nil {
		return err
	}
	completed, err := server.Executor.Execute(jobContext, request)
	if err != nil {
		if errors.Is(jobContext.Err(), context.Canceled) {
			return stream.Send(cancelledResponse(request.GetJobId(), "execution cancelled"))
		}
		return stream.Send(failedResponse(request.GetJobId(), err))
	}
	if completed == nil {
		return stream.Send(failedResponse(request.GetJobId(), errors.New("executor returned no result")))
	}
	return stream.Send(&runnerv1.ExecuteResponse{
		Event: &runnerv1.ExecuteResponse_Completed{Completed: completed},
	})
}

func (server *Server) Heartbeat(
	_ context.Context,
	request *runnerv1.HeartbeatRequest,
) (*runnerv1.HeartbeatResponse, error) {
	server.mu.Lock()
	cancelRequested := server.cancels[request.GetJobId()]
	server.mu.Unlock()
	return &runnerv1.HeartbeatResponse{
		CancelRequested:          cancelRequested,
		NextHeartbeatAfterMillis: 5000,
	}, nil
}

func (server *Server) Cancel(
	_ context.Context,
	request *runnerv1.CancelRequest,
) (*runnerv1.CancelResponse, error) {
	if request.GetJobId() == "" {
		return &runnerv1.CancelResponse{Accepted: false, Message: "job_id is required"}, nil
	}
	server.mu.Lock()
	cancel := server.jobs[request.GetJobId()]
	server.cancels[request.GetJobId()] = true
	server.mu.Unlock()
	if cancel == nil {
		return &runnerv1.CancelResponse{
			Accepted: false,
			Message:  "job is not active or has already completed",
		}, nil
	}
	cancel()
	return &runnerv1.CancelResponse{Accepted: true, Message: "cancellation requested"}, nil
}

func Serve(ctx context.Context, address string, server *Server) error {
	listener, err := net.Listen("tcp", address)
	if err != nil {
		return fmt.Errorf("listen for local runner: %w", err)
	}
	grpcServer := grpc.NewServer()
	runnerv1.RegisterRunnerServiceServer(grpcServer, server)

	stopped := make(chan struct{})
	go func() {
		<-ctx.Done()
		grpcServer.GracefulStop()
		close(stopped)
	}()
	if err := grpcServer.Serve(listener); err != nil {
		return fmt.Errorf("serve local runner: %w", err)
	}
	<-stopped
	return nil
}

func (server *Server) registerJob(jobID string, cancel context.CancelFunc) {
	server.mu.Lock()
	defer server.mu.Unlock()
	if existing, ok := server.jobs[jobID]; ok {
		existing()
	}
	server.jobs[jobID] = cancel
	delete(server.cancels, jobID)
}

func (server *Server) unregisterJob(jobID string) {
	server.mu.Lock()
	defer server.mu.Unlock()
	delete(server.jobs, jobID)
}

func compatibleProtocol(version string) bool {
	if strings.TrimSpace(version) == ProtocolVersion {
		return true
	}
	return strings.HasPrefix(version, "runner.v1")
}

func startedResponse(jobID string) *runnerv1.ExecuteResponse {
	return &runnerv1.ExecuteResponse{
		Event: &runnerv1.ExecuteResponse_Started{
			Started: &runnerv1.ExecuteStarted{
				JobId:               jobID,
				StartedAtUnixMillis: time.Now().UnixMilli(),
			},
		},
	}
}

func failedResponse(jobID string, err error) *runnerv1.ExecuteResponse {
	return &runnerv1.ExecuteResponse{
		Event: &runnerv1.ExecuteResponse_Failed{
			Failed: &runnerv1.ExecuteFailed{
				JobId: jobID,
				Error: &runnerv1.ExecutionError{
					Class:     "internal",
					Code:      "executor_error",
					Message:   err.Error(),
					Retryable: false,
				},
			},
		},
	}
}

func cancelledResponse(jobID, reason string) *runnerv1.ExecuteResponse {
	return &runnerv1.ExecuteResponse{
		Event: &runnerv1.ExecuteResponse_Cancelled{
			Cancelled: &runnerv1.ExecuteCancelled{
				JobId:                jobID,
				Reason:               reason,
				ObservedAtUnixMillis: time.Now().UnixMilli(),
			},
		},
	}
}
