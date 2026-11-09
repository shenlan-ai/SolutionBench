package artifact

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"strings"
	"sync"
	"time"

	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

var ErrNotFound = errors.New("artifact not found")

type PutRequest struct {
	Kind        model.ArtifactKind
	Key         string
	ContentType string
	SizeBytes   int64
	Reader      io.Reader
}

type Store interface {
	Put(ctx context.Context, request PutRequest) (model.Artifact, error)
	Get(ctx context.Context, artifact model.Artifact) ([]byte, error)
	Open(ctx context.Context, artifact model.Artifact) (io.ReadCloser, error)
	OpenRange(ctx context.Context, artifact model.Artifact, start, length int64) (io.ReadCloser, error)
	Delete(ctx context.Context, artifact model.Artifact) error
	Health(ctx context.Context) error
}

type MemoryStore struct {
	mu      sync.RWMutex
	objects map[string][]byte
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{objects: make(map[string][]byte)}
}

func (store *MemoryStore) Put(ctx context.Context, request PutRequest) (model.Artifact, error) {
	if err := ctx.Err(); err != nil {
		return model.Artifact{}, err
	}
	data, err := io.ReadAll(request.Reader)
	if err != nil {
		return model.Artifact{}, fmt.Errorf("read artifact: %w", err)
	}
	if request.SizeBytes >= 0 && int64(len(data)) != request.SizeBytes {
		return model.Artifact{}, fmt.Errorf("artifact size %d does not match declared size %d", len(data), request.SizeBytes)
	}
	key := request.Key
	if key == "" {
		key = common.NewID("object")
	}
	artifactID := common.NewID("artifact")
	created := model.Artifact{
		ID:          artifactID,
		Kind:        request.Kind,
		URI:         "memory://" + key,
		ObjectKey:   key,
		ContentHash: common.HashBytes(data),
		MediaType:   request.ContentType,
		SizeBytes:   int64(len(data)),
		CreatedAt:   time.Now().UTC(),
	}
	store.mu.Lock()
	store.objects[key] = append([]byte(nil), data...)
	store.mu.Unlock()
	return created, nil
}

func (store *MemoryStore) Get(ctx context.Context, artifact model.Artifact) ([]byte, error) {
	reader, err := store.Open(ctx, artifact)
	if err != nil {
		return nil, err
	}
	defer reader.Close()
	return io.ReadAll(reader)
}

func (store *MemoryStore) Open(ctx context.Context, artifact model.Artifact) (io.ReadCloser, error) {
	return store.OpenRange(ctx, artifact, 0, -1)
}

func (store *MemoryStore) OpenRange(
	ctx context.Context,
	artifact model.Artifact,
	start int64,
	length int64,
) (io.ReadCloser, error) {
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	store.mu.RLock()
	data, ok := store.objects[artifact.ObjectKey]
	store.mu.RUnlock()
	if !ok {
		return nil, fmt.Errorf("%w: %s", ErrNotFound, artifact.ID)
	}
	if start < 0 || start > int64(len(data)) {
		return nil, fmt.Errorf("artifact range start %d is outside object size %d", start, len(data))
	}
	if length < 0 {
		length = int64(len(data)) - start
	}
	if length < 0 || start+length > int64(len(data)) {
		return nil, fmt.Errorf("artifact range exceeds object size")
	}
	return io.NopCloser(bytes.NewReader(append([]byte(nil), data[start:start+length]...))), nil
}

func (store *MemoryStore) Delete(ctx context.Context, artifact model.Artifact) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	store.mu.Lock()
	delete(store.objects, artifact.ObjectKey)
	store.mu.Unlock()
	return nil
}

func (store *MemoryStore) Health(ctx context.Context) error {
	return ctx.Err()
}

type MinIOConfig struct {
	Endpoint  string
	AccessKey string
	SecretKey string
	Bucket    string
	UseSSL    bool
	Region    string
}

type MinIOStore struct {
	client *minio.Client
	bucket string
}

func NewMinIOStore(ctx context.Context, config MinIOConfig) (*MinIOStore, error) {
	if config.Endpoint == "" || config.Bucket == "" {
		return nil, errors.New("minio endpoint and bucket are required")
	}
	client, err := minio.New(config.Endpoint, &minio.Options{
		Creds:  credentials.NewStaticV4(config.AccessKey, config.SecretKey, ""),
		Secure: config.UseSSL,
		Region: config.Region,
	})
	if err != nil {
		return nil, fmt.Errorf("create MinIO client: %w", err)
	}
	exists, err := client.BucketExists(ctx, config.Bucket)
	if err != nil {
		return nil, fmt.Errorf("check MinIO bucket: %w", err)
	}
	if !exists {
		if err := client.MakeBucket(ctx, config.Bucket, minio.MakeBucketOptions{Region: config.Region}); err != nil {
			return nil, fmt.Errorf("create MinIO bucket: %w", err)
		}
	}
	return &MinIOStore{client: client, bucket: config.Bucket}, nil
}

func (store *MinIOStore) Put(ctx context.Context, request PutRequest) (model.Artifact, error) {
	key := strings.TrimPrefix(request.Key, "/")
	if key == "" {
		key = common.NewID("object")
	}
	hasher := sha256.New()
	reader := io.TeeReader(request.Reader, hasher)
	info, err := store.client.PutObject(ctx, store.bucket, key, reader, request.SizeBytes, minio.PutObjectOptions{
		ContentType: request.ContentType,
	})
	if err != nil {
		return model.Artifact{}, fmt.Errorf("upload MinIO object: %w", err)
	}
	return model.Artifact{
		ID:          common.NewID("artifact"),
		Kind:        request.Kind,
		URI:         fmt.Sprintf("s3://%s/%s", store.bucket, key),
		ObjectKey:   key,
		ContentHash: "sha256:" + hex.EncodeToString(hasher.Sum(nil)),
		MediaType:   request.ContentType,
		SizeBytes:   info.Size,
		CreatedAt:   time.Now().UTC(),
	}, nil
}

func (store *MinIOStore) Get(ctx context.Context, artifact model.Artifact) ([]byte, error) {
	reader, err := store.Open(ctx, artifact)
	if err != nil {
		return nil, err
	}
	defer reader.Close()
	data, err := io.ReadAll(reader)
	if err != nil {
		return nil, fmt.Errorf("read MinIO object: %w", err)
	}
	if err := verifyHash(artifact.ContentHash, data); err != nil {
		return nil, err
	}
	return data, nil
}

func (store *MinIOStore) Open(ctx context.Context, artifact model.Artifact) (io.ReadCloser, error) {
	return store.OpenRange(ctx, artifact, 0, -1)
}

func (store *MinIOStore) OpenRange(
	ctx context.Context,
	artifact model.Artifact,
	start int64,
	length int64,
) (io.ReadCloser, error) {
	if start < 0 || start > artifact.SizeBytes {
		return nil, fmt.Errorf("artifact range start %d is outside object size %d", start, artifact.SizeBytes)
	}
	options := minio.GetObjectOptions{}
	if length >= 0 || start > 0 {
		end := artifact.SizeBytes - 1
		if length >= 0 {
			end = start + length - 1
		}
		if end < start {
			return nil, fmt.Errorf("artifact range is empty")
		}
		if artifact.SizeBytes > 0 && end >= artifact.SizeBytes {
			end = artifact.SizeBytes - 1
		}
		if err := options.SetRange(start, end); err != nil {
			return nil, fmt.Errorf("set MinIO object range: %w", err)
		}
	}
	object, err := store.client.GetObject(ctx, store.bucket, artifact.ObjectKey, options)
	if err != nil {
		return nil, fmt.Errorf("get MinIO object: %w", err)
	}
	return object, nil
}

func (store *MinIOStore) Delete(ctx context.Context, artifact model.Artifact) error {
	if err := store.client.RemoveObject(ctx, store.bucket, artifact.ObjectKey, minio.RemoveObjectOptions{}); err != nil {
		return fmt.Errorf("remove MinIO object: %w", err)
	}
	return nil
}

func (store *MinIOStore) Health(ctx context.Context) error {
	_, err := store.client.BucketExists(ctx, store.bucket)
	if err != nil {
		return fmt.Errorf("check MinIO health: %w", err)
	}
	return nil
}

func verifyHash(expected string, data []byte) error {
	if expected == "" {
		return nil
	}
	actual := common.HashBytes(data)
	if actual != expected {
		return fmt.Errorf("artifact hash mismatch: expected %s, got %s", expected, actual)
	}
	return nil
}

type BlobReader struct {
	*bytes.Reader
}

func NewBlobReader(data []byte) BlobReader {
	return BlobReader{Reader: bytes.NewReader(data)}
}
