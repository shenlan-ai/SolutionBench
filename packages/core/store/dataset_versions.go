package store

import (
	"context"
	"fmt"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func (repository *MemoryRepository) CreateDerivedDatasetVersion(
	_ context.Context,
	version model.DatasetVersion,
	cases []model.Case,
) (model.DatasetVersion, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, exists := repository.versions[version.ID]; exists {
		return model.DatasetVersion{}, ErrConflict
	}
	if version.Lineage == nil {
		return model.DatasetVersion{}, fmt.Errorf("derived dataset version requires lineage")
	}
	for _, existing := range repository.versions {
		if existing.DatasetID == version.DatasetID && existing.Version == version.Version {
			return model.DatasetVersion{}, ErrConflict
		}
	}
	repository.versions[version.ID] = version
	repository.cases[version.ID] = append([]model.Case(nil), cases...)
	return version, nil
}
