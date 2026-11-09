package process

import (
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func parameterBound(value float64) *float64 {
	return &value
}

func legacySolutionTemplates() []model.SolutionTemplate {
	now := time.Unix(0, 0).UTC()
	return []model.SolutionTemplate{
		{
			ID:          "http-json",
			Version:     "1",
			Name:        "HTTP JSON",
			Description: "Call one synchronous JSON HTTP endpoint with configurable request, query, and retry settings, then map the response to the Task output.",
			Source:      model.TemplateSourceBuiltin,
			Parameters: []model.TemplateParameter{
				{Name: "url", Description: "HTTP endpoint URL", Type: model.TemplateParameterString, Required: true},
				{Name: "response_path", Description: "JSON path in the HTTP response", Type: model.TemplateParameterString, Required: true},
				{Name: "output_field", Description: "Canonical output field name", Type: model.TemplateParameterString, Required: false, Default: "output"},
				{Name: "method", Description: "HTTP method", Type: model.TemplateParameterString, Required: false, Advanced: true, Default: "POST", Options: []string{"POST", "PUT", "PATCH"}},
				{Name: "headers", Description: "Static request headers; values may use secret:// references", Type: model.TemplateParameterObject, Required: false, Advanced: true},
				{Name: "query", Description: "Query string parameters; values may use {{input.field}} templates", Type: model.TemplateParameterObject, Required: false, Advanced: true},
				{Name: "request_body", Description: "Explicit JSON request body; defaults to the mapped input", Type: model.TemplateParameterObject, Required: false, Advanced: true},
				{Name: "timeout_seconds", Description: "HTTP request timeout in seconds", Type: model.TemplateParameterInteger, Required: false, Advanced: true, Default: 60, Minimum: parameterBound(1), Maximum: parameterBound(3600)},
				{Name: "max_retries", Description: "Retries after a transient failure", Type: model.TemplateParameterInteger, Required: false, Advanced: true, Default: 2, Minimum: parameterBound(0), Maximum: parameterBound(10)},
				{Name: "allow_network", Description: "Security boundary: extra hosts this Solution may reach; leave empty unless the endpoint needs internal hosts", Type: model.TemplateParameterStringList, Required: false, Advanced: true, Default: []string{}},
			},
			Manifest: model.SolutionManifest{
				APIVersion: "solutionbench/v1",
				Kind:       "Solution",
				Name:       "http-json",
				Version:    "1",
				Provider:   model.ProviderHTTP,
				Task:       model.ManifestTaskRef{ID: "placeholder", Version: "1"},
				Mapping: model.MappingSpec{
					Version: model.MappingVersionV1,
					Input:   map[string]any{"input": "$.case.input"},
					Output:  map[string]any{"output": "{{response_path}}"},
				},
				Config: map[string]any{
					"url":      "{{url}}",
					"method":   "{{method}}",
					"request":  map[string]any{"encoding": "json"},
					"response": map[string]any{"encoding": "json"},
				},
			},
			CreatedAt: now,
		},
		openAIChatTemplate("2", now),
		openAIChatTemplate("1", now),
		pythonCodeTemplate(now),
		{
			ID:          "python-code",
			Version:     "1",
			Name:        "Isolated Python Code",
			Description: "Execute Python run(input) in the isolated code Runner with configurable runtime limits.",
			Source:      model.TemplateSourceBuiltin,
			Parameters: []model.TemplateParameter{
				{Name: "code", Description: "Python entrypoint source; define run(input) -> dict where input is the Case input object and the return value is a JSON object", Type: model.TemplateParameterString, Required: true},
				{Name: "output_field", Description: "Canonical output field name", Type: model.TemplateParameterString, Required: false, Default: "output"},
				{Name: "timeout_seconds", Description: "Python execution timeout in seconds", Type: model.TemplateParameterInteger, Required: false, Default: 60, Minimum: parameterBound(1), Maximum: parameterBound(3600)},
				{Name: "memory_mb", Description: "Python memory limit in megabytes", Type: model.TemplateParameterInteger, Required: false, Default: 512, Minimum: parameterBound(64), Maximum: parameterBound(8192)},
				{Name: "cpus", Description: "Python CPU limit", Type: model.TemplateParameterNumber, Required: false, Default: 1, Minimum: parameterBound(0.1), Maximum: parameterBound(8)},
				{Name: "dependencies", Description: "uv dependency requirements, for example numpy==2.1.0", Type: model.TemplateParameterStringList, Required: false, Advanced: true, Default: []string{}},
				{Name: "allow_network", Description: "Security boundary: extra hosts this Solution may reach; leave empty unless the code needs network access", Type: model.TemplateParameterStringList, Required: false, Advanced: true, Default: []string{}},
			},
			Manifest: model.SolutionManifest{
				APIVersion: "solutionbench/v1",
				Kind:       "Solution",
				Name:       "python-code",
				Version:    "1",
				Provider:   model.ProviderPythonCode,
				Task:       model.ManifestTaskRef{ID: "placeholder", Version: "1"},
				Mapping: model.MappingSpec{
					Version: model.MappingVersionV1,
					Input:   map[string]any{"input": "$.case.input"},
					Output:  map[string]any{"output": "output"},
				},
				Code: "{{code}}",
				Runtime: model.RuntimeLimits{
					TimeoutSeconds: 60,
					MemoryMB:       512,
					CPUs:           1,
				},
			},
			CreatedAt: now,
		},
	}
}

// BuiltinSolutionTemplateRevisions includes historical revisions omitted from the catalog.
func BuiltinSolutionTemplateRevisions() []model.SolutionTemplate {
	return append(BuiltinSolutionTemplates(), legacyServiceAdapterTemplate(time.Unix(0, 0).UTC()))
}

func pythonCodeTemplate(now time.Time) model.SolutionTemplate {
	template := legacyServiceAdapterTemplate(now)
	template.ID, template.Version, template.Name = "python-code", "2", "Isolated Python Code"
	template.Description = "Execute isolated Python for local computation, dynamic signing, token exchange, or bounded polling; network access and secrets are explicitly declared."
	template.Manifest.Name, template.Manifest.Version = "python-code", "2"
	descriptions := map[string]string{
		"code":            "Python source: define run(input) or run(input, context); input wraps the selected value as input[\"input\"]; return a JSON object or context.result(output, raw_output)",
		"options":         "Non-sensitive options available as context.options",
		"secrets":         "Secret aliases mapped to secret:// references; read with context.secret(alias)",
		"allow_network":   "Allowed exact public HTTPS hostnames; empty disables all network requests",
		"input_path":      "Case input path; select only necessary fields and exclude reference answers",
		"response_path":   "Path in the normalized response object",
		"output_field":    "Canonical output field name",
		"max_requests":    "Maximum HTTP calls per case; no automatic retries",
		"timeout_seconds": "Python execution timeout in seconds",
		"memory_mb":       "Python memory limit in megabytes",
	}
	for index := range template.Parameters {
		parameter := &template.Parameters[index]
		parameter.Description = descriptions[parameter.Name]
		switch parameter.Name {
		case "options", "secrets":
			parameter.Advanced = true
		case "allow_network":
			parameter.Required, parameter.Default = false, []string{}
		}
	}
	template.Parameters = append(template.Parameters, model.TemplateParameter{Name: "cpus", Description: "Python CPU limit", Type: model.TemplateParameterNumber, Default: 1, Minimum: parameterBound(0.1), Maximum: parameterBound(8), Advanced: true})
	return template
}

func legacyServiceAdapterTemplate(now time.Time) model.SolutionTemplate {
	return model.SolutionTemplate{
		ID: "service-adapter", Version: "1", Name: "通用服务适配", Source: model.TemplateSourceBuiltin,
		Description: "在隔离 Python 中通过受控 context 执行动态签名、Token 获取和有限轮询；复用同一模板接入多个服务。",
		Parameters: []model.TemplateParameter{
			{Name: "code", Description: "Python 源码：run(input, context)，通过 context.result(output, raw_output) 返回结果", Type: model.TemplateParameterString, Required: true},
			{Name: "options", Description: "非敏感服务配置；凭证放入 secrets 引用", Type: model.TemplateParameterObject, Default: map[string]any{}},
			{Name: "secrets", Description: "Secret 别名到 secret:// 引用的映射；通过 context.secret(alias) 读取", Type: model.TemplateParameterObject, Default: map[string]any{}},
			{Name: "allow_network", Description: "允许访问的精确 HTTPS 域名，必须显式声明；拒绝私有 IP 和重定向", Type: model.TemplateParameterStringList, Required: true, Advanced: true},
			{Name: "input_path", Description: "只选择推理需要的 Case 字段，禁止发送参考答案", Type: model.TemplateParameterString, Default: "$.case.input", Advanced: true},
			{Name: "response_path", Description: "标准输出中的字段路径", Type: model.TemplateParameterString, Default: "$.response.output", Advanced: true},
			{Name: "output_field", Description: "Task 标准输出字段", Type: model.TemplateParameterString, Default: "output", Advanced: true},
			{Name: "max_requests", Description: "每题最大 HTTP 调用数，不自动重试", Type: model.TemplateParameterInteger, Default: 10, Minimum: parameterBound(1), Maximum: parameterBound(100), Advanced: true},
			{Name: "timeout_seconds", Description: "每题总超时秒数", Type: model.TemplateParameterInteger, Default: 60, Minimum: parameterBound(1), Maximum: parameterBound(3600), Advanced: true},
			{Name: "memory_mb", Description: "Python 内存上限 MiB", Type: model.TemplateParameterInteger, Default: 256, Minimum: parameterBound(64), Maximum: parameterBound(8192), Advanced: true},
		},
		Manifest: model.SolutionManifest{
			APIVersion: "solutionbench/v1", Kind: "Solution", Name: "service-adapter", Version: "1",
			Provider: model.ProviderPythonCode, Task: model.ManifestTaskRef{ID: "placeholder", Version: "1"},
			Code:    "{{code}}",
			Mapping: model.MappingSpec{Version: model.MappingVersionV1, Input: map[string]any{"input": "{{input_path}}"}, Output: map[string]any{"output": "{{response_path}}"}},
			Config:  map[string]any{"execution_mode": "service-adapter", "options": "{{options}}", "secrets": "{{secrets}}", "max_requests": "{{max_requests}}"},
			Runtime: model.RuntimeLimits{TimeoutSeconds: 60, MemoryMB: 256, CPUs: 1},
		},
		CreatedAt: now,
	}
}

func openAIChatTemplate(version string, now time.Time) model.SolutionTemplate {
	template := model.SolutionTemplate{
		ID:          "openai-compatible-chat",
		Version:     version,
		Name:        "OpenAI Compatible Chat",
		Description: "Call an OpenAI-compatible chat completion endpoint with configurable prompt and model settings.",
		Source:      model.TemplateSourceBuiltin,
		Parameters: []model.TemplateParameter{
			{Name: "base_url", Description: "OpenAI-compatible API base URL", Type: model.TemplateParameterString, Required: true},
			{Name: "model", Description: "Model identifier", Type: model.TemplateParameterString, Required: true},
			{Name: "system_prompt", Description: "System prompt sent to the model", Type: model.TemplateParameterString, Required: false, Default: "Process the input according to the Task contract. Return one JSON object that satisfies the required output fields. Do not add commentary."},
			{Name: "api_key", Description: "Secret reference for the API key; leave empty for endpoints without authentication", Type: model.TemplateParameterString, Required: false, Default: ""},
			{Name: "temperature", Description: "Sampling temperature", Type: model.TemplateParameterNumber, Required: false, Advanced: true, Default: 0, Minimum: parameterBound(0), Maximum: parameterBound(2)},
			{Name: "max_tokens", Description: "Maximum output tokens", Type: model.TemplateParameterInteger, Required: false, Advanced: true, Default: 1024, Minimum: parameterBound(1), Maximum: parameterBound(131072)},
			{Name: "response_format", Description: "OpenAI response format object", Type: model.TemplateParameterObject, Required: false, Advanced: true, Default: map[string]any{"type": "json_object"}},
			{Name: "timeout_seconds", Description: "Model request timeout in seconds", Type: model.TemplateParameterInteger, Required: false, Advanced: true, Default: 60, Minimum: parameterBound(1), Maximum: parameterBound(3600)},
			{Name: "max_retries", Description: "Retries after a transient failure", Type: model.TemplateParameterInteger, Required: false, Advanced: true, Default: 2, Minimum: parameterBound(0), Maximum: parameterBound(10)},
		},
		Manifest: model.SolutionManifest{
			APIVersion: "solutionbench/v1",
			Kind:       "Solution",
			Name:       "openai-compatible-chat",
			Version:    version,
			Provider:   model.ProviderOpenAICompatible,
			Task:       model.ManifestTaskRef{ID: "placeholder", Version: "1"},
			Mapping: model.MappingSpec{
				Version: model.MappingVersionV1,
				Input:   map[string]any{"input": "$.case.input"},
				Output:  map[string]any{"output": "$.choices[0].message.content"},
			},
			Config: map[string]any{
				"base_url":        "{{base_url}}",
				"model":           "{{model}}",
				"system_prompt":   "{{system_prompt}}",
				"api_key":         "{{api_key}}",
				"temperature":     "{{temperature}}",
				"max_tokens":      "{{max_tokens}}",
				"response_format": "{{response_format}}",
			},
		},
		CreatedAt: now,
	}
	if version == "2" {
		template.Parameters = append(template.Parameters,
			model.TemplateParameter{Name: "name", Description: "Solution instance name", Type: model.TemplateParameterString, Default: "openai-compatible-chat"},
			model.TemplateParameter{Name: "input_path", Description: "Case path sent to the model; select only the fields needed for inference", Type: model.TemplateParameterString, Advanced: true, Default: "$.case.input"},
			model.TemplateParameter{Name: "response_path", Description: "Response mapping expression; JSON content can be decoded with the json pipeline", Type: model.TemplateParameterString, Advanced: true, Default: "$.choices[0].message.content"},
			model.TemplateParameter{Name: "output_field", Description: "Canonical output field name", Type: model.TemplateParameterString, Advanced: true, Default: "output"},
		)
		template.Manifest.Name = "{{name}}"
		template.Manifest.Mapping.Input = map[string]any{"input": "{{input_path}}"}
		template.Manifest.Mapping.Output = map[string]any{"output": "{{response_path}}"}
	}
	return template
}

func legacyEvaluationTemplates() []model.EvaluationTemplate {
	now := time.Unix(0, 0).UTC()
	return []model.EvaluationTemplate{
		{
			ID:              "ocr-evaluation",
			Version:         "1",
			Name:            "OCR 评测",
			Description:     "Compare OCR text output with the reference text.",
			MethodKind:      model.EvaluationMethodDeterministic,
			ReferencePolicy: model.ReferencePolicyRequired,
			Source:          model.TemplateSourceBuiltin,
			Metrics: []model.EvaluationMetricDefinition{
				{
					Name:        "character_accuracy",
					Version:     "1",
					Description: "Character accuracy",
					Direction:   model.MetricDirectionHigher,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
				{
					Name:        "character_error_rate",
					Version:     "1",
					Description: "Character error rate",
					Direction:   model.MetricDirectionLower,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
				{
					Name:        "word_accuracy",
					Version:     "1",
					Description: "Word accuracy",
					Direction:   model.MetricDirectionHigher,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
				{
					Name:        "word_error_rate",
					Version:     "1",
					Description: "Word error rate",
					Direction:   model.MetricDirectionLower,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
				{
					Name:        "exact_match",
					Version:     "1",
					Description: "Exact text match rate",
					Direction:   model.MetricDirectionHigher,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
			},
			RequiredInputPaths: []string{"input"},
			RequiredRefPaths:   []string{"reference_output.text"},
			CreatedAt:          now,
		},
		{
			ID:              "asr-evaluation",
			Version:         "1",
			Name:            "ASR 评测",
			Description:     "Compare ASR transcript output with the reference transcript.",
			MethodKind:      model.EvaluationMethodDeterministic,
			ReferencePolicy: model.ReferencePolicyRequired,
			Source:          model.TemplateSourceBuiltin,
			Metrics: []model.EvaluationMetricDefinition{
				{
					Name:        "word_error_rate",
					Version:     "1",
					Description: "Word error rate",
					Direction:   model.MetricDirectionLower,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
				{
					Name:        "word_accuracy",
					Version:     "1",
					Description: "Word accuracy",
					Direction:   model.MetricDirectionHigher,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
				{
					Name:        "character_error_rate",
					Version:     "1",
					Description: "Character error rate",
					Direction:   model.MetricDirectionLower,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
				{
					Name:        "character_accuracy",
					Version:     "1",
					Description: "Character accuracy",
					Direction:   model.MetricDirectionHigher,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
				{
					Name:        "exact_match",
					Version:     "1",
					Description: "Exact transcript match rate",
					Direction:   model.MetricDirectionHigher,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
			},
			RequiredInputPaths: []string{"input"},
			RequiredRefPaths:   []string{"reference_output.text"},
			CreatedAt:          now,
		},
		{
			ID:              "tts-evaluation",
			Version:         "1",
			Name:            "TTS 评测",
			Description:     "Evaluate generated audio, runtime, and optional transcript quality.",
			MethodKind:      model.EvaluationMethodDeterministic,
			ReferencePolicy: model.ReferencePolicyNone,
			Source:          model.TemplateSourceBuiltin,
			Metrics: []model.EvaluationMetricDefinition{
				{
					Name:        "audio_success_rate",
					Version:     "1",
					Description: "Rate of valid generated audio",
					Direction:   model.MetricDirectionHigher,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
				{
					Name:        "empty_audio_rate",
					Version:     "1",
					Description: "Rate of missing generated audio",
					Direction:   model.MetricDirectionLower,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
				{
					Name:        "invalid_output_rate",
					Version:     "1",
					Description: "Rate of invalid output",
					Direction:   model.MetricDirectionLower,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
				{
					Name:        "audio_analysis_success",
					Version:     "1",
					Description: "Rate of analyzable audio",
					Direction:   model.MetricDirectionHigher,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
				{
					Name:        "real_time_factor",
					Version:     "1",
					Description: "Generation latency divided by audio duration",
					Direction:   model.MetricDirectionLower,
					Scope:       "aggregate",
					Aggregation: "mean",
				},
				{
					Name:        "latency_ms_average",
					Version:     "1",
					Description: "Average generation latency",
					Direction:   model.MetricDirectionLower,
					Unit:        "ms",
					Scope:       "aggregate",
					Aggregation: "mean",
				},
				{
					Name:        "duration_ratio",
					Version:     "1",
					Description: "Generated duration divided by reference duration",
					Direction:   model.MetricDirectionTarget,
					Scope:       "aggregate",
					Aggregation: "mean",
				},
			},
			CreatedAt: now,
		},
		{
			ID:              "classification-evaluation",
			Version:         "1",
			Name:            "分类评测",
			Description:     "Compare classification labels with the reference label and report macro quality metrics.",
			MethodKind:      model.EvaluationMethodDeterministic,
			ReferencePolicy: model.ReferencePolicyRequired,
			Source:          model.TemplateSourceBuiltin,
			Metrics: []model.EvaluationMetricDefinition{
				{
					Name:        "accuracy",
					Version:     "1",
					Description: "Classification accuracy",
					Direction:   model.MetricDirectionHigher,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
				{
					Name:        "macro_precision",
					Version:     "1",
					Description: "Macro precision",
					Direction:   model.MetricDirectionHigher,
					Scope:       "aggregate",
					Aggregation: "mean",
				},
				{
					Name:        "macro_recall",
					Version:     "1",
					Description: "Macro recall",
					Direction:   model.MetricDirectionHigher,
					Scope:       "aggregate",
					Aggregation: "mean",
				},
				{
					Name:        "macro_f1",
					Version:     "1",
					Description: "Macro F1",
					Direction:   model.MetricDirectionHigher,
					Scope:       "aggregate",
					Aggregation: "mean",
				},
				{
					Name:        "invalid_output_rate",
					Version:     "1",
					Description: "Rate of invalid output",
					Direction:   model.MetricDirectionLower,
					Scope:       "aggregate",
					Aggregation: "rate",
				},
				{
					Name:        "latency_ms_average",
					Version:     "1",
					Description: "Average classification latency",
					Direction:   model.MetricDirectionLower,
					Unit:        "ms",
					Scope:       "aggregate",
					Aggregation: "mean",
				},
			},
			RequiredInputPaths: []string{"input"},
			RequiredRefPaths:   []string{"reference_output.label"},
			CreatedAt:          now,
		},
		{
			ID:              "human-review",
			Version:         "1",
			Name:            "人工评审",
			Description:     "Route selected cases to a collaborative review session.",
			MethodKind:      model.EvaluationMethodHumanReview,
			ReferencePolicy: model.ReferencePolicyNone,
			Source:          model.TemplateSourceBuiltin,
			Parameters: []model.TemplateParameter{
				{Name: "max_cases", Description: "Maximum reviewed cases", Type: model.TemplateParameterInteger, Required: false, Default: 50},
				{Name: "review_mode", Description: "Human review mode", Type: model.TemplateParameterString, Required: false, Default: "rubric-score", Options: []string{"accept-reject", "rubric-score", "label-annotation", "pairwise-preference"}},
				{Name: "reviewers_per_case", Description: "Independent reviewers per case", Type: model.TemplateParameterInteger, Required: false, Default: 1},
				{Name: "require_adjudication", Description: "Require adjudication for conflicts", Type: model.TemplateParameterBoolean, Required: false, Default: false},
				{Name: "visibility", Description: "Reviewer visibility policy", Type: model.TemplateParameterString, Required: false, Default: "blind-output", Options: []string{"input-only", "blind-output", "full-context"}},
				{Name: "output_schema", Description: "Structured review output schema", Type: model.TemplateParameterObject, Required: false, Default: map[string]any{"type": "object", "required": []any{"verdict"}, "properties": map[string]any{"verdict": map[string]any{"type": "string", "enum": []any{"pass", "fail", "uncertain"}}, "score": map[string]any{"type": "number"}, "label": map[string]any{"type": "string"}}}},
				{Name: "publish_mapping", Description: "Review output to reference output mapping", Type: model.TemplateParameterObject, Required: false, Default: map[string]any{}},
			},
			Metrics: []model.EvaluationMetricDefinition{
				{Name: "review_pass_rate", Version: "1", Direction: model.MetricDirectionHigher, Scope: "aggregate", Aggregation: "rate"},
				{Name: "review_score", Version: "1", Direction: model.MetricDirectionHigher, Scope: "aggregate", Aggregation: "mean"},
			},
			HumanReview: &model.HumanReviewConfig{
				Mode:                model.HumanReviewRubricScore,
				ReviewersPerCase:    1,
				RequireAdjudication: false,
				Visibility:          model.HumanReviewBlindOutput,
				OutputSchema: map[string]any{
					"type":     "object",
					"required": []any{"verdict"},
					"properties": map[string]any{
						"verdict": map[string]any{"type": "string", "enum": []any{"pass", "fail", "uncertain"}},
						"score":   map[string]any{"type": "number"},
						"label":   map[string]any{"type": "string"},
					},
				},
				PublishMapping: map[string]string{},
			},
			CreatedAt: now,
		},
	}
}

func BuiltinEvaluationTemplates() []model.EvaluationTemplate {
	return append(FormulaTemplates(), legacyEvaluationTemplates()...)
}

func BuiltinSolutionTemplates() []model.SolutionTemplate {
	legacy := legacySolutionTemplates()
	multi := func(template model.SolutionTemplate, version string) model.SolutionTemplate {
		template.Version = version
		template.Manifest.Version = version
		template.Parameters = append(template.Parameters, model.TemplateParameter{Name: "output_mapping", Description: "Map all Task output fields from the provider response; append | optional to omit an unavailable optional field", Type: model.TemplateParameterObject, Default: map[string]any{}, Advanced: true})
		return template
	}
	openAIText := multi(openAIChatTemplate("2", time.Unix(0, 0).UTC()), "4")
	openAIText.Parameters = append(openAIText.Parameters, model.TemplateParameter{
		Name: "user_content_format", Description: "User message format: json serializes mapped input; text sends the single input string unchanged", Type: model.TemplateParameterString, Advanced: true, Default: "json", Options: []string{"json", "text"},
	})
	openAIText.Manifest.Config["user_content_format"] = "{{user_content_format}}"
	return append([]model.SolutionTemplate{multi(legacy[0], "2"), openAIText, multi(openAIChatTemplate("2", time.Unix(0, 0).UTC()), "3"), multi(pythonCodeTemplate(time.Unix(0, 0).UTC()), "3")}, legacy...)
}
