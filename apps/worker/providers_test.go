package main

import (
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	coderunner "github.com/shenlan-ai/SolutionBench/runners/code"
	httprunner "github.com/shenlan-ai/SolutionBench/runners/http"
)

func TestProviderRegistrySupportsGenericHTTP(t *testing.T) {
	t.Parallel()

	registry := ProviderRegistry{
		OpenAI: httprunner.NewOpenAIProvider(nil),
		HTTP:   httprunner.NewHTTPProvider(),
		Code:   coderunner.NewProvider(coderunner.Config{}),
	}
	if _, err := registry.For(model.Task{Kind: model.TaskKindOCR, Labels: []string{}}); err != nil {
		t.Fatal(err)
	}
}
