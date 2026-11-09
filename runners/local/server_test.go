package localrunner

import (
	"context"
	"errors"
	"io"
	"net"
	"testing"
	"time"

	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
	"google.golang.org/grpc/test/bufconn"

	runnerv1 "github.com/shenlan-ai/SolutionBench/packages/contracts/gen/runner/v1"
)

func TestHandshakeAndExecute(t *testing.T) {
	t.Parallel()

	listener := bufconn.Listen(1024 * 1024)
	grpcServer := grpc.NewServer()
	service := NewServer("runner-test", ExecutorFunc(func(
		_ context.Context,
		request *runnerv1.ExecuteRequest,
	) (*runnerv1.ExecuteCompleted, error) {
		return &runnerv1.ExecuteCompleted{
			JobId:           request.GetJobId(),
			NormalizedJson:  []byte(`{"label":"positive"}`),
			RawJson:         []byte(`{"label":"positive"}`),
			EnvironmentHash: "sha256:test",
		}, nil
	}))
	runnerv1.RegisterRunnerServiceServer(grpcServer, service)
	go func() {
		_ = grpcServer.Serve(listener)
	}()
	defer grpcServer.Stop()

	connection, err := grpc.NewClient(
		"passthrough:///bufnet",
		grpc.WithContextDialer(func(context.Context, string) (net.Conn, error) {
			return listener.Dial()
		}),
		grpc.WithTransportCredentials(insecure.NewCredentials()),
	)
	if err != nil {
		t.Fatal(err)
	}
	defer connection.Close()
	client := runnerv1.NewRunnerServiceClient(connection)

	handshake, err := client.Handshake(context.Background(), &runnerv1.HandshakeRequest{
		ProtocolVersion: ProtocolVersion,
		RunnerId:        "runner-test",
	})
	if err != nil {
		t.Fatal(err)
	}
	if !handshake.GetAccepted() {
		t.Fatalf("handshake = %#v", handshake)
	}

	stream, err := client.Execute(context.Background(), &runnerv1.ExecuteRequest{JobId: "job-1"})
	if err != nil {
		t.Fatal(err)
	}
	var completed bool
	for {
		event, receiveErr := stream.Recv()
		if errors.Is(receiveErr, io.EOF) {
			break
		}
		if receiveErr != nil {
			t.Fatal(receiveErr)
		}
		if event.GetCompleted() != nil {
			completed = true
		}
	}
	if !completed {
		t.Fatal("Execute() produced no completed event")
	}
}

func TestCancelActiveJob(t *testing.T) {
	t.Parallel()

	service := NewServer("runner-test", ExecutorFunc(func(
		ctx context.Context,
		_ *runnerv1.ExecuteRequest,
	) (*runnerv1.ExecuteCompleted, error) {
		<-ctx.Done()
		return nil, ctx.Err()
	}))
	jobContext, cancel := context.WithCancel(context.Background())
	defer cancel()
	service.registerJob("job-1", cancel)
	response, err := service.Cancel(context.Background(), &runnerv1.CancelRequest{JobId: "job-1"})
	if err != nil {
		t.Fatal(err)
	}
	if !response.GetAccepted() {
		t.Fatalf("Cancel() = %#v", response)
	}
	select {
	case <-jobContext.Done():
	case <-time.After(time.Second):
		t.Fatal("job context was not cancelled")
	}
}

func TestHeartbeatReportsCancellation(t *testing.T) {
	t.Parallel()

	service := NewServer("runner-test", ExecutorFunc(func(
		context.Context,
		*runnerv1.ExecuteRequest,
	) (*runnerv1.ExecuteCompleted, error) {
		return &runnerv1.ExecuteCompleted{}, nil
	}))
	_, cancel := context.WithCancel(context.Background())
	service.registerJob("job-heartbeat", cancel)
	defer service.unregisterJob("job-heartbeat")

	first, err := service.Heartbeat(context.Background(), &runnerv1.HeartbeatRequest{JobId: "job-heartbeat"})
	if err != nil {
		t.Fatal(err)
	}
	if first.GetCancelRequested() || first.GetNextHeartbeatAfterMillis() != 5000 {
		t.Fatalf("first heartbeat = %#v", first)
	}
	response, err := service.Cancel(context.Background(), &runnerv1.CancelRequest{JobId: "job-heartbeat"})
	if err != nil || !response.GetAccepted() {
		t.Fatalf("Cancel() = %#v, %v", response, err)
	}
	second, err := service.Heartbeat(context.Background(), &runnerv1.HeartbeatRequest{JobId: "job-heartbeat"})
	if err != nil {
		t.Fatal(err)
	}
	if !second.GetCancelRequested() {
		t.Fatalf("second heartbeat = %#v", second)
	}
}
