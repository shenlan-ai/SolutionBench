package store

import (
	"context"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func (repository *PostgresRepository) GetRunExecutionStatistics(ctx context.Context, runIDs []string) (map[string]model.RunExecutionStatistics, error) {
	statistics := make(map[string]model.RunExecutionStatistics, len(runIDs))
	if len(runIDs) == 0 {
		return statistics, nil
	}
	for _, id := range runIDs {
		statistics[id] = model.RunExecutionStatistics{}
	}
	var rows []struct {
		RunID                        string
		model.RunExecutionStatistics `gorm:"embedded"`
	}
	err := repository.db.WithContext(ctx).Raw(`
		SELECT run_id, COUNT(*) AS completed_cases,
		       COUNT(*) FILTER (WHERE status = 'succeeded') AS succeeded_cases,
		       COUNT(*) FILTER (WHERE status = 'failed') AS failed_cases,
		       COUNT(*) FILTER (WHERE status = 'succeeded')::double precision / COUNT(*) AS success_rate,
		       AVG(latency_ms)::double precision AS latency_mean_ms
		FROM case_results WHERE run_id IN ? AND status IN ('succeeded', 'failed')
		GROUP BY run_id
	`, runIDs).Scan(&rows).Error
	if err != nil {
		return nil, translateError(err)
	}
	for _, row := range rows {
		statistics[row.RunID] = row.RunExecutionStatistics
	}
	return statistics, nil
}

func (repository *MemoryRepository) GetRunExecutionStatistics(ctx context.Context, runIDs []string) (map[string]model.RunExecutionStatistics, error) {
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	repository.mu.RLock()
	defer repository.mu.RUnlock()
	statistics := make(map[string]model.RunExecutionStatistics, len(runIDs))
	for _, id := range runIDs {
		stat := model.RunExecutionStatistics{}
		var total float64
		for _, result := range repository.caseResults[id] {
			switch result.Status {
			case "succeeded":
				stat.SucceededCases++
			case "failed":
				stat.FailedCases++
			default:
				continue
			}
			latency := float64(result.LatencyMS)
			stat.CompletedCases++
			total += latency
		}
		if stat.CompletedCases > 0 {
			rate := float64(stat.SucceededCases) / float64(stat.CompletedCases)
			mean := total / float64(stat.CompletedCases)
			stat.SuccessRate, stat.LatencyMeanMS = &rate, &mean
		}
		statistics[id] = stat
	}
	return statistics, nil
}
