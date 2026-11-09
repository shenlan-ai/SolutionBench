package regression

import (
	"context"
	"errors"
	"fmt"
	"time"
	_ "time/tzdata" // Keep schedule timezones available in minimal deployment images.

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/plans"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

type Service struct{ Repository store.Repository }

func NextRun(schedule model.RegressionSchedule, now time.Time) time.Time {
	location, err := time.LoadLocation(schedule.Timezone)
	if err != nil {
		location = time.UTC
	}
	next := schedule.NextRunAt.In(location)
	if next.IsZero() {
		next = now.In(location)
	}
	for {
		switch schedule.Cadence {
		case "hourly":
			next = next.Add(time.Hour)
		case "weekly":
			next = next.AddDate(0, 0, 7)
		default:
			next = next.AddDate(0, 0, 1)
		}
		if next.After(now) {
			return next.UTC()
		}
	}
}

func (service Service) Trigger(
	ctx context.Context,
	id string,
	force bool,
	correlationID string,
) (model.PlanExecution, bool, bool, error) {
	now := time.Now().UTC()
	owner := common.NewID("scheduleclaim")
	schedule, claimed, err := service.Repository.ClaimRegressionSchedule(ctx, id, owner, now, 5*time.Minute, force)
	if err != nil || !claimed {
		return model.PlanExecution{}, false, false, err
	}
	bucket := schedule.NextRunAt.UTC().Truncate(time.Duration(schedule.IdempotencyWindowSeconds) * time.Second)
	key := fmt.Sprintf("schedule:%s:%d", schedule.ID, bucket.Unix())
	reused := false
	if _, err := service.Repository.FindPlanExecutionByIdempotencyKey(ctx, key); err == nil {
		reused = true
	} else if !errors.Is(err, store.ErrNotFound) {
		_ = service.Repository.FinishRegressionClaim(context.WithoutCancel(ctx), id, owner, schedule.NextRunAt)
		return model.PlanExecution{}, false, false, err
	}
	execution, err := (plans.Service{Repository: service.Repository}).Execute(ctx, schedule.PlanID, key, correlationID)
	if err != nil {
		_ = service.Repository.FinishRegressionClaim(context.WithoutCancel(ctx), id, owner, schedule.NextRunAt)
		return model.PlanExecution{}, false, false, err
	}
	if err := service.Repository.FinishRegressionClaim(ctx, id, owner, NextRun(schedule, now)); err != nil {
		return execution, false, reused, err
	}
	return execution, true, reused, nil
}

func (service Service) DispatchOnce(ctx context.Context) error {
	schedules, err := service.Repository.ListRegressionSchedules(ctx, true)
	if err != nil {
		return err
	}
	var first error
	for _, schedule := range schedules {
		if schedule.NextRunAt.After(time.Now().UTC()) {
			continue
		}
		if _, _, _, err := service.Trigger(ctx, schedule.ID, false, "regression:"+schedule.ID); err != nil && first == nil {
			first = err
		}
	}
	return first
}

func (service Service) Run(ctx context.Context, onError func(error)) {
	ticker := time.NewTicker(15 * time.Second)
	defer ticker.Stop()
	for {
		if err := service.DispatchOnce(ctx); err != nil && onError != nil {
			onError(err)
		}
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
	}
}
