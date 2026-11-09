package plans

import (
	"errors"
	"fmt"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

var ErrEvaluationUnavailable = errors.New("evaluation method unavailable")

func ValidateEvaluationAvailability(snapshot model.PlanSnapshot, externalExecutor bool) error {
	for _, binding := range snapshot.Evaluations {
		switch binding.MethodKind {
		case model.EvaluationMethodDeterministic, model.EvaluationMethodPerformanceCost, model.EvaluationMethodHumanReview:
		case model.EvaluationMethodLLMJudge, model.EvaluationMethodPythonPlugin:
			if !externalExecutor {
				return fmt.Errorf("%w: %s", ErrEvaluationUnavailable, binding.MethodKind)
			}
		default:
			return fmt.Errorf("%w: %s", ErrEvaluationUnavailable, binding.MethodKind)
		}
	}
	return nil
}
