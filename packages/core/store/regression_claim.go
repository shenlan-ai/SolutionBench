package store

import (
	"context"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func (repository *PostgresRepository) ClaimRegressionSchedule(ctx context.Context, id, owner string, now time.Time, lease time.Duration, force bool) (model.RegressionSchedule, bool, error) {
	var schedule model.RegressionSchedule
	result := repository.db.WithContext(ctx).Raw(`UPDATE regression_schedules SET claimed_by=?,claimed_until=now()+(? * interval '1 millisecond')
 WHERE id=? AND enabled AND (? OR next_run_at<=?) AND (claimed_until IS NULL OR claimed_until<=now()) RETURNING *`, owner, lease.Milliseconds(), id, force, now).Scan(&schedule)
	if result.Error != nil {
		return schedule, false, translateError(result.Error)
	}
	if result.RowsAffected == 0 {
		_, err := repository.GetRegressionSchedule(ctx, id)
		return schedule, false, err
	}
	return schedule, true, nil
}

func (repository *PostgresRepository) FinishRegressionClaim(ctx context.Context, id, owner string, next time.Time) error {
	result := repository.db.WithContext(ctx).Exec(`UPDATE regression_schedules SET next_run_at=?,updated_at=now(),claimed_by='',claimed_until=NULL WHERE id=? AND claimed_by=?`, next, id, owner)
	if result.Error != nil {
		return translateError(result.Error)
	}
	if result.RowsAffected != 1 {
		return ErrConflict
	}
	return nil
}

func (repository *MemoryRepository) ClaimRegressionSchedule(_ context.Context, id, owner string, now time.Time, lease time.Duration, force bool) (model.RegressionSchedule, bool, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	schedule, ok := repository.schedules[id]
	if !ok {
		return schedule, false, ErrNotFound
	}
	if !schedule.Enabled || (!force && schedule.NextRunAt.After(now)) || (schedule.ClaimedUntil != nil && schedule.ClaimedUntil.After(now)) {
		return schedule, false, nil
	}
	until := now.Add(lease)
	schedule.ClaimedBy = owner
	schedule.ClaimedUntil = &until
	repository.schedules[id] = schedule
	return schedule, true, nil
}

func (repository *MemoryRepository) FinishRegressionClaim(_ context.Context, id, owner string, next time.Time) error {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	schedule, ok := repository.schedules[id]
	if !ok {
		return ErrNotFound
	}
	if schedule.ClaimedBy != owner {
		return ErrConflict
	}
	schedule.ClaimedBy = ""
	schedule.ClaimedUntil = nil
	schedule.NextRunAt = next
	schedule.UpdatedAt = time.Now().UTC()
	repository.schedules[id] = schedule
	return nil
}
