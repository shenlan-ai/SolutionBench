package server

import (
	"encoding/json"
	"strings"
	"testing"
)

func TestCreatePlanRejectsRemovedMetricFields(t *testing.T) {
	t.Parallel()
	for _, field := range []string{"threshold", "weight", "required", "direction"} {
		t.Run(field, func(t *testing.T) {
			var request createPlanRequest
			err := json.Unmarshal([]byte(`{"evaluation_bindings":[{"metrics":[{"name":"accuracy","`+field+`":null}]}]}`), &request)
			if err == nil || !strings.Contains(err.Error(), "metrics[0]."+field) {
				t.Fatalf("expected field rejection, got %v", err)
			}
		})
	}
}

func TestCreatePlanAcceptsVariableMappingsAndDecisionPolicy(t *testing.T) {
	t.Parallel()
	var request createPlanRequest
	err := json.Unmarshal([]byte(`{"evaluation_bindings":[{"metrics":[{"name":"accuracy","enabled":true,"variable_bindings":{"answer":"output.text"}}]}],"decision_policy":{"hard_constraints":[{"metric":"accuracy","threshold":0.8,"required":true}]}}`), &request)
	if err != nil {
		t.Fatal(err)
	}
	if request.EvaluationBindings[0].Metrics[0].VariableBindings["answer"] != "output.text" || len(request.DecisionPolicy.HardConstraints) != 1 {
		t.Fatalf("lost supported plan fields: %#v", request)
	}
}
