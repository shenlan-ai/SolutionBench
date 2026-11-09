package plans

import (
	"errors"
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestEvaluationPreflight(t *testing.T) {
	for _, kind := range []model.EvaluationMethodKind{model.EvaluationMethodLLMJudge, model.EvaluationMethodPythonPlugin} {
		snapshot := model.PlanSnapshot{Evaluations: []model.ResolvedEvaluationBinding{{MethodKind: kind}}}
		if err := ValidateEvaluationAvailability(snapshot, false); !errors.Is(err, ErrEvaluationUnavailable) {
			t.Fatal(err)
		}
		if err := ValidateEvaluationAvailability(snapshot, true); err != nil {
			t.Fatal(err)
		}
	}
}
