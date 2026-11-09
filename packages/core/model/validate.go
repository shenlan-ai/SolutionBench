package model

import (
	"errors"
	"fmt"
	"math"
	"strings"
)

const (
	MetricConfigVersionV2                    = "media-metrics/v2"
	MetricConfigVersion                      = "media-metrics/v3"
	TextNormalizationUnicodeDefault          = "unicode-default"
	TextNormalizationUnicodeCased            = "unicode-cased"
	TextNormalizationUnicodeCasedPunctuation = "unicode-cased-punctuation"
)

func (task Task) Validate() error {
	if err := task.ValidateContract(); err != nil {
		return err
	}
	if err := task.MetricConfig.Validate(); err != nil {
		return err
	}
	return nil
}

func (config *MetricConfig) Effective() MetricConfig {
	return EffectiveMetricConfig(config)
}

func EffectiveMetricConfig(config *MetricConfig) MetricConfig {
	effective := MetricConfig{}
	if config != nil {
		effective = *config
	}
	if effective.Version == "" {
		effective.Version = MetricConfigVersion
	}
	if effective.TextNormalization == "" {
		effective.TextNormalization = TextNormalizationUnicodeDefault
	}
	if effective.ConfidenceThreshold == nil {
		value := 0.8
		effective.ConfidenceThreshold = &value
	}
	if effective.TTS == nil {
		effective.TTS = &TTSMetricConfig{}
	} else {
		ttsConfig := *effective.TTS
		effective.TTS = &ttsConfig
	}
	if effective.TTS.SilenceDBFS == nil {
		value := -45.0
		effective.TTS.SilenceDBFS = &value
	}
	if effective.TTS.ClippingAmplitude == nil {
		value := 0.999
		effective.TTS.ClippingAmplitude = &value
	}
	if effective.TTS.TargetLUFS == nil {
		value := -23.0
		effective.TTS.TargetLUFS = &value
	}
	if effective.OCR == nil {
		effective.OCR = &OCRMetricConfig{}
	} else {
		ocrConfig := *effective.OCR
		effective.OCR = &ocrConfig
	}
	if effective.OCR.BoxIoUThreshold == nil {
		value := 0.5
		effective.OCR.BoxIoUThreshold = &value
	}
	if effective.ASR == nil {
		effective.ASR = &ASRMetricConfig{}
	} else {
		asrConfig := *effective.ASR
		asrConfig.DomainTerms = append([]string(nil), effective.ASR.DomainTerms...)
		effective.ASR = &asrConfig
	}
	if effective.ASR.TimestampToleranceSeconds == nil {
		value := 0.5
		effective.ASR.TimestampToleranceSeconds = &value
	}
	if effective.ASR.HallucinationRepeatThreshold == nil {
		value := 3
		effective.ASR.HallucinationRepeatThreshold = &value
	}
	return effective
}

func (config *MetricConfig) Validate() error {
	if config == nil {
		return nil
	}
	if config.Version != "" &&
		config.Version != MetricConfigVersionV2 &&
		config.Version != MetricConfigVersion {
		return fmt.Errorf("unsupported metric_config.version %q", config.Version)
	}
	switch config.TextNormalization {
	case "", TextNormalizationUnicodeDefault, TextNormalizationUnicodeCased, TextNormalizationUnicodeCasedPunctuation:
	default:
		return fmt.Errorf("unsupported text_normalization %q", config.TextNormalization)
	}
	if config.ConfidenceThreshold != nil &&
		(math.IsNaN(*config.ConfidenceThreshold) || *config.ConfidenceThreshold < 0 || *config.ConfidenceThreshold > 1) {
		return errors.New("metric_config.confidence_threshold must be between 0 and 1")
	}
	names := make(map[string]struct{}, len(config.Evaluators))
	for index, evaluator := range config.Evaluators {
		if strings.TrimSpace(evaluator.Name) == "" {
			return fmt.Errorf("metric_config.evaluators[%d].name is required", index)
		}
		if _, exists := names[evaluator.Name]; exists {
			return fmt.Errorf("metric_config.evaluators[%d].name %q is duplicated", index, evaluator.Name)
		}
		names[evaluator.Name] = struct{}{}
		switch evaluator.Type {
		case "exact-match", "contains", "regex", "numeric-tolerance", "json-path-equals", "weighted-fields":
		default:
			return fmt.Errorf("metric_config.evaluators[%d].type %q is unsupported", index, evaluator.Type)
		}
		if evaluator.Type != "weighted-fields" && strings.TrimSpace(evaluator.OutputPath) == "" {
			return fmt.Errorf("metric_config.evaluators[%d].output_path is required", index)
		}
		if evaluator.Type != "weighted-fields" && strings.TrimSpace(evaluator.ReferencePath) == "" &&
			evaluator.Type != "exact-match" && evaluator.Type != "contains" && evaluator.Type != "regex" && evaluator.Type != "numeric-tolerance" {
			return fmt.Errorf("metric_config.evaluators[%d].reference_path is required", index)
		}
		if evaluator.Type == "regex" && strings.TrimSpace(evaluator.Pattern) == "" {
			return fmt.Errorf("metric_config.evaluators[%d].pattern is required", index)
		}
		if evaluator.Type == "numeric-tolerance" && evaluator.Tolerance < 0 {
			return fmt.Errorf("metric_config.evaluators[%d].tolerance must not be negative", index)
		}
		if evaluator.Type == "weighted-fields" {
			if len(evaluator.Fields) == 0 {
				return fmt.Errorf("metric_config.evaluators[%d].fields is required", index)
			}
			for fieldIndex, field := range evaluator.Fields {
				if strings.TrimSpace(field.ReferencePath) == "" || strings.TrimSpace(field.OutputPath) == "" {
					return fmt.Errorf(
						"metric_config.evaluators[%d].fields[%d] requires reference_path and output_path",
						index,
						fieldIndex,
					)
				}
				if field.Weight <= 0 {
					return fmt.Errorf("metric_config.evaluators[%d].fields[%d].weight must be positive", index, fieldIndex)
				}
			}
		}
		if evaluator.Direction != "" &&
			evaluator.Direction != MetricDirectionHigher &&
			evaluator.Direction != MetricDirectionLower &&
			evaluator.Direction != MetricDirectionTarget {
			return fmt.Errorf("metric_config.evaluators[%d].direction %q is unsupported", index, evaluator.Direction)
		}
	}
	if config.TTS != nil {
		if config.TTS.SilenceDBFS != nil &&
			(math.IsNaN(*config.TTS.SilenceDBFS) || *config.TTS.SilenceDBFS < -120 || *config.TTS.SilenceDBFS > 0) {
			return errors.New("metric_config.tts.silence_dbfs must be between -120 and 0")
		}
		if config.TTS.ClippingAmplitude != nil &&
			(math.IsNaN(*config.TTS.ClippingAmplitude) || *config.TTS.ClippingAmplitude <= 0 || *config.TTS.ClippingAmplitude > 1) {
			return errors.New("metric_config.tts.clipping_amplitude must be greater than 0 and at most 1")
		}
		if config.TTS.TargetLUFS != nil &&
			(math.IsNaN(*config.TTS.TargetLUFS) || *config.TTS.TargetLUFS < -70 || *config.TTS.TargetLUFS > 0) {
			return errors.New("metric_config.tts.target_lufs must be between -70 and 0")
		}
	}
	if config.OCR != nil && config.OCR.BoxIoUThreshold != nil &&
		(math.IsNaN(*config.OCR.BoxIoUThreshold) || *config.OCR.BoxIoUThreshold < 0 || *config.OCR.BoxIoUThreshold > 1) {
		return errors.New("metric_config.ocr.box_iou_threshold must be between 0 and 1")
	}
	if config.ASR != nil {
		if config.ASR.TimestampToleranceSeconds != nil &&
			(math.IsNaN(*config.ASR.TimestampToleranceSeconds) || *config.ASR.TimestampToleranceSeconds < 0) {
			return errors.New("metric_config.asr.timestamp_tolerance_seconds must not be negative")
		}
		if config.ASR.HallucinationRepeatThreshold != nil && *config.ASR.HallucinationRepeatThreshold < 2 {
			return errors.New("metric_config.asr.hallucination_repeat_threshold must be at least 2")
		}
	}
	return nil
}

func (manifest SolutionManifest) Validate() error {
	if manifest.APIVersion != "solutionbench/v1" {
		return fmt.Errorf("unsupported solution api_version %q", manifest.APIVersion)
	}
	if manifest.Kind != "Solution" {
		return fmt.Errorf("unsupported solution kind %q", manifest.Kind)
	}
	if manifest.Name == "" || manifest.Version == "" {
		return errors.New("solution name and version are required")
	}
	if manifest.Task.ID == "" || manifest.Task.Version == "" {
		return errors.New("solution task id and version are required")
	}
	switch manifest.Provider {
	case ProviderOpenAICompatible:
		if stringConfig(manifest.Config, "base_url") == "" || stringConfig(manifest.Config, "model") == "" {
			return errors.New("openai-compatible solutions require config.base_url and config.model")
		}
	case ProviderHTTP:
		if stringConfig(manifest.Config, "url") == "" {
			return fmt.Errorf("%s solutions require config.url", manifest.Provider)
		}
		if manifest.Mapping.IsZero() && (manifest.Output == nil || manifest.Output.Format == "") {
			return fmt.Errorf("%s solutions require output.format", manifest.Provider)
		}
	case ProviderPythonCode:
		if strings.TrimSpace(manifest.Code) == "" {
			return errors.New("python-code solutions require code")
		}
		if err := validateServiceAdapter(manifest); err != nil {
			return err
		}
	default:
		if manifest.Provider == ProviderType("http-json") {
			return errors.New(`provider "http-json" was removed; migrate to provider "http" with request.encoding "json" and response.encoding "json"`)
		}
		return fmt.Errorf("unsupported provider %q", manifest.Provider)
	}
	if manifest.Runtime.TimeoutSeconds < 0 || manifest.Runtime.MemoryMB < 0 || manifest.Runtime.CPUs < 0 {
		return errors.New("runtime limits must not be negative")
	}
	if !manifest.Mapping.IsZero() {
		if err := manifest.Mapping.Validate(); err != nil {
			return err
		}
	}
	return validateSecretReferences(manifest.Config)
}

func (manifest SolutionManifest) ValidateForCreation() error {
	if err := manifest.Validate(); err != nil {
		return err
	}
	if manifest.Mapping.IsZero() {
		return errors.New("new solutions require mapping.version, mapping.input, and mapping.output")
	}
	return nil
}

func (mapping MappingSpec) Validate() error {
	if mapping.Version != MappingVersionV1 {
		return fmt.Errorf("unsupported mapping version %q", mapping.Version)
	}
	if len(mapping.Input) == 0 {
		return errors.New("mapping.input must contain at least one field")
	}
	if len(mapping.Output) == 0 {
		return errors.New("mapping.output must contain at least one field")
	}
	return nil
}

func validateSecretReferences(config map[string]any) error {
	for key, value := range config {
		if isSecretKey(key) {
			reference, ok := value.(string)
			if !ok {
				return fmt.Errorf("config.%s must be a secret:// reference", key)
			}
			trimmed := strings.TrimSpace(reference)
			placeholder := strings.HasPrefix(trimmed, "{{") && strings.HasSuffix(trimmed, "}}")
			if trimmed != "" && !strings.HasPrefix(trimmed, "secret://") && !placeholder {
				return fmt.Errorf("config.%s must be a secret:// reference", key)
			}
		}
		if nested, ok := value.(map[string]any); ok {
			if err := validateSecretReferences(nested); err != nil {
				return err
			}
		}
	}
	return nil
}

func isSecretKey(key string) bool {
	normalized := strings.ToLower(key)
	if strings.HasSuffix(normalized, "_tokens") || strings.HasSuffix(normalized, "_token_count") {
		return false
	}
	switch normalized {
	case "secret", "password", "token", "api_key", "access_key", "secret_key", "client_secret":
		return true
	}
	for _, suffix := range []string{"_secret", "_password", "_token", "_api_key", "_access_key", "_secret_key"} {
		if strings.HasSuffix(normalized, suffix) {
			return true
		}
	}
	return false
}

func stringConfig(config map[string]any, key string) string {
	value, _ := config[key].(string)
	return strings.TrimSpace(value)
}

func (result CaseResult) Validate() error {
	if result.RunID == "" || result.CaseID == "" {
		return errors.New("case result run_id and case_id are required")
	}
	if result.Status != "succeeded" && result.Status != "failed" {
		return fmt.Errorf("unsupported case result status %q", result.Status)
	}
	if result.Status == "succeeded" && result.NormalizedOutput == nil {
		return errors.New("successful case results require normalized output")
	}
	if result.Status == "failed" && result.Error == nil {
		return errors.New("failed case results require an execution error")
	}
	return nil
}

func (session ReviewSession) Validate() error {
	if session.RunID == "" || session.Name == "" {
		return errors.New("review session run_id and name are required")
	}
	if session.Status == "" {
		return errors.New("review session status is required")
	}
	return nil
}

func (item ReviewItem) Validate() error {
	if item.SessionID == "" || item.CaseResultID == "" || item.CaseID == "" {
		return errors.New("review item session_id, case_result_id, and case_id are required")
	}
	switch item.Verdict {
	case ReviewVerdictPending, ReviewVerdictPass, ReviewVerdictFail, ReviewVerdictUncertain:
	default:
		return fmt.Errorf("unsupported review verdict %q", item.Verdict)
	}
	if item.Score != nil && (*item.Score < 1 || *item.Score > 5) {
		return errors.New("review score must be between 1 and 5")
	}
	if item.Verdict != ReviewVerdictPending && strings.TrimSpace(item.Reviewer) == "" {
		return errors.New("reviewed items require a reviewer")
	}
	return nil
}
