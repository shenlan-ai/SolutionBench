package report

import "github.com/shenlan-ai/SolutionBench/packages/core/model"

func redactResult(result model.CaseResult, fields []string) model.CaseResult {
	result.RawOutput = redactMap(result.RawOutput, fields)
	result.NormalizedOutput = redactMap(result.NormalizedOutput, fields)
	if len(fields) == 0 {
		return result
	}
	result.Error = redactError(result.Error)
	result.AttemptErrors = append([]model.ExecutionError(nil), result.AttemptErrors...)
	for i := range result.AttemptErrors {
		result.AttemptErrors[i] = *redactError(&result.AttemptErrors[i])
	}
	return result
}

func redactError(original *model.ExecutionError) *model.ExecutionError {
	if original == nil {
		return nil
	}
	result := *original
	if result.ProviderRaw != "" {
		result.ProviderRaw = "[REDACTED]"
	}
	if result.Message != "" {
		result.Message = "[REDACTED]"
	}
	return &result
}

func redactReview(item model.ReviewItem, fields []string) model.ReviewItem {
	item.Input = redactMap(item.Input, fields)
	item.ReferenceOutput = redactMap(item.ReferenceOutput, fields)
	item.NormalizedOutput = redactMap(item.NormalizedOutput, fields)
	item.ReviewOutput = redactMap(item.ReviewOutput, fields)
	item.FinalReviewOutput = redactMap(item.FinalReviewOutput, fields)
	if len(fields) > 0 {
		if item.Notes != "" {
			item.Notes = "[REDACTED]"
		}
		item.Decisions = append([]model.ReviewDecision(nil), item.Decisions...)
		for i := range item.Decisions {
			item.Decisions[i].ReviewOutput = redactMap(item.Decisions[i].ReviewOutput, fields)
			if item.Decisions[i].Notes != "" {
				item.Decisions[i].Notes = "[REDACTED]"
			}
		}
	}
	return item
}

func redactDocument(document model.RunReport) model.RunReport {
	fields := document.DatasetVersion.Schema.SensitiveFields
	document.CaseResults = append([]model.CaseResult(nil), document.CaseResults...)
	for i := range document.CaseResults {
		document.CaseResults[i] = redactResult(document.CaseResults[i], fields)
	}
	document.Reviews = append([]model.ReviewReport(nil), document.Reviews...)
	for i := range document.Reviews {
		document.Reviews[i].Items = append([]model.ReviewItem(nil), document.Reviews[i].Items...)
		for j := range document.Reviews[i].Items {
			document.Reviews[i].Items[j] = redactReview(document.Reviews[i].Items[j], fields)
		}
	}
	return document
}
