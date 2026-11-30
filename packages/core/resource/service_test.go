package resource_test

import (
	"context"
	"errors"
	"reflect"
	"sync"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/plans"
	"github.com/shenlan-ai/SolutionBench/packages/core/process"
	"github.com/shenlan-ai/SolutionBench/packages/core/resource"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

func fixture(t *testing.T) (*store.MemoryRepository, resource.Service, model.BenchmarkPlan, model.Run) {
	t.Helper()
	ctx := context.Background()
	repository := store.NewMemoryRepository()
	now := time.Unix(1700000000, 0).UTC()
	must := func(err error) {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
	}
	_, err := repository.CreateTask(ctx, model.Task{ID: "task", Name: "Task", Version: "1"})
	must(err)
	_, err = repository.CreateDataset(ctx, model.Dataset{ID: "data", Name: "Dataset"})
	must(err)
	_, err = repository.CreateImportSession(ctx, model.ImportSession{ID: "import", DatasetID: "data"})
	must(err)
	_, err = repository.ConfirmImport(ctx, "import", model.DatasetVersion{ID: "v1", DatasetID: "data", Version: 1}, []model.Case{{ID: "case", DatasetVersionID: "v1"}})
	must(err)
	for _, version := range []string{"1", "2"} {
		_, err = repository.CreateSolution(ctx, model.Solution{ID: "sol" + version, Name: "Solution", Version: "1", TaskID: "task", SolutionTemplateID: "openai-compatible-chat", SolutionTemplateVer: version})
		must(err)
	}
	plan := model.BenchmarkPlan{ID: "plan1", Name: "Plan one", Version: "1", TaskID: "task", DatasetVersionID: "v1", CandidateSolutionIDs: []string{"sol1"},
		EvaluationBindings: []model.EvaluationBinding{{TemplateID: "classification-evaluation", TemplateVersion: "1"}}, CreatedAt: now}
	_, err = repository.CreateBenchmarkPlan(ctx, plan)
	must(err)
	other := plan
	other.ID, other.Name, other.CandidateSolutionIDs = "plan2", "Plan two", []string{"sol2"}
	other.EvaluationBindings = []model.EvaluationBinding{{TemplateID: "classification-evaluation", TemplateVersion: "2"}}
	_, err = repository.CreateBenchmarkPlan(ctx, other)
	must(err)
	run := model.Run{ID: "run", TaskID: "task", DatasetVersionID: "v1", SolutionID: "sol1", PlanID: "plan1", Status: model.RunSucceeded, IdempotencyKey: "run-key", ConfigurationHash: "sha256:resource", CreatedAt: now}
	_, err = repository.CreateRun(ctx, run, model.RunEvent{}, model.OutboxMessage{})
	must(err)
	return repository, resource.Service{Repository: repository, BuiltinSolutions: process.BuiltinSolutionTemplates(), BuiltinEvaluations: process.BuiltinEvaluationTemplates()}, plan, run
}

func TestDeletionKindsPreserveHistoryAndBlockExecution(t *testing.T) {
	for _, ref := range []model.ResourceRef{{Kind: "datasets", ID: "data"}, {Kind: "tasks", ID: "task"}, {Kind: "solutions", ID: "sol1"}, {Kind: "plans", ID: "plan1"}, {Kind: "solution-templates", ID: "openai-compatible-chat", Version: "1"}, {Kind: "evaluation-templates", ID: "classification-evaluation", Version: "1"}} {
		t.Run(ref.Kind, func(t *testing.T) {
			repository, service, plan, run := fixture(t)
			ctx := context.Background()
			beforePlan, _ := repository.GetBenchmarkPlan(ctx, plan.ID)
			beforeRun, _ := repository.GetRun(ctx, run.ID)
			beforeCases, _ := repository.ListCases(ctx, "v1")
			preview, err := service.Preview(ctx, ref)
			if err != nil {
				t.Fatal(err)
			}
			expected := 1
			if ref.Kind == "datasets" || ref.Kind == "tasks" {
				expected = 2
			}
			if preview.AffectedPlanCount != expected || preview.HistoricalRunCount != 1 || preview.ActiveRunCount != 0 {
				t.Fatalf("unexpected preview: %+v", preview)
			}
			request := model.ResourceDeletionRequest{Resource: ref, Fingerprint: preview.Fingerprint, Confirmed: true}
			first, err := service.Apply(ctx, request, "web", "test", time.Now().UTC())
			if err != nil {
				t.Fatal(err)
			}
			second, err := service.Apply(ctx, request, "web", "retry", time.Now().UTC())
			if err != nil || !reflect.DeepEqual(first, second) {
				t.Fatalf("retry=%+v err=%v", second, err)
			}
			audits, _ := repository.ListAudit(ctx, model.AuditQuery{Operation: "resource.delete"})
			if len(audits) != 1 {
				t.Fatalf("audit count=%d", len(audits))
			}
			afterPlan, _ := repository.GetBenchmarkPlan(ctx, plan.ID)
			afterRun, _ := repository.GetRun(ctx, run.ID)
			afterCases, _ := repository.ListCases(ctx, "v1")
			if !reflect.DeepEqual(beforePlan, afterPlan) || !reflect.DeepEqual(beforeRun, afterRun) || !reflect.DeepEqual(beforeCases, afterCases) {
				t.Fatal("historical data changed")
			}
			availability, err := resource.Availability(ctx, repository, plan)
			if err != nil || availability.Executable || len(availability.Blockers) != 1 {
				t.Fatalf("availability=%+v err=%v", availability, err)
			}
			if _, err = (plans.Service{Repository: repository}).Execute(ctx, plan.ID, "new", "test"); !errors.Is(err, resource.ErrDeleted) {
				t.Fatalf("execute=%v", err)
			}
			if _, err = resource.GuardRepository(repository).CreateRun(ctx, model.Run{ID: "new", TaskID: "task", DatasetVersionID: "v1", SolutionID: "sol1", PlanID: plan.ID}, model.RunEvent{}, model.OutboxMessage{}); !errors.Is(err, resource.ErrDeleted) {
				t.Fatalf("direct run=%v", err)
			}
			if _, err = resource.GuardRepository(repository).CreateRegressionSchedule(ctx, model.RegressionSchedule{ID: "new-schedule", PlanID: plan.ID, Enabled: true}); !errors.Is(err, resource.ErrDeleted) {
				t.Fatalf("new schedule=%v", err)
			}
			if ref.Kind == "solution-templates" || ref.Kind == "evaluation-templates" {
				other, _ := repository.GetBenchmarkPlan(ctx, "plan2")
				availability, err = resource.Availability(ctx, repository, other)
				if err != nil || !availability.Executable {
					t.Fatalf("other revision blocked: %+v err=%v", availability, err)
				}
			}
		})
	}
}

func TestDeletionRequiresFreshConfirmation(t *testing.T) {
	repository, service, plan, _ := fixture(t)
	ctx := context.Background()
	ref := model.ResourceRef{Kind: "solutions", ID: "sol1"}
	preview, err := service.Preview(ctx, ref)
	if err != nil {
		t.Fatal(err)
	}
	if _, err = service.Apply(ctx, model.ResourceDeletionRequest{Resource: ref, Fingerprint: preview.Fingerprint}, "web", "test", time.Now()); !errors.Is(err, resource.ErrConfirmationRequired) {
		t.Fatal(err)
	}
	plan.ID, plan.Name = "late-plan", "Late plan"
	if _, err = resource.GuardRepository(repository).CreateBenchmarkPlan(ctx, plan); err != nil {
		t.Fatal(err)
	}
	if _, err = service.Apply(ctx, model.ResourceDeletionRequest{Resource: ref, Fingerprint: preview.Fingerprint, Confirmed: true}, "web", "test", time.Now()); !errors.Is(err, resource.ErrStalePreview) {
		t.Fatal(err)
	}
	deletions, _ := repository.ListResourceDeletions(ctx)
	if len(deletions) != 0 {
		t.Fatal("stale preview changed state")
	}
}

func TestDeletionConcurrentNewPlanIsSerialized(t *testing.T) {
	for iteration := 0; iteration < 20; iteration++ {
		repository, service, plan, _ := fixture(t)
		ctx := context.Background()
		ref := model.ResourceRef{Kind: "solutions", ID: "sol1"}
		preview, err := service.Preview(ctx, ref)
		if err != nil {
			t.Fatal(err)
		}
		plan.ID, plan.Name = "racing", "Racing"
		var deletionErr, creationErr error
		var group sync.WaitGroup
		group.Add(2)
		go func() {
			defer group.Done()
			_, deletionErr = service.Apply(ctx, model.ResourceDeletionRequest{Resource: ref, Fingerprint: preview.Fingerprint, Confirmed: true}, "web", "race", time.Now())
		}()
		go func() {
			defer group.Done()
			_, creationErr = resource.GuardRepository(repository).CreateBenchmarkPlan(ctx, plan)
		}()
		group.Wait()
		if deletionErr == nil {
			if !errors.Is(creationErr, resource.ErrDeleted) {
				t.Fatalf("creation after deletion=%v", creationErr)
			}
		} else if !errors.Is(deletionErr, resource.ErrStalePreview) || creationErr != nil {
			t.Fatalf("deletion=%v creation=%v", deletionErr, creationErr)
		}
	}
}

func TestDeletedCatalogCountsAndNewReferences(t *testing.T) {
	repository, service, _, _ := fixture(t)
	ctx := context.Background()
	ref := model.ResourceRef{Kind: "datasets", ID: "data"}
	preview, err := service.Preview(ctx, ref)
	if err != nil {
		t.Fatal(err)
	}
	if _, err = service.Apply(ctx, model.ResourceDeletionRequest{Resource: ref, Fingerprint: preview.Fingerprint, Confirmed: true}, "web", "test", time.Now()); err != nil {
		t.Fatal(err)
	}
	page, err := repository.PageDatasets(ctx, store.PageQuery{})
	if err != nil || page.Total != 0 || len(page.Items) != 0 {
		t.Fatalf("page=%+v err=%v", page, err)
	}
	guarded := resource.GuardRepository(repository)
	if _, err = guarded.CreateImportSession(ctx, model.ImportSession{ID: "new-import", DatasetID: "data"}); !errors.Is(err, resource.ErrDeleted) {
		t.Fatal(err)
	}
	if _, err = guarded.ConfirmImport(ctx, "import", model.DatasetVersion{ID: "v2", DatasetID: "data", Version: 2}, nil); !errors.Is(err, resource.ErrDeleted) {
		t.Fatal(err)
	}
	if _, err = guarded.UpdateDatasetMetadata(ctx, "data", "new", ""); !errors.Is(err, resource.ErrDeleted) {
		t.Fatal(err)
	}
}

func TestUnusedBuiltinDeletionAndExactVersion(t *testing.T) {
	repository := store.NewMemoryRepository()
	ctx := context.Background()
	service := resource.Service{Repository: repository, BuiltinSolutions: process.BuiltinSolutionTemplates()}
	ref := model.ResourceRef{Kind: "solution-templates", ID: "openai-compatible-chat", Version: "1"}
	preview, err := service.Preview(ctx, ref)
	if err != nil || preview.AffectedPlanCount != 0 {
		t.Fatalf("%+v %v", preview, err)
	}
	if _, err = service.Apply(ctx, model.ResourceDeletionRequest{Resource: ref, Fingerprint: preview.Fingerprint, Confirmed: true}, "web", "test", time.Now()); err != nil {
		t.Fatal(err)
	}
	items, err := resource.FilterSolutionTemplates(ctx, repository, process.BuiltinSolutionTemplates())
	if err != nil {
		t.Fatal(err)
	}
	foundV2 := false
	for _, item := range items {
		if item.ID == ref.ID {
			if item.Version == "1" {
				t.Fatal("deleted builtin reappeared")
			}
			if item.Version == "2" {
				foundV2 = true
			}
		}
	}
	if !foundV2 {
		t.Fatal("other builtin version removed")
	}
	if _, err = service.Preview(ctx, model.ResourceRef{Kind: ref.Kind, ID: ref.ID}); err == nil {
		t.Fatal("versionless deletion allowed")
	}
	if _, err = resource.GuardRepository(repository).CreateSolution(ctx, model.Solution{ID: "new", SolutionTemplateID: ref.ID, SolutionTemplateVer: "1"}); !errors.Is(err, resource.ErrDeleted) {
		t.Fatal(err)
	}
}

func TestSnapshotOnlyReferencesAreIncluded(t *testing.T) {
	repository, service, plan, _ := fixture(t)
	ctx := context.Background()
	plan.ID, plan.Name = "snapshot-only", "Frozen snapshot plan"
	plan.TaskID, plan.DatasetVersionID, plan.CandidateSolutionIDs, plan.EvaluationBindings = "", "", nil, nil
	plan.PlanSnapshot.Task.ID = "task"
	plan.PlanSnapshot.DatasetVersionID = "v1"
	plan.PlanSnapshot.Solutions = []model.SolutionRevisionRef{{SolutionID: "sol1", Version: "1"}}
	plan.PlanSnapshot.Evaluations = []model.ResolvedEvaluationBinding{{TemplateID: "classification-evaluation", TemplateVersion: "1"}}
	if _, err := repository.CreateBenchmarkPlan(ctx, plan); err != nil {
		t.Fatal(err)
	}
	for _, ref := range []model.ResourceRef{{Kind: "datasets", ID: "data"}, {Kind: "tasks", ID: "task"}, {Kind: "solutions", ID: "sol1"}, {Kind: "solution-templates", ID: "openai-compatible-chat", Version: "1"}, {Kind: "evaluation-templates", ID: "classification-evaluation", Version: "1"}} {
		preview, err := service.Preview(ctx, ref)
		if err != nil {
			t.Fatal(err)
		}
		found := false
		for _, affected := range preview.AffectedPlans {
			if affected.ID == plan.ID {
				found = true
			}
		}
		if !found {
			t.Fatalf("snapshot-only reference omitted: %+v", ref)
		}
	}
}
