package store

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"gorm.io/gorm"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func saveCaseResultsSQL(tx *gorm.DB, results []model.CaseResult) error {
	for start := 0; start < len(results); start += 500 {
		batch := results[start:min(start+500, len(results))]
		rows := make([]map[string]any, 0, len(batch))
		for _, result := range batch {
			if result.ID == "" || result.RunID == "" || result.CaseID == "" {
				return fmt.Errorf("checkpoint requires result, run and case identifiers")
			}
			if result.RawOutput == nil {
				result.RawOutput = map[string]any{}
			}
			if result.NormalizedOutput == nil {
				result.NormalizedOutput = map[string]any{}
			}
			result.Attempt = max(1, result.Attempt)
			result.Attempts = max(1, result.Attempts)
			if result.AttemptErrors == nil {
				result.AttemptErrors = []model.ExecutionError{}
			}
			if result.CreatedAt.IsZero() {
				result.CreatedAt = time.Now().UTC()
			}
			data, err := json.Marshal(result)
			if err != nil {
				return err
			}
			row := map[string]any{}
			if err := json.Unmarshal(data, &row); err != nil {
				return err
			}
			row["raw_output"] = result.RawOutput
			row["normalized_output"] = result.NormalizedOutput
			row["attempt_errors"] = result.AttemptErrors
			row["error_phase"] = result.ErrorPhase
			row["provider_request_id"] = result.ProviderRequestID
			rows = append(rows, row)
		}
		data, err := json.Marshal(rows)
		if err != nil {
			return err
		}
		if err := tx.Exec(`INSERT INTO case_results SELECT * FROM jsonb_populate_recordset(NULL::case_results, ?::jsonb)
    ON CONFLICT(run_id,case_id) DO UPDATE SET status=EXCLUDED.status,raw_output=EXCLUDED.raw_output,
    normalized_output=EXCLUDED.normalized_output,error=EXCLUDED.error,latency_ms=EXCLUDED.latency_ms,
    usage=EXCLUDED.usage,cost_usd=EXCLUDED.cost_usd,attempt=EXCLUDED.attempt,attempts=EXCLUDED.attempts,
    retry_count=EXCLUDED.retry_count,error_phase=EXCLUDED.error_phase,queue_latency_ms=EXCLUDED.queue_latency_ms,
    total_latency_ms=EXCLUDED.total_latency_ms,timeout=EXCLUDED.timeout,rate_limited=EXCLUDED.rate_limited,
    cold_start=EXCLUDED.cold_start,provider_request_id=EXCLUDED.provider_request_id,attempt_errors=EXCLUDED.attempt_errors,
    environment_hash=EXCLUDED.environment_hash,created_at=EXCLUDED.created_at WHERE case_results.status<>'succeeded'`, string(data)).Error; err != nil {
			return err
		}
	}
	return nil
}

func (repository *PostgresRepository) SaveCaseResults(ctx context.Context, results []model.CaseResult) error {
	return translateError(repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error { return saveCaseResultsSQL(tx, results) }))
}

func (repository *MemoryRepository) SaveCaseResults(_ context.Context, results []model.CaseResult) error {
	repository.mu.Lock()
	defer repository.mu.Unlock()
	for _, result := range results {
		if _, ok := repository.runs[result.RunID]; !ok {
			return ErrNotFound
		}
	}
	for _, result := range results {
		existing := repository.caseResults[result.RunID]
		found := false
		for index, item := range existing {
			if item.CaseID == result.CaseID {
				found = true
				if item.Status != "succeeded" {
					existing[index] = result
				}
				break
			}
		}
		if !found {
			existing = append(existing, result)
		}
		repository.caseResults[result.RunID] = existing
	}
	return nil
}

func insertCasesSQL(tx *gorm.DB, cases []model.Case) error {
	for start := 0; start < len(cases); start += 500 {
		batch := cases[start:min(start+500, len(cases))]
		rows := make([]map[string]any, 0, len(batch))
		for _, item := range batch {
			if item.Input == nil {
				item.Input = map[string]any{}
			}
			if item.ReferenceOutput == nil {
				item.ReferenceOutput = map[string]any{}
			}
			if item.Slices == nil {
				item.Slices = map[string]string{}
			}
			if item.Artifacts == nil {
				item.Artifacts = []model.ArtifactRef{}
			}
			data, err := json.Marshal(item)
			if err != nil {
				return err
			}
			row := map[string]any{}
			if err := json.Unmarshal(data, &row); err != nil {
				return err
			}
			row["artifacts"] = item.Artifacts
			rows = append(rows, row)
		}
		data, err := json.Marshal(rows)
		if err != nil {
			return err
		}
		if err := tx.Exec("INSERT INTO cases SELECT * FROM jsonb_populate_recordset(NULL::cases,?::jsonb)", string(data)).Error; err != nil {
			return err
		}
	}
	return nil
}
func (repository *MemoryRepository) ConfirmImportStream(ctx context.Context, sessionID string, version model.DatasetVersion, source CaseSource) (model.DatasetVersion, error) {
	var cases []model.Case
	if err := source(func(batch []model.Case) error { cases = append(cases, batch...); return nil }); err != nil {
		return model.DatasetVersion{}, err
	}
	return repository.ConfirmImport(ctx, sessionID, version, cases)
}
