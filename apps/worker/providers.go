package main

import (
	"context"
	"errors"
	"fmt"

	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	coderunner "github.com/shenlan-ai/SolutionBench/runners/code"
	httprunner "github.com/shenlan-ai/SolutionBench/runners/http"
)

type ProviderRegistry struct {
	OpenAI *httprunner.OpenAIProvider
	HTTP   *httprunner.HTTPProvider
	Code   *coderunner.Provider
}

func (registry ProviderRegistry) For(task model.Task) (execution.Provider, error) {
	switch task.Kind {
	case model.TaskKindTextClassification, model.TaskKindSingleStage, model.TaskKindOCR, model.TaskKindASR, model.TaskKindTTS:
		if registry.HTTP == nil || registry.Code == nil {
			return nil, errors.New("provider registry is incomplete")
		}
		return &MultiProvider{
			Task:   task,
			OpenAI: httprunner.NewOpenAIProvider(task.Labels),
			HTTP:   registry.HTTP,
			Code:   registry.Code,
		}, nil
	default:
		return nil, fmt.Errorf("unsupported task kind %q", task.Kind)
	}
}

type MultiProvider struct {
	Task   model.Task
	OpenAI *httprunner.OpenAIProvider
	HTTP   *httprunner.HTTPProvider
	Code   *coderunner.Provider
}

func (provider *MultiProvider) Execute(
	ctx context.Context,
	request execution.Request,
) execution.Result {
	switch request.Provider {
	case model.ProviderOpenAICompatible:
		return provider.OpenAI.Execute(ctx, request)
	case model.ProviderHTTP:
		return provider.HTTP.Execute(ctx, request)
	case model.ProviderPythonCode:
		return provider.Code.Execute(ctx, request)
	default:
		return execution.Result{
			Error: &model.ExecutionError{
				Class:     string(execution.ErrorConfiguration),
				Code:      "unsupported_provider",
				Message:   fmt.Sprintf("unsupported provider %q", request.Provider),
				Retryable: false,
			},
		}
	}
}
