package store

import (
	"context"
	"sort"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func (repository *MemoryRepository) ListExpiredArtifacts(
	_ context.Context,
	now time.Time,
	limit int,
) ([]model.Artifact, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if limit <= 0 {
		limit = 100
	}
	result := make([]model.Artifact, 0)
	for _, artifact := range repository.artifacts {
		if artifact.DeletedAt != nil || artifact.RetentionExpiresAt == nil || artifact.RetentionExpiresAt.After(now) {
			continue
		}
		result = append(result, artifact)
		if len(result) == limit {
			break
		}
	}
	sort.Slice(result, func(i, j int) bool { return result[i].CreatedAt.Before(result[j].CreatedAt) })
	return result, nil
}

func (repository *MemoryRepository) MarkArtifactDeleted(
	_ context.Context,
	artifactID string,
	deletedAt time.Time,
) error {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	artifact, ok := repository.artifacts[artifactID]
	if !ok {
		return ErrNotFound
	}
	artifact.DeletedAt = &deletedAt
	repository.artifacts[artifactID] = artifact
	return nil
}

func (repository *MemoryRepository) ListAudit(
	_ context.Context,
	query model.AuditQuery,
) ([]model.AuditEvent, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	limit := query.Limit
	if limit <= 0 || limit > 200 {
		limit = 50
	}
	result := make([]model.AuditEvent, 0, limit)
	for _, event := range repository.audits {
		if event.ID <= query.AfterID ||
			(query.ClientType != "" && event.ClientType != query.ClientType) ||
			(query.Operation != "" && event.Operation != query.Operation) ||
			(query.CorrelationID != "" && event.CorrelationID != query.CorrelationID) ||
			(query.ResourceType != "" && event.ResourceType != query.ResourceType) ||
			(query.ResourceID != "" && event.ResourceID != query.ResourceID) ||
			(query.Outcome != "" && event.Outcome != query.Outcome) {
			continue
		}
		result = append(result, event)
		if len(result) == limit {
			break
		}
	}
	return result, nil
}

func (repository *MemoryRepository) CreateRunGroup(
	_ context.Context,
	group model.RunGroup,
) (model.RunGroup, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, ok := repository.runGroups[group.ID]; ok {
		return model.RunGroup{}, ErrConflict
	}
	repository.runGroups[group.ID] = group
	repository.groupMembers[group.ID] = nil
	return group, nil
}

func (repository *MemoryRepository) GetRunGroup(_ context.Context, id string) (model.RunGroup, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	group, ok := repository.runGroups[id]
	if !ok {
		return model.RunGroup{}, ErrNotFound
	}
	return group, nil
}

func (repository *MemoryRepository) ListRunGroups(_ context.Context) ([]model.RunGroup, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	result := make([]model.RunGroup, 0, len(repository.runGroups))
	for _, group := range repository.runGroups {
		result = append(result, group)
	}
	sort.Slice(result, func(i, j int) bool { return result[i].CreatedAt.Before(result[j].CreatedAt) })
	return result, nil
}

func (repository *MemoryRepository) AddRunGroupMember(
	_ context.Context,
	groupID string,
	runID string,
	addedAt time.Time,
) error {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, ok := repository.runGroups[groupID]; !ok {
		return ErrNotFound
	}
	run, ok := repository.runs[runID]
	if !ok {
		return ErrNotFound
	}
	group := repository.runGroups[groupID]
	if run.TaskID != group.TaskID {
		return ErrConflict
	}
	members := repository.groupMembers[groupID]
	for _, existing := range members {
		if existing == runID {
			return nil
		}
	}
	repository.groupMembers[groupID] = append(members, runID)
	_ = addedAt
	return nil
}

func (repository *MemoryRepository) SetRunGroupBaseline(
	_ context.Context,
	groupID string,
	runID string,
	updatedAt time.Time,
) (model.RunGroup, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	group, ok := repository.runGroups[groupID]
	if !ok {
		return model.RunGroup{}, ErrNotFound
	}
	found := false
	for _, member := range repository.groupMembers[groupID] {
		if member == runID {
			found = true
			break
		}
	}
	if !found {
		return model.RunGroup{}, ErrConflict
	}
	group.BaselineRunID = runID
	group.UpdatedAt = updatedAt
	repository.runGroups[groupID] = group
	return group, nil
}

func (repository *MemoryRepository) ListRunGroupMembers(_ context.Context, groupID string) ([]string, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if _, ok := repository.runGroups[groupID]; !ok {
		return nil, ErrNotFound
	}
	return append([]string(nil), repository.groupMembers[groupID]...), nil
}

func (repository *MemoryRepository) SaveComparison(
	_ context.Context,
	comparison model.SavedComparison,
) (model.SavedComparison, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, ok := repository.comparisons[comparison.ID]; ok {
		return model.SavedComparison{}, ErrConflict
	}
	repository.comparisons[comparison.ID] = comparison
	return comparison, nil
}

func (repository *MemoryRepository) GetSavedComparison(
	_ context.Context,
	id string,
) (model.SavedComparison, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	comparison, ok := repository.comparisons[id]
	if !ok {
		return model.SavedComparison{}, ErrNotFound
	}
	return comparison, nil
}

func (repository *MemoryRepository) ListSavedComparisons(
	_ context.Context,
	groupID string,
) ([]model.SavedComparison, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	result := make([]model.SavedComparison, 0)
	for _, comparison := range repository.comparisons {
		if groupID == "" || comparison.RunGroupID == groupID {
			result = append(result, comparison)
		}
	}
	sort.Slice(result, func(i, j int) bool { return result[i].CreatedAt.Before(result[j].CreatedAt) })
	return result, nil
}

func (repository *MemoryRepository) CreateGateTemplate(
	_ context.Context,
	template model.GateTemplate,
) (model.GateTemplate, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, ok := repository.gateTemplates[template.ID]; ok {
		return model.GateTemplate{}, ErrConflict
	}
	repository.gateTemplates[template.ID] = template
	return template, nil
}

func (repository *MemoryRepository) GetGateTemplate(
	_ context.Context,
	id string,
) (model.GateTemplate, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	template, ok := repository.gateTemplates[id]
	if !ok {
		return model.GateTemplate{}, ErrNotFound
	}
	return template, nil
}

func (repository *MemoryRepository) ListGateTemplates(
	_ context.Context,
	groupID string,
) ([]model.GateTemplate, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	result := make([]model.GateTemplate, 0)
	for _, template := range repository.gateTemplates {
		if groupID == "" || template.RunGroupID == groupID {
			result = append(result, template)
		}
	}
	sort.Slice(result, func(i, j int) bool { return result[i].CreatedAt.Before(result[j].CreatedAt) })
	return result, nil
}

func (repository *MemoryRepository) CreateUploadSession(
	_ context.Context,
	session model.UploadSession,
) (model.UploadSession, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, ok := repository.uploads[session.ID]; ok {
		return model.UploadSession{}, ErrConflict
	}
	repository.uploads[session.ID] = session
	return session, nil
}

func (repository *MemoryRepository) GetUploadSession(
	_ context.Context,
	id string,
) (model.UploadSession, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	session, ok := repository.uploads[id]
	if !ok {
		return model.UploadSession{}, ErrNotFound
	}
	return session, nil
}

func (repository *MemoryRepository) UpdateUploadSession(
	_ context.Context,
	session model.UploadSession,
) (model.UploadSession, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, ok := repository.uploads[session.ID]; !ok {
		return model.UploadSession{}, ErrNotFound
	}
	repository.uploads[session.ID] = session
	return session, nil
}

func (repository *MemoryRepository) ListExpiredUploadSessions(
	_ context.Context,
	now time.Time,
	limit int,
) ([]model.UploadSession, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if limit <= 0 {
		limit = 100
	}
	result := make([]model.UploadSession, 0)
	for _, session := range repository.uploads {
		if session.CompletedAt != nil || session.ExpiresAt.After(now) {
			continue
		}
		result = append(result, session)
		if len(result) == limit {
			break
		}
	}
	sort.Slice(result, func(i, j int) bool { return result[i].ExpiresAt.Before(result[j].ExpiresAt) })
	return result, nil
}
