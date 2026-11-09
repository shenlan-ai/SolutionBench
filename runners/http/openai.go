package httprunner

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"

	"go.opentelemetry.io/otel/propagation"

	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

type OpenAIProvider struct {
	Client      *http.Client
	MaxAttempts int
	Labels      []string
}

func NewOpenAIProvider(labels []string) *OpenAIProvider {
	return &OpenAIProvider{
		Client:      &http.Client{Timeout: 60 * time.Second},
		MaxAttempts: 3,
		Labels:      append([]string(nil), labels...),
	}
}

func (provider *OpenAIProvider) Execute(
	ctx context.Context,
	request execution.Request,
) execution.Result {
	started := time.Now()
	result := execution.Result{
		RawOutput:        map[string]any{},
		NormalizedOutput: map[string]any{},
		EnvironmentHash:  environmentHash(request.Manifest),
	}
	if timeout := request.Manifest.Runtime.TimeoutSeconds; timeout > 0 {
		var cancel context.CancelFunc
		ctx, cancel = context.WithTimeout(ctx, time.Duration(timeout)*time.Second)
		defer cancel()
	}
	attempts := provider.MaxAttempts
	if rawRetries, exists := request.Manifest.Config["max_retries"]; exists && rawRetries != nil {
		retries := intNumber(rawRetries)
		if retries < 0 {
			retries = 0
		}
		if retries > maxRetries {
			retries = maxRetries
		}
		attempts = retries + 1
	}

	var responseBody map[string]any
	err := execution.Retry(ctx, attempts, func() error {
		var executeErr error
		responseBody, executeErr = provider.executeOnce(ctx, request)
		return executeErr
	})
	result.Latency = time.Since(started)
	if err != nil {
		result.Error = execution.Classify(err)
		return result
	}

	result.RawOutput = responseBody
	result.Usage = extractUsage(responseBody)
	if !request.Manifest.Mapping.IsZero() {
		return result
	}

	content, err := openAIContent(responseBody)
	if err != nil {
		result.Error = execution.Classify(err)
		return result
	}
	promptLabels := provider.Labels
	if configured, ok := request.Manifest.Config["labels"].([]any); ok && len(configured) > 0 {
		promptLabels = make([]string, 0, len(configured))
		for _, label := range configured {
			promptLabels = append(promptLabels, fmt.Sprint(label))
		}
	}
	if request.Manifest.Output == nil {
		result.Error = &model.ExecutionError{
			Class:     string(execution.ErrorConfiguration),
			Code:      "output_mapping_missing",
			Message:   "legacy openai-compatible solutions require output mapping",
			Retryable: false,
		}
		return result
	}
	normalized, err := execution.NormalizeClassification(content, promptLabels, *request.Manifest.Output)
	if err != nil {
		classified := execution.Classify(err)
		if classified != nil {
			classified.ProviderRaw = content
		}
		result.Error = classified
		return result
	}
	result.NormalizedOutput = normalized
	return result
}

func (provider *OpenAIProvider) executeOnce(
	ctx context.Context,
	request execution.Request,
) (map[string]any, error) {
	baseURL := stringConfig(request.Manifest.Config, "base_url")
	modelName := stringConfig(request.Manifest.Config, "model")
	if baseURL == "" || modelName == "" {
		return nil, execution.NewError(
			execution.ErrorConfiguration,
			"missing_openai_config",
			"openai-compatible solutions require config.base_url and config.model",
			nil,
		)
	}
	parsed, err := url.Parse(strings.TrimRight(baseURL, "/") + "/chat/completions")
	if err != nil || parsed.Scheme == "" || parsed.Host == "" {
		return nil, execution.NewError(execution.ErrorConfiguration, "invalid_base_url", "config.base_url is invalid", err)
	}

	systemPrompt := stringConfig(request.Manifest.Config, "system_prompt")
	if _, configured := request.Manifest.Config["system_prompt"]; !configured {
		systemPrompt = fmt.Sprintf(
			"Classify the input text. Return exactly one JSON object with a label field. Allowed labels: %s.",
			strings.Join(provider.Labels, ", "),
		)
	}
	userContent, err := openAIUserContent(request)
	if err != nil {
		return nil, err
	}
	messages := make([]map[string]string, 0, 2)
	if systemPrompt != "" {
		messages = append(messages, map[string]string{"role": "system", "content": systemPrompt})
	}
	messages = append(messages, map[string]string{"role": "user", "content": userContent})
	body := map[string]any{
		"model":    modelName,
		"messages": messages,
	}
	if temperature, ok := request.Manifest.Config["temperature"]; ok {
		body["temperature"] = temperature
	}
	if maxTokens, ok := request.Manifest.Config["max_tokens"]; ok {
		body["max_tokens"] = maxTokens
	}
	if responseFormat, ok := request.Manifest.Config["response_format"]; ok {
		body["response_format"] = responseFormat
	} else {
		body["response_format"] = map[string]any{"type": "json_object"}
	}

	payload, err := json.Marshal(body)
	if err != nil {
		return nil, execution.NewError(execution.ErrorConfiguration, "encode_request", err.Error(), err)
	}
	httpRequest, err := http.NewRequestWithContext(ctx, http.MethodPost, parsed.String(), bytes.NewReader(payload))
	if err != nil {
		return nil, execution.NewError(execution.ErrorConfiguration, "create_request", err.Error(), err)
	}
	httpRequest.Header.Set("Content-Type", "application/json")
	httpRequest.Header.Set("Accept", "application/json")
	if apiKeyReference := stringConfig(request.Manifest.Config, "api_key"); apiKeyReference != "" {
		if !strings.HasPrefix(apiKeyReference, "secret://") {
			return nil, execution.NewError(
				execution.ErrorConfiguration,
				"plaintext_secret",
				"config.api_key must be a secret:// reference",
				nil,
			)
		}
		if request.SecretResolver == nil {
			return nil, execution.NewError(
				execution.ErrorConfiguration,
				"secret_resolver_missing",
				"no Secret resolver is configured",
				nil,
			)
		}
		apiKey, resolveErr := request.SecretResolver.Resolve(ctx, apiKeyReference)
		if resolveErr != nil {
			return nil, execution.NewError(
				execution.ErrorConfiguration,
				"secret_resolution_failed",
				resolveErr.Error(),
				resolveErr,
			)
		}
		httpRequest.Header.Set("Authorization", "Bearer "+apiKey)
	}

	propagation.TraceContext{}.Inject(ctx, propagation.HeaderCarrier(httpRequest.Header))
	response, err := provider.Client.Do(httpRequest)
	if err != nil {
		if errors.Is(ctx.Err(), context.Canceled) {
			return nil, execution.NewError(execution.ErrorCancelled, "cancelled", "OpenAI request was cancelled", err)
		}
		if errors.Is(ctx.Err(), context.DeadlineExceeded) {
			return nil, execution.NewError(execution.ErrorTimeout, "timeout", "OpenAI request timed out", err)
		}
		return nil, execution.NewError(execution.ErrorTransient, "transport_error", err.Error(), err)
	}
	defer response.Body.Close()

	data, err := io.ReadAll(io.LimitReader(response.Body, maxResponseBytes))
	if err != nil {
		return nil, execution.NewError(execution.ErrorTransient, "read_response", err.Error(), err)
	}
	if response.StatusCode < 200 || response.StatusCode >= 300 {
		class := execution.ErrorTransient
		switch response.StatusCode {
		case http.StatusUnauthorized, http.StatusForbidden:
			class = execution.ErrorAuth
		case http.StatusTooManyRequests:
			class = execution.ErrorRateLimit
		case http.StatusRequestTimeout, http.StatusGatewayTimeout:
			class = execution.ErrorTimeout
		}
		message := strings.TrimSpace(string(data))
		if message == "" {
			message = response.Status
		}
		return nil, execution.NewError(class, fmt.Sprintf("http_%d", response.StatusCode), message, nil)
	}
	parsedBody, err := decodeObject(data)
	if err != nil {
		return nil, execution.NewError(execution.ErrorInvalid, "invalid_json_response", err.Error(), err)
	}
	parsedBody["_http_status"] = response.StatusCode
	return parsedBody, nil
}

func openAIUserContent(request execution.Request) (string, error) {
	format := stringConfig(request.Manifest.Config, "user_content_format")
	if format == "text" {
		content, ok := request.Input["input"].(string)
		if !ok || len(request.Input) != 1 {
			return "", execution.NewError(execution.ErrorConfiguration, "invalid_text_input", "text user content requires a single mapped input string", nil)
		}
		return content, nil
	}
	if format != "" && format != "json" {
		return "", execution.NewError(execution.ErrorConfiguration, "invalid_user_content_format", "user_content_format must be json or text", nil)
	}
	data, err := json.Marshal(request.Input)
	if err != nil {
		return "", execution.NewError(execution.ErrorConfiguration, "encode_input", err.Error(), err)
	}
	return string(data), nil
}

func openAIContent(response map[string]any) (string, error) {
	choices, ok := response["choices"].([]any)
	if !ok || len(choices) == 0 {
		return "", execution.NewError(execution.ErrorInvalid, "missing_choices", "OpenAI response has no choices", nil)
	}
	choice, ok := choices[0].(map[string]any)
	if !ok {
		return "", execution.NewError(execution.ErrorInvalid, "invalid_choice", "OpenAI response choice is invalid", nil)
	}
	message, ok := choice["message"].(map[string]any)
	if !ok {
		return "", execution.NewError(execution.ErrorInvalid, "missing_message", "OpenAI response has no message", nil)
	}
	content := strings.TrimSpace(fmt.Sprint(message["content"]))
	if content == "" || content == "<nil>" {
		return "", execution.NewError(execution.ErrorInvalid, "empty_content", "OpenAI response message is empty", nil)
	}
	return content, nil
}

var _ execution.Provider = (*OpenAIProvider)(nil)
var _ execution.Provider = (*HTTPProvider)(nil)
var _ = model.ProviderOpenAICompatible
