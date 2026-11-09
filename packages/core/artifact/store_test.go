package artifact

import (
	"bytes"
	"context"
	"io"
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestMemoryStorePutGetDelete(t *testing.T) {
	t.Parallel()

	store := NewMemoryStore()
	artifact, err := store.Put(context.Background(), PutRequest{
		Kind:        model.ArtifactDatasetSource,
		Key:         "datasets/example.csv",
		ContentType: "text/csv",
		SizeBytes:   5,
		Reader:      bytes.NewBufferString("a,b\n1"),
	})
	if err != nil {
		t.Fatalf("Put() error = %v", err)
	}
	data, err := store.Get(context.Background(), artifact)
	if err != nil {
		t.Fatalf("Get() error = %v", err)
	}
	if string(data) != "a,b\n1" {
		t.Fatalf("Get() = %q", string(data))
	}
	reader, err := store.Open(context.Background(), artifact)
	if err != nil {
		t.Fatalf("Open() error = %v", err)
	}
	streamed, err := io.ReadAll(reader)
	if err != nil {
		t.Fatalf("ReadAll(Open()) error = %v", err)
	}
	if err := reader.Close(); err != nil {
		t.Fatalf("Close() error = %v", err)
	}
	if string(streamed) != "a,b\n1" {
		t.Fatalf("Open() = %q", string(streamed))
	}
	rangeReader, err := store.OpenRange(context.Background(), artifact, 2, 2)
	if err != nil {
		t.Fatalf("OpenRange() error = %v", err)
	}
	ranged, err := io.ReadAll(rangeReader)
	if err != nil {
		t.Fatalf("ReadAll(OpenRange()) error = %v", err)
	}
	if err := rangeReader.Close(); err != nil {
		t.Fatalf("Close(OpenRange()) error = %v", err)
	}
	if string(ranged) != "b\n" {
		t.Fatalf("OpenRange() = %q", string(ranged))
	}
	if err := store.Delete(context.Background(), artifact); err != nil {
		t.Fatalf("Delete() error = %v", err)
	}
}

func TestMemoryStoreChecksDeclaredSize(t *testing.T) {
	t.Parallel()

	store := NewMemoryStore()
	_, err := store.Put(context.Background(), PutRequest{
		Kind:      model.ArtifactDatasetSource,
		SizeBytes: 100,
		Reader:    bytes.NewBufferString("small"),
	})
	if err == nil {
		t.Fatal("Put() accepted an incorrect declared size")
	}
}
