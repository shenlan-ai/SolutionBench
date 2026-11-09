package sdk

import (
	"context"
	"net/http"
	"net/url"
	"strconv"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

// Page preserves the Platform API cursor and total instead of silently returning one page.
type Page[T any] struct {
	Items      []T    `json:"items"`
	NextCursor string `json:"next_cursor,omitempty"`
	Total      int64  `json:"total"`
}

type PageOptions struct {
	Cursor string
	Limit  int
	Search string
	Status string
	Scope  string
}

func (options PageOptions) query() string {
	values := url.Values{}
	if options.Cursor != "" {
		values.Set("cursor", options.Cursor)
	}
	if options.Limit != 0 {
		values.Set("limit", strconv.Itoa(options.Limit))
	}
	if options.Search != "" {
		values.Set("q", options.Search)
	}
	if options.Status != "" {
		values.Set("status", options.Status)
	}
	if options.Scope != "" {
		values.Set("scope", options.Scope)
	}
	if len(values) == 0 {
		return ""
	}
	return "?" + values.Encode()
}

func readResource[T any](ctx context.Context, client *Client, path string) (T, error) {
	var result T
	err := client.do(ctx, http.MethodGet, path, nil, "", &result)
	return result, err
}

func readPage[T any](ctx context.Context, client *Client, path string, options PageOptions) (Page[T], error) {
	return readResource[Page[T]](ctx, client, path+options.query())
}

func (client *Client) GetTask(ctx context.Context, id string) (model.Task, error) {
	return readResource[model.Task](ctx, client, "/api/v1/tasks/"+url.PathEscape(id))
}

func (client *Client) GetDataset(ctx context.Context, id string) (model.Dataset, error) {
	return readResource[model.Dataset](ctx, client, "/api/v1/datasets/"+url.PathEscape(id))
}

func (client *Client) GetDatasetVersion(ctx context.Context, id string) (model.DatasetVersion, error) {
	return readResource[model.DatasetVersion](ctx, client, "/api/v1/dataset-versions/"+url.PathEscape(id))
}

func (client *Client) GetSolution(ctx context.Context, id string) (model.Solution, error) {
	return readResource[model.Solution](ctx, client, "/api/v1/solutions/"+url.PathEscape(id))
}

func (client *Client) GetImportSession(ctx context.Context, id string) (model.ImportSession, error) {
	return readResource[model.ImportSession](ctx, client, "/api/v1/import-sessions/"+url.PathEscape(id))
}

func (client *Client) ListTasksPage(ctx context.Context, options PageOptions) (Page[model.Task], error) {
	return readPage[model.Task](ctx, client, "/api/v1/tasks", options)
}

func (client *Client) ListDatasetsPage(ctx context.Context, options PageOptions) (Page[model.Dataset], error) {
	return readPage[model.Dataset](ctx, client, "/api/v1/datasets", options)
}

func (client *Client) ListSolutionsPage(ctx context.Context, options PageOptions) (Page[model.Solution], error) {
	return readPage[model.Solution](ctx, client, "/api/v1/solutions", options)
}

func (client *Client) ListDatasetVersionsPage(ctx context.Context, id string, options PageOptions) (Page[model.DatasetVersion], error) {
	return readPage[model.DatasetVersion](ctx, client, "/api/v1/datasets/"+url.PathEscape(id)+"/versions", options)
}

func (client *Client) ListDatasetCasesPage(ctx context.Context, id string, options PageOptions) (Page[model.Case], error) {
	return readPage[model.Case](ctx, client, "/api/v1/dataset-versions/"+url.PathEscape(id)+"/cases", options)
}

func (client *Client) ListRunResultsPage(ctx context.Context, id string, options PageOptions) (Page[model.CaseResult], error) {
	return readPage[model.CaseResult](ctx, client, "/api/v1/runs/"+url.PathEscape(id)+"/results", options)
}

func (client *Client) ListReviewItemsPage(ctx context.Context, runID, reviewID string, options PageOptions) (Page[model.ReviewItem], error) {
	return readPage[model.ReviewItem](ctx, client, "/api/v1/runs/"+url.PathEscape(runID)+"/reviews/"+url.PathEscape(reviewID)+"/items", options)
}

func (client *Client) ListBenchmarkPlansPage(ctx context.Context, options PageOptions) (Page[model.BenchmarkPlan], error) {
	return readPage[model.BenchmarkPlan](ctx, client, "/api/v1/plans", options)
}

func (client *Client) GetArtifact(ctx context.Context, id string) (model.Artifact, error) {
	return readResource[model.Artifact](ctx, client, "/api/v1/artifacts/"+url.PathEscape(id))
}
