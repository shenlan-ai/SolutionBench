package store

import (
	"context"
	"encoding/json"

	"gorm.io/gorm"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func insertMetricResults(tx *gorm.DB, items []model.MetricResult) error {
	for start := 0; start < len(items); start += 500 {
		batch := items[start:min(start+500, len(items))]
		data, err := json.Marshal(batch)
		if err != nil {
			return err
		}
		if err := tx.Exec(`INSERT INTO metric_results
   (id,run_id,case_result_id,metric_name,metric_version,scope,slice,direction,target,value,numerator,denominator,sample_count,input_result_version,created_at)
   SELECT id,run_id,case_result_id,metric_name,metric_version,scope,COALESCE(slice,'{}'::jsonb),direction,target,value,numerator,denominator,sample_count,input_result_version,created_at
   FROM jsonb_to_recordset(?::jsonb) AS x(id text,run_id text,case_result_id text,metric_name text,metric_version text,scope text,slice jsonb,direction text,target double precision,value double precision,numerator double precision,denominator double precision,sample_count integer,input_result_version text,created_at timestamptz)
   ON CONFLICT (id) DO UPDATE SET value=EXCLUDED.value,numerator=EXCLUDED.numerator,denominator=EXCLUDED.denominator,sample_count=EXCLUDED.sample_count,created_at=EXCLUDED.created_at`, string(data)).Error; err != nil {
			return err
		}
	}
	return nil
}

func (repository *PostgresRepository) PageCaseResults(ctx context.Context, query PageQuery) (Page[model.CaseResult], error) {
	return sqlPage[model.CaseResult](ctx, repository.db, query, "case_results", "id", false, func(item model.CaseResult) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} })
}
func (repository *MemoryRepository) PageCaseResults(ctx context.Context, query PageQuery) (Page[model.CaseResult], error) {
	items, err := repository.ListCaseResults(ctx, query.ParentID)
	if err != nil {
		return Page[model.CaseResult]{}, err
	}
	filtered := make([]model.CaseResult, 0, len(items))
	for _, item := range items {
		if query.Status != "" && item.Status != query.Status {
			continue
		}
		if len(query.CaseIDs) > 0 {
			found := false
			for _, id := range query.CaseIDs {
				if item.CaseID == id {
					found = true
				}
			}
			if !found {
				continue
			}
		}
		filtered = append(filtered, item)
	}
	return memoryPage(filtered, query, "case_results", false, func(item model.CaseResult) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} }, func(item model.CaseResult) string { return item.ID })
}

func (repository *PostgresRepository) PageMetricResults(ctx context.Context, query PageQuery) (Page[model.MetricResult], error) {
	return sqlPage[model.MetricResult](ctx, repository.db, query, "metric_results", "metric_name", false, func(item model.MetricResult) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} })
}
func (repository *MemoryRepository) PageMetricResults(ctx context.Context, query PageQuery) (Page[model.MetricResult], error) {
	items, err := repository.ListMetricResults(ctx, query.ParentID)
	if err != nil {
		return Page[model.MetricResult]{}, err
	}
	filtered := make([]model.MetricResult, 0, len(items))
	for _, item := range items {
		if query.Scope != "" && item.Scope != query.Scope {
			continue
		}
		filtered = append(filtered, item)
	}
	return memoryPage(filtered, query, "metric_results", false, func(item model.MetricResult) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} }, func(item model.MetricResult) string { return item.MetricName })
}

func (repository *PostgresRepository) PageReviewItems(ctx context.Context, query PageQuery) (Page[model.ReviewItem], error) {
	return sqlPage[model.ReviewItem](ctx, repository.db, query, "review_items", "external_id", false, func(item model.ReviewItem) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} })
}
func (repository *MemoryRepository) PageReviewItems(ctx context.Context, query PageQuery) (Page[model.ReviewItem], error) {
	items, err := repository.ListReviewItems(ctx, query.ParentID)
	if err != nil {
		return Page[model.ReviewItem]{}, err
	}
	return memoryPage(items, query, "review_items", false, func(item model.ReviewItem) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} }, func(item model.ReviewItem) string { return item.ExternalID })
}

func (repository *PostgresRepository) PageReviewSessions(ctx context.Context, query PageQuery) (Page[model.ReviewSession], error) {
	return sqlPage[model.ReviewSession](ctx, repository.db, query, "review_sessions", "name", false, func(item model.ReviewSession) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} })
}
func (repository *MemoryRepository) PageReviewSessions(ctx context.Context, query PageQuery) (Page[model.ReviewSession], error) {
	items, err := repository.ListReviewSessions(ctx, query.ParentID)
	if err != nil {
		return Page[model.ReviewSession]{}, err
	}
	return memoryPage(items, query, "review_sessions", false, func(item model.ReviewSession) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} }, func(item model.ReviewSession) string { return item.Name })
}

func (repository *PostgresRepository) PagePlans(ctx context.Context, query PageQuery) (Page[model.BenchmarkPlan], error) {
	return sqlPage[model.BenchmarkPlan](ctx, repository.db, query, "benchmark_plans", "name", false, func(item model.BenchmarkPlan) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} })
}
func (repository *MemoryRepository) PagePlans(ctx context.Context, query PageQuery) (Page[model.BenchmarkPlan], error) {
	items, err := repository.ListBenchmarkPlans(ctx)
	if err != nil {
		return Page[model.BenchmarkPlan]{}, err
	}
	return memoryPage(items, query, "benchmark_plans", false, func(item model.BenchmarkPlan) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} }, func(item model.BenchmarkPlan) string { return item.Name })
}

func (repository *PostgresRepository) PageDatasetVersions(ctx context.Context, query PageQuery) (Page[model.DatasetVersion], error) {
	return sqlPage[model.DatasetVersion](ctx, repository.db, query, "dataset_versions", "version", false, func(item model.DatasetVersion) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} })
}
func (repository *MemoryRepository) PageDatasetVersions(ctx context.Context, query PageQuery) (Page[model.DatasetVersion], error) {
	items, err := repository.ListDatasetVersions(ctx, query.ParentID)
	if err != nil {
		return Page[model.DatasetVersion]{}, err
	}
	return memoryPage(items, query, "dataset_versions", false, func(item model.DatasetVersion) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} }, func(item model.DatasetVersion) string { return item.ID })
}

func (repository *PostgresRepository) GetCase(ctx context.Context, id string) (model.Case, error) {
	var item model.Case
	err := repository.db.WithContext(ctx).First(&item, "id = ?", id).Error
	return item, translateError(err)
}
func (repository *MemoryRepository) GetCase(_ context.Context, id string) (model.Case, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	for _, items := range repository.cases {
		for _, item := range items {
			if item.ID == id {
				return item, nil
			}
		}
	}
	return model.Case{}, ErrNotFound
}
func (repository *PostgresRepository) SaveMetricResults(ctx context.Context, items []model.MetricResult) error {
	return repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error { return insertMetricResults(tx, items) })
}
func (repository *MemoryRepository) SaveMetricResults(ctx context.Context, items []model.MetricResult) error {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	for _, item := range items {
		existing := repository.metrics[item.RunID]
		replaced := false
		for i := range existing {
			if existing[i].ID == item.ID {
				existing[i] = item
				replaced = true
				break
			}
		}
		if !replaced {
			existing = append(existing, item)
		}
		repository.metrics[item.RunID] = existing
	}
	return ctx.Err()
}
