package store

import (
	"context"
	"errors"
	"fmt"
	"sort"
	"sync"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

type MemoryRepository struct {
	mu          sync.RWMutex
	lifecycleMu sync.Mutex
	deletions   map[string]model.ResourceDeletion

	tasks               map[string]model.Task
	datasets            map[string]model.Dataset
	importSessions      map[string]model.ImportSession
	versions            map[string]model.DatasetVersion
	cases               map[string][]model.Case
	solutions           map[string]model.Solution
	solutionTemplates   map[string]model.SolutionTemplate
	evaluationTemplates map[string]model.EvaluationTemplate
	artifacts           map[string]model.Artifact
	runs                map[string]model.Run
	runByKey            map[string]string
	caseResults         map[string][]model.CaseResult
	metrics             map[string][]model.MetricResult
	reviews             map[string]model.ReviewSession
	reviewItems         map[string][]model.ReviewItem
	events              map[string][]model.RunEvent
	audits              []model.AuditEvent
	runGroups           map[string]model.RunGroup
	groupMembers        map[string][]string
	comparisons         map[string]model.SavedComparison
	gateTemplates       map[string]model.GateTemplate
	uploads             map[string]model.UploadSession
	snapshots           map[string]model.CandidateSnapshot
	plans               map[string]model.BenchmarkPlan
	executions          map[string]model.PlanExecution
	executionByKey      map[string]string
	matrixItems         map[string][]model.PlanMatrixItem
	projectTemplates    map[string]model.ProjectTemplate
	rubrics             map[string]model.Rubric
	judgeResults        map[string][]model.JudgeResult
	decisions           map[string]model.DecisionReport
	schedules           map[string]model.RegressionSchedule
	regressions         map[string][]model.RegressionEvent
	outbox              []model.OutboxMessage
	nextEventID         int64
	nextAuditID         int64
	nextOutboxID        int64
}

func NewMemoryRepository() *MemoryRepository {
	return &MemoryRepository{
		deletions:           make(map[string]model.ResourceDeletion),
		tasks:               make(map[string]model.Task),
		datasets:            make(map[string]model.Dataset),
		importSessions:      make(map[string]model.ImportSession),
		versions:            make(map[string]model.DatasetVersion),
		cases:               make(map[string][]model.Case),
		solutions:           make(map[string]model.Solution),
		solutionTemplates:   make(map[string]model.SolutionTemplate),
		evaluationTemplates: make(map[string]model.EvaluationTemplate),
		artifacts:           make(map[string]model.Artifact),
		runs:                make(map[string]model.Run),
		runByKey:            make(map[string]string),
		caseResults:         make(map[string][]model.CaseResult),
		metrics:             make(map[string][]model.MetricResult),
		reviews:             make(map[string]model.ReviewSession),
		reviewItems:         make(map[string][]model.ReviewItem),
		events:              make(map[string][]model.RunEvent),
		runGroups:           make(map[string]model.RunGroup),
		groupMembers:        make(map[string][]string),
		comparisons:         make(map[string]model.SavedComparison),
		gateTemplates:       make(map[string]model.GateTemplate),
		uploads:             make(map[string]model.UploadSession),
		snapshots:           make(map[string]model.CandidateSnapshot),
		plans:               make(map[string]model.BenchmarkPlan),
		executions:          make(map[string]model.PlanExecution),
		executionByKey:      make(map[string]string),
		matrixItems:         make(map[string][]model.PlanMatrixItem),
		projectTemplates:    make(map[string]model.ProjectTemplate),
		rubrics:             make(map[string]model.Rubric),
		judgeResults:        make(map[string][]model.JudgeResult),
		decisions:           make(map[string]model.DecisionReport),
		schedules:           make(map[string]model.RegressionSchedule),
		regressions:         make(map[string][]model.RegressionEvent),
	}
}

func (repository *MemoryRepository) CreateTask(_ context.Context, task model.Task) (model.Task, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, exists := repository.tasks[task.ID]; exists {
		return model.Task{}, ErrConflict
	}
	repository.tasks[task.ID] = task
	return task, nil
}

func (repository *MemoryRepository) GetTask(_ context.Context, id string) (model.Task, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	task, ok := repository.tasks[id]
	if !ok {
		return model.Task{}, ErrNotFound
	}
	return task, nil
}

func (repository *MemoryRepository) ListTasks(_ context.Context) ([]model.Task, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	tasks := make([]model.Task, 0, len(repository.tasks))
	for _, task := range repository.tasks {
		if repository.isResourceDeleted("tasks", task.ID, "") {
			continue
		}
		tasks = append(tasks, task)
	}
	sort.Slice(tasks, func(i, j int) bool { return tasks[i].CreatedAt.Before(tasks[j].CreatedAt) })
	return tasks, nil
}

func (repository *MemoryRepository) CreateDataset(_ context.Context, dataset model.Dataset) (model.Dataset, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, exists := repository.datasets[dataset.ID]; exists {
		return model.Dataset{}, ErrConflict
	}
	repository.datasets[dataset.ID] = dataset
	return dataset, nil
}

func (repository *MemoryRepository) GetDataset(_ context.Context, id string) (model.Dataset, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	dataset, ok := repository.datasets[id]
	if !ok {
		return model.Dataset{}, ErrNotFound
	}
	return dataset, nil
}

func (repository *MemoryRepository) UpdateDatasetMetadata(_ context.Context, id, name, description string) (model.Dataset, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	dataset, ok := repository.datasets[id]
	if !ok {
		return model.Dataset{}, ErrNotFound
	}
	if dataset.Name != name || dataset.Description != description {
		dataset.Name = name
		dataset.Description = description
		dataset.UpdatedAt = time.Now().UTC()
		repository.datasets[id] = dataset
	}
	return dataset, nil
}

func (repository *MemoryRepository) ListDatasets(_ context.Context) ([]model.Dataset, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	datasets := make([]model.Dataset, 0, len(repository.datasets))
	for _, dataset := range repository.datasets {
		if repository.isResourceDeleted("datasets", dataset.ID, "") {
			continue
		}
		datasets = append(datasets, dataset)
	}
	sort.Slice(datasets, func(i, j int) bool { return datasets[i].CreatedAt.Before(datasets[j].CreatedAt) })
	return datasets, nil
}

func (repository *MemoryRepository) CreateImportSession(
	_ context.Context,
	session model.ImportSession,
) (model.ImportSession, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, exists := repository.importSessions[session.ID]; exists {
		return model.ImportSession{}, ErrConflict
	}
	repository.importSessions[session.ID] = session
	return session, nil
}

func (repository *MemoryRepository) GetImportSession(_ context.Context, id string) (model.ImportSession, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	session, ok := repository.importSessions[id]
	if !ok {
		return model.ImportSession{}, ErrNotFound
	}
	return session, nil
}

func (repository *MemoryRepository) ConfirmImport(
	_ context.Context,
	sessionID string,
	version model.DatasetVersion,
	cases []model.Case,
) (model.DatasetVersion, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	session, ok := repository.importSessions[sessionID]
	if !ok {
		return model.DatasetVersion{}, ErrNotFound
	}
	if session.ConfirmedAt != nil {
		return model.DatasetVersion{}, ErrConflict
	}
	if _, exists := repository.versions[version.ID]; exists {
		return model.DatasetVersion{}, ErrConflict
	}
	now := time.Now().UTC()
	session.ConfirmedAt = &now
	repository.importSessions[sessionID] = session
	repository.versions[version.ID] = version
	repository.cases[version.ID] = append([]model.Case(nil), cases...)
	return version, nil
}

func (repository *MemoryRepository) GetDatasetVersion(_ context.Context, id string) (model.DatasetVersion, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	version, ok := repository.versions[id]
	if !ok {
		return model.DatasetVersion{}, ErrNotFound
	}
	return version, nil
}

func (repository *MemoryRepository) ListDatasetVersions(
	_ context.Context,
	datasetID string,
) ([]model.DatasetVersion, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	var versions []model.DatasetVersion
	for _, version := range repository.versions {
		if version.DatasetID == datasetID {
			versions = append(versions, version)
		}
	}
	sort.Slice(versions, func(i, j int) bool { return versions[i].Version < versions[j].Version })
	return versions, nil
}

func (repository *MemoryRepository) ListCases(_ context.Context, datasetVersionID string) ([]model.Case, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if _, ok := repository.versions[datasetVersionID]; !ok {
		return nil, ErrNotFound
	}
	return append([]model.Case(nil), repository.cases[datasetVersionID]...), nil
}

func (repository *MemoryRepository) CreateSolution(
	_ context.Context,
	solution model.Solution,
) (model.Solution, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, exists := repository.solutions[solution.ID]; exists {
		return model.Solution{}, ErrConflict
	}
	repository.solutions[solution.ID] = solution
	return solution, nil
}

func (repository *MemoryRepository) GetSolution(_ context.Context, id string) (model.Solution, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	solution, ok := repository.solutions[id]
	if !ok {
		return model.Solution{}, ErrNotFound
	}
	return solution, nil
}

func (repository *MemoryRepository) ListSolutions(_ context.Context) ([]model.Solution, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	solutions := make([]model.Solution, 0, len(repository.solutions))
	for _, solution := range repository.solutions {
		if repository.isResourceDeleted("solutions", solution.ID, "") {
			continue
		}
		solutions = append(solutions, solution)
	}
	sort.Slice(solutions, func(i, j int) bool { return solutions[i].CreatedAt.Before(solutions[j].CreatedAt) })
	return solutions, nil
}

func (repository *MemoryRepository) CreateArtifact(
	_ context.Context,
	artifact model.Artifact,
) (model.Artifact, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, exists := repository.artifacts[artifact.ID]; exists {
		return model.Artifact{}, ErrConflict
	}
	repository.artifacts[artifact.ID] = artifact
	return artifact, nil
}

func (repository *MemoryRepository) GetArtifact(_ context.Context, id string) (model.Artifact, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	artifact, ok := repository.artifacts[id]
	if !ok {
		return model.Artifact{}, ErrNotFound
	}
	return artifact, nil
}

func (repository *MemoryRepository) ListArtifacts(_ context.Context) ([]model.Artifact, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	artifacts := make([]model.Artifact, 0, len(repository.artifacts))
	for _, artifact := range repository.artifacts {
		artifacts = append(artifacts, artifact)
	}
	sort.Slice(artifacts, func(i, j int) bool { return artifacts[i].CreatedAt.Before(artifacts[j].CreatedAt) })
	return artifacts, nil
}

func (repository *MemoryRepository) CreateRun(
	_ context.Context,
	run model.Run,
	event model.RunEvent,
	outbox model.OutboxMessage,
) (model.Run, error) {
	if err := validateRunIdempotencyInput(run); err != nil {
		return model.Run{}, err
	}
	repository.mu.Lock()
	defer repository.mu.Unlock()
	return repository.createRunLocked(run, event, outbox)
}

func (repository *MemoryRepository) CreateRunWithCandidateSnapshot(
	_ context.Context,
	snapshot model.CandidateSnapshot,
	run model.Run,
	event model.RunEvent,
	outbox model.OutboxMessage,
) (model.Run, error) {
	if err := validateRunIdempotencyInput(run); err != nil {
		return model.Run{}, err
	}
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if existingID, ok := repository.runByKey[run.IdempotencyKey]; ok {
		existing := repository.runs[existingID]
		if run.ConfigurationHash == "" || existing.ConfigurationHash == "" || run.ConfigurationHash != existing.ConfigurationHash {
			return model.Run{}, fmt.Errorf("%w: idempotency key has a different configuration", ErrConflict)
		}
		return existing, nil
	}
	if _, exists := repository.runs[run.ID]; exists {
		return model.Run{}, ErrConflict
	}
	storedSnapshot, err := repository.createCandidateSnapshotLocked(snapshot)
	if err != nil {
		return model.Run{}, err
	}
	run.CandidateSnapshotID = storedSnapshot.ID
	return repository.createRunLocked(run, event, outbox)
}

func (repository *MemoryRepository) createRunLocked(
	run model.Run,
	event model.RunEvent,
	outbox model.OutboxMessage,
) (model.Run, error) {
	if existingID, ok := repository.runByKey[run.IdempotencyKey]; ok {
		existing := repository.runs[existingID]
		if existing.ConfigurationHash == "" || run.ConfigurationHash != existing.ConfigurationHash {
			return model.Run{}, fmt.Errorf("%w: idempotency key has a different configuration", ErrConflict)
		}
		return existing, nil
	}
	if _, exists := repository.runs[run.ID]; exists {
		return model.Run{}, ErrConflict
	}
	repository.runs[run.ID] = run
	repository.runByKey[run.IdempotencyKey] = run.ID
	event.RunID = run.ID
	event.ID = repository.nextEventID + 1
	repository.nextEventID = event.ID
	event.CreatedAt = time.Now().UTC()
	repository.events[run.ID] = append(repository.events[run.ID], event)
	outbox.ID = repository.nextOutboxID + 1
	repository.nextOutboxID = outbox.ID
	outbox.CreatedAt = time.Now().UTC()
	outbox.AvailableAt = time.Now().UTC()
	repository.outbox = append(repository.outbox, outbox)
	return run, nil
}

func (repository *MemoryRepository) GetRun(_ context.Context, id string) (model.Run, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	run, ok := repository.runs[id]
	if !ok {
		return model.Run{}, ErrNotFound
	}
	return run, nil
}

func (repository *MemoryRepository) ListRuns(_ context.Context) ([]model.Run, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	runs := make([]model.Run, 0, len(repository.runs))
	for _, run := range repository.runs {
		runs = append(runs, run)
	}
	sort.Slice(runs, func(i, j int) bool { return runs[i].CreatedAt.After(runs[j].CreatedAt) })
	return runs, nil
}

func (repository *MemoryRepository) FindRunByIdempotencyKey(_ context.Context, key string) (model.Run, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	id, ok := repository.runByKey[key]
	if !ok {
		return model.Run{}, ErrNotFound
	}
	return repository.runs[id], nil
}

func (repository *MemoryRepository) TransitionRun(
	_ context.Context,
	runID string,
	from model.RunStatus,
	to model.RunStatus,
	event model.RunEvent,
) (model.Run, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	run, ok := repository.runs[runID]
	if !ok {
		return model.Run{}, ErrNotFound
	}
	if run.Status != from {
		return model.Run{}, fmt.Errorf("%w: current status is %s", ErrInvalidState, run.Status)
	}
	if err := model.TransitionRun(from, to); err != nil {
		return model.Run{}, errors.Join(ErrInvalidState, err)
	}
	now := time.Now().UTC()
	run.Status = to
	if to == model.RunRunning && run.StartedAt == nil {
		run.StartedAt = &now
	}
	if model.IsTerminalRunStatus(to) {
		run.CompletedAt = &now
	}
	repository.runs[runID] = run
	event.RunID = runID
	event.Status = to
	event.ID = repository.nextEventID + 1
	repository.nextEventID = event.ID
	event.CreatedAt = now
	repository.events[runID] = append(repository.events[runID], event)
	return run, nil
}

func (repository *MemoryRepository) UpdateRunProgress(
	_ context.Context,
	runID string,
	completed int,
	failed int,
	event model.RunEvent,
) error {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	run, ok := repository.runs[runID]
	if !ok {
		return ErrNotFound
	}
	if run.Status != model.RunRunning {
		return fmt.Errorf("%w: current status is %s", ErrInvalidState, run.Status)
	}
	run.CompletedCases = completed
	run.FailedCases = failed
	repository.runs[runID] = run
	event = prepareRunProgressEvent(event, runID)
	event.ID = repository.nextEventID + 1
	repository.nextEventID = event.ID
	repository.events[runID] = append(repository.events[runID], event)
	return nil
}

func (repository *MemoryRepository) CancelRun(
	_ context.Context,
	runID string,
	event model.RunEvent,
) (model.Run, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	run, ok := repository.runs[runID]
	if !ok {
		return model.Run{}, ErrNotFound
	}
	if run.Status != model.RunQueued && run.Status != model.RunRunning {
		return model.Run{}, fmt.Errorf("%w: current status is %s", ErrInvalidState, run.Status)
	}
	now := time.Now().UTC()
	run.Status = model.RunCancelled
	run.CompletedAt = &now
	repository.runs[runID] = run
	event.RunID = runID
	event.Status = model.RunCancelled
	event.ID = repository.nextEventID + 1
	repository.nextEventID = event.ID
	if event.CreatedAt.IsZero() {
		event.CreatedAt = now
	}
	repository.events[runID] = append(repository.events[runID], event)
	return run, nil
}

func (repository *MemoryRepository) CompleteRun(
	_ context.Context,
	run model.Run,
	results []model.CaseResult,
	metrics []model.MetricResult,
	event model.RunEvent,
) (bool, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	existing, ok := repository.runs[run.ID]
	if !ok {
		return false, ErrNotFound
	}
	if model.IsTerminalRunStatus(existing.Status) {
		return false, nil
	}
	if run.Status != model.RunSucceeded && run.Status != model.RunFailed && run.Status != model.RunCancelled {
		return false, fmt.Errorf("%w: completion status %s is not terminal", ErrInvalidState, run.Status)
	}
	if !model.CanTransitionRun(existing.Status, run.Status) {
		return false, fmt.Errorf("%w: %s -> %s", ErrInvalidState, existing.Status, run.Status)
	}
	preparedResults := make([]model.CaseResult, len(results))
	for index, result := range results {
		prepared, err := prepareCaseResult(result)
		if err != nil {
			return false, err
		}
		preparedResults[index] = prepared
	}
	now := time.Now().UTC()
	if run.CompletedAt == nil {
		run.CompletedAt = &now
	}
	repository.runs[run.ID] = run
	repository.caseResults[run.ID] = preparedResults
	repository.metrics[run.ID] = append([]model.MetricResult(nil), metrics...)
	event.RunID = run.ID
	event.Status = run.Status
	event.ID = repository.nextEventID + 1
	repository.nextEventID = event.ID
	event.CreatedAt = now
	repository.events[run.ID] = append(repository.events[run.ID], event)
	return true, nil
}

func (repository *MemoryRepository) ListCaseResults(
	_ context.Context,
	runID string,
) ([]model.CaseResult, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if _, ok := repository.runs[runID]; !ok {
		return nil, ErrNotFound
	}
	return append([]model.CaseResult(nil), repository.caseResults[runID]...), nil
}

func (repository *MemoryRepository) ListMetricResults(
	_ context.Context,
	runID string,
) ([]model.MetricResult, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if _, ok := repository.runs[runID]; !ok {
		return nil, ErrNotFound
	}
	return append([]model.MetricResult(nil), repository.metrics[runID]...), nil
}

func (repository *MemoryRepository) CreateReviewSession(
	_ context.Context,
	session model.ReviewSession,
	items []model.ReviewItem,
) (model.ReviewSession, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, ok := repository.runs[session.RunID]; !ok {
		return model.ReviewSession{}, ErrNotFound
	}
	for _, existing := range repository.reviews {
		if existing.RunID == session.RunID && existing.Name == session.Name {
			return model.ReviewSession{}, ErrConflict
		}
	}
	session.Summary = model.CalculateReviewSummary(items)
	repository.reviews[session.ID] = session
	repository.reviewItems[session.ID] = append([]model.ReviewItem(nil), items...)
	return session, nil
}

func (repository *MemoryRepository) GetReviewSession(_ context.Context, id string) (model.ReviewSession, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	session, ok := repository.reviews[id]
	if !ok {
		return model.ReviewSession{}, ErrNotFound
	}
	return session, nil
}

func (repository *MemoryRepository) ListReviewSessions(
	_ context.Context,
	runID string,
) ([]model.ReviewSession, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if runID != "" {
		if _, ok := repository.runs[runID]; !ok {
			return nil, ErrNotFound
		}
	}
	sessions := make([]model.ReviewSession, 0, len(repository.reviews))
	for _, session := range repository.reviews {
		if runID == "" || session.RunID == runID {
			sessions = append(sessions, session)
		}
	}
	sort.Slice(sessions, func(i, j int) bool { return sessions[i].CreatedAt.After(sessions[j].CreatedAt) })
	return sessions, nil
}

func (repository *MemoryRepository) ListReviewItems(
	_ context.Context,
	sessionID string,
) ([]model.ReviewItem, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if _, ok := repository.reviews[sessionID]; !ok {
		return nil, ErrNotFound
	}
	items := append([]model.ReviewItem(nil), repository.reviewItems[sessionID]...)
	sort.Slice(items, func(i, j int) bool { return items[i].Ordinal < items[j].Ordinal })
	return items, nil
}

func (repository *MemoryRepository) UpdateReviewItem(
	_ context.Context,
	item model.ReviewItem,
) (model.ReviewItem, model.ReviewSession, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	session, ok := repository.reviews[item.SessionID]
	if !ok {
		return model.ReviewItem{}, model.ReviewSession{}, ErrNotFound
	}
	if session.Status == model.ReviewStatusCompleted {
		return model.ReviewItem{}, model.ReviewSession{}, fmt.Errorf("%w: review session is completed", ErrInvalidState)
	}
	items := repository.reviewItems[item.SessionID]
	for index := range items {
		if items[index].ID != item.ID {
			continue
		}
		if len(item.Decisions) > 0 {
			for _, incoming := range item.Decisions {
				replaced := false
				for decisionIndex := range items[index].Decisions {
					if items[index].Decisions[decisionIndex].Reviewer != incoming.Reviewer {
						continue
					}
					items[index].Decisions[decisionIndex] = incoming
					replaced = true
					break
				}
				if !replaced {
					items[index].Decisions = append(items[index].Decisions, incoming)
				}
				if incoming.ReviewOutput != nil {
					items[index].ReviewOutput = incoming.ReviewOutput
				}
			}
			latest := items[index].Decisions[len(items[index].Decisions)-1]
			items[index].Verdict = latest.Verdict
			items[index].Score = latest.Score
			items[index].Notes = latest.Notes
			items[index].Reviewer = latest.Reviewer
			reviewedAt := latest.ReviewedAt
			items[index].ReviewedAt = &reviewedAt
		} else {
			items[index].Verdict = item.Verdict
			items[index].Score = item.Score
			items[index].Notes = item.Notes
			items[index].Reviewer = item.Reviewer
			items[index].ReviewedAt = item.ReviewedAt
			if item.ReviewOutput != nil {
				items[index].ReviewOutput = item.ReviewOutput
			}
		}
		updated := items[index]
		repository.reviewItems[item.SessionID] = items
		session.Summary = model.CalculateReviewSummary(items)
		repository.reviews[item.SessionID] = session
		return updated, session, nil
	}
	return model.ReviewItem{}, model.ReviewSession{}, ErrNotFound
}

func (repository *MemoryRepository) AdjudicateReviewItem(
	_ context.Context,
	sessionID string,
	itemID string,
	verdict model.ReviewVerdict,
	reviewOutput map[string]any,
	adjudicator string,
	adjudicatedAt time.Time,
) (model.ReviewItem, model.ReviewSession, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	session, ok := repository.reviews[sessionID]
	if !ok {
		return model.ReviewItem{}, model.ReviewSession{}, ErrNotFound
	}
	if session.Status == model.ReviewStatusCompleted {
		return model.ReviewItem{}, model.ReviewSession{}, fmt.Errorf("%w: review session is completed", ErrInvalidState)
	}
	items := repository.reviewItems[sessionID]
	for index := range items {
		if items[index].ID != itemID {
			continue
		}
		items[index].FinalVerdict = &verdict
		items[index].FinalReviewOutput = reviewOutput
		items[index].Adjudicator = adjudicator
		items[index].AdjudicatedAt = &adjudicatedAt
		items[index].Verdict = verdict
		updated := items[index]
		repository.reviewItems[sessionID] = items
		session.Summary = model.CalculateReviewSummary(items)
		repository.reviews[sessionID] = session
		return updated, session, nil
	}
	return model.ReviewItem{}, model.ReviewSession{}, ErrNotFound
}

func (repository *MemoryRepository) CompleteReviewSession(
	_ context.Context,
	sessionID string,
	completedAt time.Time,
) (model.ReviewSession, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	session, ok := repository.reviews[sessionID]
	if !ok {
		return model.ReviewSession{}, ErrNotFound
	}
	if session.Status == model.ReviewStatusCompleted {
		return session, nil
	}
	items := repository.reviewItems[sessionID]
	if err := model.ValidateReviewCompletion(session, items); err != nil {
		return model.ReviewSession{}, fmt.Errorf("%w: %w", ErrInvalidState, err)
	}
	session.Summary = model.CalculateReviewSummary(items)
	session.Status = model.ReviewStatusCompleted
	session.CompletedAt = &completedAt
	repository.reviews[sessionID] = session
	return session, nil
}

func (repository *MemoryRepository) AppendEvent(
	_ context.Context,
	event model.RunEvent,
) (model.RunEvent, error) {
	if event.Data == nil {
		event.Data = map[string]any{}
	}
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, ok := repository.runs[event.RunID]; !ok {
		return model.RunEvent{}, ErrNotFound
	}
	event.ID = repository.nextEventID + 1
	repository.nextEventID = event.ID
	event.CreatedAt = time.Now().UTC()
	repository.events[event.RunID] = append(repository.events[event.RunID], event)
	return event, nil
}

func (repository *MemoryRepository) ListEventsAfter(
	_ context.Context,
	runID string,
	afterID int64,
) ([]model.RunEvent, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if _, ok := repository.runs[runID]; !ok {
		return nil, ErrNotFound
	}
	var events []model.RunEvent
	for _, event := range repository.events[runID] {
		if event.ID > afterID {
			events = append(events, event)
		}
	}
	return events, nil
}

func (repository *MemoryRepository) AppendAudit(
	_ context.Context,
	event model.AuditEvent,
) (model.AuditEvent, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	event.ID = repository.nextAuditID + 1
	repository.nextAuditID = event.ID
	event.CreatedAt = time.Now().UTC()
	repository.audits = append(repository.audits, event)
	return event, nil
}

func (repository *MemoryRepository) ListOutbox(
	_ context.Context,
	limit int,
) ([]model.OutboxMessage, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if limit <= 0 {
		limit = 100
	}
	var messages []model.OutboxMessage
	for _, message := range repository.outbox {
		if message.PublishedAt == nil && !message.AvailableAt.After(time.Now().UTC()) {
			messages = append(messages, message)
			if len(messages) == limit {
				break
			}
		}
	}
	return messages, nil
}

func (repository *MemoryRepository) MarkOutboxPublished(_ context.Context, id int64) error {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	for index := range repository.outbox {
		if repository.outbox[index].ID == id {
			now := time.Now().UTC()
			repository.outbox[index].PublishedAt = &now
			return nil
		}
	}
	return ErrNotFound
}

func (repository *MemoryRepository) MarkOutboxFailed(_ context.Context, id int64, message string) error {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	for index := range repository.outbox {
		if repository.outbox[index].ID == id {
			repository.outbox[index].Attempts++
			repository.outbox[index].LastError = message
			repository.outbox[index].AvailableAt = time.Now().UTC().Add(time.Duration(repository.outbox[index].Attempts) * time.Second)
			return nil
		}
	}
	return ErrNotFound
}
