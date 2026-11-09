package store

import (
	"context"
	"strings"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func (repository *PostgresRepository) ListExpiredArtifacts(
	ctx context.Context,
	now time.Time,
	limit int,
) ([]model.Artifact, error) {
	if limit <= 0 {
		limit = 100
	}
	var artifacts []model.Artifact
	err := repository.db.WithContext(ctx).
		Where("deleted_at IS NULL AND retention_expires_at IS NOT NULL AND retention_expires_at <= ?", now).
		Order("retention_expires_at ASC").
		Limit(limit).
		Find(&artifacts).Error
	return artifacts, translateError(err)
}

func (repository *PostgresRepository) MarkArtifactDeleted(
	ctx context.Context,
	artifactID string,
	deletedAt time.Time,
) error {
	result := repository.db.WithContext(ctx).
		Model(&model.Artifact{}).
		Where("id = ? AND deleted_at IS NULL", artifactID).
		Update("deleted_at", deletedAt)
	if result.Error != nil {
		return translateError(result.Error)
	}
	if result.RowsAffected == 0 {
		return ErrNotFound
	}
	return nil
}

func (repository *PostgresRepository) ListAudit(
	ctx context.Context,
	query model.AuditQuery,
) ([]model.AuditEvent, error) {
	limit := query.Limit
	if limit <= 0 || limit > 200 {
		limit = 50
	}
	database := repository.db.WithContext(ctx).Model(&model.AuditEvent{})
	if query.AfterID > 0 {
		database = database.Where("id > ?", query.AfterID)
	}
	if query.ClientType != "" {
		database = database.Where("client_type = ?", query.ClientType)
	}
	if query.Operation != "" {
		database = database.Where("operation = ?", query.Operation)
	}
	if query.CorrelationID != "" {
		database = database.Where("correlation_id = ?", query.CorrelationID)
	}
	if query.ResourceType != "" {
		database = database.Where("resource_type = ?", query.ResourceType)
	}
	if query.ResourceID != "" {
		database = database.Where("resource_id = ?", query.ResourceID)
	}
	if query.Outcome != "" {
		database = database.Where("outcome = ?", query.Outcome)
	}
	var events []model.AuditEvent
	err := database.Order("id ASC").Limit(limit).Find(&events).Error
	return events, translateError(err)
}

func (repository *PostgresRepository) CreateRunGroup(
	ctx context.Context,
	group model.RunGroup,
) (model.RunGroup, error) {
	if group.Tags == nil {
		group.Tags = map[string]string{}
	}
	err := repository.db.WithContext(ctx).Create(&group).Error
	return group, translateError(err)
}

func (repository *PostgresRepository) GetRunGroup(
	ctx context.Context,
	id string,
) (model.RunGroup, error) {
	var group model.RunGroup
	err := repository.db.WithContext(ctx).First(&group, "id = ?", id).Error
	return group, translateError(err)
}

func (repository *PostgresRepository) ListRunGroups(ctx context.Context) ([]model.RunGroup, error) {
	var groups []model.RunGroup
	err := repository.db.WithContext(ctx).Order("created_at ASC").Find(&groups).Error
	return groups, translateError(err)
}

func (repository *PostgresRepository) AddRunGroupMember(
	ctx context.Context,
	groupID string,
	runID string,
	addedAt time.Time,
) error {
	var incompatible int64
	err := repository.db.WithContext(ctx).Raw(`
		SELECT COUNT(*)
		FROM run_groups groups
		JOIN runs ON runs.id = ?
		WHERE groups.id = ? AND groups.task_id <> runs.task_id
	`, runID, groupID).Scan(&incompatible).Error
	if err != nil {
		return translateError(err)
	}
	if incompatible > 0 {
		return ErrConflict
	}
	result := repository.db.WithContext(ctx).Exec(`
		INSERT INTO run_group_members (run_group_id, run_id, added_at)
		SELECT ?, id, ?
		FROM runs
		WHERE id = ?
		ON CONFLICT (run_group_id, run_id) DO NOTHING
	`, groupID, addedAt, runID)
	if result.Error != nil {
		return translateError(result.Error)
	}
	return nil
}

func (repository *PostgresRepository) SetRunGroupBaseline(
	ctx context.Context,
	groupID string,
	runID string,
	updatedAt time.Time,
) (model.RunGroup, error) {
	var membership int64
	err := repository.db.WithContext(ctx).Raw(`
		SELECT COUNT(*) FROM run_group_members WHERE run_group_id = ? AND run_id = ?
	`, groupID, runID).Scan(&membership).Error
	if err != nil {
		return model.RunGroup{}, translateError(err)
	}
	if membership == 0 {
		return model.RunGroup{}, ErrConflict
	}
	result := repository.db.WithContext(ctx).Exec(`
		UPDATE run_groups SET baseline_run_id = ?, updated_at = ? WHERE id = ?
	`, runID, updatedAt, groupID)
	if result.Error != nil {
		return model.RunGroup{}, translateError(result.Error)
	}
	if result.RowsAffected == 0 {
		return model.RunGroup{}, ErrNotFound
	}
	return repository.GetRunGroup(ctx, groupID)
}

func (repository *PostgresRepository) ListRunGroupMembers(
	ctx context.Context,
	groupID string,
) ([]string, error) {
	var members []string
	err := repository.db.WithContext(ctx).Raw(`
		SELECT run_id FROM run_group_members WHERE run_group_id = ? ORDER BY added_at ASC
	`, groupID).Scan(&members).Error
	return members, translateError(err)
}

func (repository *PostgresRepository) SaveComparison(
	ctx context.Context,
	comparison model.SavedComparison,
) (model.SavedComparison, error) {
	if comparison.Document == nil {
		comparison.Document = map[string]any{}
	}
	if comparison.GateResult == nil {
		comparison.GateResult = map[string]any{}
	}
	err := repository.db.WithContext(ctx).Create(&comparison).Error
	return comparison, translateError(err)
}

func (repository *PostgresRepository) GetSavedComparison(
	ctx context.Context,
	id string,
) (model.SavedComparison, error) {
	var comparison model.SavedComparison
	err := repository.db.WithContext(ctx).First(&comparison, "id = ?", id).Error
	return comparison, translateError(err)
}

func (repository *PostgresRepository) ListSavedComparisons(
	ctx context.Context,
	groupID string,
) ([]model.SavedComparison, error) {
	var comparisons []model.SavedComparison
	database := repository.db.WithContext(ctx)
	if strings.TrimSpace(groupID) != "" {
		database = database.Where("run_group_id = ?", groupID)
	}
	err := database.Order("created_at ASC").Find(&comparisons).Error
	return comparisons, translateError(err)
}

func (repository *PostgresRepository) CreateGateTemplate(
	ctx context.Context,
	template model.GateTemplate,
) (model.GateTemplate, error) {
	if template.Rules == nil {
		template.Rules = []map[string]any{}
	}
	err := repository.db.WithContext(ctx).Create(&template).Error
	return template, translateError(err)
}

func (repository *PostgresRepository) GetGateTemplate(
	ctx context.Context,
	id string,
) (model.GateTemplate, error) {
	var template model.GateTemplate
	err := repository.db.WithContext(ctx).First(&template, "id = ?", id).Error
	return template, translateError(err)
}

func (repository *PostgresRepository) ListGateTemplates(
	ctx context.Context,
	groupID string,
) ([]model.GateTemplate, error) {
	var templates []model.GateTemplate
	database := repository.db.WithContext(ctx)
	if strings.TrimSpace(groupID) != "" {
		database = database.Where("run_group_id = ?", groupID)
	}
	err := database.Order("created_at ASC").Find(&templates).Error
	return templates, translateError(err)
}

func (repository *PostgresRepository) CreateUploadSession(
	ctx context.Context,
	session model.UploadSession,
) (model.UploadSession, error) {
	err := repository.db.WithContext(ctx).Create(&session).Error
	return session, translateError(err)
}

func (repository *PostgresRepository) GetUploadSession(
	ctx context.Context,
	id string,
) (model.UploadSession, error) {
	var session model.UploadSession
	err := repository.db.WithContext(ctx).First(&session, "id = ?", id).Error
	return session, translateError(err)
}

func (repository *PostgresRepository) UpdateUploadSession(
	ctx context.Context,
	session model.UploadSession,
) (model.UploadSession, error) {
	result := repository.db.WithContext(ctx).Model(&model.UploadSession{}).
		Where("id = ?", session.ID).
		Select(
			"received_size",
			"next_offset",
			"status",
			"artifact_id",
			"updated_at",
			"completed_at",
		).
		Updates(&session)
	if result.Error != nil {
		return model.UploadSession{}, translateError(result.Error)
	}
	if result.RowsAffected == 0 {
		return model.UploadSession{}, ErrNotFound
	}
	return repository.GetUploadSession(ctx, session.ID)
}

func (repository *PostgresRepository) ListExpiredUploadSessions(
	ctx context.Context,
	now time.Time,
	limit int,
) ([]model.UploadSession, error) {
	if limit <= 0 {
		limit = 100
	}
	var sessions []model.UploadSession
	err := repository.db.WithContext(ctx).
		Where("completed_at IS NULL AND expires_at <= ?", now).
		Order("expires_at ASC").
		Limit(limit).
		Find(&sessions).Error
	return sessions, translateError(err)
}
