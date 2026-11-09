package plans

import (
	"context"
	"errors"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/candidate"
	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/resource"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
	"github.com/shenlan-ai/SolutionBench/packages/core/telemetry"
)

type Service struct{ Repository store.Repository }

func (service Service) Execute(ctx context.Context, planID, idempotencyKey, correlationID string) (model.PlanExecution, error) {
	service.Repository = resource.GuardRepository(service.Repository)
	if idempotencyKey == "" {
		idempotencyKey = common.NewID("planexec-idem")
	}
	if existing, err := service.Repository.FindPlanExecutionByIdempotencyKey(ctx, idempotencyKey); err == nil {
		if existing.PlanID != planID {
			return model.PlanExecution{}, store.ErrConflict
		}
		return existing, nil
	} else if !errors.Is(err, store.ErrNotFound) {
		return model.PlanExecution{}, err
	}
	plan, err := service.Repository.GetBenchmarkPlan(ctx, planID)
	if err != nil {
		return model.PlanExecution{}, err
	}
	availability, err := resource.Availability(ctx, service.Repository, plan)
	if err != nil {
		return model.PlanExecution{}, err
	}
	if !availability.Executable {
		return model.PlanExecution{}, resource.ErrDeleted
	}
	if err := ValidateEvaluationAvailability(plan.PlanSnapshot, false); err != nil {
		return model.PlanExecution{}, err
	}
	cases, err := service.Repository.ListCases(ctx, plan.DatasetVersionID)
	if err != nil {
		return model.PlanExecution{}, err
	}
	snapshots := make(map[string]model.CandidateSnapshot, len(plan.CandidateSolutionIDs))
	for _, solutionID := range plan.CandidateSolutionIDs {
		snapshotList, listErr := service.Repository.ListCandidateSnapshots(ctx, solutionID)
		if listErr != nil {
			return model.PlanExecution{}, listErr
		}
		if len(snapshotList) > 0 {
			snapshots[solutionID] = snapshotList[0]
			continue
		}
		solution, getErr := service.Repository.GetSolution(ctx, solutionID)
		if getErr != nil {
			return model.PlanExecution{}, getErr
		}
		snapshot, buildErr := candidate.Build(solution, time.Now().UTC())
		if buildErr != nil {
			return model.PlanExecution{}, buildErr
		}
		created, createErr := service.Repository.CreateCandidateSnapshot(ctx, snapshot)
		if createErr != nil {
			return model.PlanExecution{}, createErr
		}
		snapshots[solutionID] = created
	}
	expansion, err := Expand(plan, snapshots, cases, idempotencyKey, correlationID, time.Now().UTC())
	if err != nil {
		return model.PlanExecution{}, err
	}
	for index := range expansion.Outbox {
		telemetry.InjectPayload(ctx, expansion.Outbox[index].Payload)
	}
	return service.Repository.CreatePlanExecution(
		ctx,
		expansion.Execution,
		expansion.Group,
		expansion.Items,
		expansion.Runs,
		expansion.Events,
		expansion.Outbox,
	)
}
