package process

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"sort"
	"strings"
	"time"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	coreschema "github.com/shenlan-ai/SolutionBench/packages/core/schema"
)

func (service *Service) PublishReviewDatasetVersion(
	ctx context.Context,
	runID string,
	reviewID string,
	now time.Time,
) (model.DatasetVersion, error) {
	run, err := service.Repository.GetRun(ctx, runID)
	if err != nil {
		return model.DatasetVersion{}, fmt.Errorf("load review run: %w", err)
	}
	session, err := service.Repository.GetReviewSession(ctx, reviewID)
	if err != nil {
		return model.DatasetVersion{}, fmt.Errorf("load review session: %w", err)
	}
	if session.RunID != run.ID {
		return model.DatasetVersion{}, errors.New("review session does not belong to the run")
	}
	items, err := service.Repository.ListReviewItems(ctx, reviewID)
	if err != nil {
		return model.DatasetVersion{}, fmt.Errorf("load review items: %w", err)
	}
	if err := model.ValidateReviewPublication(session, items); err != nil {
		return model.DatasetVersion{}, err
	}
	task, err := service.Repository.GetTask(ctx, run.TaskID)
	if err != nil {
		return model.DatasetVersion{}, fmt.Errorf("load review task: %w", err)
	}
	if len(task.OutputSchema) == 0 {
		return model.DatasetVersion{}, errors.New("review publication requires a Task reference contract")
	}
	validator, err := coreschema.Compile(task.OutputSchema)
	if err != nil {
		return model.DatasetVersion{}, fmt.Errorf("compile Task reference contract: %w", err)
	}
	source, err := service.Repository.GetDatasetVersion(ctx, run.DatasetVersionID)
	if err != nil {
		return model.DatasetVersion{}, fmt.Errorf("load source dataset version: %w", err)
	}
	sourceCases, err := service.Repository.ListCases(ctx, source.ID)
	if err != nil {
		return model.DatasetVersion{}, fmt.Errorf("load source dataset cases: %w", err)
	}
	if len(sourceCases) == 0 {
		return model.DatasetVersion{}, errors.New("source dataset version has no cases")
	}
	itemsByCaseID := make(map[string]model.ReviewItem, len(items))
	for _, item := range items {
		itemsByCaseID[item.CaseID] = item
	}
	derivedCases := make([]model.Case, 0, len(sourceCases))
	referenceFields := append([]string(nil), source.Schema.ReferenceFields...)
	for _, sourceCase := range sourceCases {
		item, exists := itemsByCaseID[sourceCase.ID]
		if !exists {
			return model.DatasetVersion{}, fmt.Errorf(
				"review item for case %s is missing",
				sourceCase.ExternalID,
			)
		}
		reviewOutput, ok := model.ResolveFinalReviewOutput(item)
		if !ok {
			return model.DatasetVersion{}, fmt.Errorf(
				"review item for case %s has no resolved structured output",
				sourceCase.ExternalID,
			)
		}
		referenceOutput, fields, mapErr := mapReviewOutput(
			reviewOutput,
			session.ReviewConfig.PublishMapping,
		)
		if mapErr != nil {
			return model.DatasetVersion{}, fmt.Errorf("case %s: %w", sourceCase.ExternalID, mapErr)
		}
		if err := validator.Validate(referenceOutput); err != nil {
			return model.DatasetVersion{}, fmt.Errorf(
				"case %s violates the Task reference contract: %w",
				sourceCase.ExternalID,
				err,
			)
		}
		referenceFields = appendUniqueStrings(referenceFields, fields...)
		derived := sourceCase
		derived.ID = common.NewID("case")
		derived.DatasetVersionID = ""
		derived.ReferenceOutput = referenceOutput
		contentHash, hashErr := common.HashJSON(map[string]any{
			"external_id":      derived.ExternalID,
			"input":            derived.Input,
			"reference_output": derived.ReferenceOutput,
			"slices":           derived.Slices,
			"artifacts":        derived.Artifacts,
			"ordinal":          derived.Ordinal,
		})
		if hashErr != nil {
			return model.DatasetVersion{}, hashErr
		}
		derived.ContentHash = contentHash
		derivedCases = append(derivedCases, derived)
	}
	versions, err := service.Repository.ListDatasetVersions(ctx, source.DatasetID)
	if err != nil {
		return model.DatasetVersion{}, fmt.Errorf("list dataset versions: %w", err)
	}
	nextVersion := 1
	if len(versions) > 0 {
		sort.Slice(versions, func(i, j int) bool { return versions[i].Version < versions[j].Version })
		nextVersion = versions[len(versions)-1].Version + 1
	}
	mappingHash, err := common.HashJSON(session.ReviewConfig.PublishMapping)
	if err != nil {
		return model.DatasetVersion{}, fmt.Errorf("hash review publication mapping: %w", err)
	}
	contentHash, err := common.HashJSON(derivedCases)
	if err != nil {
		return model.DatasetVersion{}, fmt.Errorf("hash derived dataset version: %w", err)
	}
	if now.IsZero() {
		now = time.Now().UTC()
	}
	derivedID := common.NewID("dataset_version")
	for index := range derivedCases {
		derivedCases[index].DatasetVersionID = derivedID
	}
	schema := source.Schema
	schema.ReferenceFields = referenceFields
	schema.Confirmed = true
	dataCard := source.DataCard
	dataCard.Lineage = append(
		append([]string(nil), dataCard.Lineage...),
		fmt.Sprintf("review:%s", reviewID),
	)
	version := model.DatasetVersion{
		ID:              derivedID,
		DatasetID:       source.DatasetID,
		Version:         nextVersion,
		Status:          model.DatasetVersionActive,
		Schema:          schema,
		SourceManifest:  source.SourceManifest,
		CaseCount:       len(derivedCases),
		ContentHash:     contentHash,
		CreatedAt:       now,
		ConfirmedAt:     &now,
		ImportSessionID: "",
		DataCard:        dataCard,
		Lineage: &model.DatasetLineage{
			SourceDatasetVersionID: source.ID,
			ReviewSessionID:        session.ID,
			SourceRunID:            run.ID,
			EvaluationTemplateID:   session.EvaluationTemplateID,
			EvaluationTemplateVer:  session.EvaluationTemplateVer,
			MappingHash:            mappingHash,
			CreatedAt:              now,
		},
	}
	return service.Repository.CreateDerivedDatasetVersion(ctx, version, derivedCases)
}

func mapReviewOutput(
	output map[string]any,
	mapping map[string]string,
) (map[string]any, []string, error) {
	result := map[string]any{}
	fields := make([]string, 0, len(mapping))
	for sourceField, targetPath := range mapping {
		value, exists := output[sourceField]
		if !exists {
			return nil, nil, fmt.Errorf("review_output.%s is required by the publication mapping", sourceField)
		}
		normalized, pathFields, err := normalizeReferencePath(targetPath)
		if err != nil {
			return nil, nil, err
		}
		if err := setJSONPath(result, normalized, value); err != nil {
			return nil, nil, err
		}
		fields = append(fields, pathFields...)
	}
	return result, fields, nil
}

func normalizeReferencePath(path string) (string, []string, error) {
	path = strings.TrimSpace(path)
	path = strings.TrimPrefix(path, "$.")
	path = strings.TrimPrefix(path, "reference_output.")
	path = strings.TrimPrefix(path, "case.reference_output.")
	path = strings.Trim(path, ".")
	if path == "" {
		return "", nil, errors.New("publication mapping contains an empty target path")
	}
	segments := strings.Split(path, ".")
	for _, segment := range segments {
		if strings.TrimSpace(segment) == "" {
			return "", nil, fmt.Errorf("publication mapping target %q is invalid", path)
		}
	}
	return path, []string{strings.Join(segments, ".")}, nil
}

func setJSONPath(target map[string]any, path string, value any) error {
	segments := strings.Split(path, ".")
	current := target
	for index, segment := range segments {
		if index == len(segments)-1 {
			current[segment] = value
			return nil
		}
		child, exists := current[segment]
		if !exists {
			next := map[string]any{}
			current[segment] = next
			current = next
			continue
		}
		next, ok := child.(map[string]any)
		if !ok {
			encoded, _ := json.Marshal(child)
			return fmt.Errorf("publication mapping target %q conflicts with %s", path, encoded)
		}
		current = next
	}
	return nil
}

func appendUniqueStrings(values []string, additions ...string) []string {
	seen := make(map[string]struct{}, len(values)+len(additions))
	for _, value := range values {
		seen[value] = struct{}{}
	}
	for _, addition := range additions {
		if _, exists := seen[addition]; exists {
			continue
		}
		seen[addition] = struct{}{}
		values = append(values, addition)
	}
	return values
}
