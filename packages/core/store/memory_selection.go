package store

import (
	"context"
	"fmt"
	"sort"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func (repository *MemoryRepository) CreateCandidateSnapshot(
	_ context.Context,
	snapshot model.CandidateSnapshot,
) (model.CandidateSnapshot, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	return repository.createCandidateSnapshotLocked(snapshot)
}

func (repository *MemoryRepository) createCandidateSnapshotLocked(
	snapshot model.CandidateSnapshot,
) (model.CandidateSnapshot, error) {
	if snapshot.ID == "" || snapshot.SolutionID == "" || snapshot.ContentHash == "" {
		return model.CandidateSnapshot{}, fmt.Errorf("%w: candidate snapshot id, solution id, and content hash are required", ErrConflict)
	}
	for _, existing := range repository.snapshots {
		if existing.SolutionID == snapshot.SolutionID && existing.ContentHash == snapshot.ContentHash {
			return existing, nil
		}
	}
	if _, exists := repository.snapshots[snapshot.ID]; exists {
		return model.CandidateSnapshot{}, ErrConflict
	}
	repository.snapshots[snapshot.ID] = snapshot
	return snapshot, nil
}

func (repository *MemoryRepository) GetCandidateSnapshot(
	_ context.Context,
	id string,
) (model.CandidateSnapshot, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	snapshot, ok := repository.snapshots[id]
	if !ok {
		return model.CandidateSnapshot{}, ErrNotFound
	}
	return snapshot, nil
}

func (repository *MemoryRepository) ListCandidateSnapshots(
	_ context.Context,
	solutionID string,
) ([]model.CandidateSnapshot, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	result := make([]model.CandidateSnapshot, 0)
	for _, snapshot := range repository.snapshots {
		if solutionID == "" || snapshot.SolutionID == solutionID {
			result = append(result, snapshot)
		}
	}
	sort.Slice(result, func(i, j int) bool { return result[i].CreatedAt.After(result[j].CreatedAt) })
	return result, nil
}

func (repository *MemoryRepository) CreateBenchmarkPlan(
	_ context.Context,
	plan model.BenchmarkPlan,
) (model.BenchmarkPlan, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	for _, existing := range repository.plans {
		if existing.Name == plan.Name && existing.Version == plan.Version {
			return model.BenchmarkPlan{}, ErrConflict
		}
	}
	if _, exists := repository.plans[plan.ID]; exists {
		return model.BenchmarkPlan{}, ErrConflict
	}
	repository.plans[plan.ID] = plan
	return plan, nil
}

func (repository *MemoryRepository) GetBenchmarkPlan(
	_ context.Context,
	id string,
) (model.BenchmarkPlan, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	plan, ok := repository.plans[id]
	if !ok {
		return model.BenchmarkPlan{}, ErrNotFound
	}
	return plan, nil
}

func (repository *MemoryRepository) ListBenchmarkPlans(
	_ context.Context,
) ([]model.BenchmarkPlan, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	result := make([]model.BenchmarkPlan, 0, len(repository.plans))
	for _, plan := range repository.plans {
		if repository.isResourceDeleted("plans", plan.ID, "") {
			continue
		}
		result = append(result, plan)
	}
	sort.Slice(result, func(i, j int) bool { return result[i].CreatedAt.After(result[j].CreatedAt) })
	return result, nil
}

func (repository *MemoryRepository) CreatePlanExecution(
	_ context.Context,
	execution model.PlanExecution,
	group model.RunGroup,
	items []model.PlanMatrixItem,
	runs []model.Run,
	events []model.RunEvent,
	outbox []model.OutboxMessage,
) (model.PlanExecution, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if existingID, ok := repository.executionByKey[execution.IdempotencyKey]; ok {
		existing := repository.executions[existingID]
		if existing.PlanID != execution.PlanID || existing.PlanVersion != execution.PlanVersion {
			return model.PlanExecution{}, ErrConflict
		}
		return existing, nil
	}
	if _, exists := repository.plans[execution.PlanID]; !exists {
		return model.PlanExecution{}, ErrNotFound
	}
	if _, exists := repository.executions[execution.ID]; exists {
		return model.PlanExecution{}, ErrConflict
	}
	if _, exists := repository.runGroups[group.ID]; exists {
		return model.PlanExecution{}, ErrConflict
	}
	if err := validatePlanExecutionPayload(execution, group, items, runs, events, outbox); err != nil {
		return model.PlanExecution{}, err
	}
	for index := range runs {
		if _, exists := repository.runs[runs[index].ID]; exists {
			return model.PlanExecution{}, ErrConflict
		}
		if _, exists := repository.runByKey[runs[index].IdempotencyKey]; exists {
			return model.PlanExecution{}, ErrConflict
		}
	}
	repository.runGroups[group.ID] = group
	repository.groupMembers[group.ID] = make([]string, 0, len(runs))
	for index := range runs {
		run := runs[index]
		if run.Tags == nil {
			run.Tags = map[string]string{}
		}
		repository.runs[run.ID] = run
		repository.runByKey[run.IdempotencyKey] = run.ID
		repository.groupMembers[group.ID] = append(repository.groupMembers[group.ID], run.ID)
		event := events[index]
		event.RunID = run.ID
		event.ID = repository.nextEventID + 1
		repository.nextEventID = event.ID
		event.CreatedAt = time.Now().UTC()
		repository.events[run.ID] = append(repository.events[run.ID], event)
	}
	for index := range outbox {
		outbox[index].ID = repository.nextOutboxID + 1
		repository.nextOutboxID = outbox[index].ID
		if outbox[index].CreatedAt.IsZero() {
			outbox[index].CreatedAt = time.Now().UTC()
		}
		if outbox[index].AvailableAt.IsZero() {
			outbox[index].AvailableAt = outbox[index].CreatedAt
		}
		repository.outbox = append(repository.outbox, outbox[index])
	}
	execution.ItemCount = len(items)
	repository.executions[execution.ID] = execution
	repository.executionByKey[execution.IdempotencyKey] = execution.ID
	repository.matrixItems[execution.ID] = append([]model.PlanMatrixItem(nil), items...)
	return execution, nil
}

func (repository *MemoryRepository) GetPlanExecution(
	_ context.Context,
	id string,
) (model.PlanExecution, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	execution, ok := repository.executions[id]
	if !ok {
		return model.PlanExecution{}, ErrNotFound
	}
	return execution, nil
}

func (repository *MemoryRepository) UpdatePlanExecutionStatus(
	_ context.Context,
	id string,
	status model.PlanExecutionStatus,
	completedAt *time.Time,
) error {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	execution, ok := repository.executions[id]
	if !ok {
		return ErrNotFound
	}
	if execution.Status == status {
		if model.IsTerminalPlanExecutionStatus(status) && execution.CompletedAt == nil && completedAt != nil {
			execution.CompletedAt = completedAt
			repository.executions[id] = execution
		}
		return nil
	}
	if model.IsTerminalPlanExecutionStatus(execution.Status) {
		return fmt.Errorf("%w: terminal plan execution %s cannot transition to %s", ErrInvalidState, execution.Status, status)
	}
	execution.Status = status
	if completedAt != nil && model.IsTerminalPlanExecutionStatus(status) && execution.CompletedAt == nil {
		execution.CompletedAt = completedAt
	}
	repository.executions[id] = execution
	return nil
}

func (repository *MemoryRepository) FindPlanExecutionByIdempotencyKey(
	_ context.Context,
	key string,
) (model.PlanExecution, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	id, ok := repository.executionByKey[key]
	if !ok {
		return model.PlanExecution{}, ErrNotFound
	}
	return repository.executions[id], nil
}

func (repository *MemoryRepository) ListPlanExecutions(
	_ context.Context,
	planID string,
) ([]model.PlanExecution, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	result := make([]model.PlanExecution, 0)
	for _, execution := range repository.executions {
		if planID == "" || execution.PlanID == planID {
			result = append(result, execution)
		}
	}
	sort.Slice(result, func(i, j int) bool { return result[i].CreatedAt.After(result[j].CreatedAt) })
	return result, nil
}

func (repository *MemoryRepository) ListPlanMatrixItems(
	_ context.Context,
	executionID string,
) ([]model.PlanMatrixItem, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if _, ok := repository.executions[executionID]; !ok {
		return nil, ErrNotFound
	}
	items := append([]model.PlanMatrixItem(nil), repository.matrixItems[executionID]...)
	for index := range items {
		if run, ok := repository.runs[items[index].RunID]; ok {
			items[index].Status = run.Status
		} else {
			items[index].Status = ""
		}
	}
	return items, nil
}

func (repository *MemoryRepository) CreateProjectTemplate(
	_ context.Context,
	template model.ProjectTemplate,
) (model.ProjectTemplate, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	key := template.ID + "@" + template.Version
	if _, exists := repository.projectTemplates[key]; exists {
		return model.ProjectTemplate{}, ErrConflict
	}
	template.Source = model.TemplateSourceUser
	repository.projectTemplates[key] = template
	return template, nil
}

func (repository *MemoryRepository) GetProjectTemplate(
	_ context.Context,
	id string,
	version string,
) (model.ProjectTemplate, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if version != "" {
		template, ok := repository.projectTemplates[id+"@"+version]
		if !ok {
			return model.ProjectTemplate{}, ErrNotFound
		}
		return template, nil
	}
	var latest model.ProjectTemplate
	for _, template := range repository.projectTemplates {
		if template.ID != id {
			continue
		}
		if latest.ID == "" || template.CreatedAt.After(latest.CreatedAt) {
			latest = template
		}
	}
	if latest.ID == "" {
		return model.ProjectTemplate{}, ErrNotFound
	}
	return latest, nil
}

func (repository *MemoryRepository) ListProjectTemplates(
	_ context.Context,
) ([]model.ProjectTemplate, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	result := make([]model.ProjectTemplate, 0, len(repository.projectTemplates))
	for _, template := range repository.projectTemplates {
		result = append(result, template)
	}
	sort.Slice(result, func(i, j int) bool {
		if result[i].ID == result[j].ID {
			return result[i].Version > result[j].Version
		}
		return result[i].CreatedAt.After(result[j].CreatedAt)
	})
	return result, nil
}

func (repository *MemoryRepository) CreateRubric(
	_ context.Context,
	rubric model.Rubric,
) (model.Rubric, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	for _, existing := range repository.rubrics {
		if existing.Name == rubric.Name && existing.Version == rubric.Version {
			return model.Rubric{}, ErrConflict
		}
	}
	if _, exists := repository.rubrics[rubric.ID]; exists {
		return model.Rubric{}, ErrConflict
	}
	repository.rubrics[rubric.ID] = rubric
	return rubric, nil
}

func (repository *MemoryRepository) GetRubric(_ context.Context, id string) (model.Rubric, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	rubric, ok := repository.rubrics[id]
	if !ok {
		return model.Rubric{}, ErrNotFound
	}
	return rubric, nil
}

func (repository *MemoryRepository) ListRubrics(_ context.Context, taskID string) ([]model.Rubric, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	result := make([]model.Rubric, 0)
	for _, rubric := range repository.rubrics {
		if taskID == "" || rubric.TaskID == taskID {
			result = append(result, rubric)
		}
	}
	sort.Slice(result, func(i, j int) bool { return result[i].CreatedAt.After(result[j].CreatedAt) })
	return result, nil
}

func (repository *MemoryRepository) CreateJudgeResults(
	_ context.Context,
	results []model.JudgeResult,
) error {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	for _, result := range results {
		for _, existing := range repository.judgeResults[result.RunID] {
			if existing.ID == result.ID {
				return ErrConflict
			}
		}
		if _, ok := repository.runs[result.RunID]; !ok {
			return ErrNotFound
		}
		if _, ok := repository.rubrics[result.RubricID]; !ok {
			return ErrNotFound
		}
		repository.judgeResults[result.RunID] = append(repository.judgeResults[result.RunID], result)
	}
	return nil
}

func (repository *MemoryRepository) ListJudgeResults(
	_ context.Context,
	runID string,
) ([]model.JudgeResult, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if _, ok := repository.runs[runID]; !ok {
		return nil, ErrNotFound
	}
	return append([]model.JudgeResult(nil), repository.judgeResults[runID]...), nil
}

func (repository *MemoryRepository) CreateDecisionReport(
	_ context.Context,
	report model.DecisionReport,
) (model.DecisionReport, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, exists := repository.decisions[report.ID]; exists {
		return model.DecisionReport{}, ErrConflict
	}
	if _, ok := repository.runs[report.BaselineRunID]; !ok {
		return model.DecisionReport{}, ErrNotFound
	}
	repository.decisions[report.ID] = report
	return report, nil
}

func (repository *MemoryRepository) GetDecisionReport(
	_ context.Context,
	id string,
) (model.DecisionReport, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	report, ok := repository.decisions[id]
	if !ok {
		return model.DecisionReport{}, ErrNotFound
	}
	return report, nil
}

func (repository *MemoryRepository) ListDecisionReports(
	_ context.Context,
	planID string,
	executionID string,
) ([]model.DecisionReport, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	result := make([]model.DecisionReport, 0)
	for _, report := range repository.decisions {
		if planID != "" && report.PlanID != planID {
			continue
		}
		if executionID != "" && report.ExecutionID != executionID {
			continue
		}
		result = append(result, report)
	}
	sort.Slice(result, func(i, j int) bool { return result[i].CreatedAt.After(result[j].CreatedAt) })
	return result, nil
}

func (repository *MemoryRepository) CreateRegressionSchedule(
	_ context.Context,
	schedule model.RegressionSchedule,
) (model.RegressionSchedule, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	for _, existing := range repository.schedules {
		if existing.PlanID == schedule.PlanID && existing.Name == schedule.Name {
			return model.RegressionSchedule{}, ErrConflict
		}
	}
	if _, ok := repository.plans[schedule.PlanID]; !ok {
		return model.RegressionSchedule{}, ErrNotFound
	}
	repository.schedules[schedule.ID] = schedule
	return schedule, nil
}

func (repository *MemoryRepository) GetRegressionSchedule(
	_ context.Context,
	id string,
) (model.RegressionSchedule, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	schedule, ok := repository.schedules[id]
	if !ok {
		return model.RegressionSchedule{}, ErrNotFound
	}
	return schedule, nil
}

func (repository *MemoryRepository) ListRegressionSchedules(
	_ context.Context,
	enabledOnly bool,
) ([]model.RegressionSchedule, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	result := make([]model.RegressionSchedule, 0)
	for _, schedule := range repository.schedules {
		if enabledOnly && !schedule.Enabled {
			continue
		}
		result = append(result, schedule)
	}
	sort.Slice(result, func(i, j int) bool { return result[i].NextRunAt.Before(result[j].NextRunAt) })
	return result, nil
}

func (repository *MemoryRepository) UpdateRegressionSchedule(
	_ context.Context,
	schedule model.RegressionSchedule,
) (model.RegressionSchedule, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, ok := repository.schedules[schedule.ID]; !ok {
		return model.RegressionSchedule{}, ErrNotFound
	}
	for id, existing := range repository.schedules {
		if id != schedule.ID && existing.PlanID == schedule.PlanID && existing.Name == schedule.Name {
			return model.RegressionSchedule{}, ErrConflict
		}
	}
	repository.schedules[schedule.ID] = schedule
	return schedule, nil
}

func (repository *MemoryRepository) CreateRegressionEvent(
	_ context.Context,
	event model.RegressionEvent,
) (model.RegressionEvent, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if _, ok := repository.schedules[event.ScheduleID]; !ok {
		return model.RegressionEvent{}, ErrNotFound
	}
	for _, existing := range repository.regressions[event.ScheduleID] {
		if existing.ExecutionID == event.ExecutionID && existing.Kind == event.Kind {
			return existing, nil
		}
	}
	repository.regressions[event.ScheduleID] = append(repository.regressions[event.ScheduleID], event)
	return event, nil
}

func (repository *MemoryRepository) ListRegressionEvents(
	_ context.Context,
	scheduleID string,
) ([]model.RegressionEvent, error) {
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	if scheduleID != "" {
		if _, ok := repository.schedules[scheduleID]; !ok {
			return nil, ErrNotFound
		}
	}
	result := make([]model.RegressionEvent, 0)
	for id, events := range repository.regressions {
		if scheduleID != "" && id != scheduleID {
			continue
		}
		result = append(result, events...)
	}
	sort.Slice(result, func(i, j int) bool { return result[i].CreatedAt.After(result[j].CreatedAt) })
	return result, nil
}

func (repository *MemoryRepository) AppendOutbox(
	_ context.Context,
	message model.OutboxMessage,
) (model.OutboxMessage, error) {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if message.IdempotencyKey != "" {
		for _, existing := range repository.outbox {
			if existing.IdempotencyKey == message.IdempotencyKey {
				return existing, nil
			}
		}
	}
	message.ID = repository.nextOutboxID + 1
	repository.nextOutboxID = message.ID
	if message.CreatedAt.IsZero() {
		message.CreatedAt = time.Now().UTC()
	}
	if message.AvailableAt.IsZero() {
		message.AvailableAt = message.CreatedAt
	}
	repository.outbox = append(repository.outbox, message)
	return message, nil
}
