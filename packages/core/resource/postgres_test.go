package resource_test

import (
	"context"
	"errors"
	"os"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/process"
	"github.com/shenlan-ai/SolutionBench/packages/core/resource"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

func TestPostgresDeletionAtomicityPagingAndRestart(t *testing.T) {
	dsn := os.Getenv("SOLUTIONBENCH_TEST_DATABASE_URL")
	if dsn == "" {
		t.Skip("SOLUTIONBENCH_TEST_DATABASE_URL is not set")
	}
	ctx := context.Background()
	repository, err := store.OpenPostgres(ctx, dsn)
	if err != nil {
		t.Fatal(err)
	}
	db, err := repository.DB().DB()
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	suffix := time.Now().UTC().Format("20060102150405.000000000")
	dataset := model.Dataset{ID: "delete-" + suffix, Name: "delete-" + suffix, CreatedAt: time.Now().UTC(), UpdatedAt: time.Now().UTC()}
	if _, err = repository.CreateDataset(ctx, dataset); err != nil {
		t.Fatal(err)
	}
	service := resource.Service{Repository: repository, BuiltinSolutions: process.BuiltinSolutionTemplates(), BuiltinEvaluations: process.BuiltinEvaluationTemplates()}
	ref := model.ResourceRef{Kind: "datasets", ID: dataset.ID}
	preview, err := service.Preview(ctx, ref)
	if err != nil {
		t.Fatal(err)
	}
	request := model.ResourceDeletionRequest{Resource: ref, Fingerprint: preview.Fingerprint, Confirmed: true}
	// Force the audit insert to fail after the marker insert, without modifying any schema.
	badClient := string([]byte{'b', 0, 'd'})
	if _, err = service.Apply(ctx, request, badClient, "rollback", time.Now().UTC()); err == nil {
		t.Fatal("expected audit failure")
	}
	markers, err := repository.ListResourceDeletions(ctx)
	if err != nil {
		t.Fatal(err)
	}
	for _, marker := range markers {
		if marker.ResourceID == dataset.ID {
			t.Fatal("partial deletion committed")
		}
	}
	first, err := service.Apply(ctx, request, "web", "success", time.Now().UTC())
	if err != nil {
		t.Fatal(err)
	}
	second, err := service.Apply(ctx, request, "web", "retry", time.Now().UTC())
	if err != nil || !first.DeletedAt.Equal(second.DeletedAt) {
		t.Fatalf("retry=%+v err=%v", second, err)
	}
	audits, err := repository.ListAudit(ctx, model.AuditQuery{Operation: "resource.delete", ResourceID: dataset.ID})
	if err != nil || len(audits) != 1 {
		t.Fatalf("audits=%+v err=%v", audits, err)
	}
	page, err := repository.PageDatasets(ctx, store.PageQuery{Search: dataset.Name, Limit: 1})
	if err != nil || page.Total != 0 || len(page.Items) != 0 {
		t.Fatalf("page=%+v err=%v", page, err)
	}
	if _, err = repository.GetDataset(ctx, dataset.ID); err != nil {
		t.Fatal("historical configuration removed", err)
	}
	if _, err = resource.GuardRepository(repository).UpdateDatasetMetadata(ctx, dataset.ID, "resurrected", ""); !errors.Is(err, resource.ErrDeleted) {
		t.Fatalf("update=%v", err)
	}
	builtinRef := model.ResourceRef{Kind: "solution-templates", ID: "openai-compatible-chat", Version: "1"}
	items, _ := repository.ListResourceDeletions(ctx)
	already := false
	for _, item := range items {
		if item.Kind == builtinRef.Kind && item.ResourceID == builtinRef.ID && item.Version == builtinRef.Version {
			already = true
		}
	}
	if !already {
		builtinPreview, previewErr := service.Preview(ctx, builtinRef)
		if previewErr != nil {
			t.Fatal(previewErr)
		}
		_, err = service.Apply(ctx, model.ResourceDeletionRequest{Resource: builtinRef, Fingerprint: builtinPreview.Fingerprint, Confirmed: true}, "web", "builtin", time.Now().UTC())
		if err != nil {
			t.Fatal(err)
		}
	}
	reopened, err := store.OpenPostgres(ctx, dsn)
	if err != nil {
		t.Fatal(err)
	}
	connection, _ := reopened.DB().DB()
	defer connection.Close()
	active, err := resource.FilterSolutionTemplates(ctx, reopened, process.BuiltinSolutionTemplates())
	if err != nil {
		t.Fatal(err)
	}
	for _, item := range active {
		if item.ID == builtinRef.ID && item.Version == builtinRef.Version {
			t.Fatal("builtin restored after reopening repository")
		}
	}
}

func TestPostgresLifecycleSerializesPreviewAndWrites(t *testing.T) {
	dsn := os.Getenv("SOLUTIONBENCH_TEST_DATABASE_URL")
	if dsn == "" {
		t.Skip("SOLUTIONBENCH_TEST_DATABASE_URL is not set")
	}
	ctx := context.Background()
	repository, err := store.OpenPostgres(ctx, dsn)
	if err != nil {
		t.Fatal(err)
	}
	connection, err := repository.DB().DB()
	if err != nil {
		t.Fatal(err)
	}
	defer connection.Close()
	id := "delete-lock-" + time.Now().UTC().Format("20060102150405.000000000")
	_, err = repository.CreateDataset(ctx, model.Dataset{ID: id, Name: id, CreatedAt: time.Now().UTC(), UpdatedAt: time.Now().UTC()})
	if err != nil {
		t.Fatal(err)
	}
	service := resource.Service{Repository: repository}
	ref := model.ResourceRef{Kind: "datasets", ID: id}
	preview, err := service.Preview(ctx, ref)
	if err != nil {
		t.Fatal(err)
	}
	locked, release := make(chan struct{}), make(chan struct{})
	written, applied := make(chan error, 1), make(chan error, 1)
	go func() {
		written <- repository.WithResourceLifecycle(ctx, func(current store.Repository) error {
			close(locked)
			<-release
			_, updateErr := current.UpdateDatasetMetadata(ctx, id, id+" updated", "")
			return updateErr
		})
	}()
	<-locked
	go func() {
		_, applyErr := service.Apply(ctx, model.ResourceDeletionRequest{Resource: ref, Fingerprint: preview.Fingerprint, Confirmed: true}, "test", "lock", time.Now().UTC())
		applied <- applyErr
	}()
	select {
	case err = <-applied:
		close(release)
		<-written
		t.Fatalf("deletion bypassed lifecycle lock: %v", err)
	case <-time.After(100 * time.Millisecond):
	}
	close(release)
	if err = <-written; err != nil {
		t.Fatal(err)
	}
	if err = <-applied; !errors.Is(err, resource.ErrStalePreview) {
		t.Fatalf("changed target accepted: %v", err)
	}
	items, err := repository.PageDatasets(ctx, store.PageQuery{Search: id})
	if err != nil || items.Total != 1 {
		t.Fatalf("target lost: %+v %v", items, err)
	}
}
