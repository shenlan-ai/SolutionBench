package store

import (
	"context"
	"fmt"

	"gorm.io/gorm"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func (repository *PostgresRepository) CreateDerivedDatasetVersion(
	ctx context.Context,
	version model.DatasetVersion,
	cases []model.Case,
) (model.DatasetVersion, error) {
	if version.Lineage == nil {
		return model.DatasetVersion{}, fmt.Errorf("derived dataset version requires lineage")
	}
	err := repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Exec(`
			INSERT INTO dataset_versions (
				id, dataset_id, version, status, schema, source_manifest, case_count,
				content_hash, created_at, confirmed_at, superseded_by_id, import_session_id,
				data_card, lineage
			) VALUES (?, ?, ?, ?, ?::jsonb, ?::jsonb, ?, ?, ?, ?, ?, ?, ?::jsonb, ?::jsonb)
		`,
			version.ID,
			version.DatasetID,
			version.Version,
			version.Status,
			marshalValue(version.Schema),
			marshalValue(version.SourceManifest),
			version.CaseCount,
			version.ContentHash,
			version.CreatedAt,
			version.ConfirmedAt,
			version.SupersededByID,
			version.ImportSessionID,
			marshalValue(version.DataCard),
			marshalValue(version.Lineage),
		).Error; err != nil {
			return err
		}
		if len(cases) > 0 {
			return tx.CreateInBatches(&cases, 500).Error
		}
		return nil
	})
	return version, translateError(err)
}
