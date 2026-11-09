package httprunner

import (
	"fmt"

	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

const (
	protocolJSON          = "json"
	protocolForm          = "form"
	protocolMultipart     = "multipart"
	protocolBinaryRequest = "binary-request"

	responseJSON         = "json"
	responseBinaryBase64 = "binary-base64"
	responseSSEJSON      = "sse-json"
)

type providerProfile struct {
	Config           map[string]any
	Protocol         string
	Response         responseConfig
	Files            []fileConfig
	Headers          map[string]any
	MaxResponseBytes int64
	MaxResourceBytes int64
	RateLimit        float64
	RateBurst        int
	MaxConcurrency   int
}

type responseConfig struct {
	Encoding      string
	Base64Field   string
	MimeTypeField string
	FilenameField string
	EventField    string
	ResultPath    string
	StopEvent     string
	Pipeline      []responseStep
}

type responseStep struct {
	Operation string
	Path      string
	By        string
	Direction string
	Equals    any
	Separator string
	Target    string
}

type fileConfig struct {
	Field       string
	Source      string
	Filename    string
	ContentType string
}

func ValidateManifest(manifest model.SolutionManifest) error {
	_, err := resolveProfile(manifest)
	return err
}

func resolveProfile(manifest model.SolutionManifest) (providerProfile, error) {
	config := manifest.Config
	if config == nil {
		config = map[string]any{}
	}
	if preset := stringConfig(config, "preset"); preset != "" {
		return providerProfile{}, execution.NewError(
			execution.ErrorConfiguration,
			"provider_preset_removed",
			fmt.Sprintf(
				"provider preset %q was removed; use request.encoding, response.encoding, method, headers, and request_body",
				preset,
			),
			nil,
		)
	}
	if config["auth"] != nil {
		return providerProfile{}, execution.NewError(
			execution.ErrorConfiguration,
			"provider_auth_removed",
			"http provider no longer supports config.auth; use config.headers with secret:// references for static credentials or a dedicated authentication provider for dynamic credentials",
			nil,
		)
	}
	if interaction := fmt.Sprint(config["interaction"]); interaction != "" && interaction != "<nil>" {
		return providerProfile{}, execution.NewError(
			execution.ErrorConfiguration,
			"provider_interaction_removed",
			"http provider no longer supports config.interaction; it executes one synchronous request and async-poll requires a dedicated provider",
			nil,
		)
	}
	if config["poll"] != nil {
		return providerProfile{}, execution.NewError(
			execution.ErrorConfiguration,
			"provider_poll_removed",
			"http provider no longer supports config.poll; async-poll requires a dedicated provider",
			nil,
		)
	}
	requestConfig := mapConfig(config, "request")
	protocol := stringConfig(requestConfig, "encoding")
	if protocol == "" {
		protocol = stringConfig(config, "protocol")
	}
	if protocol == "" {
		protocol = protocolJSON
	}
	switch protocol {
	case protocolJSON, protocolForm, protocolMultipart, protocolBinaryRequest:
	default:
		return providerProfile{}, execution.NewError(
			execution.ErrorConfiguration,
			"invalid_protocol",
			fmt.Sprintf("unsupported HTTP provider protocol %q", protocol),
			nil,
		)
	}

	profile := providerProfile{
		Config:           config,
		Protocol:         protocol,
		Headers:          mapConfig(config, "headers"),
		MaxResponseBytes: int64ConfigDefault(config, "max_response_bytes", maxResponseBytes),
		MaxResourceBytes: int64ConfigDefault(config, "max_resource_bytes", maxResourceBytes),
		RateLimit:        floatConfig(config, "rate_limit_per_second"),
		RateBurst:        intConfigDefault(config, "rate_limit_burst", 1),
		MaxConcurrency:   intConfigDefault(config, "max_concurrency", 0),
		Response: responseConfig{
			Encoding:      responseJSON,
			Base64Field:   "audio_base64",
			MimeTypeField: "mime_type",
			FilenameField: "filename",
			EventField:    "data",
		},
	}
	if response := mapConfig(config, "response"); response != nil {
		profile.Response.Encoding = stringConfigDefault(response, "encoding", profile.Response.Encoding)
		profile.Response.Base64Field = stringConfigDefault(response, "base64_field", profile.Response.Base64Field)
		profile.Response.MimeTypeField = stringConfigDefault(response, "mime_type_field", profile.Response.MimeTypeField)
		profile.Response.FilenameField = stringConfigDefault(response, "filename_field", profile.Response.FilenameField)
		profile.Response.EventField = stringConfigDefault(response, "event_field", profile.Response.EventField)
		profile.Response.ResultPath = stringConfig(response, "result_path")
		profile.Response.StopEvent = stringConfig(response, "stop_event")
		pipeline, err := decodeResponsePipeline(response["pipeline"])
		if err != nil {
			return providerProfile{}, execution.NewError(
				execution.ErrorConfiguration,
				"invalid_response_pipeline",
				err.Error(),
				err,
			)
		}
		profile.Response.Pipeline = pipeline
	}
	switch profile.Response.Encoding {
	case responseJSON, responseBinaryBase64, responseSSEJSON:
	default:
		return providerProfile{}, execution.NewError(
			execution.ErrorConfiguration,
			"invalid_response_encoding",
			fmt.Sprintf("unsupported response encoding %q", profile.Response.Encoding),
			nil,
		)
	}
	files, err := decodeFiles(config["files"])
	if err != nil {
		return providerProfile{}, execution.NewError(execution.ErrorConfiguration, "invalid_files", err.Error(), err)
	}
	profile.Files = files
	if rawQuery, exists := config["query"]; exists && rawQuery != nil {
		if _, ok := rawQuery.(map[string]any); !ok {
			return providerProfile{}, execution.NewError(
				execution.ErrorConfiguration,
				"invalid_query",
				"query must be an object of query parameter values",
				nil,
			)
		}
	}
	if rawRetries, exists := config["max_retries"]; exists && rawRetries != nil {
		if retries := intNumber(rawRetries); retries < 0 {
			return providerProfile{}, execution.NewError(
				execution.ErrorConfiguration,
				"invalid_max_retries",
				"max_retries must be non-negative",
				nil,
			)
		}
	}
	if profile.RateLimit < 0 || profile.RateBurst < 1 || profile.MaxConcurrency < 0 {
		return providerProfile{}, execution.NewError(
			execution.ErrorConfiguration,
			"invalid_rate_limit",
			"rate_limit_per_second must be non-negative, rate_limit_burst must be positive, and max_concurrency must be non-negative",
			nil,
		)
	}
	return profile, nil
}

func decodeFiles(value any) ([]fileConfig, error) {
	if value == nil {
		return nil, nil
	}
	items, ok := value.([]any)
	if !ok {
		if typed, typedOK := value.([]map[string]any); typedOK {
			items = make([]any, len(typed))
			for index := range typed {
				items[index] = typed[index]
			}
		} else {
			return nil, fmt.Errorf("files must be an array")
		}
	}
	files := make([]fileConfig, 0, len(items))
	for index, item := range items {
		value, ok := item.(map[string]any)
		if !ok {
			return nil, fmt.Errorf("files[%d] must be an object", index)
		}
		file := fileConfig{
			Field:       stringConfig(value, "field"),
			Source:      stringConfig(value, "source"),
			Filename:    stringConfig(value, "filename"),
			ContentType: stringConfig(value, "content_type"),
		}
		if file.Field == "" || file.Source == "" {
			return nil, fmt.Errorf("files[%d] requires field and source", index)
		}
		files = append(files, file)
	}
	return files, nil
}

func mapConfig(config map[string]any, key string) map[string]any {
	value, _ := config[key].(map[string]any)
	return value
}

func stringConfigDefault(config map[string]any, key, fallback string) string {
	value := stringConfig(config, key)
	if value == "" {
		return fallback
	}
	return value
}

func intConfigDefault(config map[string]any, key string, fallback int) int {
	value := intNumber(config[key])
	if value == 0 {
		return fallback
	}
	return value
}

func int64ConfigDefault(config map[string]any, key string, fallback int64) int64 {
	value := int64Number(config[key])
	if value == 0 {
		return fallback
	}
	return value
}

func floatConfig(config map[string]any, key string) float64 {
	switch typed := config[key].(type) {
	case float64:
		return typed
	case float32:
		return float64(typed)
	case int:
		return float64(typed)
	case int64:
		return float64(typed)
	default:
		return 0
	}
}
