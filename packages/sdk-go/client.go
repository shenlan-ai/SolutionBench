package sdk

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/sdk-go/generated"
)

type Client struct {
	BaseURL       string
	HTTPClient    *http.Client
	ClientType    string
	CorrelationID string
	APIToken      string
}

type APIError struct {
	StatusCode    int
	Code          string
	Message       string
	CorrelationID string
	Details       []map[string]any
}

func (err *APIError) Error() string {
	return fmt.Sprintf("SolutionBench API %s: %s (HTTP %d)", err.Code, err.Message, err.StatusCode)
}

func New(baseURL string) *Client {
	return &Client{
		BaseURL:    strings.TrimRight(baseURL, "/"),
		HTTPClient: &http.Client{Timeout: 60 * time.Second},
		ClientType: "go-sdk",
	}
}

func (client *Client) Health(ctx context.Context) (map[string]any, error) {
	var response map[string]any
	err := client.do(ctx, http.MethodGet, "/healthz", nil, "", &response)
	return response, err
}

func (client *Client) CreateTask(ctx context.Context, request any) (model.Task, error) {
	var task model.Task
	err := client.do(ctx, http.MethodPost, "/api/v1/tasks", request, "", &task)
	return task, err
}

func (client *Client) CreateDataset(ctx context.Context, request any) (model.Dataset, error) {
	var dataset model.Dataset
	err := client.do(ctx, http.MethodPost, "/api/v1/datasets", request, "", &dataset)
	return dataset, err
}

func (client *Client) UpdateDatasetMetadata(ctx context.Context, id string, request any) (model.Dataset, error) {
	var dataset model.Dataset
	err := client.do(ctx, http.MethodPut, "/api/v1/datasets/"+url.PathEscape(id), request, "", &dataset)
	return dataset, err
}

type ImportRequest struct {
	ArtifactID      string
	UploadID        string
	Format          string
	IDField         string
	LabelField      string
	ReferenceFields []string
	SensitiveFields []string
	RetentionDays   int
	Filename        string
	Reader          io.Reader
}

func (client *Client) ImportDataset(
	ctx context.Context,
	datasetID string,
	request ImportRequest,
) (model.ImportSession, error) {
	var body bytes.Buffer
	writer := multipart.NewWriter(&body)
	if err := writer.WriteField("format", request.Format); err != nil {
		return model.ImportSession{}, err
	}
	if request.ArtifactID != "" {
		if err := writer.WriteField("artifact_id", request.ArtifactID); err != nil {
			return model.ImportSession{}, err
		}
	}
	if request.UploadID != "" {
		if err := writer.WriteField("upload_id", request.UploadID); err != nil {
			return model.ImportSession{}, err
		}
	}
	if request.IDField != "" {
		if err := writer.WriteField("id_field", request.IDField); err != nil {
			return model.ImportSession{}, err
		}
	}
	if request.LabelField != "" {
		if err := writer.WriteField("label_field", request.LabelField); err != nil {
			return model.ImportSession{}, err
		}
	}
	if len(request.ReferenceFields) > 0 {
		if err := writer.WriteField("reference_fields", strings.Join(request.ReferenceFields, ",")); err != nil {
			return model.ImportSession{}, err
		}
	}
	if len(request.SensitiveFields) > 0 {
		if err := writer.WriteField("sensitive_fields", strings.Join(request.SensitiveFields, ",")); err != nil {
			return model.ImportSession{}, err
		}
	}
	if request.RetentionDays > 0 {
		if err := writer.WriteField("retention_days", strconv.Itoa(request.RetentionDays)); err != nil {
			return model.ImportSession{}, err
		}
	}
	filename := request.Filename
	if filename == "" {
		filename = "dataset." + request.Format
	}
	if request.Reader != nil {
		part, err := writer.CreateFormFile("file", filename)
		if err != nil {
			return model.ImportSession{}, err
		}
		if _, err := io.Copy(part, request.Reader); err != nil {
			return model.ImportSession{}, err
		}
	}
	if err := writer.Close(); err != nil {
		return model.ImportSession{}, err
	}

	httpRequest, err := client.newRequest(
		ctx,
		http.MethodPost,
		"/api/v1/datasets/"+url.PathEscape(datasetID)+"/imports",
		&body,
		"",
	)
	if err != nil {
		return model.ImportSession{}, err
	}
	httpRequest.Header.Set("Content-Type", writer.FormDataContentType())
	var session model.ImportSession
	if err := client.execute(httpRequest, &session); err != nil {
		return model.ImportSession{}, err
	}
	return session, nil
}

func (client *Client) ConfirmImport(
	ctx context.Context,
	importID string,
	request any,
) (model.DatasetVersion, error) {
	var version model.DatasetVersion
	err := client.do(
		ctx,
		http.MethodPost,
		"/api/v1/import-sessions/"+url.PathEscape(importID)+"/confirm",
		request,
		"",
		&version,
	)
	return version, err
}

func (client *Client) DatasetVersionDiff(
	ctx context.Context,
	versionID string,
	against string,
) (map[string]any, error) {
	var result map[string]any
	err := client.do(
		ctx,
		http.MethodGet,
		"/api/v1/dataset-versions/"+url.PathEscape(versionID)+"/diff?against="+url.QueryEscape(against),
		nil,
		"",
		&result,
	)
	return result, err
}

func (client *Client) DatasetVersionQuality(
	ctx context.Context,
	versionID string,
	trainingVersionID string,
) (map[string]any, error) {
	path := "/api/v1/dataset-versions/" + url.PathEscape(versionID) + "/quality"
	if trainingVersionID != "" {
		path += "?training_version=" + url.QueryEscape(trainingVersionID)
	}
	var result map[string]any
	err := client.do(ctx, http.MethodGet, path, nil, "", &result)
	return result, err
}

func (client *Client) CreateSolution(
	ctx context.Context,
	manifest model.SolutionManifest,
) (model.Solution, error) {
	var solution model.Solution
	err := client.do(ctx, http.MethodPost, "/api/v1/solutions", manifest, "", &solution)
	return solution, err
}

func (client *Client) CreateSolutionFromTemplate(
	ctx context.Context,
	templateID string,
	templateVersion string,
	taskID string,
	taskVersion string,
	parameters map[string]any,
) (model.Solution, error) {
	var solution model.Solution
	err := client.do(ctx, http.MethodPost, "/api/v1/solutions", map[string]any{
		"template_id":      templateID,
		"template_version": templateVersion,
		"task_id":          taskID,
		"task_version":     taskVersion,
		"parameters":       parameters,
	}, "", &solution)
	return solution, err
}

func (client *Client) ValidateSolution(
	ctx context.Context,
	solutionID string,
) (map[string]any, error) {
	var result map[string]any
	err := client.do(
		ctx,
		http.MethodPost,
		"/api/v1/solutions/"+url.PathEscape(solutionID)+"/validate",
		map[string]any{},
		"",
		&result,
	)
	return result, err
}

func (client *Client) ProviderCatalog(_ context.Context) (map[string]any, error) {
	return nil, fmt.Errorf("provider is no longer a public SDK resource; use SolutionTemplates")
}

func (client *Client) ProviderTemplate(_ context.Context, _ string) (map[string]any, error) {
	return nil, fmt.Errorf("provider templates are no longer a public SDK resource")
}

func (client *Client) ListStageKits(_ context.Context) ([]map[string]any, error) {
	return nil, fmt.Errorf("stage kits were replaced by SolutionTemplates and EvaluationTemplates")
}

func (client *Client) ListProjectTemplates(_ context.Context, _ string) ([]model.ProjectTemplateInfo, error) {
	return nil, fmt.Errorf("generic project templates were replaced by typed templates")
}

func (client *Client) CreateProjectTemplate(
	_ context.Context,
	_ model.ProjectTemplate,
) (model.ProjectTemplate, error) {
	return model.ProjectTemplate{}, fmt.Errorf("generic project templates were replaced by typed templates")
}

func (client *Client) GetProjectTemplate(
	_ context.Context,
	_ string,
	_ string,
) (model.ProjectTemplate, error) {
	return model.ProjectTemplate{}, fmt.Errorf("generic project templates were replaced by typed templates")
}

func (client *Client) InstantiateProjectTemplate(
	_ context.Context,
	_ string,
	_ string,
	_ map[string]any,
) (model.ProjectTemplateInstantiation, error) {
	return model.ProjectTemplateInstantiation{}, fmt.Errorf("generic project templates were replaced by typed templates")
}

func (client *Client) GetStageKit(_ context.Context, _ string) (map[string]any, error) {
	return nil, fmt.Errorf("stage kits were replaced by typed templates")
}

func (client *Client) InstantiateStageKit(
	_ context.Context,
	_ string,
	_ any,
) (map[string]any, error) {
	return nil, fmt.Errorf("stage kits were replaced by typed templates")
}

func (client *Client) EvaluationGate(ctx context.Context, request any) (map[string]any, error) {
	var result map[string]any
	err := client.do(ctx, http.MethodPost, "/api/v1/reports/gate", request, "", &result)
	return result, err
}

func (client *Client) CompareRuns(ctx context.Context, runIDs []string) (map[string]any, error) {
	var result map[string]any
	path := "/api/v1/reports/compare"
	if len(runIDs) > 0 {
		path += "?runs=" + url.QueryEscape(strings.Join(runIDs, ","))
	}
	err := client.do(ctx, http.MethodGet, path, nil, "", &result)
	return result, err
}

func (client *Client) CreateRun(
	ctx context.Context,
	request any,
	idempotencyKey string,
) (model.Run, error) {
	var run model.Run
	err := client.do(ctx, http.MethodPost, "/api/v1/runs", request, idempotencyKey, &run)
	return run, err
}

func (client *Client) GetRun(ctx context.Context, runID string) (model.Run, error) {
	var run model.Run
	err := client.do(ctx, http.MethodGet, "/api/v1/runs/"+url.PathEscape(runID), nil, "", &run)
	return run, err
}

func (client *Client) ListRunResults(ctx context.Context, runID string) ([]model.CaseResult, error) {
	var response struct {
		Items []model.CaseResult `json:"items"`
	}
	err := client.do(ctx, http.MethodGet, "/api/v1/runs/"+url.PathEscape(runID)+"/results", nil, "", &response)
	return response.Items, err
}

func (client *Client) GetRunResult(ctx context.Context, runID, resultID string) (generated.RunResultDetail, error) {
	var detail generated.RunResultDetail
	err := client.do(ctx, http.MethodGet, "/api/v1/runs/"+url.PathEscape(runID)+"/results/"+url.PathEscape(resultID), nil, "", &detail)
	return detail, err
}

func (client *Client) ListRunMetrics(ctx context.Context, runID string) ([]model.MetricResult, error) {
	var response struct {
		Items []model.MetricResult `json:"items"`
	}
	err := client.do(ctx, http.MethodGet, "/api/v1/runs/"+url.PathEscape(runID)+"/metrics", nil, "", &response)
	return response.Items, err
}

func (client *Client) GetRunReport(ctx context.Context, runID string) (model.RunReport, error) {
	var report model.RunReport
	err := client.do(ctx, http.MethodGet, "/api/v1/runs/"+url.PathEscape(runID)+"/report?format=json", nil, "", &report)
	return report, err
}

func (client *Client) GetRunReportBytes(ctx context.Context, runID, format string) ([]byte, string, error) {
	path := "/api/v1/runs/" + url.PathEscape(runID) + "/report?format=" + url.QueryEscape(format)
	request, err := client.newRequest(ctx, http.MethodGet, path, nil, "")
	if err != nil {
		return nil, "", err
	}
	response, err := client.httpClient().Do(request)
	if err != nil {
		return nil, "", err
	}
	defer response.Body.Close()
	if response.StatusCode < 200 || response.StatusCode >= 300 {
		return nil, "", decodeAPIError(response)
	}
	data, err := io.ReadAll(io.LimitReader(response.Body, 64*1024*1024))
	if err != nil {
		return nil, "", err
	}
	return data, response.Header.Get("Content-Type"), nil
}

func (client *Client) ListReviews(ctx context.Context, runID string) ([]model.ReviewSession, error) {
	var response struct {
		Items []model.ReviewSession `json:"items"`
	}
	err := client.do(
		ctx,
		http.MethodGet,
		"/api/v1/runs/"+url.PathEscape(runID)+"/reviews",
		nil,
		"",
		&response,
	)
	return response.Items, err
}

func (client *Client) GetReview(ctx context.Context, runID string, reviewID string) (model.ReviewSession, error) {
	var session model.ReviewSession
	err := client.do(
		ctx,
		http.MethodGet,
		"/api/v1/runs/"+url.PathEscape(runID)+"/reviews/"+url.PathEscape(reviewID),
		nil,
		"",
		&session,
	)
	return session, err
}

func (client *Client) ListReviewItems(ctx context.Context, runID string, reviewID string) ([]model.ReviewItem, error) {
	var response struct {
		Items []model.ReviewItem `json:"items"`
	}
	err := client.do(
		ctx,
		http.MethodGet,
		"/api/v1/runs/"+url.PathEscape(runID)+"/reviews/"+url.PathEscape(reviewID)+"/items",
		nil,
		"",
		&response,
	)
	return response.Items, err
}

func (client *Client) UpdateReviewItem(
	ctx context.Context,
	runID string,
	reviewID string,
	itemID string,
	request any,
) (model.ReviewItem, model.ReviewSession, error) {
	var response struct {
		Item    model.ReviewItem    `json:"item"`
		Session model.ReviewSession `json:"session"`
	}
	err := client.do(
		ctx,
		http.MethodPatch,
		"/api/v1/runs/"+url.PathEscape(runID)+"/reviews/"+url.PathEscape(reviewID)+
			"/items/"+url.PathEscape(itemID),
		request,
		"",
		&response,
	)
	return response.Item, response.Session, err
}

func (client *Client) CompleteReview(ctx context.Context, runID string, reviewID string) (model.ReviewSession, error) {
	var session model.ReviewSession
	err := client.do(
		ctx,
		http.MethodPost,
		"/api/v1/runs/"+url.PathEscape(runID)+"/reviews/"+url.PathEscape(reviewID)+"/complete",
		map[string]any{},
		"",
		&session,
	)
	return session, err
}

func (client *Client) AdjudicateReviewItem(
	ctx context.Context,
	runID string,
	reviewID string,
	itemID string,
	request any,
) (model.ReviewItem, model.ReviewSession, error) {
	var response struct {
		Item    model.ReviewItem    `json:"item"`
		Session model.ReviewSession `json:"session"`
	}
	err := client.do(
		ctx,
		http.MethodPost,
		"/api/v1/runs/"+url.PathEscape(runID)+"/reviews/"+url.PathEscape(reviewID)+
			"/items/"+url.PathEscape(itemID)+"/adjudicate",
		request,
		"",
		&response,
	)
	return response.Item, response.Session, err
}

func (client *Client) PublishReview(ctx context.Context, runID string, reviewID string) (model.DatasetVersion, error) {
	var version model.DatasetVersion
	err := client.do(
		ctx,
		http.MethodPost,
		"/api/v1/runs/"+url.PathEscape(runID)+"/reviews/"+url.PathEscape(reviewID)+"/publish",
		map[string]any{},
		"",
		&version,
	)
	return version, err
}

func (client *Client) CancelRun(ctx context.Context, runID string) (model.Run, error) {
	var run model.Run
	err := client.do(
		ctx,
		http.MethodPost,
		"/api/v1/runs/"+url.PathEscape(runID)+"/cancel",
		map[string]any{},
		"",
		&run,
	)
	return run, err
}

func (client *Client) ListTasks(ctx context.Context) ([]model.Task, error) {
	var response struct {
		Items []model.Task `json:"items"`
	}
	err := client.do(ctx, http.MethodGet, "/api/v1/tasks", nil, "", &response)
	return response.Items, err
}

func (client *Client) ListDatasets(ctx context.Context) ([]model.Dataset, error) {
	var response struct {
		Items []model.Dataset `json:"items"`
	}
	err := client.do(ctx, http.MethodGet, "/api/v1/datasets", nil, "", &response)
	return response.Items, err
}

func (client *Client) ListSolutions(ctx context.Context) ([]model.Solution, error) {
	var response struct {
		Items []model.Solution `json:"items"`
	}
	err := client.do(ctx, http.MethodGet, "/api/v1/solutions", nil, "", &response)
	return response.Items, err
}

func (client *Client) ListSolutionTemplates(
	ctx context.Context,
	provider model.ProviderType,
) ([]model.SolutionTemplate, error) {
	path := "/api/v1/solution-templates"
	if provider != "" {
		path += "?provider=" + url.QueryEscape(string(provider))
	}
	var response struct {
		Items []model.SolutionTemplate `json:"items"`
	}
	err := client.do(ctx, http.MethodGet, path, nil, "", &response)
	return response.Items, err
}

func (client *Client) CreateSolutionTemplate(
	ctx context.Context,
	template model.SolutionTemplate,
) (model.SolutionTemplate, error) {
	var created model.SolutionTemplate
	err := client.do(ctx, http.MethodPost, "/api/v1/solution-templates", template, "", &created)
	return created, err
}

func (client *Client) GetSolutionTemplate(
	ctx context.Context,
	templateID string,
	version string,
) (model.SolutionTemplate, error) {
	path := "/api/v1/solution-templates/" + url.PathEscape(templateID)
	if version != "" {
		path += "?version=" + url.QueryEscape(version)
	}
	var template model.SolutionTemplate
	err := client.do(ctx, http.MethodGet, path, nil, "", &template)
	return template, err
}

func (client *Client) InstantiateSolution(
	ctx context.Context,
	templateID string,
	version string,
	taskID string,
	taskVersion string,
	parameters map[string]any,
) (model.Solution, error) {
	path := "/api/v1/solution-templates/" + url.PathEscape(templateID) + "/instantiate"
	if version != "" {
		path += "?version=" + url.QueryEscape(version)
	}
	var solution model.Solution
	err := client.do(ctx, http.MethodPost, path, map[string]any{
		"task_id":      taskID,
		"task_version": taskVersion,
		"parameters":   parameters,
	}, "", &solution)
	return solution, err
}

func (client *Client) ListEvaluationTemplates(
	ctx context.Context,
	methodKind model.EvaluationMethodKind,
) ([]model.EvaluationTemplate, error) {
	path := "/api/v1/evaluation-templates"
	if methodKind != "" {
		path += "?method_kind=" + url.QueryEscape(string(methodKind))
	}
	var response struct {
		Items []model.EvaluationTemplate `json:"items"`
	}
	err := client.do(ctx, http.MethodGet, path, nil, "", &response)
	return response.Items, err
}

func (client *Client) CreateEvaluationTemplate(
	ctx context.Context,
	template model.EvaluationTemplate,
) (model.EvaluationTemplate, error) {
	var created model.EvaluationTemplate
	err := client.do(ctx, http.MethodPost, "/api/v1/evaluation-templates", template, "", &created)
	return created, err
}

func (client *Client) GetEvaluationTemplate(
	ctx context.Context,
	templateID string,
	version string,
) (model.EvaluationTemplate, error) {
	path := "/api/v1/evaluation-templates/" + url.PathEscape(templateID)
	if version != "" {
		path += "?version=" + url.QueryEscape(version)
	}
	var template model.EvaluationTemplate
	err := client.do(ctx, http.MethodGet, path, nil, "", &template)
	return template, err
}

func (client *Client) CreateRunGroup(ctx context.Context, request any) (model.RunGroup, error) {
	var group model.RunGroup
	err := client.do(ctx, http.MethodPost, "/api/v1/run-groups", request, "", &group)
	return group, err
}

func (client *Client) ListRunGroups(ctx context.Context) ([]model.RunGroup, error) {
	var response struct {
		Items []model.RunGroup `json:"items"`
	}
	err := client.do(ctx, http.MethodGet, "/api/v1/run-groups", nil, "", &response)
	return response.Items, err
}

func (client *Client) CreateUpload(ctx context.Context, request any) (model.UploadSession, error) {
	var session model.UploadSession
	err := client.do(ctx, http.MethodPost, "/api/v1/uploads", request, "", &session)
	return session, err
}

func (client *Client) GetUpload(ctx context.Context, uploadID string) (model.UploadSession, error) {
	var session model.UploadSession
	err := client.do(ctx, http.MethodGet, "/api/v1/uploads/"+url.PathEscape(uploadID), nil, "", &session)
	return session, err
}

func (client *Client) UploadChunk(
	ctx context.Context,
	uploadID string,
	offset int64,
	hash string,
	reader io.Reader,
) (model.UploadSession, error) {
	path := "/api/v1/uploads/" + url.PathEscape(uploadID) + "/chunks?offset=" + strconv.FormatInt(offset, 10)
	request, err := client.newRequest(ctx, http.MethodPut, path, reader, "")
	if err != nil {
		return model.UploadSession{}, err
	}
	request.Header.Set("Content-Type", "application/octet-stream")
	if hash != "" {
		request.Header.Set("X-Chunk-SHA256", hash)
	}
	var session model.UploadSession
	if err := client.execute(request, &session); err != nil {
		return model.UploadSession{}, err
	}
	return session, nil
}

func (client *Client) CompleteUpload(ctx context.Context, uploadID string) (model.UploadSession, error) {
	var session model.UploadSession
	err := client.do(ctx, http.MethodPost, "/api/v1/uploads/"+url.PathEscape(uploadID)+"/complete", nil, "", &session)
	return session, err
}

func (client *Client) ListAuditEvents(ctx context.Context, query url.Values) ([]model.AuditEvent, error) {
	path := "/api/v1/audit-events"
	if len(query) > 0 {
		path += "?" + query.Encode()
	}
	var response struct {
		Items []model.AuditEvent `json:"items"`
	}
	err := client.do(ctx, http.MethodGet, path, nil, "", &response)
	return response.Items, err
}

func (client *Client) CleanupRetention(ctx context.Context, request any) (map[string]any, error) {
	var result map[string]any
	err := client.do(ctx, http.MethodPost, "/api/v1/maintenance/retention/cleanup", request, "", &result)
	return result, err
}

func (client *Client) ListGateTemplates(ctx context.Context, groupID string) ([]model.GateTemplate, error) {
	path := "/api/v1/gate-templates"
	if groupID != "" {
		path += "?run_group_id=" + url.QueryEscape(groupID)
	}
	var response struct {
		Items []model.GateTemplate `json:"items"`
	}
	err := client.do(ctx, http.MethodGet, path, nil, "", &response)
	return response.Items, err
}

func (client *Client) CreateGateTemplate(ctx context.Context, request any) (model.GateTemplate, error) {
	var template model.GateTemplate
	err := client.do(ctx, http.MethodPost, "/api/v1/gate-templates", request, "", &template)
	return template, err
}

func (client *Client) CreateBenchmarkPlan(ctx context.Context, request model.BenchmarkPlan) (model.BenchmarkPlan, error) {
	var plan model.BenchmarkPlan
	err := client.do(ctx, http.MethodPost, "/api/v1/plans", request, "", &plan)
	return plan, err
}

func (client *Client) ListBenchmarkPlans(ctx context.Context) ([]model.BenchmarkPlan, error) {
	var response struct {
		Items []model.BenchmarkPlan `json:"items"`
	}
	err := client.do(ctx, http.MethodGet, "/api/v1/plans", nil, "", &response)
	return response.Items, err
}

func (client *Client) GetBenchmarkPlan(ctx context.Context, planID string) (model.BenchmarkPlan, error) {
	var plan model.BenchmarkPlan
	err := client.do(ctx, http.MethodGet, "/api/v1/plans/"+url.PathEscape(planID), nil, "", &plan)
	return plan, err
}

func (client *Client) ExecuteBenchmarkPlan(
	ctx context.Context,
	planID string,
	idempotencyKey string,
) (model.PlanExecution, error) {
	var execution model.PlanExecution
	err := client.do(
		ctx,
		http.MethodPost,
		"/api/v1/plans/"+url.PathEscape(planID)+"/execute",
		map[string]any{},
		idempotencyKey,
		&execution,
	)
	return execution, err
}

func (client *Client) ListPlanExecutions(ctx context.Context, planID string) ([]model.PlanExecution, error) {
	var response struct {
		Items []model.PlanExecution `json:"items"`
	}
	err := client.do(ctx, http.MethodGet, "/api/v1/plans/"+url.PathEscape(planID)+"/executions", nil, "", &response)
	return response.Items, err
}

func (client *Client) GetPlanExecution(ctx context.Context, executionID string) (map[string]any, error) {
	var result map[string]any
	err := client.do(ctx, http.MethodGet, "/api/v1/plan-executions/"+url.PathEscape(executionID), nil, "", &result)
	return result, err
}

func (client *Client) CreateDecisionReport(
	ctx context.Context,
	request any,
) (model.DecisionReport, error) {
	var report model.DecisionReport
	err := client.do(ctx, http.MethodPost, "/api/v1/decision-reports", request, "", &report)
	return report, err
}

func (client *Client) GetDecisionReport(ctx context.Context, reportID string) (model.DecisionReport, error) {
	var report model.DecisionReport
	err := client.do(ctx, http.MethodGet, "/api/v1/decision-reports/"+url.PathEscape(reportID), nil, "", &report)
	return report, err
}

func (client *Client) GetPlanDecisionReport(ctx context.Context, planID string) (model.DecisionReport, error) {
	var report model.DecisionReport
	err := client.do(ctx, http.MethodGet, "/api/v1/plans/"+url.PathEscape(planID)+"/decision-report", nil, "", &report)
	return report, err
}

func (client *Client) GetPlanTrends(ctx context.Context, planID string) (map[string]any, error) {
	var result map[string]any
	err := client.do(ctx, http.MethodGet, "/api/v1/plans/"+url.PathEscape(planID)+"/trends", nil, "", &result)
	return result, err
}

func (client *Client) CreateRubric(_ context.Context, _ model.Rubric) (model.Rubric, error) {
	return model.Rubric{}, fmt.Errorf("rubrics are configured through an LLM Judge EvaluationTemplate")
}

func (client *Client) ListRubrics(_ context.Context, _ string) ([]model.Rubric, error) {
	return nil, fmt.Errorf("rubrics are configured through an LLM Judge EvaluationTemplate")
}

func (client *Client) StartRunJudge(
	ctx context.Context,
	runID string,
	policy model.JudgePolicy,
) (map[string]any, error) {
	var result map[string]any
	err := client.do(ctx, http.MethodPost, "/api/v1/runs/"+url.PathEscape(runID)+"/judge", policy, "", &result)
	return result, err
}

func (client *Client) GetRunJudgeReport(ctx context.Context, runID string) (map[string]any, error) {
	var result map[string]any
	err := client.do(ctx, http.MethodGet, "/api/v1/runs/"+url.PathEscape(runID)+"/judge", nil, "", &result)
	return result, err
}

func (client *Client) CreateRegressionSchedule(
	ctx context.Context,
	schedule model.RegressionSchedule,
) (model.RegressionSchedule, error) {
	var created model.RegressionSchedule
	err := client.do(ctx, http.MethodPost, "/api/v1/regression-schedules", schedule, "", &created)
	return created, err
}

func (client *Client) ListRegressionSchedules(ctx context.Context, enabledOnly bool) ([]model.RegressionSchedule, error) {
	path := "/api/v1/regression-schedules"
	if enabledOnly {
		path += "?enabled=true"
	}
	var response struct {
		Items []model.RegressionSchedule `json:"items"`
	}
	err := client.do(ctx, http.MethodGet, path, nil, "", &response)
	return response.Items, err
}

func (client *Client) TriggerRegressionSchedule(ctx context.Context, scheduleID string) (map[string]any, error) {
	var result map[string]any
	err := client.do(
		ctx,
		http.MethodPost,
		"/api/v1/regression-schedules/"+url.PathEscape(scheduleID)+"/trigger",
		map[string]any{},
		"",
		&result,
	)
	return result, err
}

func (client *Client) ListRegressionEvents(ctx context.Context, scheduleID string) ([]model.RegressionEvent, error) {
	var response struct {
		Items []model.RegressionEvent `json:"items"`
	}
	err := client.do(
		ctx,
		http.MethodGet,
		"/api/v1/regression-schedules/"+url.PathEscape(scheduleID)+"/events",
		nil,
		"",
		&response,
	)
	return response.Items, err
}

func (client *Client) Diagnostics(ctx context.Context) (map[string]any, error) {
	var result map[string]any
	err := client.do(ctx, http.MethodGet, "/api/v1/system/diagnostics", nil, "", &result)
	return result, err
}

func (client *Client) RunEvents(
	ctx context.Context,
	runID string,
	cursor int64,
	handler func(event map[string]any) error,
) error {
	path := "/api/v1/runs/" + url.PathEscape(runID) + "/events"
	if cursor > 0 {
		path += fmt.Sprintf("?cursor=%d", cursor)
	}
	request, err := client.newRequest(ctx, http.MethodGet, path, nil, "")
	if err != nil {
		return err
	}
	request.Header.Set("Accept", "text/event-stream")
	if cursor > 0 {
		request.Header.Set("Last-Event-ID", fmt.Sprint(cursor))
	}
	response, err := client.httpClient().Do(request)
	if err != nil {
		return err
	}
	defer response.Body.Close()
	if response.StatusCode < 200 || response.StatusCode >= 300 {
		return decodeAPIError(response)
	}

	scanner := bufio.NewScanner(response.Body)
	scanner.Buffer(make([]byte, 64*1024), 4*1024*1024)
	var data strings.Builder
	for scanner.Scan() {
		line := scanner.Text()
		if line == "" {
			if data.Len() == 0 {
				continue
			}
			var event map[string]any
			if err := json.Unmarshal([]byte(data.String()), &event); err != nil {
				return fmt.Errorf("decode SSE event: %w", err)
			}
			if err := handler(event); err != nil {
				return err
			}
			data.Reset()
			continue
		}
		if strings.HasPrefix(line, "data: ") {
			data.WriteString(strings.TrimPrefix(line, "data: "))
		}
	}
	return scanner.Err()
}

func (client *Client) do(
	ctx context.Context,
	method string,
	path string,
	body any,
	idempotencyKey string,
	target any,
) error {
	var reader io.Reader
	if body != nil {
		encoded, err := json.Marshal(body)
		if err != nil {
			return fmt.Errorf("encode request: %w", err)
		}
		reader = bytes.NewReader(encoded)
	}
	request, err := client.newRequest(ctx, method, path, reader, idempotencyKey)
	if err != nil {
		return err
	}
	if body != nil {
		request.Header.Set("Content-Type", "application/json")
	}
	return client.execute(request, target)
}

func (client *Client) newRequest(
	ctx context.Context,
	method string,
	path string,
	body io.Reader,
	idempotencyKey string,
) (*http.Request, error) {
	request, err := http.NewRequestWithContext(ctx, method, client.BaseURL+path, body)
	if err != nil {
		return nil, fmt.Errorf("create API request: %w", err)
	}
	request.Header.Set("Accept", "application/json")
	request.Header.Set("X-SolutionBench-Client", client.ClientType)
	if client.CorrelationID != "" {
		request.Header.Set("X-Correlation-ID", client.CorrelationID)
	}
	if client.APIToken != "" {
		request.Header.Set("Authorization", "Bearer "+client.APIToken)
	}
	if idempotencyKey != "" {
		request.Header.Set("Idempotency-Key", idempotencyKey)
	}
	return request, nil
}

func (client *Client) execute(request *http.Request, target any) error {
	response, err := client.httpClient().Do(request)
	if err != nil {
		return err
	}
	defer response.Body.Close()
	if response.StatusCode < 200 || response.StatusCode >= 300 {
		return decodeAPIError(response)
	}
	if target == nil {
		_, _ = io.Copy(io.Discard, response.Body)
		return nil
	}
	if err := json.NewDecoder(response.Body).Decode(target); err != nil {
		return fmt.Errorf("decode API response: %w", err)
	}
	return nil
}

func (client *Client) httpClient() *http.Client {
	if client.HTTPClient != nil {
		return client.HTTPClient
	}
	return http.DefaultClient
}

func decodeAPIError(response *http.Response) error {
	data, err := io.ReadAll(io.LimitReader(response.Body, 1024*1024))
	if err != nil {
		return fmt.Errorf("read API error: %w", err)
	}
	var envelope struct {
		Error struct {
			Code          string           `json:"code"`
			Message       string           `json:"message"`
			CorrelationID string           `json:"correlation_id"`
			Details       []map[string]any `json:"details"`
		} `json:"error"`
	}
	if err := json.Unmarshal(data, &envelope); err != nil {
		return &APIError{
			StatusCode: response.StatusCode,
			Code:       "http_error",
			Message:    strings.TrimSpace(string(data)),
		}
	}
	return &APIError{
		StatusCode:    response.StatusCode,
		Code:          envelope.Error.Code,
		Message:       envelope.Error.Message,
		CorrelationID: envelope.Error.CorrelationID,
		Details:       envelope.Error.Details,
	}
}

// PreviewMetric evaluates supplied samples without invoking a solution.
func (client *Client) PreviewMetric(ctx context.Context, request any) (map[string]any, error) {
	var response map[string]any
	err := client.do(ctx, http.MethodPost, "/api/v1/metrics/preview", request, "", &response)
	return response, err
}

func (client *Client) GetMetricFields(ctx context.Context) (map[string]any, error) {
	var response map[string]any
	err := client.do(ctx, http.MethodGet, "/api/v1/metrics/fields", nil, "", &response)
	return response, err
}
