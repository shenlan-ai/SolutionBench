package store

import (
	"context"
	"errors"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

var (
	ErrNotFound     = errors.New("record not found")
	ErrConflict     = errors.New("record conflict")
	ErrInvalidState = errors.New("invalid state transition")
)

type CaseSource func(func([]model.Case) error) error

type Repository interface {
	GetRunExecutionStatistics(context.Context, []string) (map[string]model.RunExecutionStatistics, error)
	WithResourceLifecycle(context.Context, func(Repository) error) error
	ListResourceDeletions(context.Context) ([]model.ResourceDeletion, error)
	CommitResourceDeletion(context.Context, model.ResourceDeletion, model.AuditEvent) error
	ResourcePager
	GetCase(context.Context, string) (model.Case, error)
	SaveMetricResults(context.Context, []model.MetricResult) error
	ConfirmImportStream(context.Context, string, model.DatasetVersion, CaseSource) (model.DatasetVersion, error)
	SaveCaseResults(context.Context, []model.CaseResult) error
	CheckpointRunCaseResult(
		ctx context.Context,
		result model.CaseResult,
		completed int,
		failed int,
		event model.RunEvent,
	) error
	ClaimRegressionSchedule(context.Context, string, string, time.Time, time.Duration, bool) (model.RegressionSchedule, bool, error)
	FinishRegressionClaim(context.Context, string, string, time.Time) error
	CreateTask(ctx context.Context, task model.Task) (model.Task, error)
	GetTask(ctx context.Context, id string) (model.Task, error)
	ListTasks(ctx context.Context) ([]model.Task, error)

	CreateDataset(ctx context.Context, dataset model.Dataset) (model.Dataset, error)
	UpdateDatasetMetadata(ctx context.Context, id, name, description string) (model.Dataset, error)
	GetDataset(ctx context.Context, id string) (model.Dataset, error)
	ListDatasets(ctx context.Context) ([]model.Dataset, error)

	CreateImportSession(ctx context.Context, session model.ImportSession) (model.ImportSession, error)
	GetImportSession(ctx context.Context, id string) (model.ImportSession, error)
	ConfirmImport(
		ctx context.Context,
		sessionID string,
		version model.DatasetVersion,
		cases []model.Case,
	) (model.DatasetVersion, error)
	GetDatasetVersion(ctx context.Context, id string) (model.DatasetVersion, error)
	ListDatasetVersions(ctx context.Context, datasetID string) ([]model.DatasetVersion, error)
	CreateDerivedDatasetVersion(ctx context.Context, version model.DatasetVersion, cases []model.Case) (model.DatasetVersion, error)
	ListCases(ctx context.Context, datasetVersionID string) ([]model.Case, error)

	CreateSolution(ctx context.Context, solution model.Solution) (model.Solution, error)
	GetSolution(ctx context.Context, id string) (model.Solution, error)
	ListSolutions(ctx context.Context) ([]model.Solution, error)

	CreateSolutionTemplate(ctx context.Context, template model.SolutionTemplate) (model.SolutionTemplate, error)
	GetSolutionTemplate(ctx context.Context, id string, version string) (model.SolutionTemplate, error)
	ListSolutionTemplates(ctx context.Context, provider model.ProviderType) ([]model.SolutionTemplate, error)
	CreateEvaluationTemplate(ctx context.Context, template model.EvaluationTemplate) (model.EvaluationTemplate, error)
	GetEvaluationTemplate(ctx context.Context, id string, version string) (model.EvaluationTemplate, error)
	ListEvaluationTemplates(ctx context.Context, methodKind model.EvaluationMethodKind) ([]model.EvaluationTemplate, error)

	CreateArtifact(ctx context.Context, artifact model.Artifact) (model.Artifact, error)
	GetArtifact(ctx context.Context, id string) (model.Artifact, error)
	ListArtifacts(ctx context.Context) ([]model.Artifact, error)

	CreateRun(ctx context.Context, run model.Run, event model.RunEvent, outbox model.OutboxMessage) (model.Run, error)
	CreateRunWithCandidateSnapshot(
		ctx context.Context,
		snapshot model.CandidateSnapshot,
		run model.Run,
		event model.RunEvent,
		outbox model.OutboxMessage,
	) (model.Run, error)
	GetRun(ctx context.Context, id string) (model.Run, error)
	ListRuns(ctx context.Context) ([]model.Run, error)
	FindRunByIdempotencyKey(ctx context.Context, key string) (model.Run, error)
	TransitionRun(
		ctx context.Context,
		runID string,
		from model.RunStatus,
		to model.RunStatus,
		event model.RunEvent,
	) (model.Run, error)
	CancelRun(ctx context.Context, runID string, event model.RunEvent) (model.Run, error)
	UpdateRunProgress(
		ctx context.Context,
		runID string,
		completed int,
		failed int,
		event model.RunEvent,
	) error
	CompleteRun(
		ctx context.Context,
		run model.Run,
		results []model.CaseResult,
		metrics []model.MetricResult,
		event model.RunEvent,
	) (bool, error)
	ListExpiredArtifacts(ctx context.Context, now time.Time, limit int) ([]model.Artifact, error)
	MarkArtifactDeleted(ctx context.Context, artifactID string, deletedAt time.Time) error
	ListCaseResults(ctx context.Context, runID string) ([]model.CaseResult, error)
	ListMetricResults(ctx context.Context, runID string) ([]model.MetricResult, error)

	CreateReviewSession(
		ctx context.Context,
		session model.ReviewSession,
		items []model.ReviewItem,
	) (model.ReviewSession, error)
	GetReviewSession(ctx context.Context, id string) (model.ReviewSession, error)
	ListReviewSessions(ctx context.Context, runID string) ([]model.ReviewSession, error)
	ListReviewItems(ctx context.Context, sessionID string) ([]model.ReviewItem, error)
	UpdateReviewItem(ctx context.Context, item model.ReviewItem) (model.ReviewItem, model.ReviewSession, error)
	AdjudicateReviewItem(
		ctx context.Context,
		sessionID string,
		itemID string,
		verdict model.ReviewVerdict,
		reviewOutput map[string]any,
		adjudicator string,
		adjudicatedAt time.Time,
	) (model.ReviewItem, model.ReviewSession, error)
	CompleteReviewSession(ctx context.Context, sessionID string, completedAt time.Time) (model.ReviewSession, error)

	AppendEvent(ctx context.Context, event model.RunEvent) (model.RunEvent, error)
	ListEventsAfter(ctx context.Context, runID string, afterID int64) ([]model.RunEvent, error)
	AppendAudit(ctx context.Context, event model.AuditEvent) (model.AuditEvent, error)
	ListAudit(ctx context.Context, query model.AuditQuery) ([]model.AuditEvent, error)

	CreateRunGroup(ctx context.Context, group model.RunGroup) (model.RunGroup, error)
	GetRunGroup(ctx context.Context, id string) (model.RunGroup, error)
	ListRunGroups(ctx context.Context) ([]model.RunGroup, error)
	AddRunGroupMember(ctx context.Context, groupID, runID string, addedAt time.Time) error
	SetRunGroupBaseline(ctx context.Context, groupID, runID string, updatedAt time.Time) (model.RunGroup, error)
	ListRunGroupMembers(ctx context.Context, groupID string) ([]string, error)
	SaveComparison(ctx context.Context, comparison model.SavedComparison) (model.SavedComparison, error)
	GetSavedComparison(ctx context.Context, id string) (model.SavedComparison, error)
	ListSavedComparisons(ctx context.Context, groupID string) ([]model.SavedComparison, error)
	CreateGateTemplate(ctx context.Context, template model.GateTemplate) (model.GateTemplate, error)
	GetGateTemplate(ctx context.Context, id string) (model.GateTemplate, error)
	ListGateTemplates(ctx context.Context, groupID string) ([]model.GateTemplate, error)

	CreateUploadSession(ctx context.Context, session model.UploadSession) (model.UploadSession, error)
	GetUploadSession(ctx context.Context, id string) (model.UploadSession, error)
	UpdateUploadSession(ctx context.Context, session model.UploadSession) (model.UploadSession, error)
	ListExpiredUploadSessions(ctx context.Context, now time.Time, limit int) ([]model.UploadSession, error)

	CreateCandidateSnapshot(ctx context.Context, snapshot model.CandidateSnapshot) (model.CandidateSnapshot, error)
	GetCandidateSnapshot(ctx context.Context, id string) (model.CandidateSnapshot, error)
	ListCandidateSnapshots(ctx context.Context, solutionID string) ([]model.CandidateSnapshot, error)

	CreateBenchmarkPlan(ctx context.Context, plan model.BenchmarkPlan) (model.BenchmarkPlan, error)
	GetBenchmarkPlan(ctx context.Context, id string) (model.BenchmarkPlan, error)
	ListBenchmarkPlans(ctx context.Context) ([]model.BenchmarkPlan, error)
	CreatePlanExecution(
		ctx context.Context,
		execution model.PlanExecution,
		group model.RunGroup,
		items []model.PlanMatrixItem,
		runs []model.Run,
		events []model.RunEvent,
		outbox []model.OutboxMessage,
	) (model.PlanExecution, error)
	GetPlanExecution(ctx context.Context, id string) (model.PlanExecution, error)
	UpdatePlanExecutionStatus(
		ctx context.Context,
		id string,
		status model.PlanExecutionStatus,
		completedAt *time.Time,
	) error
	FindPlanExecutionByIdempotencyKey(ctx context.Context, key string) (model.PlanExecution, error)
	ListPlanExecutions(ctx context.Context, planID string) ([]model.PlanExecution, error)
	ListPlanMatrixItems(ctx context.Context, executionID string) ([]model.PlanMatrixItem, error)

	CreateProjectTemplate(ctx context.Context, template model.ProjectTemplate) (model.ProjectTemplate, error)
	GetProjectTemplate(ctx context.Context, id string, version string) (model.ProjectTemplate, error)
	ListProjectTemplates(ctx context.Context) ([]model.ProjectTemplate, error)

	CreateRubric(ctx context.Context, rubric model.Rubric) (model.Rubric, error)
	GetRubric(ctx context.Context, id string) (model.Rubric, error)
	ListRubrics(ctx context.Context, taskID string) ([]model.Rubric, error)
	CreateJudgeResults(ctx context.Context, results []model.JudgeResult) error
	ListJudgeResults(ctx context.Context, runID string) ([]model.JudgeResult, error)

	CreateDecisionReport(ctx context.Context, report model.DecisionReport) (model.DecisionReport, error)
	GetDecisionReport(ctx context.Context, id string) (model.DecisionReport, error)
	ListDecisionReports(ctx context.Context, planID string, executionID string) ([]model.DecisionReport, error)

	CreateRegressionSchedule(ctx context.Context, schedule model.RegressionSchedule) (model.RegressionSchedule, error)
	GetRegressionSchedule(ctx context.Context, id string) (model.RegressionSchedule, error)
	ListRegressionSchedules(ctx context.Context, enabledOnly bool) ([]model.RegressionSchedule, error)
	UpdateRegressionSchedule(ctx context.Context, schedule model.RegressionSchedule) (model.RegressionSchedule, error)
	CreateRegressionEvent(ctx context.Context, event model.RegressionEvent) (model.RegressionEvent, error)
	ListRegressionEvents(ctx context.Context, scheduleID string) ([]model.RegressionEvent, error)

	AppendOutbox(ctx context.Context, message model.OutboxMessage) (model.OutboxMessage, error)
	ListOutbox(ctx context.Context, limit int) ([]model.OutboxMessage, error)
	ClaimOutbox(ctx context.Context, limit int, owner string, lease time.Duration) ([]model.OutboxMessage, error)
	FinishOutboxClaim(ctx context.Context, id int64, owner string, publishError string) error
	MarkOutboxPublished(ctx context.Context, id int64) error
	MarkOutboxFailed(ctx context.Context, id int64, message string) error
}
