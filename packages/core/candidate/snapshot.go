package candidate

import (
	"fmt"
	"strings"
	"time"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func Build(solution model.Solution, createdAt time.Time) (model.CandidateSnapshot, error) {
	if solution.ID == "" || solution.TaskID == "" {
		return model.CandidateSnapshot{}, fmt.Errorf("solution id and task id are required")
	}
	if createdAt.IsZero() {
		createdAt = time.Now().UTC()
	}
	manifestHash, err := common.HashJSON(solution.Manifest)
	if err != nil {
		return model.CandidateSnapshot{}, fmt.Errorf("hash solution manifest: %w", err)
	}
	deploymentHash, err := common.HashJSON(solution.Manifest.Config)
	if err != nil {
		return model.CandidateSnapshot{}, fmt.Errorf("hash deployment configuration: %w", err)
	}
	promptHash, err := common.HashJSON(map[string]any{
		"prompt": solution.Manifest.Config["prompt"],
		"system": solution.Manifest.Config["system_prompt"],
	})
	if err != nil {
		return model.CandidateSnapshot{}, fmt.Errorf("hash prompt configuration: %w", err)
	}
	postprocessHash, err := common.HashJSON(map[string]any{
		"mapping": solution.Manifest.Mapping,
		"output":  solution.Manifest.Output,
	})
	if err != nil {
		return model.CandidateSnapshot{}, fmt.Errorf("hash post-processing configuration: %w", err)
	}
	environmentHash, err := common.HashJSON(map[string]any{
		"provider":     solution.Provider,
		"runtime":      solution.Manifest.Runtime,
		"dependencies": solution.Manifest.Dependencies,
	})
	if err != nil {
		return model.CandidateSnapshot{}, fmt.Errorf("hash solution environment: %w", err)
	}
	costModel := map[string]any{}
	for _, key := range []string{
		"input_cost_per_million_tokens",
		"output_cost_per_million_tokens",
		"cost_per_case",
		"cost_per_second",
		"currency",
	} {
		if value, ok := solution.Manifest.Config[key]; ok {
			costModel[key] = value
		}
	}
	dependencies := append([]string{}, solution.Manifest.Dependencies...)
	content := map[string]any{
		"version":          model.CandidateSnapshotVersion,
		"solution_id":      solution.ID,
		"task_id":          solution.TaskID,
		"name":             solution.Name,
		"solution_version": solution.Version,
		"provider":         solution.Provider,
		"model":            stringValue(solution.Manifest.Config["model"]),
		"endpoint":         endpoint(solution.Manifest),
		"endpoint_version": stringValue(solution.Manifest.Config["endpoint_version"]),
		"deployment_hash":  deploymentHash,
		"manifest_hash":    manifestHash,
		"prompt_hash":      promptHash,
		"postprocess_hash": postprocessHash,
		"environment_hash": environmentHash,
		"cost_model":       costModel,
		"region":           stringValue(solution.Manifest.Config["region"]),
		"dependencies":     dependencies,
	}
	contentHash, err := common.HashJSON(content)
	if err != nil {
		return model.CandidateSnapshot{}, fmt.Errorf("hash candidate snapshot: %w", err)
	}
	return model.CandidateSnapshot{
		ID:              common.DeterministicID("snapshot", solution.ID, contentHash),
		SolutionID:      solution.ID,
		TaskID:          solution.TaskID,
		Name:            solution.Name,
		Version:         solution.Version,
		Provider:        solution.Provider,
		Model:           stringValue(solution.Manifest.Config["model"]),
		Endpoint:        endpoint(solution.Manifest),
		EndpointVersion: stringValue(solution.Manifest.Config["endpoint_version"]),
		DeploymentHash:  deploymentHash,
		ManifestHash:    manifestHash,
		PromptHash:      promptHash,
		PostprocessHash: postprocessHash,
		EnvironmentHash: environmentHash,
		CostModel:       costModel,
		Region:          stringValue(solution.Manifest.Config["region"]),
		Dependencies:    dependencies,
		Manifest:        solution.Manifest,
		ContentHash:     contentHash,
		CreatedAt:       createdAt,
	}, nil
}

func endpoint(manifest model.SolutionManifest) string {
	for _, key := range []string{"base_url", "url", "endpoint"} {
		if value := stringValue(manifest.Config[key]); value != "" {
			return strings.TrimRight(value, "/")
		}
	}
	return ""
}

func stringValue(value any) string {
	text, _ := value.(string)
	return strings.TrimSpace(text)
}
