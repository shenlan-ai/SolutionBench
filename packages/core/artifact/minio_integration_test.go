package artifact

import (
	"bytes"
	"context"
	"os"
	"testing"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestMinIOStoreLargeObjectRoundTrip(t *testing.T) {
	endpoint := os.Getenv("SOLUTIONBENCH_TEST_MINIO_ENDPOINT")
	if endpoint == "" {
		t.Skip("SOLUTIONBENCH_TEST_MINIO_ENDPOINT is not set")
	}
	store, err := NewMinIOStore(context.Background(), MinIOConfig{
		Endpoint:  endpoint,
		AccessKey: os.Getenv("SOLUTIONBENCH_TEST_MINIO_ACCESS_KEY"),
		SecretKey: os.Getenv("SOLUTIONBENCH_TEST_MINIO_SECRET_KEY"),
		Bucket:    "solutionbench-test",
	})
	if err != nil {
		t.Fatal(err)
	}
	data := bytes.Repeat([]byte("solutionbench-minio-integration\n"), 700000)
	artifactRecord, err := store.Put(context.Background(), PutRequest{
		Kind:        model.ArtifactDatasetSource,
		Key:         "integration/large.txt",
		ContentType: "text/plain",
		SizeBytes:   int64(len(data)),
		Reader:      bytes.NewReader(data),
	})
	if err != nil {
		t.Fatal(err)
	}
	if artifactRecord.ContentHash != common.HashBytes(data) {
		t.Fatalf("hash = %s", artifactRecord.ContentHash)
	}
	readBack, err := store.Get(context.Background(), artifactRecord)
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(readBack, data) {
		t.Fatal("MinIO round trip changed object content")
	}
}
