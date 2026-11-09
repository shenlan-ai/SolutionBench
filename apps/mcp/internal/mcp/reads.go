package mcp

import (
	"context"
	"fmt"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	sdk "github.com/shenlan-ai/SolutionBench/packages/sdk-go"
)

func pageOptions(args map[string]any) sdk.PageOptions {
	limit, _ := args["limit"].(float64)
	return sdk.PageOptions{Cursor: stringArgument(args, "cursor"), Limit: int(limit), Search: stringArgument(args, "q"), Status: stringArgument(args, "status"), Scope: stringArgument(args, "scope")}
}

func (server *Server) readTool(ctx context.Context, name string, args map[string]any) (any, error) {
	client := server.Client
	options := pageOptions(args)
	switch name {
	case "get_metric_fields":
		return client.GetMetricFields(ctx)
	case "preview_metric":
		return client.PreviewMetric(ctx, args)
	case "list_tasks":
		return client.ListTasksPage(ctx, options)
	case "get_task":
		return client.GetTask(ctx, stringArgument(args, "task_id"))
	case "list_datasets":
		return client.ListDatasetsPage(ctx, options)
	case "get_dataset":
		return client.GetDataset(ctx, stringArgument(args, "dataset_id"))
	case "list_dataset_versions":
		return client.ListDatasetVersionsPage(ctx, stringArgument(args, "dataset_id"), options)
	case "get_dataset_version":
		return client.GetDatasetVersion(ctx, stringArgument(args, "dataset_version_id"))
	case "list_dataset_cases":
		return client.ListDatasetCasesPage(ctx, stringArgument(args, "dataset_version_id"), options)
	case "get_import_session":
		return client.GetImportSession(ctx, stringArgument(args, "import_id"))
	case "list_solutions":
		return client.ListSolutionsPage(ctx, options)
	case "get_solution":
		return client.GetSolution(ctx, stringArgument(args, "solution_id"))
	case "list_solution_templates":
		items, err := client.ListSolutionTemplates(ctx, model.ProviderType(stringArgument(args, "provider")))
		return map[string]any{"items": items, "complete": true}, err
	case "get_solution_template":
		return client.GetSolutionTemplate(ctx, stringArgument(args, "template_id"), stringArgument(args, "version"))
	case "list_evaluation_templates":
		items, err := client.ListEvaluationTemplates(ctx, model.EvaluationMethodKind(stringArgument(args, "method_kind")))
		return map[string]any{"items": items, "complete": true}, err
	case "get_evaluation_template":
		return client.GetEvaluationTemplate(ctx, stringArgument(args, "template_id"), stringArgument(args, "version"))
	case "validate_solution":
		return client.ValidateSolution(ctx, stringArgument(args, "solution_id"))
	case "get_run":
		return client.GetRun(ctx, stringArgument(args, "run_id"))
	case "list_run_results":
		return client.ListRunResultsPage(ctx, stringArgument(args, "run_id"), options)
	case "get_run_result":
		return client.GetRunResult(ctx, stringArgument(args, "run_id"), stringArgument(args, "result_id"))
	case "get_run_report":
		return client.GetRunReport(ctx, stringArgument(args, "run_id"))
	case "compare_runs":
		return client.CompareRuns(ctx, stringSliceArgument(args, "run_ids"))
	case "evaluate_gate":
		return client.EvaluationGate(ctx, args)
	case "list_run_groups":
		return client.ListRunGroups(ctx)
	case "list_benchmark_plans":
		return client.ListBenchmarkPlansPage(ctx, options)
	case "get_benchmark_plan":
		return client.GetBenchmarkPlan(ctx, stringArgument(args, "plan_id"))
	case "list_plan_executions":
		return client.ListPlanExecutions(ctx, stringArgument(args, "plan_id"))
	case "get_plan_execution":
		return client.GetPlanExecution(ctx, stringArgument(args, "execution_id"))
	case "get_plan_decision_report":
		return client.GetPlanDecisionReport(ctx, stringArgument(args, "plan_id"))
	case "get_plan_trends":
		return client.GetPlanTrends(ctx, stringArgument(args, "plan_id"))
	case "list_run_reviews":
		return client.ListReviews(ctx, stringArgument(args, "run_id"))
	case "get_run_review":
		return client.GetReview(ctx, stringArgument(args, "run_id"), stringArgument(args, "review_id"))
	case "list_review_items":
		return client.ListReviewItemsPage(ctx, stringArgument(args, "run_id"), stringArgument(args, "review_id"), options)
	case "list_regression_schedules":
		return client.ListRegressionSchedules(ctx, boolArgument(args, "enabled_only"))
	case "system_diagnostics":
		return client.Diagnostics(ctx)
	default:
		return nil, fmt.Errorf("unknown read tool %q", name)
	}
}
