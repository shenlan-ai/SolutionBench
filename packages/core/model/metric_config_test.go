package model

import "testing"

func TestMetricConfigDefaultsAndValidation(t *testing.T) {
	t.Parallel()

	effective := EffectiveMetricConfig(nil)
	if effective.Version != MetricConfigVersion ||
		effective.TextNormalization != TextNormalizationUnicodeDefault ||
		effective.ConfidenceThreshold == nil ||
		*effective.ConfidenceThreshold != 0.8 ||
		effective.TTS == nil ||
		effective.TTS.SilenceDBFS == nil ||
		effective.TTS.ClippingAmplitude == nil {
		t.Fatalf("effective defaults = %#v", effective)
	}

	invalid := MetricConfig{TextNormalization: "unknown"}
	if err := invalid.Validate(); err == nil {
		t.Fatal("unknown normalization was accepted")
	}
	invalidThreshold := 1.1
	if err := (&MetricConfig{ConfidenceThreshold: &invalidThreshold}).Validate(); err == nil {
		t.Fatal("invalid confidence threshold was accepted")
	}
	invalidSilence := 1.0
	if err := (&MetricConfig{TTS: &TTSMetricConfig{SilenceDBFS: &invalidSilence}}).Validate(); err == nil {
		t.Fatal("invalid silence threshold was accepted")
	}
}
