package resource

import (
	"context"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

type Repository struct{ store.Repository }

func GuardRepository(repository store.Repository) store.Repository {
	if _, guarded := repository.(*Repository); guarded {
		return repository
	}
	return &Repository{Repository: repository}
}

func guardedWrite[T any](ctx context.Context, repository store.Repository, references func(store.Repository) ([]model.ResourceRef, error), write func(store.Repository) (T, error)) (result T, err error) {
	err = repository.WithResourceLifecycle(ctx, func(current store.Repository) error {
		refs, refErr := references(current)
		if refErr != nil {
			return refErr
		}
		if activeErr := RequireActive(ctx, current, refs...); activeErr != nil {
			return activeErr
		}
		result, refErr = write(current)
		return refErr
	})
	return
}

func fixedReferences(refs ...model.ResourceRef) func(store.Repository) ([]model.ResourceRef, error) {
	return func(store.Repository) ([]model.ResourceRef, error) { return refs, nil }
}

func (repository *Repository) CreateTask(ctx context.Context, item model.Task) (model.Task, error) {
	return guardedWrite(ctx, repository.Repository, fixedReferences(model.ResourceRef{Kind: "tasks", ID: item.ID}), func(current store.Repository) (model.Task, error) { return current.CreateTask(ctx, item) })
}

func (repository *Repository) CreateDataset(ctx context.Context, item model.Dataset) (model.Dataset, error) {
	return guardedWrite(ctx, repository.Repository, fixedReferences(model.ResourceRef{Kind: "datasets", ID: item.ID}), func(current store.Repository) (model.Dataset, error) { return current.CreateDataset(ctx, item) })
}

func (repository *Repository) CreateSolutionTemplate(ctx context.Context, item model.SolutionTemplate) (model.SolutionTemplate, error) {
	return guardedWrite(ctx, repository.Repository, fixedReferences(model.ResourceRef{Kind: "solution-templates", ID: item.ID, Version: item.Version}), func(current store.Repository) (model.SolutionTemplate, error) {
		return current.CreateSolutionTemplate(ctx, item)
	})
}

func (repository *Repository) CreateEvaluationTemplate(ctx context.Context, item model.EvaluationTemplate) (model.EvaluationTemplate, error) {
	return guardedWrite(ctx, repository.Repository, fixedReferences(model.ResourceRef{Kind: "evaluation-templates", ID: item.ID, Version: item.Version}), func(current store.Repository) (model.EvaluationTemplate, error) {
		return current.CreateEvaluationTemplate(ctx, item)
	})
}

func (repository *Repository) CreateSolution(ctx context.Context, item model.Solution) (model.Solution, error) {
	return guardedWrite(ctx, repository.Repository, fixedReferences(SolutionReferences(item)...), func(current store.Repository) (model.Solution, error) { return current.CreateSolution(ctx, item) })
}

func (repository *Repository) CreateBenchmarkPlan(ctx context.Context, item model.BenchmarkPlan) (model.BenchmarkPlan, error) {
	return guardedWrite(ctx, repository.Repository, func(current store.Repository) ([]model.ResourceRef, error) {
		refs, err := PlanReferences(ctx, current, item)
		list := make([]model.ResourceRef, 0, len(refs))
		for ref := range refs {
			list = append(list, ref)
		}
		return list, err
	}, func(current store.Repository) (model.BenchmarkPlan, error) {
		return current.CreateBenchmarkPlan(ctx, item)
	})
}

func (repository *Repository) CreateRun(ctx context.Context, item model.Run, event model.RunEvent, outbox model.OutboxMessage) (model.Run, error) {
	return guardedWrite(ctx, repository.Repository, func(current store.Repository) ([]model.ResourceRef, error) { return RunReferences(ctx, current, item) },
		func(current store.Repository) (model.Run, error) { return current.CreateRun(ctx, item, event, outbox) })
}

func (repository *Repository) CreateRunWithCandidateSnapshot(
	ctx context.Context,
	snapshot model.CandidateSnapshot,
	item model.Run,
	event model.RunEvent,
	outbox model.OutboxMessage,
) (model.Run, error) {
	return guardedWrite(ctx, repository.Repository, func(current store.Repository) ([]model.ResourceRef, error) {
		solution, err := current.GetSolution(ctx, snapshot.SolutionID)
		if err != nil {
			return nil, err
		}
		runReferences, err := RunReferences(ctx, current, item)
		if err != nil {
			return nil, err
		}
		return append(SolutionReferences(solution), runReferences...), nil
	}, func(current store.Repository) (model.Run, error) {
		return current.CreateRunWithCandidateSnapshot(ctx, snapshot, item, event, outbox)
	})
}

func (repository *Repository) CreatePlanExecution(ctx context.Context, execution model.PlanExecution, group model.RunGroup, items []model.PlanMatrixItem, runs []model.Run, events []model.RunEvent, outbox []model.OutboxMessage) (model.PlanExecution, error) {
	return guardedWrite(ctx, repository.Repository, func(current store.Repository) ([]model.ResourceRef, error) {
		plan, err := current.GetBenchmarkPlan(ctx, execution.PlanID)
		if err != nil {
			return nil, err
		}
		refs, err := PlanReferences(ctx, current, plan)
		list := make([]model.ResourceRef, 0, len(refs))
		for ref := range refs {
			list = append(list, ref)
		}
		return list, err
	}, func(current store.Repository) (model.PlanExecution, error) {
		return current.CreatePlanExecution(ctx, execution, group, items, runs, events, outbox)
	})
}

func (repository *Repository) CreateImportSession(ctx context.Context, item model.ImportSession) (model.ImportSession, error) {
	return guardedWrite(ctx, repository.Repository, fixedReferences(model.ResourceRef{Kind: "datasets", ID: item.DatasetID}), func(current store.Repository) (model.ImportSession, error) {
		return current.CreateImportSession(ctx, item)
	})
}

func (repository *Repository) ConfirmImport(ctx context.Context, sessionID string, version model.DatasetVersion, cases []model.Case) (model.DatasetVersion, error) {
	return repository.ConfirmImportStream(ctx, sessionID, version, func(yield func([]model.Case) error) error { return yield(cases) })
}

func (repository *Repository) ConfirmImportStream(ctx context.Context, sessionID string, version model.DatasetVersion, source store.CaseSource) (model.DatasetVersion, error) {
	return guardedWrite(ctx, repository.Repository, fixedReferences(model.ResourceRef{Kind: "datasets", ID: version.DatasetID}), func(current store.Repository) (model.DatasetVersion, error) {
		return current.ConfirmImportStream(ctx, sessionID, version, source)
	})
}

func (repository *Repository) CreateDerivedDatasetVersion(ctx context.Context, version model.DatasetVersion, cases []model.Case) (model.DatasetVersion, error) {
	return guardedWrite(ctx, repository.Repository, fixedReferences(model.ResourceRef{Kind: "datasets", ID: version.DatasetID}), func(current store.Repository) (model.DatasetVersion, error) {
		return current.CreateDerivedDatasetVersion(ctx, version, cases)
	})
}

func (repository *Repository) UpdateDatasetMetadata(ctx context.Context, id, name, description string) (model.Dataset, error) {
	return guardedWrite(ctx, repository.Repository, fixedReferences(model.ResourceRef{Kind: "datasets", ID: id}), func(current store.Repository) (model.Dataset, error) {
		return current.UpdateDatasetMetadata(ctx, id, name, description)
	})
}

func (repository *Repository) CreateCandidateSnapshot(ctx context.Context, snapshot model.CandidateSnapshot) (model.CandidateSnapshot, error) {
	return guardedWrite(ctx, repository.Repository, func(current store.Repository) ([]model.ResourceRef, error) {
		solution, err := current.GetSolution(ctx, snapshot.SolutionID)
		return SolutionReferences(solution), err
	}, func(current store.Repository) (model.CandidateSnapshot, error) {
		return current.CreateCandidateSnapshot(ctx, snapshot)
	})
}

func (repository *Repository) CreateRegressionSchedule(ctx context.Context, schedule model.RegressionSchedule) (model.RegressionSchedule, error) {
	return guardedWrite(ctx, repository.Repository, scheduleReferences(ctx, schedule), func(current store.Repository) (model.RegressionSchedule, error) {
		return current.CreateRegressionSchedule(ctx, schedule)
	})
}

func (repository *Repository) UpdateRegressionSchedule(ctx context.Context, schedule model.RegressionSchedule) (model.RegressionSchedule, error) {
	return guardedWrite(ctx, repository.Repository, scheduleReferences(ctx, schedule), func(current store.Repository) (model.RegressionSchedule, error) {
		return current.UpdateRegressionSchedule(ctx, schedule)
	})
}

func scheduleReferences(ctx context.Context, schedule model.RegressionSchedule) func(store.Repository) ([]model.ResourceRef, error) {
	return func(repository store.Repository) ([]model.ResourceRef, error) {
		if !schedule.Enabled {
			return nil, nil
		}
		plan, err := repository.GetBenchmarkPlan(ctx, schedule.PlanID)
		if err != nil {
			return nil, err
		}
		refs, err := PlanReferences(ctx, repository, plan)
		list := make([]model.ResourceRef, 0, len(refs))
		for ref := range refs {
			list = append(list, ref)
		}
		return list, err
	}
}
