package regression

import (
	"context"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

func TestNextRunKeepsWallTimeAcrossDST(t *testing.T) {
	location, err := time.LoadLocation("America/New_York")
	if err != nil {
		t.Fatal(err)
	}
	for _, date := range []time.Time{time.Date(2026, 3, 7, 9, 0, 0, 0, location), time.Date(2026, 10, 31, 9, 0, 0, 0, location)} {
		next := NextRun(model.RegressionSchedule{Cadence: "daily", Timezone: location.String(), NextRunAt: date}, date)
		if next.In(location).Hour() != 9 {
			t.Fatal(next)
		}
		if next.Sub(date) == 24*time.Hour {
			t.Fatal("DST did not change elapsed interval")
		}
	}
}

func TestScheduleClaimConcurrentDisabledAndRecovery(t *testing.T) {
	repository := store.NewMemoryRepository()
	ctx := context.Background()
	now := time.Now().UTC()
	_, _ = repository.CreateBenchmarkPlan(ctx, model.BenchmarkPlan{ID: "plan"})
	schedule := model.RegressionSchedule{ID: "schedule", PlanID: "plan", Enabled: true, NextRunAt: now.Add(-time.Hour)}
	if _, err := repository.CreateRegressionSchedule(ctx, schedule); err != nil {
		t.Fatal(err)
	}
	var claims atomic.Int32
	var wait sync.WaitGroup
	for index := 0; index < 8; index++ {
		wait.Go(func() {
			_, ok, err := repository.ClaimRegressionSchedule(ctx, schedule.ID, "worker", now, time.Minute, false)
			if err != nil {
				t.Error(err)
			}
			if ok {
				claims.Add(1)
			}
		})
	}
	wait.Wait()
	if claims.Load() != 1 {
		t.Fatal(claims.Load())
	}
	if err := repository.FinishRegressionClaim(ctx, schedule.ID, "stale", now); err == nil {
		t.Fatal("stale owner acknowledged")
	}
	_, ok, err := repository.ClaimRegressionSchedule(ctx, schedule.ID, "recovery", now.Add(2*time.Minute), time.Minute, false)
	if err != nil || !ok {
		t.Fatalf("recovery %v %v", ok, err)
	}
	if err := repository.FinishRegressionClaim(ctx, schedule.ID, "recovery", now.Add(time.Hour)); err != nil {
		t.Fatal(err)
	}
	schedule.Enabled = false
	_, _ = repository.UpdateRegressionSchedule(ctx, schedule)
	_, ok, err = repository.ClaimRegressionSchedule(ctx, schedule.ID, "forced", now, time.Minute, true)
	if err != nil || ok {
		t.Fatalf("disabled force %v %v", ok, err)
	}
}

func TestDueSchedulerRetriesFailureAndDispatchesOnce(t *testing.T) {
	repository := store.NewMemoryRepository()
	ctx := context.Background()
	if _, err := repository.CreateTask(ctx, model.Task{ID: "task", Name: "task", Version: "1"}); err != nil {
		t.Fatal(err)
	}
	if _, err := repository.CreateDataset(ctx, model.Dataset{ID: "dataset", Name: "dataset"}); err != nil {
		t.Fatal(err)
	}
	if _, err := repository.CreateSolution(ctx, model.Solution{ID: "solution", Name: "solution", Version: "1", TaskID: "task"}); err != nil {
		t.Fatal(err)
	}
	plan := model.BenchmarkPlan{ID: "plan", Name: "plan", Version: "1", TaskID: "task", TaskVersion: "1", DatasetVersionID: "dsv", CandidateSolutionIDs: []string{"solution"}, Repetitions: 1, ExecutionPolicy: model.ExecutionPolicy{Version: model.ExecutionPolicyVersion}, DecisionPolicy: model.DecisionPolicy{Version: model.DecisionPolicyVersion}, ConfigurationHash: "plan-hash"}
	if _, err := repository.CreateBenchmarkPlan(ctx, plan); err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC()
	schedule := model.RegressionSchedule{ID: "schedule", PlanID: plan.ID, Enabled: true, Cadence: "daily", Timezone: "Asia/Shanghai", NextRunAt: now.Add(-time.Hour), IdempotencyWindowSeconds: 60}
	if _, err := repository.CreateRegressionSchedule(ctx, schedule); err != nil {
		t.Fatal(err)
	}
	service := Service{Repository: repository}
	if err := service.DispatchOnce(ctx); err == nil {
		t.Fatal("missing dataset unexpectedly dispatched")
	}
	retry, err := repository.GetRegressionSchedule(ctx, schedule.ID)
	if err != nil || retry.ClaimedBy != "" || !retry.NextRunAt.Equal(schedule.NextRunAt) {
		t.Fatalf("failure claim was not released: %+v %v", retry, err)
	}
	_, err = repository.CreateImportSession(ctx, model.ImportSession{ID: "import", DatasetID: "dataset"})
	if err != nil {
		t.Fatal(err)
	}
	_, err = repository.ConfirmImport(ctx, "import", model.DatasetVersion{ID: "dsv", DatasetID: "dataset"}, []model.Case{{ID: "case", DatasetVersionID: "dsv"}})
	if err != nil {
		t.Fatal(err)
	}
	_, err = repository.CreateCandidateSnapshot(ctx, model.CandidateSnapshot{ID: "snapshot", SolutionID: "solution", TaskID: "task", ContentHash: "snapshot-hash", EnvironmentHash: "env"})
	if err != nil {
		t.Fatal(err)
	}
	var wait sync.WaitGroup
	for index := 0; index < 8; index++ {
		wait.Go(func() {
			if err := service.DispatchOnce(ctx); err != nil {
				t.Error(err)
			}
		})
	}
	wait.Wait()
	executions, err := repository.ListPlanExecutions(ctx, plan.ID)
	if err != nil || len(executions) != 1 {
		t.Fatalf("duplicate executions: %+v %v", executions, err)
	}
	runs, err := repository.ListRuns(ctx)
	if err != nil || len(runs) != 1 {
		t.Fatalf("duplicate runs: %+v %v", runs, err)
	}
	updated, err := repository.GetRegressionSchedule(ctx, schedule.ID)
	if err != nil || !updated.NextRunAt.After(now) || updated.ClaimedBy != "" {
		t.Fatalf("schedule not advanced: %+v %v", updated, err)
	}
}
