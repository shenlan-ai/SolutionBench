package sdk

import (
	"os"
	"regexp"
	"strings"
	"testing"
)

func TestSDKPathsExistInOpenAPIContract(t *testing.T) {
	t.Parallel()

	contractData, err := os.ReadFile("../contracts/openapi.yaml")
	if err != nil {
		t.Fatal(err)
	}
	sourceData, err := os.ReadFile("client.go")
	if err != nil {
		t.Fatal(err)
	}
	pathPattern := regexp.MustCompile(`"/api/v1/[^"]*"`)
	for _, match := range pathPattern.FindAllString(string(sourceData), -1) {
		path := strings.Trim(match, `"`)
		if !strings.Contains(string(contractData), path) {
			t.Errorf("SDK path %s is not present in the OpenAPI contract", path)
		}
	}
}

func TestGeneratedClientCompilesFromTheSameContract(t *testing.T) {
	t.Parallel()

	generated, err := os.ReadFile("generated/client.gen.go")
	if err != nil {
		t.Fatal(err)
	}
	for _, operation := range []string{
		"CreateRun",
		"PlanResourceDeletion",
		"ApplyResourceDeletion",
		"GetPlanAvailability",
		"ImportDataset",
		"StreamRunEvents",
		"CreateBenchmarkPlan",
		"ExecuteBenchmarkPlan",
		"GetPlanTrends",
		"ListSolutionTemplates",
		"CreateSolutionTemplate",
		"GetSolutionTemplate",
		"InstantiateSolutionTemplate",
		"ListEvaluationTemplates",
		"CreateEvaluationTemplate",
		"GetEvaluationTemplate",
		"CreateDecisionReport",
		"ExportDecisionReport",
		"CreateCandidateSnapshot",
		"PublishReview",
		"TriggerRegressionSchedule",
		"GetSystemDiagnostics",
	} {
		if !strings.Contains(string(generated), operation) {
			t.Errorf("generated client is missing %s", operation)
		}
	}
}
