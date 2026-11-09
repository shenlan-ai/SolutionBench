package metrics

import (
	"encoding/base64"
	"fmt"
	"math"
	"sort"
	"strings"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

const (
	TTSVersionV2 = "tts-v2"
	TTSVersionV3 = "tts-v3"
	TTSVersion   = TTSVersionV3
)

func ComputeTTS(evaluation Evaluation) ([]model.MetricResult, model.RunSummary, error) {
	if evaluation.RunID == "" {
		return nil, model.RunSummary{}, fmt.Errorf("run id is required")
	}
	createdAt := evaluation.CreatedAt
	if createdAt.IsZero() {
		createdAt = time.Now().UTC()
	}
	inputVersion := evaluation.InputResultVersion
	if inputVersion == "" {
		inputVersion = "case-result-v1"
	}
	metricConfig := model.EffectiveMetricConfig(evaluation.MetricConfig)
	resultByCase := make(map[string]model.CaseResult, len(evaluation.Results))
	for _, result := range evaluation.Results {
		resultByCase[result.CaseID] = result
	}

	var (
		metrics            = make([]model.MetricResult, 0, len(evaluation.Cases)*12+24)
		total              = len(evaluation.Cases)
		successful         int
		empty              int
		invalid            int
		durationReference  float64
		durationGenerated  float64
		latencyTotal       int64
		transcriptValid    int
		transcriptErrors   int
		transcriptChars    int
		transcriptAccuracy int
		proxyQualitySum    float64
		proxyQualityCases  int
		analysisSuccessful int
		audioSamples       uint64
		audioPeak          float64
		audioSumSquares    float64
		clippingSamples    uint64
		silenceSamples     uint64
		usage              model.UsageSummary
		cost               model.CostSummary
	)
	for _, item := range evaluation.Cases {
		result, ok := resultByCase[item.ID]
		if !ok {
			return nil, model.RunSummary{}, fmt.Errorf("missing case result for %s", item.ID)
		}
		latencyTotal += result.LatencyMS
		addUsage(&usage, result.Usage)
		if result.CostUSD > 0 {
			cost.TotalUSD += result.CostUSD
			cost.CasesWithCost++
		}

		audioOK := hasAudio(result.NormalizedOutput)
		generatedDuration := numberValue(result.NormalizedOutput, "duration_seconds")
		referenceDuration := numberValue(item.ReferenceOutput, "duration_seconds")
		caseMetrics := []model.MetricResult{
			caseMetricWithDirection(evaluation.RunID, result.ID, "audio_success", boolNumber(audioOK), model.MetricDirectionHigher, createdAt, inputVersion),
			caseMetricWithDirection(evaluation.RunID, result.ID, "empty_audio", boolNumber(!audioOK), model.MetricDirectionLower, createdAt, inputVersion),
			caseMetricWithDirection(evaluation.RunID, result.ID, "invalid_output", boolNumber(!audioOK), model.MetricDirectionLower, createdAt, inputVersion),
		}
		if audioOK {
			successful++
		} else {
			empty++
			invalid++
		}
		if referenceDuration > 0 && generatedDuration > 0 {
			durationReference += referenceDuration
			durationGenerated += generatedDuration
			caseMetrics = append(caseMetrics,
				caseTargetMetric(evaluation.RunID, result.ID, "duration_ratio", generatedDuration/referenceDuration, 1, createdAt, inputVersion),
			)
		}
		if generatedDuration > 0 {
			caseMetrics = append(caseMetrics,
				caseMetricWithDirection(
					evaluation.RunID,
					result.ID,
					"real_time_factor",
					float64(result.LatencyMS)/(generatedDuration*1000),
					model.MetricDirectionLower,
					createdAt,
					inputVersion,
				),
			)
		}

		analysis, analysisErr := analyzeInlineWAV(
			result.NormalizedOutput,
			*metricConfig.TTS.SilenceDBFS,
			*metricConfig.TTS.ClippingAmplitude,
		)
		analysisOK := analysisErr == nil
		caseMetrics = append(caseMetrics,
			caseMetricWithDirection(evaluation.RunID, result.ID, "audio_analysis_success", boolNumber(analysisOK), model.MetricDirectionHigher, createdAt, inputVersion),
		)
		if analysisOK {
			analysisSuccessful++
			audioSamples += analysis.samples
			audioPeak = math.Max(audioPeak, analysis.peak)
			audioSumSquares += analysis.sumSquares
			clippingSamples += analysis.clippingSamples
			silenceSamples += analysis.silenceSamples
			peakTarget := 0.0
			rmsTarget := -20.0
			caseMetrics = append(caseMetrics,
				caseTargetMetric(evaluation.RunID, result.ID, "peak_dbfs", analysis.peakDBFS, peakTarget, createdAt, inputVersion),
				caseTargetMetric(evaluation.RunID, result.ID, "rms_dbfs", analysis.rmsDBFS, rmsTarget, createdAt, inputVersion),
				caseRatioMetricWithDirection(evaluation.RunID, result.ID, "clipping_rate", float64(analysis.clippingSamples), float64(analysis.samples), model.MetricDirectionLower, createdAt, inputVersion),
				caseRatioMetricWithDirection(evaluation.RunID, result.ID, "silence_ratio", float64(analysis.silenceSamples), float64(analysis.samples), model.MetricDirectionLower, createdAt, inputVersion),
			)
			if metricConfig.TTS.TargetLUFS != nil {
				caseMetrics = append(caseMetrics,
					caseTargetMetric(evaluation.RunID, result.ID, "integrated_lufs", analysis.integratedLUFS, *metricConfig.TTS.TargetLUFS, createdAt, inputVersion),
					caseMetricWithDirection(evaluation.RunID, result.ID, "loudness_deviation", math.Abs(analysis.integratedLUFS-*metricConfig.TTS.TargetLUFS), model.MetricDirectionLower, createdAt, inputVersion),
				)
			}
		}

		if referenceTranscript, refErr := requiredText(item.ReferenceOutput, "transcript"); refErr == nil {
			if generatedTranscript, generatedErr := requiredText(result.NormalizedOutput, "transcript"); generatedErr == nil {
				referenceTranscript = normalizeTranscriptWithConfig(referenceTranscript, metricConfig)
				generatedTranscript = normalizeTranscriptWithConfig(generatedTranscript, metricConfig)
				distance := levenshteinRunes([]rune(referenceTranscript), []rune(generatedTranscript))
				transcriptErrors += distance
				transcriptChars += len([]rune(referenceTranscript))
				transcriptAccuracy += max(len([]rune(referenceTranscript))-distance, 0)
				transcriptValid++
				caseMetrics = append(caseMetrics,
					caseRatioMetricWithDirection(evaluation.RunID, result.ID, "character_error_rate", float64(distance), float64(len([]rune(referenceTranscript))), model.MetricDirectionLower, createdAt, inputVersion),
					caseRatioMetricWithDirection(evaluation.RunID, result.ID, "character_accuracy", float64(max(len([]rune(referenceTranscript))-distance, 0)), float64(len([]rune(referenceTranscript))), model.MetricDirectionHigher, createdAt, inputVersion),
					caseMetricWithDirection(evaluation.RunID, result.ID, "asr_back_character_error_rate", float64(distance), model.MetricDirectionLower, createdAt, inputVersion),
					caseRatioMetricWithDirection(evaluation.RunID, result.ID, "asr_back_character_accuracy", float64(max(len([]rune(referenceTranscript))-distance, 0)), float64(len([]rune(referenceTranscript))), model.MetricDirectionHigher, createdAt, inputVersion),
				)
			}
		}
		if quality, ok := boundedNumberValue(result.NormalizedOutput, "quality_score"); ok {
			proxyQualitySum += quality
			proxyQualityCases++
			caseMetrics = append(caseMetrics,
				caseMetricWithDirection(evaluation.RunID, result.ID, "proxy_quality_score", quality, model.MetricDirectionHigher, createdAt, inputVersion),
			)
		}
		metrics = append(metrics, caseMetrics...)
	}
	if total == 0 {
		return nil, model.RunSummary{}, fmt.Errorf("tts evaluation requires at least one case")
	}

	target := 1.0
	metrics = append(metrics,
		aggregateMetricWithDirection(evaluation.RunID, "audio_success_rate", float64(successful), float64(total), total, model.MetricDirectionHigher, nil, createdAt, inputVersion),
		aggregateMetricWithDirection(evaluation.RunID, "empty_audio_rate", float64(empty), float64(total), total, model.MetricDirectionLower, nil, createdAt, inputVersion),
		aggregateMetricWithDirection(evaluation.RunID, "invalid_output_rate", float64(invalid), float64(total), total, model.MetricDirectionLower, nil, createdAt, inputVersion),
		aggregateMetricWithDirection(evaluation.RunID, "audio_analysis_success", float64(analysisSuccessful), float64(successful), successful, model.MetricDirectionHigher, nil, createdAt, inputVersion),
	)
	if durationReference > 0 {
		metrics = append(metrics,
			aggregateMetricWithDirection(evaluation.RunID, "duration_ratio", durationGenerated, durationReference, successful, model.MetricDirectionTarget, &target, createdAt, inputVersion),
		)
	}
	if durationGenerated > 0 {
		metrics = append(metrics,
			aggregateMetricWithDirection(evaluation.RunID, "real_time_factor", float64(latencyTotal), durationGenerated*1000, successful, model.MetricDirectionLower, nil, createdAt, inputVersion),
		)
	}
	if audioSamples > 0 {
		peakTarget := 0.0
		rmsTarget := -20.0
		metrics = append(metrics,
			aggregateMetricWithDirection(evaluation.RunID, "peak_dbfs", amplitudeDBFS(audioPeak), 1, analysisSuccessful, model.MetricDirectionTarget, &peakTarget, createdAt, inputVersion),
			aggregateMetricWithDirection(evaluation.RunID, "rms_dbfs", amplitudeDBFS(math.Sqrt(audioSumSquares/float64(audioSamples))), 1, analysisSuccessful, model.MetricDirectionTarget, &rmsTarget, createdAt, inputVersion),
			aggregateMetricWithDirection(evaluation.RunID, "clipping_rate", float64(clippingSamples), float64(audioSamples), analysisSuccessful, model.MetricDirectionLower, nil, createdAt, inputVersion),
			aggregateMetricWithDirection(evaluation.RunID, "silence_ratio", float64(silenceSamples), float64(audioSamples), analysisSuccessful, model.MetricDirectionLower, nil, createdAt, inputVersion),
		)
		if metricConfig.TTS.TargetLUFS != nil {
			aggregateLUFS := -0.691 + 10*math.Log10(audioSumSquares/float64(audioSamples))
			if aggregateLUFS < -70 {
				aggregateLUFS = -70
			}
			metrics = append(metrics,
				aggregateMetricWithDirection(evaluation.RunID, "integrated_lufs", aggregateLUFS, 1, analysisSuccessful, model.MetricDirectionTarget, metricConfig.TTS.TargetLUFS, createdAt, inputVersion),
				aggregateMetricWithDirection(evaluation.RunID, "loudness_deviation", math.Abs(aggregateLUFS-*metricConfig.TTS.TargetLUFS), 1, analysisSuccessful, model.MetricDirectionLower, nil, createdAt, inputVersion),
			)
		}
	}
	if transcriptChars > 0 {
		metrics = append(metrics,
			aggregateMetricWithDirection(evaluation.RunID, "character_error_rate", float64(transcriptErrors), float64(transcriptChars), transcriptValid, model.MetricDirectionLower, nil, createdAt, inputVersion),
			aggregateMetricWithDirection(evaluation.RunID, "character_accuracy", float64(transcriptAccuracy), float64(transcriptChars), transcriptValid, model.MetricDirectionHigher, nil, createdAt, inputVersion),
			aggregateMetricWithDirection(evaluation.RunID, "asr_back_character_error_rate", float64(transcriptErrors), float64(transcriptChars), transcriptValid, model.MetricDirectionLower, nil, createdAt, inputVersion),
			aggregateMetricWithDirection(evaluation.RunID, "asr_back_character_accuracy", float64(transcriptAccuracy), float64(transcriptChars), transcriptValid, model.MetricDirectionHigher, nil, createdAt, inputVersion),
		)
	}
	if proxyQualityCases > 0 {
		metrics = append(metrics,
			aggregateMetricWithDirection(evaluation.RunID, "proxy_quality_score", proxyQualitySum, float64(proxyQualityCases), proxyQualityCases, model.MetricDirectionHigher, nil, createdAt, inputVersion),
		)
	}

	aggregates := []model.MetricAggregate{
		aggregateModel("audio_success_rate", float64(successful), float64(total), total, model.MetricDirectionHigher, nil),
		aggregateModel("empty_audio_rate", float64(empty), float64(total), total, model.MetricDirectionLower, nil),
		aggregateModel("invalid_output_rate", float64(invalid), float64(total), total, model.MetricDirectionLower, nil),
		aggregateModel("audio_analysis_success", float64(analysisSuccessful), float64(successful), successful, model.MetricDirectionHigher, nil),
		aggregateModel("latency_ms_average", float64(latencyTotal), float64(total), total, model.MetricDirectionLower, nil),
	}
	if durationReference > 0 {
		aggregates = append(aggregates, aggregateModel("duration_ratio", durationGenerated, durationReference, successful, model.MetricDirectionTarget, &target))
	}
	if durationGenerated > 0 {
		aggregates = append(aggregates, aggregateModel("real_time_factor", float64(latencyTotal), durationGenerated*1000, successful, model.MetricDirectionLower, nil))
	}
	if audioSamples > 0 {
		peakTarget := 0.0
		rmsTarget := -20.0
		aggregates = append(aggregates,
			aggregateModel("peak_dbfs", amplitudeDBFS(audioPeak), 1, analysisSuccessful, model.MetricDirectionTarget, &peakTarget),
			aggregateModel("rms_dbfs", amplitudeDBFS(math.Sqrt(audioSumSquares/float64(audioSamples))), 1, analysisSuccessful, model.MetricDirectionTarget, &rmsTarget),
			aggregateModel("clipping_rate", float64(clippingSamples), float64(audioSamples), analysisSuccessful, model.MetricDirectionLower, nil),
			aggregateModel("silence_ratio", float64(silenceSamples), float64(audioSamples), analysisSuccessful, model.MetricDirectionLower, nil),
		)
		if metricConfig.TTS.TargetLUFS != nil {
			aggregateLUFS := -0.691 + 10*math.Log10(audioSumSquares/float64(audioSamples))
			if aggregateLUFS < -70 {
				aggregateLUFS = -70
			}
			aggregates = append(aggregates,
				aggregateModel("integrated_lufs", aggregateLUFS, 1, analysisSuccessful, model.MetricDirectionTarget, metricConfig.TTS.TargetLUFS),
				aggregateModel("loudness_deviation", math.Abs(aggregateLUFS-*metricConfig.TTS.TargetLUFS), 1, analysisSuccessful, model.MetricDirectionLower, nil),
			)
		}
	}
	if transcriptChars > 0 {
		aggregates = append(aggregates,
			aggregateModel("character_error_rate", float64(transcriptErrors), float64(transcriptChars), transcriptValid, model.MetricDirectionLower, nil),
			aggregateModel("character_accuracy", float64(max(transcriptChars-transcriptErrors, 0)), float64(transcriptChars), transcriptValid, model.MetricDirectionHigher, nil),
			aggregateModel("asr_back_character_error_rate", float64(transcriptErrors), float64(transcriptChars), transcriptValid, model.MetricDirectionLower, nil),
			aggregateModel("asr_back_character_accuracy", float64(max(transcriptChars-transcriptErrors, 0)), float64(transcriptChars), transcriptValid, model.MetricDirectionHigher, nil),
		)
	}
	if proxyQualityCases > 0 {
		aggregates = append(aggregates,
			aggregateModel("proxy_quality_score", proxyQualitySum, float64(proxyQualityCases), proxyQualityCases, model.MetricDirectionHigher, nil),
		)
	}
	version := ttsMetricVersion(metricConfig)
	applyMetricVersion(metrics, version)
	applyAggregateVersion(aggregates, version)
	sort.Slice(aggregates, func(i, j int) bool { return aggregates[i].Name < aggregates[j].Name })
	usage.CasesMissingUsage = total - usage.CasesWithUsage
	if total > 0 {
		cost.AverageUSD = cost.TotalUSD / float64(total)
	}
	return metrics, model.RunSummary{Metrics: aggregates, Usage: usage, Cost: cost}, nil
}

func hasAudio(value map[string]any) bool {
	if value == nil {
		return false
	}
	if uri, ok := value["audio_uri"].(string); ok && strings.TrimSpace(uri) != "" {
		return true
	}
	if decoded, err := inlineAudioBytes(value); err == nil && len(decoded) > 0 {
		return true
	}
	audio, ok := value["audio"].(map[string]any)
	if !ok {
		return false
	}
	return requiredString(audio, "uri") != "" || requiredString(audio, "id") != ""
}

func inlineAudioBytes(value map[string]any) ([]byte, error) {
	if value == nil {
		return nil, fmt.Errorf("audio output is empty")
	}
	base64Value, ok := value["audio_base64"].(string)
	if !ok || strings.TrimSpace(base64Value) == "" {
		return nil, fmt.Errorf("audio_base64 is missing")
	}
	decoded, err := base64.StdEncoding.DecodeString(strings.TrimSpace(base64Value))
	if err != nil {
		return nil, fmt.Errorf("decode audio_base64: %w", err)
	}
	return decoded, nil
}

func requiredString(value map[string]any, key string) string {
	raw, ok := value[key]
	if !ok || raw == nil {
		return ""
	}
	return strings.TrimSpace(fmt.Sprint(raw))
}

func numberValue(value map[string]any, key string) float64 {
	if value == nil {
		return 0
	}
	raw, ok := value[key]
	if !ok || raw == nil {
		return 0
	}
	switch typed := raw.(type) {
	case float64:
		return typed
	case float32:
		return float64(typed)
	case int:
		return float64(typed)
	case int64:
		return float64(typed)
	case string:
		var parsed float64
		if _, err := fmt.Sscan(typed, &parsed); err == nil {
			return parsed
		}
	}
	return 0
}

func boundedNumberValue(value map[string]any, key string) (float64, bool) {
	if value == nil {
		return 0, false
	}
	if raw, ok := value[key]; !ok || raw == nil {
		return 0, false
	}
	result := numberValue(value, key)
	if result < 0 || result > 1 {
		return 0, false
	}
	return result, true
}

func boolNumber(value bool) float64 {
	if value {
		return 1
	}
	return 0
}

func caseTargetMetric(
	runID string,
	resultID string,
	name string,
	value float64,
	target float64,
	createdAt time.Time,
	inputVersion string,
) model.MetricResult {
	metric := caseMetricWithDirection(
		runID,
		resultID,
		name,
		value,
		model.MetricDirectionTarget,
		createdAt,
		inputVersion,
	)
	metric.Target = &target
	return metric
}

func ttsMetricVersion(config model.MetricConfig) string {
	if config.Version == model.MetricConfigVersionV2 {
		return TTSVersionV2
	}
	return TTSVersionV3
}
