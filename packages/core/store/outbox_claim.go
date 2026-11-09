package store

import (
	"context"
	"errors"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func (repository *PostgresRepository) ClaimOutbox(ctx context.Context, limit int, owner string, lease time.Duration) ([]model.OutboxMessage, error) {
	if owner == "" || lease <= 0 || limit < 1 {
		return nil, errors.New("outbox claim requires owner, limit and positive lease")
	}
	messages := make([]model.OutboxMessage, 0, limit)
	err := repository.db.WithContext(ctx).Raw(`
		WITH candidates AS (
			SELECT id FROM outbox
			WHERE published_at IS NULL AND available_at <= now()
			  AND (claimed_until IS NULL OR claimed_until <= now())
			ORDER BY id LIMIT ? FOR UPDATE SKIP LOCKED
		)
		UPDATE outbox SET claimed_by = ?, claimed_until = now() + (? * interval '1 millisecond')
		FROM candidates WHERE outbox.id = candidates.id RETURNING outbox.*
	`, limit, owner, lease.Milliseconds()).Scan(&messages).Error
	return messages, translateError(err)
}

func (repository *PostgresRepository) FinishOutboxClaim(ctx context.Context, id int64, owner string, publishError string) error {
	query := `UPDATE outbox SET published_at = now(), last_error = '', claimed_by = '', claimed_until = NULL
		WHERE id = ? AND claimed_by = ? AND published_at IS NULL`
	args := []any{id, owner}
	if publishError != "" {
		query = `UPDATE outbox SET attempts = attempts + 1, last_error = ?,
			available_at = now() + make_interval(secs => least(300, power(2, attempts + 1))),
			claimed_by = '', claimed_until = NULL
			WHERE id = ? AND claimed_by = ? AND published_at IS NULL`
		args = []any{publishError, id, owner}
	}
	result := repository.db.WithContext(ctx).Exec(query, args...)
	if result.Error != nil {
		return translateError(result.Error)
	}
	if result.RowsAffected != 1 {
		return ErrConflict
	}
	return nil
}

func (repository *MemoryRepository) ClaimOutbox(_ context.Context, limit int, owner string, lease time.Duration) ([]model.OutboxMessage, error) {
	if owner == "" || lease <= 0 || limit < 1 {
		return nil, errors.New("outbox claim requires owner, limit and positive lease")
	}
	repository.mu.Lock()
	defer repository.mu.Unlock()
	now := time.Now().UTC()
	until := now.Add(lease)
	messages := make([]model.OutboxMessage, 0, min(limit, len(repository.outbox)))
	for index := range repository.outbox {
		message := &repository.outbox[index]
		if message.PublishedAt != nil || message.AvailableAt.After(now) || (message.ClaimedUntil != nil && message.ClaimedUntil.After(now)) {
			continue
		}
		message.ClaimedBy, message.ClaimedUntil = owner, &until
		messages = append(messages, *message)
		if len(messages) == limit {
			break
		}
	}
	return messages, nil
}

func (repository *MemoryRepository) FinishOutboxClaim(_ context.Context, id int64, owner string, publishError string) error {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	for index := range repository.outbox {
		message := &repository.outbox[index]
		if message.ID != id || message.ClaimedBy != owner || message.PublishedAt != nil {
			continue
		}
		now := time.Now().UTC()
		message.ClaimedBy, message.ClaimedUntil = "", nil
		message.LastError = publishError
		if publishError == "" {
			message.PublishedAt = &now
		} else {
			message.Attempts++
			message.AvailableAt = now.Add(time.Duration(message.Attempts) * time.Second)
		}
		return nil
	}
	return ErrConflict
}
