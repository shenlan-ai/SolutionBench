package server

import (
	"context"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func (app *App) populateRunExecutionStatistics(ctx context.Context, runs []model.Run) error {
	ids := make([]string, 0, len(runs))
	for _, run := range runs {
		ids = append(ids, run.ID)
	}
	statistics, err := app.Repository.GetRunExecutionStatistics(ctx, ids)
	if err != nil {
		return err
	}
	for index := range runs {
		stat := statistics[runs[index].ID]
		runs[index].Summary.Execution = &stat
	}
	return nil
}
