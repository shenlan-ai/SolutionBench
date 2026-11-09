package resource

import (
	"context"
	"fmt"
	"io"
	"path"
	"strings"

	"github.com/shenlan-ai/SolutionBench/packages/core/artifact"
	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

type Resolver struct {
	Repository store.Repository
	Artifacts  artifact.Store
}

func (resolver Resolver) ResolveResource(ctx context.Context, reference string) (execution.Resource, error) {
	if resolver.Repository == nil || resolver.Artifacts == nil {
		return execution.Resource{}, fmt.Errorf("artifact resource resolver is not configured")
	}
	artifactID := strings.TrimSpace(reference)
	if artifactID == "" {
		return execution.Resource{}, fmt.Errorf("artifact reference is empty")
	}
	record, err := resolver.Repository.GetArtifact(ctx, artifactID)
	if err != nil {
		return execution.Resource{}, fmt.Errorf("load artifact %s: %w", artifactID, err)
	}
	filename := path.Base(record.ObjectKey)
	if filename == "." || filename == "/" || filename == "" {
		filename = artifactID
	}
	return execution.Resource{
		Filename:  filename,
		MediaType: record.MediaType,
		SizeBytes: record.SizeBytes,
		Open: func() (io.ReadCloser, error) {
			return resolver.Artifacts.Open(ctx, record)
		},
		OpenRange: func(start, length int64) (io.ReadCloser, error) {
			return resolver.Artifacts.OpenRange(ctx, record, start, length)
		},
	}, nil
}
