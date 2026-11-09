package integration

import (
	"context"
	"os"
	"strings"
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/artifact"
	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

func TestComposeRecoveryArtifacts(t *testing.T) {
	if os.Getenv("SOLUTIONBENCH_TEST_API_URL") == "" || os.Getenv("SOLUTIONBENCH_TEST_DATABASE_URL") == "" {
		t.Skip("Compose recovery environment is unset")
	}
	ctx := context.Background()
	repository, err := store.OpenPostgres(ctx, os.Getenv("SOLUTIONBENCH_TEST_DATABASE_URL"))
	if err != nil {
		t.Fatal(err)
	}
	objects, err := artifact.NewMinIOStore(ctx, artifact.MinIOConfig{Endpoint: os.Getenv("SOLUTIONBENCH_TEST_MINIO_ENDPOINT"), AccessKey: os.Getenv("SOLUTIONBENCH_TEST_MINIO_ACCESS_KEY"), SecretKey: os.Getenv("SOLUTIONBENCH_TEST_MINIO_SECRET_KEY"), Bucket: "solutionbench"})
	if err != nil {
		t.Fatal(err)
	}
	items, err := repository.ListArtifacts(ctx)
	if err != nil {
		t.Fatal(err)
	}
	count := 0
	for _, item := range items {
		if !strings.HasPrefix(item.URI, "s3://") {
			continue
		}
		if os.Getenv("SOLUTIONBENCH_TEST_RECOVERY_MUTATE") == "true" {
			_, err := objects.Put(ctx, artifact.PutRequest{Kind: model.ArtifactDatasetSource, Key: item.ObjectKey, Reader: strings.NewReader("recovery mutation"), SizeBytes: 17, ContentType: "text/plain"})
			if err != nil {
				t.Fatal(err)
			}
			continue
		}
		data, err := objects.Get(ctx, item)
		if err != nil {
			t.Fatal(err)
		}
		if common.HashBytes(data) != item.ContentHash {
			t.Fatalf("object hash differs: %s", item.ID)
		}
		count++
	}
	if os.Getenv("SOLUTIONBENCH_TEST_RECOVERY_MUTATE") != "true" && count == 0 {
		t.Fatal("no durable objects verified")
	}
	t.Logf("verified %d durable artifact hashes", count)
}
