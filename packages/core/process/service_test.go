package process

import (
	"context"
	"encoding/json"
	"regexp"
	"strings"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

func TestBuiltinTemplatesAreDiscoverableAndInstantiable(t *testing.T) {
	t.Parallel()

	repository := store.NewMemoryRepository()
	service := NewService(repository)
	ctx := context.Background()
	task := model.Task{
		ID:           "task",
		Name:         "Task",
		Version:      "1",
		Kind:         model.TaskKindTextClassification,
		Labels:       []string{"positive", "negative"},
		InputSchema:  json.RawMessage(`{"type":"object"}`),
		OutputSchema: json.RawMessage(`{"type":"object"}`),
		CreatedAt:    time.Now().UTC(),
	}
	if _, err := repository.CreateTask(ctx, task); err != nil {
		t.Fatal(err)
	}
	solution, err := service.InstantiateSolution(
		ctx,
		"openai-compatible-chat",
		"1",
		task.ID,
		task.Version,
		map[string]any{"name": "Test instance", "base_url": "https://example.test/v1", "model": "benchmark-model"},
		time.Now().UTC(),
	)
	if err != nil {
		t.Fatal(err)
	}
	if solution.SolutionTemplateID != "openai-compatible-chat" || solution.TaskVersion != "1" {
		t.Fatalf("solution = %#v", solution)
	}
	templates, err := service.ListEvaluationTemplates(ctx, "")
	if err != nil {
		t.Fatal(err)
	}
	if len(templates) != 0 {
		t.Fatalf("expected only built-ins before persistence, got %d", len(templates))
	}
	resolved, err := service.ResolveEvaluationBinding(ctx, model.EvaluationBinding{
		Name:            "quality",
		TemplateID:      "classification-evaluation",
		TemplateVersion: "1",
	})
	if err != nil {
		t.Fatal(err)
	}
	if resolved.MethodKind != model.EvaluationMethodDeterministic || len(resolved.Metrics) != 6 {
		t.Fatalf("resolved binding = %#v", resolved)
	}
}

func TestBuiltinSolutionTemplateParameters(t *testing.T) {
	t.Parallel()

	type expectation struct {
		basic    []string
		advanced []string
	}
	expected := map[string]expectation{
		"http-json@1": {
			basic: []string{"url", "response_path", "output_field"},
			advanced: []string{
				"method", "headers", "query", "request_body",
				"timeout_seconds", "max_retries", "allow_network",
			},
		},
		"openai-compatible-chat@1": {
			basic: []string{"base_url", "model", "system_prompt", "api_key"},
			advanced: []string{
				"temperature", "max_tokens", "response_format",
				"timeout_seconds", "max_retries",
			},
		},
		"openai-compatible-chat@2": {
			basic: []string{"base_url", "model", "system_prompt", "api_key", "name"},
			advanced: []string{
				"temperature", "max_tokens", "response_format",
				"timeout_seconds", "max_retries", "input_path", "response_path", "output_field",
			},
		},
		"python-code@1": {
			basic:    []string{"code", "output_field", "timeout_seconds", "memory_mb", "cpus"},
			advanced: []string{"dependencies", "allow_network"},
		},
	}
	seen := make(map[string]bool)
	for _, template := range BuiltinSolutionTemplates() {
		key := template.ID + "@" + template.Version
		want, ok := expected[key]
		if !ok {
			continue
		}
		seen[key] = true
		basic := make(map[string]bool, len(want.basic))
		for _, name := range want.basic {
			basic[name] = true
		}
		advanced := make(map[string]bool, len(want.advanced))
		for _, name := range want.advanced {
			advanced[name] = true
		}
		declared := make(map[string]bool, len(want.basic)+len(want.advanced))
		for _, parameter := range template.Parameters {
			declared[parameter.Name] = true
			switch {
			case basic[parameter.Name]:
				if parameter.Advanced {
					t.Fatalf("template %s parameter %s should be basic", key, parameter.Name)
				}
				delete(basic, parameter.Name)
			case advanced[parameter.Name]:
				if !parameter.Advanced {
					t.Fatalf("template %s parameter %s should be advanced", key, parameter.Name)
				}
				delete(advanced, parameter.Name)
			default:
				t.Fatalf("template %s has unexpected parameter %s", key, parameter.Name)
			}
		}
		for name := range basic {
			t.Fatalf("template %s missing basic parameter %s", key, name)
		}
		for name := range advanced {
			t.Fatalf("template %s missing advanced parameter %s", key, name)
		}
		for _, name := range append(append([]string{}, want.basic...), want.advanced...) {
			if !declared[name] {
				t.Fatalf("template %s did not declare parameter %s", key, name)
			}
		}
	}
	for key := range expected {
		if !seen[key] {
			t.Fatalf("missing built-in template %s", key)
		}
	}
}

func TestBuiltinSolutionTemplateDefaultsAreProductionReady(t *testing.T) {
	t.Parallel()

	templates := map[string]model.SolutionTemplate{}
	for _, template := range BuiltinSolutionTemplates() {
		templates[template.ID] = template
	}

	openai, ok := templates["openai-compatible-chat"]
	if !ok {
		t.Fatal("openai-compatible-chat template is missing")
	}
	var systemPrompt model.TemplateParameter
	for _, parameter := range openai.Parameters {
		if parameter.Name == "system_prompt" {
			systemPrompt = parameter
		}
	}
	text, _ := systemPrompt.Default.(string)
	if text == "" || !strings.Contains(text, "Task contract") {
		t.Fatalf("system_prompt default = %q", text)
	}
	if strings.Contains(text, "Classify the input text") {
		t.Fatalf("system_prompt must not fall back to the classification prompt: %q", text)
	}
	if systemPrompt.Advanced {
		t.Fatal("system_prompt should be a basic parameter")
	}

	for id, template := range templates {
		for _, parameter := range template.Parameters {
			numeric := parameter.Type == model.TemplateParameterInteger ||
				parameter.Type == model.TemplateParameterNumber
			if numeric && (parameter.Minimum == nil || parameter.Maximum == nil) {
				t.Fatalf("%s parameter %s must declare minimum and maximum", id, parameter.Name)
			}
			if parameter.Name == "allow_network" {
				if !parameter.Advanced {
					t.Fatalf("%s allow_network must be an advanced security parameter", id)
				}
				if !strings.Contains(parameter.Description, "Security boundary") {
					t.Fatalf("%s allow_network description = %q", id, parameter.Description)
				}
			}
		}
	}
}

func TestBuiltinSolutionTemplateParameterInstantiation(t *testing.T) {
	t.Parallel()

	repository := store.NewMemoryRepository()
	service := NewService(repository)
	ctx := context.Background()
	task := model.Task{
		ID:           "task-v2",
		Name:         "Task V2",
		Version:      "1",
		Kind:         model.TaskKindTextClassification,
		Labels:       []string{"positive", "negative"},
		InputSchema:  json.RawMessage(`{"type":"object","properties":{"text":{"type":"string"}}}`),
		OutputSchema: json.RawMessage(`{"type":"object","properties":{"output":{"type":"string"}}}`),
		CreatedAt:    time.Now().UTC(),
	}
	if _, err := repository.CreateTask(ctx, task); err != nil {
		t.Fatal(err)
	}

	httpSolution, err := service.InstantiateSolution(ctx, "http-json", "1", task.ID, task.Version, map[string]any{
		"name":            "Test instance",
		"url":             "https://example.test/v2",
		"response_path":   "$.result.output",
		"method":          "PATCH",
		"headers":         map[string]any{"Authorization": "secret://api"},
		"query":           map[string]any{"tenant": "{{input.tenant}}"},
		"request_body":    map[string]any{"payload": "{{input}}"},
		"timeout_seconds": 45,
		"max_retries":     4,
		"output_field":    "output",
		"allow_network":   []string{"example.test"},
	}, time.Now().UTC())
	if err != nil {
		t.Fatal(err)
	}
	if httpSolution.Manifest.Mapping.Output["output"] != "$.result.output" {
		t.Fatalf("http output mapping = %#v", httpSolution.Manifest.Mapping.Output)
	}
	if httpSolution.Manifest.Config["method"] != "PATCH" {
		t.Fatalf("http method = %#v", httpSolution.Manifest.Config["method"])
	}
	if httpSolution.Manifest.Mapping.Input["input"] != "$.case.input" {
		t.Fatalf("http input mapping = %#v", httpSolution.Manifest.Mapping.Input)
	}
	headers, ok := httpSolution.Manifest.Config["headers"].(map[string]any)
	if !ok || headers["Authorization"] != "secret://api" {
		t.Fatalf("http headers = %#v", httpSolution.Manifest.Config["headers"])
	}
	if query, ok := httpSolution.Manifest.Config["query"].(map[string]any); !ok || query["tenant"] != "{{input.tenant}}" {
		t.Fatalf("http query = %#v", httpSolution.Manifest.Config["query"])
	}
	if _, ok := httpSolution.Manifest.Config["request_body"].(map[string]any); !ok {
		t.Fatalf("http request_body = %#v", httpSolution.Manifest.Config["request_body"])
	}
	if httpSolution.Manifest.Config["max_retries"] != 4 {
		t.Fatalf("http max_retries = %#v", httpSolution.Manifest.Config["max_retries"])
	}
	if httpSolution.Manifest.Runtime.TimeoutSeconds != 45 {
		t.Fatalf("http timeout = %#v", httpSolution.Manifest.Runtime.TimeoutSeconds)
	}
	if len(httpSolution.Manifest.Runtime.AllowNetwork) != 1 || httpSolution.Manifest.Runtime.AllowNetwork[0] != "example.test" {
		t.Fatalf("http allow_network = %#v", httpSolution.Manifest.Runtime.AllowNetwork)
	}

	openAISolution, err := service.InstantiateSolution(ctx, "openai-compatible-chat", "1", task.ID, task.Version, map[string]any{
		"name":            "Test instance",
		"base_url":        "https://model.example/v1",
		"model":           "benchmark-model",
		"system_prompt":   "Return JSON.",
		"api_key":         "secret://model-key",
		"temperature":     0.2,
		"max_tokens":      256,
		"response_format": map[string]any{"type": "json_object"},
	}, time.Now().UTC())
	if err != nil {
		t.Fatal(err)
	}
	if openAISolution.Manifest.Config["system_prompt"] != "Return JSON." {
		t.Fatalf("openai system_prompt = %#v", openAISolution.Manifest.Config["system_prompt"])
	}
	if openAISolution.Manifest.Config["api_key"] != "secret://model-key" {
		t.Fatalf("openai api_key = %#v", openAISolution.Manifest.Config["api_key"])
	}

	pythonSolution, err := service.InstantiateSolution(ctx, "python-code", "1", task.ID, task.Version, map[string]any{
		"name":            "Test instance",
		"code":            "def run(input):\n    return {\"output\": input[\"text\"]}\n",
		"output_field":    "output",
		"timeout_seconds": 90,
		"memory_mb":       768,
		"cpus":            2,
		"dependencies":    []string{"numpy==2.1.0"},
		"allow_network":   []string{"pypi.org"},
	}, time.Now().UTC())
	if err != nil {
		t.Fatal(err)
	}
	if pythonSolution.Manifest.Runtime.TimeoutSeconds != 90 ||
		pythonSolution.Manifest.Runtime.MemoryMB != 768 ||
		pythonSolution.Manifest.Runtime.CPUs != 2 {
		t.Fatalf("python runtime = %#v", pythonSolution.Manifest.Runtime)
	}
	if len(pythonSolution.Manifest.Runtime.AllowNetwork) != 1 ||
		pythonSolution.Manifest.Runtime.AllowNetwork[0] != "pypi.org" {
		t.Fatalf("python allow_network = %#v", pythonSolution.Manifest.Runtime.AllowNetwork)
	}
	if len(pythonSolution.Manifest.Dependencies) != 1 ||
		pythonSolution.Manifest.Dependencies[0] != "numpy==2.1.0" {
		t.Fatalf("python dependencies = %#v", pythonSolution.Manifest.Dependencies)
	}

	_, err = service.InstantiateSolution(ctx, "openai-compatible-chat", "1", task.ID, task.Version, map[string]any{
		"name":        "Test instance",
		"base_url":    "https://model.example/v1",
		"model":       "benchmark-model",
		"temperature": 3,
	}, time.Now().UTC())
	if err == nil || !strings.Contains(err.Error(), "temperature") ||
		!strings.Contains(err.Error(), "less than or equal to 2") {
		t.Fatalf("temperature range error = %v", err)
	}

	localSolution, err := service.InstantiateSolution(ctx, "openai-compatible-chat", "1", task.ID, task.Version, map[string]any{
		"name":     "Test instance",
		"base_url": "https://local.example/v1",
		"model":    "local-model",
	}, time.Now().UTC())
	if err != nil {
		t.Fatalf("instantiate openai template without api_key: %v", err)
	}
	if localSolution.Manifest.Config["api_key"] != "" {
		t.Fatalf("openai default api_key = %#v", localSolution.Manifest.Config["api_key"])
	}
}

func TestUserTemplateValidationAndReservedIDs(t *testing.T) {
	t.Parallel()

	repository := store.NewMemoryRepository()
	service := NewService(repository)
	ctx := context.Background()
	if _, err := service.CreateSolutionTemplate(ctx, model.SolutionTemplate{
		ID:      "openai-compatible-chat",
		Version: "1",
	}); err == nil {
		t.Fatal("expected reserved built-in ID to be rejected")
	}

	unsafe := model.SolutionTemplate{
		ID:      "unsafe-http",
		Version: "1",
		Name:    "Unsafe HTTP",
		Manifest: model.SolutionManifest{
			APIVersion: "solutionbench/v1",
			Kind:       "Solution",
			Name:       "unsafe-http",
			Version:    "1",
			Provider:   model.ProviderHTTP,
			Task:       model.ManifestTaskRef{ID: "task", Version: "1"},
			Mapping: model.MappingSpec{
				Version: model.MappingVersionV1,
				Input:   map[string]any{"text": "case.input.text"},
				Output:  map[string]any{"label": "label"},
			},
			Config: map[string]any{
				"url":     "https://example.test",
				"api_key": "literal-secret",
			},
		},
		CreatedAt: time.Now().UTC(),
	}
	if _, err := service.CreateSolutionTemplate(ctx, unsafe); err == nil {
		t.Fatal("expected inline secret to be rejected")
	}
}

func TestCreateSolutionTemplateGeneratesOrPreservesID(t *testing.T) {
	t.Parallel()

	repository := store.NewMemoryRepository()
	service := NewService(repository)
	ctx := context.Background()
	manifest := model.SolutionManifest{
		APIVersion: "solutionbench/v1",
		Kind:       "Solution",
		Name:       "{{name}}",
		Version:    "1",
		Provider:   model.ProviderHTTP,
		Task:       model.ManifestTaskRef{ID: "task", Version: "1"},
		Mapping: model.MappingSpec{
			Version: model.MappingVersionV1,
			Input:   map[string]any{"text": "case.input.text"},
			Output:  map[string]any{"label": "label"},
		},
		Config: map[string]any{"url": "https://example.test"},
	}

	generated, err := service.CreateSolutionTemplate(ctx, model.SolutionTemplate{
		Version:   "1",
		Name:      "Generated identity",
		Manifest:  manifest,
		CreatedAt: time.Now().UTC(),
	})
	if err != nil {
		t.Fatal(err)
	}
	if !strings.HasPrefix(generated.ID, "template-") {
		t.Fatalf("generated template ID = %q", generated.ID)
	}
	if _, err := service.GetSolutionTemplate(ctx, generated.ID, generated.Version); err != nil {
		t.Fatalf("get generated template: %v", err)
	}

	explicit, err := service.CreateSolutionTemplate(ctx, model.SolutionTemplate{
		ID:        "  explicit-http  ",
		Version:   "1",
		Name:      "Explicit identity",
		Manifest:  manifest,
		CreatedAt: time.Now().UTC(),
	})
	if err != nil {
		t.Fatal(err)
	}
	if explicit.ID != "explicit-http" {
		t.Fatalf("explicit template ID = %q", explicit.ID)
	}
}

func TestEvaluationTemplateMethodCoverage(t *testing.T) {
	t.Parallel()

	repository := store.NewMemoryRepository()
	service := NewService(repository)
	ctx := context.Background()
	for _, id := range []string{
		"ocr-evaluation",
		"asr-evaluation",
		"tts-evaluation",
		"classification-evaluation",
		"human-review",
	} {
		template, err := service.GetEvaluationTemplate(ctx, id, "1")
		if err != nil {
			t.Fatalf("get %s: %v", id, err)
		}
		if len(template.Metrics) == 0 {
			t.Fatalf("%s has no metrics", id)
		}
		if err := template.Validate(); err != nil {
			t.Fatalf("%s validation: %v", id, err)
		}
	}
}

func TestPythonPluginTemplateRequiresPinnedArtifact(t *testing.T) {
	t.Parallel()

	template := model.EvaluationTemplate{
		ID:         "plugin",
		Version:    "1",
		Name:       "Plugin",
		MethodKind: model.EvaluationMethodPythonPlugin,
		Metrics: []model.EvaluationMetricDefinition{
			{Name: "score", Version: "1", Direction: model.MetricDirectionHigher},
		},
	}
	if err := template.Validate(); err == nil {
		t.Fatal("expected missing plugin metadata to fail")
	}
	template.Plugin = &model.PluginReference{}
	if err := template.Validate(); err == nil {
		t.Fatal("expected incomplete plugin metadata to fail")
	}
	template.Plugin = &model.PluginReference{
		ArtifactID:   "artifact_plugin",
		Entrypoint:   "metrics:score",
		RuntimeImage: "solutionbench/metric-runner@sha256:abc",
	}
	if err := template.Validate(); err != nil {
		t.Fatal(err)
	}
}

func TestCreateEvaluationTemplateGeneratesOrPreservesID(t *testing.T) {
	t.Parallel()

	repository := store.NewMemoryRepository()
	service := NewService(repository)
	ctx := context.Background()
	template := model.EvaluationTemplate{
		Version:    "1",
		Name:       "Generated evaluation identity",
		MethodKind: model.EvaluationMethodDeterministic,
		Metrics: []model.EvaluationMetricDefinition{
			{Name: "accuracy", Version: "1", Direction: model.MetricDirectionHigher, Scope: "aggregate"},
		},
	}

	generated, err := service.CreateEvaluationTemplate(ctx, template)
	if err != nil {
		t.Fatal(err)
	}
	if !regexp.MustCompile(`^eval-template-[0-9]+$`).MatchString(generated.ID) {
		t.Fatalf("generated evaluation template ID = %q", generated.ID)
	}

	revision := template
	revision.ID = generated.ID
	revision.Version = "2"
	revision.Name = "Generated evaluation identity revision"
	revised, err := service.CreateEvaluationTemplate(ctx, revision)
	if err != nil {
		t.Fatal(err)
	}
	if revised.ID != generated.ID {
		t.Fatalf("revised evaluation template ID = %q, want %q", revised.ID, generated.ID)
	}
}

func TestLegacyMigrationGuidance(t *testing.T) {
	t.Parallel()

	service := NewService(store.NewMemoryRepository())
	for _, concept := range []string{"provider", "stage-kit", "rubric", "template"} {
		message := service.LegacyMigration(concept)
		if strings.TrimSpace(message) == "" || message == service.LegacyMigration("unknown") {
			t.Fatalf("missing migration guidance for %s", concept)
		}
	}
}

func TestPlanSnapshotUsesResolvedTemplates(t *testing.T) {
	t.Parallel()

	repository := store.NewMemoryRepository()
	service := NewService(repository)
	ctx := context.Background()
	task := model.Task{
		ID:           "task",
		Name:         "Task",
		Version:      "1",
		Kind:         model.TaskKindTextClassification,
		Labels:       []string{"positive", "negative"},
		InputSchema:  json.RawMessage(`{"type":"object"}`),
		OutputSchema: json.RawMessage(`{"type":"object"}`),
		CreatedAt:    time.Now().UTC(),
	}
	if _, err := repository.CreateTask(ctx, task); err != nil {
		t.Fatal(err)
	}
	datasetVersion := model.DatasetVersion{
		ID:        "dsv",
		DatasetID: "dataset",
		Version:   1,
		Status:    model.DatasetVersionActive,
	}
	importSession := model.ImportSession{
		ID:        "import",
		DatasetID: datasetVersion.DatasetID,
		Status:    "preview",
	}
	if _, err := repository.CreateImportSession(ctx, importSession); err != nil {
		t.Fatal(err)
	}
	if _, err := repository.ConfirmImport(ctx, importSession.ID, datasetVersion, []model.Case{{
		ID:               "case",
		DatasetVersionID: datasetVersion.ID,
		Input:            map[string]any{"text": "hello"},
		ReferenceOutput:  map[string]any{"label": "positive"},
	}}); err != nil {
		t.Fatal(err)
	}
	solution, err := service.InstantiateSolution(
		ctx,
		"openai-compatible-chat",
		"1",
		task.ID,
		task.Version,
		map[string]any{"name": "Test instance", "base_url": "https://example.test/v1", "model": "benchmark-model"},
		time.Now().UTC(),
	)
	if err != nil {
		t.Fatal(err)
	}
	plan := model.BenchmarkPlan{
		ID:               "plan",
		Name:             "Plan",
		Version:          "1",
		TaskID:           task.ID,
		TaskVersion:      task.Version,
		DatasetVersionID: "dsv",
		SolutionRevisions: []model.SolutionRevisionRef{
			{SolutionID: solution.ID, Version: solution.Version},
		},
		EvaluationBindings: []model.EvaluationBinding{
			{Name: "quality", TemplateID: "classification-evaluation", TemplateVersion: "1"},
		},
		Repetitions: 1,
	}
	if _, err := service.ResolveEvaluationBinding(ctx, plan.EvaluationBindings[0]); err != nil {
		t.Fatalf("ResolveEvaluationBinding() error = %v", err)
	}
	snapshot, err := service.BuildPlanSnapshot(ctx, plan)
	if err != nil {
		t.Fatal(err)
	}
	if snapshot.ConfigurationHash == "" || len(snapshot.Evaluations) != 1 {
		t.Fatalf("snapshot = %#v", snapshot)
	}
}

func TestPlanSnapshotEnforcesReferencePolicy(t *testing.T) {
	t.Parallel()

	repository := store.NewMemoryRepository()
	service := NewService(repository)
	ctx := context.Background()
	now := time.Now().UTC()
	task := model.Task{
		ID:           "reference-task",
		Name:         "Reference task",
		Version:      "1",
		Kind:         model.TaskKindTextClassification,
		Labels:       []string{"positive", "negative"},
		InputSchema:  json.RawMessage(`{"type":"object"}`),
		OutputSchema: json.RawMessage(`{"type":"object"}`),
		CreatedAt:    now,
	}
	if _, err := repository.CreateTask(ctx, task); err != nil {
		t.Fatal(err)
	}
	solution, err := service.InstantiateSolution(
		ctx,
		"openai-compatible-chat",
		"1",
		task.ID,
		task.Version,
		map[string]any{"name": "Test instance", "base_url": "https://example.test/v1", "model": "benchmark-model"},
		now,
	)
	if err != nil {
		t.Fatal(err)
	}
	version := model.DatasetVersion{
		ID:        "reference-dsv",
		DatasetID: "reference-dataset",
		Version:   1,
		Status:    model.DatasetVersionActive,
	}
	importSession := model.ImportSession{
		ID:        "reference-import",
		DatasetID: version.DatasetID,
		Status:    "preview",
	}
	if _, err := repository.CreateImportSession(ctx, importSession); err != nil {
		t.Fatal(err)
	}
	if _, err := repository.ConfirmImport(ctx, importSession.ID, version, []model.Case{{
		ID:               "reference-case",
		DatasetVersionID: version.ID,
		Input:            map[string]any{"text": "hello"},
		ReferenceOutput:  map[string]any{},
	}}); err != nil {
		t.Fatal(err)
	}
	base := model.BenchmarkPlan{
		ID:               "reference-plan",
		Name:             "Reference plan",
		Version:          "1",
		TaskID:           task.ID,
		TaskVersion:      task.Version,
		DatasetVersionID: version.ID,
		SolutionRevisions: []model.SolutionRevisionRef{
			{SolutionID: solution.ID, Version: solution.Version},
		},
		Repetitions: 1,
	}
	base.EvaluationBindings = []model.EvaluationBinding{
		{Name: "review", TemplateID: "human-review", TemplateVersion: "1"},
	}
	snapshot, err := service.BuildPlanSnapshot(ctx, base)
	if err != nil {
		t.Fatalf("reference-free binding rejected: %v", err)
	}
	if snapshot.Evaluations[0].ReferenceCoverage.EligibleCases != 1 {
		t.Fatalf("reference coverage = %#v", snapshot.Evaluations[0].ReferenceCoverage)
	}
	base.EvaluationBindings = []model.EvaluationBinding{
		{Name: "quality", TemplateID: "classification-evaluation", TemplateVersion: "1"},
	}
	if _, err := service.BuildPlanSnapshot(ctx, base); err == nil {
		t.Fatal("reference-required binding accepted input-only data")
	}
}
