package store

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"sort"
	"strings"
	"time"

	"gorm.io/gorm"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

var ErrInvalidPage = errors.New("invalid pagination cursor")

type PageQuery struct {
	Cursor    string
	Limit     int
	Search    string
	ParentID  string
	Status    string
	Scope     string
	CaseIDs   []string
	SkipTotal bool
}
type Page[T any] struct {
	Items      []T    `json:"items"`
	NextCursor string `json:"next_cursor,omitempty"`
	Total      int64  `json:"total"`
}
type pagePosition struct {
	Resource string
	Parent   string
	Time     time.Time
	Ordinal  int
	ID       string
	Filter   string
}
type ResourcePager interface {
	PageTasks(context.Context, PageQuery) (Page[model.Task], error)
	PageDatasets(context.Context, PageQuery) (Page[model.Dataset], error)
	PageSolutions(context.Context, PageQuery) (Page[model.Solution], error)
	PageRuns(context.Context, PageQuery) (Page[model.Run], error)
	PageArtifacts(context.Context, PageQuery) (Page[model.Artifact], error)
	PageCases(context.Context, PageQuery) (Page[model.Case], error)
	PageCaseResults(context.Context, PageQuery) (Page[model.CaseResult], error)
	PageMetricResults(context.Context, PageQuery) (Page[model.MetricResult], error)
	PageReviewItems(context.Context, PageQuery) (Page[model.ReviewItem], error)
	PageReviewSessions(context.Context, PageQuery) (Page[model.ReviewSession], error)
	PagePlans(context.Context, PageQuery) (Page[model.BenchmarkPlan], error)
	PageDatasetVersions(context.Context, PageQuery) (Page[model.DatasetVersion], error)
}

func parsePage(query PageQuery, resource string) (pagePosition, error) {
	var position pagePosition
	if query.Cursor == "" {
		return position, nil
	}
	data, err := base64.RawURLEncoding.DecodeString(query.Cursor)
	if err != nil {
		return position, ErrInvalidPage
	}
	if err := json.Unmarshal(data, &position); err != nil || position.Resource != resource || position.Parent != query.ParentID || position.Filter != pageFilter(query) || position.ID == "" {
		return position, ErrInvalidPage
	}
	return position, nil
}
func pageLimit(query PageQuery) int {
	if query.Limit <= 0 {
		return 50
	}
	return min(query.Limit, 500)
}
func encodePage(position pagePosition) string {
	data, _ := json.Marshal(position)
	return base64.RawURLEncoding.EncodeToString(data)
}
func sqlPage[T any](ctx context.Context, database *gorm.DB, query PageQuery, table, searchColumn string, descending bool, key func(T) pagePosition) (Page[T], error) {
	result := Page[T]{Items: []T{}}
	position, err := parsePage(query, table)
	if err != nil {
		return result, err
	}
	base := database.WithContext(ctx).Table(table)
	switch table {
	case "tasks", "datasets", "solutions":
		base = activeResourceQuery(base, table, table, false)
	case "benchmark_plans":
		base = activeResourceQuery(base, "plans", table, false)
	}
	if query.ParentID != "" {
		parentColumn := "dataset_version_id"
		switch table {
		case "case_results", "metric_results", "review_sessions":
			parentColumn = "run_id"
		case "review_items":
			parentColumn = "session_id"
		case "dataset_versions":
			parentColumn = "dataset_id"
		}
		base = base.Where(parentColumn+" = ?", query.ParentID)
	}
	if query.Status != "" {
		base = base.Where("status = ?", query.Status)
	}
	if query.Scope != "" {
		base = base.Where("scope = ?", query.Scope)
	}
	if len(query.CaseIDs) > 0 {
		base = base.Where("case_id IN ?", query.CaseIDs)
	}
	if query.Search != "" {
		base = base.Where(searchColumn+" ILIKE ?", "%"+query.Search+"%")
	}
	if err := func() error {
		if query.SkipTotal {
			return nil
		}
		return base.Session(&gorm.Session{}).Count(&result.Total).Error
	}(); err != nil {
		return result, translateError(err)
	}
	column, direction, operator := "created_at", "ASC", ">"
	if table == "cases" {
		column = "ordinal"
	}
	if descending {
		direction, operator = "DESC", "<"
	}
	page := base.Session(&gorm.Session{})
	if position.ID != "" {
		value := any(position.Time)
		if table == "cases" {
			value = position.Ordinal
		}
		page = page.Where(fmt.Sprintf("(%s, id) %s (?, ?)", column, operator), value, position.ID)
	}
	limit := pageLimit(query)
	if err := page.Order(column + " " + direction).Order("id " + direction).Limit(limit + 1).Find(&result.Items).Error; err != nil {
		return result, translateError(err)
	}
	if len(result.Items) > limit {
		result.Items = result.Items[:limit]
		next := key(result.Items[limit-1])
		next.Resource, next.Parent, next.Filter = table, query.ParentID, pageFilter(query)
		result.NextCursor = encodePage(next)
	}
	return result, nil
}
func memoryPage[T any](items []T, query PageQuery, resource string, descending bool, key func(T) pagePosition, search func(T) string, predicates ...func(T) bool) (Page[T], error) {
	result := Page[T]{Items: []T{}}
	position, err := parsePage(query, resource)
	if err != nil {
		return result, err
	}
	filtered := make([]T, 0, len(items))
	for _, item := range items {
		if query.Search != "" && !strings.Contains(strings.ToLower(search(item)), strings.ToLower(query.Search)) {
			continue
		}
		matches := true
		for _, predicate := range predicates {
			if !predicate(item) {
				matches = false
				break
			}
		}
		if matches {
			filtered = append(filtered, item)
		}
	}
	if !query.SkipTotal {
		result.Total = int64(len(filtered))
	}
	compare := func(left, right pagePosition) int {
		if resource == "cases" {
			if left.Ordinal < right.Ordinal {
				return -1
			}
			if left.Ordinal > right.Ordinal {
				return 1
			}
		} else {
			if left.Time.Before(right.Time) {
				return -1
			}
			if left.Time.After(right.Time) {
				return 1
			}
		}
		return strings.Compare(left.ID, right.ID)
	}
	sort.Slice(filtered, func(i, j int) bool {
		order := compare(key(filtered[i]), key(filtered[j]))
		if descending {
			return order > 0
		}
		return order < 0
	})
	for _, item := range filtered {
		if position.ID != "" {
			order := compare(key(item), position)
			if (!descending && order <= 0) || (descending && order >= 0) {
				continue
			}
		}
		result.Items = append(result.Items, item)
		if len(result.Items) > pageLimit(query) {
			break
		}
	}
	if len(result.Items) > pageLimit(query) {
		result.Items = result.Items[:pageLimit(query)]
		next := key(result.Items[len(result.Items)-1])
		next.Resource, next.Parent, next.Filter = resource, query.ParentID, pageFilter(query)
		result.NextCursor = encodePage(next)
	}
	return result, nil
}

func (repository *PostgresRepository) PageTasks(ctx context.Context, query PageQuery) (Page[model.Task], error) {
	return sqlPage[model.Task](ctx, repository.db, query, "tasks", "name", false, func(item model.Task) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} })
}
func (repository *MemoryRepository) PageTasks(ctx context.Context, query PageQuery) (Page[model.Task], error) {
	items, err := repository.ListTasks(ctx)
	if err != nil {
		return Page[model.Task]{}, err
	}
	return memoryPage(items, query, "tasks", false, func(item model.Task) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} }, func(item model.Task) string { return item.Name })
}

func (repository *PostgresRepository) PageDatasets(ctx context.Context, query PageQuery) (Page[model.Dataset], error) {
	return sqlPage[model.Dataset](ctx, repository.db, query, "datasets", "name", false, func(item model.Dataset) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} })
}
func (repository *MemoryRepository) PageDatasets(ctx context.Context, query PageQuery) (Page[model.Dataset], error) {
	items, err := repository.ListDatasets(ctx)
	if err != nil {
		return Page[model.Dataset]{}, err
	}
	return memoryPage(items, query, "datasets", false, func(item model.Dataset) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} }, func(item model.Dataset) string { return item.Name })
}

func (repository *PostgresRepository) PageSolutions(ctx context.Context, query PageQuery) (Page[model.Solution], error) {
	return sqlPage[model.Solution](ctx, repository.db, query, "solutions", "name", false, func(item model.Solution) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} })
}
func (repository *MemoryRepository) PageSolutions(ctx context.Context, query PageQuery) (Page[model.Solution], error) {
	items, err := repository.ListSolutions(ctx)
	if err != nil {
		return Page[model.Solution]{}, err
	}
	return memoryPage(items, query, "solutions", false, func(item model.Solution) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} }, func(item model.Solution) string { return item.Name })
}

func (repository *PostgresRepository) PageRuns(ctx context.Context, query PageQuery) (Page[model.Run], error) {
	return sqlPage[model.Run](ctx, repository.db, query, "runs", "id", true, func(item model.Run) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} })
}
func (repository *MemoryRepository) PageRuns(ctx context.Context, query PageQuery) (Page[model.Run], error) {
	items, err := repository.ListRuns(ctx)
	if err != nil {
		return Page[model.Run]{}, err
	}
	return memoryPage(items, query, "runs", true, func(item model.Run) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} }, func(item model.Run) string { return item.ID }, func(item model.Run) bool { return query.Status == "" || string(item.Status) == query.Status })
}

func (repository *PostgresRepository) PageArtifacts(ctx context.Context, query PageQuery) (Page[model.Artifact], error) {
	return sqlPage[model.Artifact](ctx, repository.db, query, "artifacts", "object_key", false, func(item model.Artifact) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} })
}
func (repository *MemoryRepository) PageArtifacts(ctx context.Context, query PageQuery) (Page[model.Artifact], error) {
	items, err := repository.ListArtifacts(ctx)
	if err != nil {
		return Page[model.Artifact]{}, err
	}
	return memoryPage(items, query, "artifacts", false, func(item model.Artifact) pagePosition { return pagePosition{Time: item.CreatedAt, ID: item.ID} }, func(item model.Artifact) string { return item.ObjectKey })
}

func (repository *PostgresRepository) PageCases(ctx context.Context, query PageQuery) (Page[model.Case], error) {
	return sqlPage[model.Case](ctx, repository.db, query, "cases", "external_id", false, func(item model.Case) pagePosition { return pagePosition{Ordinal: item.Ordinal, ID: item.ID} })
}
func (repository *MemoryRepository) PageCases(ctx context.Context, query PageQuery) (Page[model.Case], error) {
	items, err := repository.ListCases(ctx, query.ParentID)
	if err != nil {
		return Page[model.Case]{}, err
	}
	return memoryPage(items, query, "cases", false, func(item model.Case) pagePosition { return pagePosition{Ordinal: item.Ordinal, ID: item.ID} }, func(item model.Case) string { return item.ExternalID })
}

func matchesPageCaseIDs(caseID string, caseIDs []string) bool {
	if len(caseIDs) == 0 {
		return true
	}
	for _, candidate := range caseIDs {
		if candidate == caseID {
			return true
		}
	}
	return false
}

func pageFilter(query PageQuery) string {
	if len(query.CaseIDs) == 0 {
		if query.Status == "" && query.Scope == "" && query.Search == "" {
			return ""
		}
		data, _ := json.Marshal([]string{query.Status, query.Scope, query.Search})
		return string(data)
	}
	caseIDs := append([]string(nil), query.CaseIDs...)
	sort.Strings(caseIDs)
	unique := caseIDs[:0]
	for _, caseID := range caseIDs {
		if len(unique) == 0 || unique[len(unique)-1] != caseID {
			unique = append(unique, caseID)
		}
	}
	data, _ := json.Marshal(struct {
		Status  string   `json:"status"`
		Scope   string   `json:"scope"`
		Search  string   `json:"search"`
		CaseIDs []string `json:"case_ids"`
	}{query.Status, query.Scope, query.Search, unique})
	return string(data)
}
