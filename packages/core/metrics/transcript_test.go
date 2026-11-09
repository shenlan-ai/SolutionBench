package metrics

import (
	"encoding/base64"
	"encoding/binary"
	"math"
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestComputeTranscriptMetrics(t *testing.T) {
	t.Parallel()

	computed, summary, err := Compute(Evaluation{
		Kind:  model.TaskKindASR,
		RunID: "run-asr",
		Cases: []model.Case{
			{ID: "1", ReferenceOutput: map[string]any{"text": "Hello world"}},
			{ID: "2", ReferenceOutput: map[string]any{"text": "Book a meeting"}},
		},
		Results: []model.CaseResult{
			{ID: "r1", RunID: "run-asr", CaseID: "1", Status: "succeeded", NormalizedOutput: map[string]any{"text": "hello world"}},
			{ID: "r2", RunID: "run-asr", CaseID: "2", Status: "succeeded", NormalizedOutput: map[string]any{"text": "book meeting"}},
		},
	})
	if err != nil {
		t.Fatal(err)
	}
	values := metricValues(computed)
	if values["exact_match"] != 0.5 {
		t.Fatalf("exact_match = %f", values["exact_match"])
	}
	if math.Abs(values["word_error_rate"]-0.2) > 0.0001 {
		t.Fatalf("word_error_rate = %f", values["word_error_rate"])
	}
	if len(summary.Metrics) == 0 {
		t.Fatal("summary metrics are empty")
	}
}

func TestComputeTTSMetrics(t *testing.T) {
	t.Parallel()

	computed, summary, err := Compute(Evaluation{
		Kind:  model.TaskKindTTS,
		RunID: "run-tts",
		Cases: []model.Case{
			{ID: "1", ReferenceOutput: map[string]any{"duration_seconds": 1.0, "transcript": "hello world"}},
		},
		Results: []model.CaseResult{
			{
				ID:     "r1",
				RunID:  "run-tts",
				CaseID: "1",
				Status: "succeeded",
				NormalizedOutput: map[string]any{
					"audio_base64":     "UklGRg==",
					"duration_seconds": 1.1,
					"transcript":       "hello world",
				},
				LatencyMS: 500,
			},
		},
	})
	if err != nil {
		t.Fatal(err)
	}
	values := metricValues(computed)
	if values["audio_success_rate"] != 1 || values["empty_audio_rate"] != 0 {
		t.Fatalf("audio metrics = %#v", values)
	}
	if math.Abs(values["duration_ratio"]-1.1) > 0.0001 || math.Abs(values["real_time_factor"]-0.454545) > 0.0001 {
		t.Fatalf("TTS metrics = %#v", values)
	}
	if summary.Metrics == nil {
		t.Fatal("summary metrics are nil")
	}
}

func metricValues(metrics []model.MetricResult) map[string]float64 {
	values := make(map[string]float64)
	for _, metric := range metrics {
		if metric.Scope == "aggregate" {
			values[metric.MetricName] = metric.Value
		}
	}
	return values
}

func TestComputeTranscriptV2ErrorDecompositionAndConfidence(t *testing.T) {
	t.Parallel()

	threshold := 0.8
	computed, _, err := Compute(Evaluation{
		Kind:  model.TaskKindASR,
		RunID: "run-asr-v2",
		MetricConfig: &model.MetricConfig{
			TextNormalization:   model.TextNormalizationUnicodeDefault,
			ConfidenceThreshold: &threshold,
		},
		Cases: []model.Case{
			{ID: "1", ReferenceOutput: map[string]any{"text": "a b c"}},
		},
		Results: []model.CaseResult{
			{
				ID:     "r1",
				RunID:  "run-asr-v2",
				CaseID: "1",
				Status: "succeeded",
				NormalizedOutput: map[string]any{
					"text":       "a x c y",
					"confidence": 0.7,
				},
			},
		},
	})
	if err != nil {
		t.Fatal(err)
	}
	values := metricValues(computed)
	if math.Abs(values["word_error_rate"]-(2.0/3.0)) > 0.0001 {
		t.Fatalf("word_error_rate = %f", values["word_error_rate"])
	}
	if values["substitution_rate"] != 1.0/3.0 || values["insertion_rate"] != 1.0/3.0 || values["deletion_rate"] != 0 {
		t.Fatalf("error decomposition = %#v", values)
	}
	if values["mean_confidence"] != 0.7 || values["low_confidence_rate"] != 1 {
		t.Fatalf("confidence metrics = %#v", values)
	}
}

func TestComputeTTSV2AnalyzesPCMWAV(t *testing.T) {
	t.Parallel()

	wav := testWAV([]int16{0, 32767, -32768, 16384})
	computed, _, err := Compute(Evaluation{
		Kind:  model.TaskKindTTS,
		RunID: "run-tts-v2",
		Cases: []model.Case{
			{ID: "1", ReferenceOutput: map[string]any{"duration_seconds": 1.0}},
		},
		Results: []model.CaseResult{
			{
				ID:     "r1",
				RunID:  "run-tts-v2",
				CaseID: "1",
				Status: "succeeded",
				NormalizedOutput: map[string]any{
					"audio_base64":     base64.StdEncoding.EncodeToString(wav),
					"duration_seconds": 1.0,
					"quality_score":    0.9,
				},
			},
		},
	})
	if err != nil {
		t.Fatal(err)
	}
	values := metricValues(computed)
	if values["audio_analysis_success"] != 1 {
		t.Fatalf("audio_analysis_success = %f", values["audio_analysis_success"])
	}
	if math.Abs(values["peak_dbfs"]) > 0.0001 {
		t.Fatalf("peak_dbfs = %f", values["peak_dbfs"])
	}
	if math.Abs(values["clipping_rate"]-0.5) > 0.0001 {
		t.Fatalf("clipping_rate = %f", values["clipping_rate"])
	}
	if math.Abs(values["silence_ratio"]-0.25) > 0.0001 {
		t.Fatalf("silence_ratio = %f", values["silence_ratio"])
	}
	if math.Abs(values["rms_dbfs"]-(-2.498775)) > 0.001 {
		t.Fatalf("rms_dbfs = %f", values["rms_dbfs"])
	}
	if _, ok := values["integrated_lufs"]; !ok {
		t.Fatal("integrated_lufs is missing")
	}
	if values["proxy_quality_score"] != 0.9 {
		t.Fatalf("proxy_quality_score = %f", values["proxy_quality_score"])
	}
}

func TestComputeAdvancedOCRLayoutMetrics(t *testing.T) {
	t.Parallel()

	computed, _, err := Compute(Evaluation{
		Kind:  model.TaskKindOCR,
		RunID: "run-ocr-layout",
		Cases: []model.Case{{
			ID: "1",
			ReferenceOutput: map[string]any{
				"text": "hello",
				"boxes": []any{
					map[string]any{"x": 0.0, "y": 0.0, "width": 10.0, "height": 10.0},
					map[string]any{"x": 20.0, "y": 0.0, "width": 10.0, "height": 10.0},
				},
			},
		}},
		Results: []model.CaseResult{{
			ID:     "r1",
			RunID:  "run-ocr-layout",
			CaseID: "1",
			Status: "succeeded",
			NormalizedOutput: map[string]any{
				"text": "hello",
				"boxes": []any{
					map[string]any{"x": 0.0, "y": 0.0, "width": 10.0, "height": 10.0},
					map[string]any{"x": 20.0, "y": 0.0, "width": 10.0, "height": 10.0},
				},
			},
		}},
	})
	if err != nil {
		t.Fatal(err)
	}
	values := metricValues(computed)
	if values["box_iou"] != 1 || values["box_match_rate"] != 1 || values["layout_order_score"] != 1 {
		t.Fatalf("ocr layout metrics = %#v", values)
	}
}

func TestComputeAdvancedASRMetrics(t *testing.T) {
	t.Parallel()

	config := &model.MetricConfig{
		ASR: &model.ASRMetricConfig{
			DomainTerms:                  []string{"account", "balance"},
			TimestampToleranceSeconds:    floatPointer(0.1),
			HallucinationRepeatThreshold: intPointer(3),
		},
	}
	computed, _, err := Compute(Evaluation{
		Kind:         model.TaskKindASR,
		RunID:        "run-asr-time",
		MetricConfig: config,
		Cases: []model.Case{{
			ID: "1",
			ReferenceOutput: map[string]any{
				"text": "account balance please",
				"tokens": []any{
					map[string]any{"text": "account", "start_seconds": 0.0, "end_seconds": 0.5},
					map[string]any{"text": "balance", "start_seconds": 0.5, "end_seconds": 1.0},
					map[string]any{"text": "please", "start_seconds": 1.0, "end_seconds": 1.5},
				},
			},
		}},
		Results: []model.CaseResult{{
			ID:     "r1",
			RunID:  "run-asr-time",
			CaseID: "1",
			Status: "succeeded",
			NormalizedOutput: map[string]any{
				"text": "account balance balance balance",
				"tokens": []any{
					map[string]any{"text": "account", "start_seconds": 0.0, "end_seconds": 0.5},
					map[string]any{"text": "balance", "start_seconds": 0.7, "end_seconds": 1.0},
					map[string]any{"text": "balance", "start_seconds": 1.0, "end_seconds": 1.5},
				},
			},
		}},
	})
	if err != nil {
		t.Fatal(err)
	}
	values := metricValues(computed)
	if values["timestamp_accuracy"] != (2.0/3.0) || values["domain_term_recall"] != 1 || values["hallucination_rate"] != 1 {
		t.Fatalf("asr advanced metrics = %#v", values)
	}
}

func floatPointer(value float64) *float64 { return &value }
func intPointer(value int) *int           { return &value }

func testWAV(samples []int16) []byte {
	dataSize := len(samples) * 2
	result := make([]byte, 44+dataSize)
	copy(result[0:4], "RIFF")
	binary.LittleEndian.PutUint32(result[4:8], uint32(36+dataSize)) //nolint:gosec // Test fixture sizes are bounded.
	copy(result[8:12], "WAVE")
	copy(result[12:16], "fmt ")
	binary.LittleEndian.PutUint32(result[16:20], 16)
	binary.LittleEndian.PutUint16(result[20:22], 1)
	binary.LittleEndian.PutUint16(result[22:24], 1)
	binary.LittleEndian.PutUint32(result[24:28], 16000)
	binary.LittleEndian.PutUint32(result[28:32], 32000)
	binary.LittleEndian.PutUint16(result[32:34], 2)
	binary.LittleEndian.PutUint16(result[34:36], 16)
	copy(result[36:40], "data")
	binary.LittleEndian.PutUint32(result[40:44], uint32(dataSize)) //nolint:gosec // Test fixture sizes are bounded.
	for index, sample := range samples {
		binary.LittleEndian.PutUint16(result[44+index*2:46+index*2], uint16(sample)) //nolint:gosec // Test PCM samples intentionally wrap to unsigned bits.
	}
	return result
}
