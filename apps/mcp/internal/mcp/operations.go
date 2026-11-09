package mcp

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	sdk "github.com/shenlan-ai/SolutionBench/packages/sdk-go"
)

const maxInlineImport = 4 * 1024 * 1024

type operationReference struct {
	Kind    string `json:"kind"`
	ID      string `json:"id"`
	Version string `json:"version,omitempty"`
	Hash    string `json:"content_hash"`
}

type operationPlan struct {
	ID         string
	Operation  string
	Request    map[string]any
	Hash       string
	References []operationReference
	ExpiresAt  time.Time
	State      string
	Result     any
	Failure    error
}

type operationFailure struct {
	Message string
	Details map[string]any
}

func (failure *operationFailure) Error() string { return failure.Message }
func operationError(code, message string, details map[string]any) error {
	if details == nil {
		details = map[string]any{}
	}
	details["code"] = code
	return &operationFailure{Message: message, Details: details}
}

func cloneObject(value map[string]any) (map[string]any, error) {
	data, err := json.Marshal(value)
	if err != nil {
		return nil, err
	}
	var result map[string]any
	err = json.Unmarshal(data, &result)
	return result, err
}

func (server *Server) planChange(ctx context.Context, operation string, input map[string]any) (any, error) {
	validator, ok := payloadValidators[operation]
	if !ok {
		return nil, fmt.Errorf("unsupported operation %q", operation)
	}
	payload, err := cloneObject(input)
	if err != nil {
		return nil, err
	}
	if err := validator.Validate(payload); err != nil {
		return nil, fmt.Errorf("invalid %s payload: %w", operation, err)
	}
	if operation == "import_dataset" {
		if content, ok := payload["content_base64"].(string); ok {
			decoded, err := base64.StdEncoding.DecodeString(content)
			if err != nil {
				return nil, errors.New("content_base64 is invalid")
			}
			if len(decoded) > maxInlineImport {
				return nil, errors.New("inline import exceeds 4 MiB; use a completed upload_id or existing artifact_id")
			}
		}
	}
	references, preview, err := server.pinReferences(ctx, operation, payload)
	if err != nil {
		return nil, err
	}
	hash, err := common.HashJSON(payload)
	if err != nil {
		return nil, err
	}
	token, err := randomToken()
	if err != nil {
		return nil, err
	}
	server.mu.Lock()
	if server.PlanTTL <= 0 {
		server.PlanTTL = 15 * time.Minute
	}
	if server.plans == nil {
		server.plans = map[string]*operationPlan{}
	}
	server.removeExpiredPlans(time.Now())
	expires := time.Now().UTC().Add(server.PlanTTL)
	server.plans[token] = &operationPlan{ID: token, Operation: operation, Request: payload, Hash: hash, References: references, ExpiresAt: expires, State: "pending"}
	ttl := server.PlanTTL
	server.mu.Unlock()
	summary, err := cloneObject(payload)
	if err != nil {
		return nil, err
	}
	if content, exists := summary["content_base64"].(string); exists {
		decoded, _ := base64.StdEncoding.DecodeString(content)
		delete(summary, "content_base64")
		summary["source_size_bytes"] = len(decoded)
		summary["source_content_hash"] = fmt.Sprintf("sha256:%x", sha256.Sum256(decoded))
	}
	return map[string]any{"operation_plan_id": token, "plan_id": token, "operation": operation, "state": "pending", "request": redactPreview(summary), "request_hash": hash, "references": references, "preview": preview, "expires_at": expires, "expires_in_seconds": int(ttl.Seconds()), "validation_status": "platform_validation_pending", "expected_changes": expectedChanges(operation), "next_tool": "apply_change", "next_arguments": map[string]any{"operation_plan_id": token}, "authorization": "Apply only within the user's explicit authorization; existing authorization need not be requested again.", "migration": "Raw compatibility-tool arguments preview only. Apply the returned operation_plan_id."}, nil
}

func expectedChanges(operation string) []string {
	switch operation {
	case "import_dataset":
		return []string{"create one ImportSession and source Artifact only if bytes are uploaded; DatasetVersion awaits confirmation"}
	case "confirm_import":
		return []string{"confirm import fields and create one immutable DatasetVersion with Cases"}
	case "execute_benchmark_plan":
		return []string{"create one PlanExecution and its Run matrix; configured providers may incur costs"}
	case "create_run":
		return []string{"create one queued Run; configured providers may incur costs"}
	case "publish_review":
		return []string{"publish a completed Run review as a derived DatasetVersion"}
	default:
		return []string{operation + " through the Platform API"}
	}
}

func redactPreview(value any) any {
	switch node := value.(type) {
	case map[string]any:
		result := map[string]any{}
		for key, item := range node {
			lower := strings.ToLower(key)
			if lower == "api_key" || lower == "authorization" || lower == "password" || lower == "access_token" {
				if text, ok := item.(string); ok && (text == "" || strings.HasPrefix(text, "secret://")) {
					result[key] = text
				} else {
					result[key] = "[redacted; use a secret:// reference]"
				}
			} else {
				result[key] = redactPreview(item)
			}
		}
		return result
	case []any:
		result := make([]any, len(node))
		for i, item := range node {
			result[i] = redactPreview(item)
		}
		return result
	default:
		return value
	}
}

func (server *Server) pinReferences(ctx context.Context, operation string, payload map[string]any) ([]operationReference, map[string]any, error) {
	refs := []operationReference{}
	preview := map[string]any{}
	add := func(kind, id, version string, value any) error {
		hash, err := common.HashJSON(value)
		if err != nil {
			return err
		}
		refs = append(refs, operationReference{Kind: kind, ID: id, Version: version, Hash: hash})
		return nil
	}
	pinTask := func() error {
		task, err := server.Client.GetTask(ctx, stringArgument(payload, "task_id"))
		if err != nil {
			return err
		}
		if version := stringArgument(payload, "task_version"); version != "" && version != task.Version {
			return errors.New("task_version does not match the persisted Task revision")
		}
		if operation != "create_run" {
			payload["task_version"] = task.Version
		}
		return add("tasks", task.ID, task.Version, task)
	}
	switch operation {
	case "instantiate_solution":
		if err := pinTask(); err != nil {
			return nil, nil, err
		}
		template, err := server.Client.GetSolutionTemplate(ctx, stringArgument(payload, "template_id"), stringArgument(payload, "version"))
		if err != nil {
			return nil, nil, err
		}
		payload["version"] = template.Version
		if err := add("solution-templates", template.ID, template.Version, template); err != nil {
			return nil, nil, err
		}
	case "create_run":
		// The legacy Run API takes immutable resource IDs, so no latest-version resolution is needed.
		for _, entry := range [][2]string{{"tasks", "task_id"}, {"dataset-versions", "dataset_version_id"}, {"solutions", "solution_id"}} {
			id := stringArgument(payload, entry[1])
			if err := add(entry[0], id, "", id); err != nil {
				return nil, nil, err
			}
		}
	case "create_benchmark_plan":
		if err := pinTask(); err != nil {
			return nil, nil, err
		}
		version, err := server.Client.GetDatasetVersion(ctx, stringArgument(payload, "dataset_version_id"))
		if err != nil {
			return nil, nil, err
		}
		if err := add("dataset-versions", version.ID, fmt.Sprint(version.Version), version); err != nil {
			return nil, nil, err
		}
		for _, item := range payload["solution_revisions"].([]any) {
			ref := item.(map[string]any)
			solution, err := server.Client.GetSolution(ctx, stringArgument(ref, "solution_id"))
			if err != nil {
				return nil, nil, err
			}
			if stringArgument(ref, "version") != solution.Version {
				return nil, nil, errors.New("solution revision mismatch; discover exact versions before planning")
			}
			if err := add("solutions", solution.ID, solution.Version, solution); err != nil {
				return nil, nil, err
			}
		}
		for _, item := range payload["evaluation_bindings"].([]any) {
			binding := item.(map[string]any)
			template, err := server.Client.GetEvaluationTemplate(ctx, stringArgument(binding, "template_id"), stringArgument(binding, "template_version"))
			if err != nil {
				return nil, nil, err
			}
			if err := add("evaluation-templates", template.ID, template.Version, template); err != nil {
				return nil, nil, err
			}
		}
	case "execute_benchmark_plan":
		plan, err := server.Client.GetBenchmarkPlan(ctx, stringArgument(payload, "benchmark_plan_id"))
		if err != nil {
			return nil, nil, err
		}
		availability, err := server.Client.GetPlanAvailability(ctx, plan.ID)
		if err != nil {
			return nil, nil, err
		}
		if !availability.Executable {
			return nil, nil, operationError("plan_unavailable", "BenchmarkPlan dependencies are unavailable; inspect availability", map[string]any{"blockers": availability.Blockers})
		}
		if err := add("plans", plan.ID, plan.Version, plan); err != nil {
			return nil, nil, err
		}
		preview = map[string]any{"benchmark_plan_id": plan.ID, "version": plan.Version, "dataset_version_id": plan.DatasetVersionID, "solutions": plan.SolutionRevisions, "repetitions": plan.Repetitions, "execution_policy": plan.ExecutionPolicy, "cost_estimate": "unknown"}
	case "import_dataset":
		dataset, err := server.Client.GetDataset(ctx, stringArgument(payload, "dataset_id"))
		if err != nil {
			return nil, nil, err
		}
		if err := add("datasets", dataset.ID, "", dataset); err != nil {
			return nil, nil, err
		}
		if id := stringArgument(payload, "artifact_id"); id != "" {
			artifact, err := server.Client.GetArtifact(ctx, id)
			if err != nil {
				return nil, nil, err
			}
			if err := add("artifacts", id, "", artifact); err != nil {
				return nil, nil, err
			}
		}
		if id := stringArgument(payload, "upload_id"); id != "" {
			upload, err := server.Client.GetUpload(ctx, id)
			if err != nil {
				return nil, nil, err
			}
			if upload.Status != "completed" || upload.ArtifactID == "" {
				return nil, nil, errors.New("upload_id must reference a completed upload")
			}
			if err := add("uploads", id, "", upload); err != nil {
				return nil, nil, err
			}
		}
	case "confirm_import":
		session, err := server.Client.GetImportSession(ctx, stringArgument(payload, "import_id"))
		if err != nil {
			return nil, nil, err
		}
		if err := add("import-sessions", session.ID, "", session); err != nil {
			return nil, nil, err
		}
	case "submit_review_output", "complete_review", "publish_review":
		session, err := server.Client.GetReview(ctx, stringArgument(payload, "run_id"), stringArgument(payload, "review_id"))
		if err != nil {
			return nil, nil, err
		}
		if err := add("reviews", session.ID, "", session); err != nil {
			return nil, nil, err
		}
	}
	return refs, preview, nil
}

func (server *Server) applyChange(ctx context.Context, token, expectedOperation string) (any, error) {
	server.mu.Lock()
	pending, ok := server.plans[token]
	if !ok {
		server.mu.Unlock()
		return nil, operationError("operation_plan_unknown", "plan_id is unknown; plan first, or reconcile resources after MCP restart", map[string]any{"next_tool": "plan_change"})
	}
	if expectedOperation != "" && pending.Operation != expectedOperation {
		server.mu.Unlock()
		return nil, operationError("operation_plan_mismatch", "plan_id is for a different operation", nil)
	}
	if pending.State == "applying" {
		server.mu.Unlock()
		return nil, operationError("operation_in_progress", "operation is already applying; wait and query the same operation_plan_id", map[string]any{"operation_plan_id": token})
	}
	if time.Now().After(pending.ExpiresAt) {
		delete(server.plans, token)
		server.mu.Unlock()
		return nil, operationError("operation_plan_expired", "plan_id has expired; reconcile resources before creating a new plan", nil)
	}
	if pending.State == "succeeded" {
		result := pending.Result
		server.mu.Unlock()
		return result, nil
	}
	if pending.State == "failed" || pending.State == "outcome_unknown" {
		err := pending.Failure
		server.mu.Unlock()
		return nil, err
	}
	pending.State = "applying"
	server.mu.Unlock()
	result, sent, err := server.executePending(ctx, pending)
	server.mu.Lock()
	defer server.mu.Unlock()
	if err == nil {
		pending.State = "succeeded"
		pending.Result = result
		pending.Request = nil
		return result, nil
	}
	pending.State = "failed"
	var apiError *sdk.APIError
	if sent && (!errors.As(err, &apiError) || apiError.StatusCode >= 500 || apiError.StatusCode == 408) {
		pending.State = "outcome_unknown"
		err = operationError("outcome_unknown", "write outcome is unknown; inspect existing resources before planning again", map[string]any{"operation_plan_id": token, "operation": pending.Operation, "request_hash": pending.Hash, "correlation_id": "mcp:" + token, "references": pending.References, "cause": err.Error(), "recovery_tools": []string{"list_tasks", "list_datasets", "list_solutions", "list_benchmark_plans", "list_plan_executions", "get_import_session", "get_run_review"}})
	}
	pending.Failure = err
	// Never retain inline dataset bytes after a write attempt.
	pending.Request = nil
	return nil, err
}

func (server *Server) executePending(ctx context.Context, pending *operationPlan) (any, bool, error) {
	payload, err := cloneObject(pending.Request)
	if err != nil {
		return nil, false, err
	}
	refs, _, err := server.pinReferences(ctx, pending.Operation, payload)
	if err != nil {
		return nil, false, err
	}
	hash, err := common.HashJSON(payload)
	if err != nil {
		return nil, false, err
	}
	referencesHash, _ := common.HashJSON(refs)
	previousHash, _ := common.HashJSON(pending.References)
	if hash != pending.Hash || referencesHash != previousHash {
		return nil, false, operationError("operation_plan_stale", "resource content changed after preview; discover and replan", nil)
	}
	client := *server.Client
	client.CorrelationID = "mcp:" + pending.ID
	result, err := dispatchMutation(ctx, &client, pending.Operation, payload, "mcp:"+pending.ID)
	return result, true, err
}

func dispatchMutation(ctx context.Context, client *sdk.Client, operation string, payload map[string]any, key string) (any, error) {
	switch operation {
	case "create_dataset":
		return client.CreateDataset(ctx, payload)
	case "create_task":
		return client.CreateTask(ctx, payload)
	case "instantiate_solution":
		parameters, _ := payload["parameters"].(map[string]any)
		return client.InstantiateSolution(ctx, stringArgument(payload, "template_id"), stringArgument(payload, "version"), stringArgument(payload, "task_id"), stringArgument(payload, "task_version"), parameters)
	case "create_solution_template":
		var template model.SolutionTemplate
		if err := decodePayload(payload, &template); err != nil {
			return nil, err
		}
		return client.CreateSolutionTemplate(ctx, template)
	case "create_evaluation_template":
		var template model.EvaluationTemplate
		if err := decodePayload(payload, &template); err != nil {
			return nil, err
		}
		return client.CreateEvaluationTemplate(ctx, template)
	case "create_benchmark_plan":
		var plan model.BenchmarkPlan
		if err := decodePayload(payload, &plan); err != nil {
			return nil, err
		}
		return client.CreateBenchmarkPlan(ctx, plan)
	case "confirm_import":
		return client.ConfirmImport(ctx, stringArgument(payload, "import_id"), payload["confirmation"])
	case "import_dataset":
		request := sdk.ImportRequest{Format: stringArgument(payload, "format"), Filename: stringArgument(payload, "filename"), ArtifactID: stringArgument(payload, "artifact_id"), UploadID: stringArgument(payload, "upload_id"), IDField: stringArgument(payload, "id_field"), LabelField: stringArgument(payload, "label_field"), ReferenceFields: stringSliceArgument(payload, "reference_fields"), SensitiveFields: stringSliceArgument(payload, "sensitive_fields")}
		if days, ok := payload["retention_days"].(float64); ok {
			request.RetentionDays = int(days)
		}
		if content, exists := payload["content_base64"].(string); exists {
			decoded, err := base64.StdEncoding.DecodeString(content)
			if err != nil {
				return nil, err
			}
			request.Reader = bytes.NewReader(decoded)
		}
		return client.ImportDataset(ctx, stringArgument(payload, "dataset_id"), request)
	case "create_run":
		return client.CreateRun(ctx, payload, key)
	case "execute_benchmark_plan":
		if provided := stringArgument(payload, "idempotency_key"); provided != "" {
			key = provided
		}
		return client.ExecuteBenchmarkPlan(ctx, stringArgument(payload, "benchmark_plan_id"), key)
	case "submit_review_output":
		body, err := cloneObject(payload)
		if err != nil {
			return nil, err
		}
		delete(body, "run_id")
		delete(body, "review_id")
		delete(body, "item_id")
		item, session, err := client.UpdateReviewItem(ctx, stringArgument(payload, "run_id"), stringArgument(payload, "review_id"), stringArgument(payload, "item_id"), body)
		return map[string]any{"item": item, "session": session}, err
	case "complete_review":
		return client.CompleteReview(ctx, stringArgument(payload, "run_id"), stringArgument(payload, "review_id"))
	case "publish_review":
		return client.PublishReview(ctx, stringArgument(payload, "run_id"), stringArgument(payload, "review_id"))
	default:
		return nil, fmt.Errorf("unsupported operation %q", operation)
	}
}

func decodePayload(payload any, target any) error {
	data, err := json.Marshal(payload)
	if err != nil {
		return err
	}
	return json.Unmarshal(data, target)
}
func (server *Server) removeExpiredPlans(now time.Time) {
	for id, pending := range server.plans {
		if pending.State != "applying" && now.After(pending.ExpiresAt) {
			delete(server.plans, id)
		}
	}
}
func (server *Server) cleanupPlans(ctx context.Context) {
	ticker := time.NewTicker(time.Minute)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case now := <-ticker.C:
			server.mu.Lock()
			server.removeExpiredPlans(now)
			server.mu.Unlock()
		}
	}
}
