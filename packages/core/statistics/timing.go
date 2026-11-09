package statistics

import "github.com/shenlan-ai/SolutionBench/packages/core/model"

func RunThroughput(run model.Run, samples int) (float64, bool) {
	if samples <= 0 || run.StartedAt == nil || run.CompletedAt == nil || !run.CompletedAt.After(*run.StartedAt) {
		return 0, false
	}
	return float64(samples) / run.CompletedAt.Sub(*run.StartedAt).Seconds(), true
}
