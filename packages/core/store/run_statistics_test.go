package store

import (
	"context"
	"math"
	"os"
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestRunExecutionStatistics(t *testing.T) {
	t.Run("memory", func(t *testing.T) {
		repository := NewMemoryRepository()
		for _, result := range statisticsResults() {
			repository.caseResults[result.RunID] = append(repository.caseResults[result.RunID], result)
		}
		assertRunStatistics(t, repository)
	})
	t.Run("postgres", func(t *testing.T) {
		url := os.Getenv("SOLUTIONBENCH_TEST_DATABASE_URL")
		if url == "" {
			t.Skip("SOLUTIONBENCH_TEST_DATABASE_URL is not set")
		}
		repository, err := OpenPostgres(context.Background(), url)
		if err != nil {
			t.Fatal(err)
		}
		tx := repository.db.Begin()
		t.Cleanup(func() { tx.Rollback() })
		if err := tx.Exec("CREATE TEMP TABLE case_results (run_id text, status text, latency_ms bigint) ON COMMIT DROP").Error; err != nil {
			t.Fatal(err)
		}
		for _, result := range statisticsResults() {
			if err := tx.Exec("INSERT INTO case_results VALUES (?, ?, ?)", result.RunID, result.Status, result.LatencyMS).Error; err != nil {
				t.Fatal(err)
			}
		}
		assertRunStatistics(t, &PostgresRepository{db: tx})
	})
}

func statisticsResults() []model.CaseResult {
	return []model.CaseResult{
		{RunID: "mixed", Status: "succeeded", LatencyMS: 100, Attempts: 2},
		{RunID: "mixed", Status: "failed", LatencyMS: 300},
		{RunID: "mixed", Status: "running", LatencyMS: 99999},
		{RunID: "failed", Status: "failed", LatencyMS: 200},
		{RunID: "zero", Status: "succeeded", LatencyMS: 0},
		{RunID: "excluded", Status: "succeeded", LatencyMS: 99999},
	}
}

func assertRunStatistics(t *testing.T, repository Repository) {
	t.Helper()
	stats, err := repository.GetRunExecutionStatistics(context.Background(), []string{"mixed", "failed", "zero", "empty"})
	if err != nil {
		t.Fatal(err)
	}
	if len(stats) != 4 {
		t.Fatalf("unexpected scope: %+v", stats)
	}
	for id, expected := range map[string]struct {
		completed, succeeded, failed int
		rate, mean                   float64
	}{"mixed": {2, 1, 1, 0.5, 200}, "failed": {1, 0, 1, 0, 200}, "zero": {1, 1, 0, 1, 0}} {
		actual := stats[id]
		if actual.CompletedCases != expected.completed || actual.SucceededCases != expected.succeeded || actual.FailedCases != expected.failed {
			t.Fatalf("%s counts: %+v", id, actual)
		}
		for _, pair := range []struct {
			actual *float64
			want   float64
		}{{actual.SuccessRate, expected.rate}, {actual.LatencyMeanMS, expected.mean}} {
			if pair.actual == nil || math.Abs(*pair.actual-pair.want) > 0.00001 {
				t.Fatalf("%s: want %v, got %+v", id, pair.want, actual)
			}
		}
	}
	empty := stats["empty"]
	if empty.CompletedCases != 0 || empty.SuccessRate != nil || empty.LatencyMeanMS != nil {
		t.Fatalf("no results must not invent zero measurements: %+v", empty)
	}
	stats, err = repository.GetRunExecutionStatistics(context.Background(), nil)
	if err != nil || len(stats) != 0 {
		t.Fatalf("empty request: %+v %v", stats, err)
	}
}
