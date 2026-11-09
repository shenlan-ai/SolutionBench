package model

import (
	"errors"
	"strings"
	"testing"
)

func TestRunTransitions(t *testing.T) {
	t.Parallel()

	valid := []struct {
		from RunStatus
		to   RunStatus
	}{
		{from: RunQueued, to: RunRunning},
		{from: RunQueued, to: RunCancelled},
		{from: RunRunning, to: RunSucceeded},
		{from: RunRunning, to: RunFailed},
		{from: RunRunning, to: RunCancelled},
	}
	for _, transition := range valid {
		if err := TransitionRun(transition.from, transition.to); err != nil {
			t.Errorf("TransitionRun(%q, %q) error = %v", transition.from, transition.to, err)
		}
	}

	if err := TransitionRun(RunSucceeded, RunRunning); !errors.Is(err, ErrInvalidRunTransition) {
		t.Fatalf("TransitionRun() error = %v, want ErrInvalidRunTransition", err)
	}
}

func TestSolutionManifestValidation(t *testing.T) {
	t.Parallel()

	valid := SolutionManifest{
		APIVersion: "solutionbench/v1",
		Kind:       "Solution",
		Name:       "mock",
		Version:    "1",
		Provider:   ProviderHTTP,
		Task:       ManifestTaskRef{ID: "text-classification", Version: "1"},
		Output:     &OutputMapping{Format: "json", LabelPath: "$.label"},
		Config:     map[string]any{"url": "http://127.0.0.1/mock"},
	}
	if err := valid.Validate(); err != nil {
		t.Fatalf("Validate() error = %v", err)
	}
	if err := valid.ValidateForCreation(); err == nil {
		t.Fatal("ValidateForCreation() accepted a Solution without mapping")
	}
	valid.Mapping = MappingSpec{
		Version: MappingVersionV1,
		Input:   map[string]any{"text": "$.case.input.text"},
		Output:  map[string]any{"label": "$.response.label"},
	}
	if err := valid.ValidateForCreation(); err != nil {
		t.Fatalf("ValidateForCreation() error = %v", err)
	}
	invalidMapping := valid
	invalidMapping.Mapping.Version = "solutionbench/mapping/v2"
	if err := invalidMapping.ValidateForCreation(); err == nil {
		t.Fatal("ValidateForCreation() accepted an unsupported mapping version")
	}

	invalid := valid
	invalid.Config = map[string]any{"url": "http://127.0.0.1/mock", "api_token": "plaintext"}
	if err := invalid.Validate(); err == nil {
		t.Fatal("Validate() accepted a plaintext secret")
	}

	priced := valid
	priced.Config = map[string]any{
		"url":                            "http://127.0.0.1/mock",
		"input_cost_per_million_tokens":  1.0,
		"output_cost_per_million_tokens": 2.0,
	}
	if err := priced.Validate(); err != nil {
		t.Fatalf("Validate() rejected numeric token pricing: %v", err)
	}

	removed := valid
	removed.Provider = ProviderType("http-json")
	err := removed.Validate()
	if err == nil || !strings.Contains(err.Error(), `provider "http"`) {
		t.Fatalf("Validate() removed provider error = %v, want migration guidance", err)
	}
}

func TestMultimodalTaskValidation(t *testing.T) {
	t.Parallel()

	for _, kind := range []TaskKind{TaskKindOCR, TaskKindASR, TaskKindTTS} {
		task := Task{
			ID:      string(kind),
			Name:    string(kind),
			Version: "1",
			Kind:    kind,
		}
		if err := task.Validate(); err != nil {
			t.Errorf("Validate(%s) error = %v", kind, err)
		}
	}
}
