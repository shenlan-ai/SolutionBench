package store

import (
	"context"
	"sort"

	"gorm.io/gorm"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func (repository *MemoryRepository) WithResourceLifecycle(_ context.Context, operation func(Repository) error) error {
	repository.lifecycleMu.Lock()
	defer repository.lifecycleMu.Unlock()
	return operation(repository)
}

func (repository *MemoryRepository) ListResourceDeletions(_ context.Context) ([]model.ResourceDeletion, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	items := make([]model.ResourceDeletion, 0, len(repository.deletions))
	for _, item := range repository.deletions {
		items = append(items, item)
	}
	sort.Slice(items, func(i, j int) bool { return deletionRef(items[i]).Key() < deletionRef(items[j]).Key() })
	return items, nil
}

func deletionRef(item model.ResourceDeletion) model.ResourceRef {
	return model.ResourceRef{Kind: item.Kind, ID: item.ResourceID, Version: item.Version}
}

func (repository *MemoryRepository) isResourceDeleted(kind, id, version string) bool {
	_, deleted := repository.deletions[(model.ResourceRef{Kind: kind, ID: id, Version: version}).Key()]
	return deleted
}

func (repository *MemoryRepository) CommitResourceDeletion(_ context.Context, deletion model.ResourceDeletion, audit model.AuditEvent) error {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	key := deletionRef(deletion).Key()
	if _, exists := repository.deletions[key]; exists {
		return ErrConflict
	}
	repository.nextAuditID++
	audit.ID = repository.nextAuditID
	repository.deletions[key] = deletion
	repository.audits = append(repository.audits, audit)
	return nil
}

func (repository *PostgresRepository) WithResourceLifecycle(ctx context.Context, operation func(Repository) error) error {
	return translateError(repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		// All new references and deletion commits share this metadata-only lock.
		if err := tx.Exec("SELECT pg_advisory_xact_lock(7346150920041)").Error; err != nil {
			return err
		}
		return operation(NewPostgresRepository(tx))
	}))
}

func (repository *PostgresRepository) ListResourceDeletions(ctx context.Context) ([]model.ResourceDeletion, error) {
	items := []model.ResourceDeletion{}
	err := repository.db.WithContext(ctx).Order("kind, resource_id, version").Find(&items).Error
	return items, translateError(err)
}

func (repository *PostgresRepository) CommitResourceDeletion(ctx context.Context, deletion model.ResourceDeletion, audit model.AuditEvent) error {
	return translateError(repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Exec(`INSERT INTO resource_deletions (kind, resource_id, version, fingerprint, deleted_at)
			VALUES (?, ?, ?, ?, ?)`, deletion.Kind, deletion.ResourceID, deletion.Version, deletion.Fingerprint, deletion.DeletedAt).Error; err != nil {
			return err
		}
		return tx.Exec(`INSERT INTO audit_events (client_type, operation, correlation_id, resource_type, resource_id, outcome, details, created_at)
			VALUES (?, ?, ?, ?, ?, ?, ?::jsonb, ?)`, audit.ClientType, audit.Operation, audit.CorrelationID,
			audit.ResourceType, audit.ResourceID, audit.Outcome, marshalValue(audit.Details), audit.CreatedAt).Error
	}))
}

func activeResourceQuery(database *gorm.DB, kind, table string, versioned bool) *gorm.DB {
	version := "''"
	if versioned {
		version = table + ".version"
	}
	return database.Where("NOT EXISTS (SELECT 1 FROM resource_deletions rd WHERE rd.kind = ? AND rd.resource_id = "+table+".id AND rd.version = "+version+")", kind)
}
