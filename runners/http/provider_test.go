package httprunner

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/netpolicy"
)

type testSecretResolver map[string]string

func (resolver testSecretResolver) Resolve(_ context.Context, reference string) (string, error) {
	value, ok := resolver[reference]
	if !ok {
		return "", fmt.Errorf("secret %s not found", reference)
	}
	return value, nil
}

type testResourceResolver struct {
	resource execution.Resource
}

func (resolver testResourceResolver) ResolveResource(context.Context, string) (execution.Resource, error) {
	return resolver.resource, nil
}

type streamingResourceResolver struct {
	data   []byte
	closed *bool
}

func (resolver streamingResourceResolver) ResolveResource(context.Context, string) (execution.Resource, error) {
	return execution.Resource{
		Filename:  "stream.wav",
		MediaType: "audio/wav",
		SizeBytes: int64(len(resolver.data)),
		Open: func() (io.ReadCloser, error) {
			return &callbackReadCloser{
				ReadCloser: io.NopCloser(bytes.NewReader(resolver.data)),
				onClose: func() {
					if resolver.closed != nil {
						*resolver.closed = true
					}
				},
			}, nil
		},
	}, nil
}

type callbackReadCloser struct {
	io.ReadCloser
	onClose func()
}

func (reader *callbackReadCloser) Close() error {
	err := reader.ReadCloser.Close()
	if reader.onClose != nil {
		reader.onClose()
	}
	return err
}

func allowLocalNetwork() model.RuntimeLimits {
	return model.RuntimeLimits{AllowNetwork: []string{"127.0.0.1"}}
}

func TestHTTPProviderRendersAndMapsOutput(t *testing.T) {
	t.Parallel()

	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, request *http.Request) {
		var body map[string]any
		if err := json.NewDecoder(request.Body).Decode(&body); err != nil {
			t.Errorf("decode request: %v", err)
		}
		if body["text"] != "hello" {
			t.Errorf("request text = %#v", body["text"])
		}
		writer.Header().Set("Content-Type", "application/json")
		_, _ = writer.Write([]byte(`{"result":{"label":"positive"}}`))
	}))
	defer server.Close()

	provider := NewHTTPProvider()
	result := provider.Execute(context.Background(), execution.Request{
		CaseID: "case-1",
		Input:  map[string]any{"text": "hello"},
		Manifest: model.SolutionManifest{
			Provider: model.ProviderHTTP,
			Runtime:  allowLocalNetwork(),
			Config: map[string]any{
				"url":          server.URL,
				"request_body": map[string]any{"text": "{{input.text}}"},
			},
			Output: &model.OutputMapping{
				Format:          "json",
				ResponseMapping: map[string]string{"label": "$.result.label"},
			},
		},
	})
	if result.Error != nil {
		t.Fatalf("Execute() error = %#v", result.Error)
	}
	if result.NormalizedOutput["label"] != "positive" {
		t.Fatalf("normalized output = %#v", result.NormalizedOutput)
	}
}

func TestHTTPProviderRendersQueryParameters(t *testing.T) {
	t.Parallel()

	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, request *http.Request) {
		if tenant := request.URL.Query().Get("tenant"); tenant != "acme" {
			t.Errorf("query tenant = %q", tenant)
		}
		if page := request.URL.Query().Get("page"); page != "2" {
			t.Errorf("query page = %q", page)
		}
		writer.Header().Set("Content-Type", "application/json")
		_, _ = writer.Write([]byte(`{"ok":true}`))
	}))
	defer server.Close()

	provider := NewHTTPProvider()
	result := provider.Execute(context.Background(), execution.Request{
		CaseID: "case-1",
		Input:  map[string]any{"tenant": "acme"},
		Manifest: model.SolutionManifest{
			Provider: model.ProviderHTTP,
			Runtime:  allowLocalNetwork(),
			Config: map[string]any{
				"url":   server.URL,
				"query": map[string]any{"tenant": "{{input.tenant}}", "page": 2},
			},
			Output: &model.OutputMapping{
				Format:          "json",
				ResponseMapping: map[string]string{"ok": "$.ok"},
			},
		},
	})
	if result.Error != nil {
		t.Fatalf("Execute() error = %#v", result.Error)
	}
}

func TestHTTPProviderHonorsMaxRetries(t *testing.T) {
	t.Parallel()

	var attempts int32
	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, _ *http.Request) {
		if atomic.AddInt32(&attempts, 1) < 3 {
			writer.WriteHeader(http.StatusServiceUnavailable)
			return
		}
		writer.Header().Set("Content-Type", "application/json")
		_, _ = writer.Write([]byte(`{"ok":true}`))
	}))
	defer server.Close()

	provider := NewHTTPProvider()
	result := provider.Execute(context.Background(), execution.Request{
		Manifest: model.SolutionManifest{
			Provider: model.ProviderHTTP,
			Runtime:  allowLocalNetwork(),
			Config: map[string]any{
				"url":         server.URL,
				"max_retries": 3,
			},
			Output: &model.OutputMapping{
				Format:          "json",
				ResponseMapping: map[string]string{"ok": "$.ok"},
			},
		},
	})
	if result.Error != nil {
		t.Fatalf("Execute() error = %#v", result.Error)
	}
	if got := atomic.LoadInt32(&attempts); got != 3 {
		t.Fatalf("attempts = %d", got)
	}
}

func TestHTTPProviderRejectsNegativeMaxRetries(t *testing.T) {
	t.Parallel()

	provider := NewHTTPProvider()
	result := provider.Execute(context.Background(), execution.Request{
		Manifest: model.SolutionManifest{
			Provider: model.ProviderHTTP,
			Runtime:  allowLocalNetwork(),
			Config: map[string]any{
				"url":         "http://127.0.0.1:1/never",
				"max_retries": -1,
			},
		},
	})
	if result.Error == nil || result.Error.Code != "invalid_max_retries" {
		t.Fatalf("Execute() error = %#v", result.Error)
	}
}

func TestOpenAIProviderUsesMockChatCompletion(t *testing.T) {
	t.Parallel()

	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, request *http.Request) {
		if request.URL.Path != "/v1/chat/completions" {
			t.Errorf("path = %q", request.URL.Path)
		}
		writer.Header().Set("Content-Type", "application/json")
		_, _ = writer.Write([]byte(`{
			"choices":[{"message":{"content":"{\"label\":\"positive\"}"}}],
			"usage":{"prompt_tokens":10,"completion_tokens":3,"total_tokens":13}
		}`))
	}))
	defer server.Close()

	provider := NewOpenAIProvider([]string{"positive", "negative"})
	result := provider.Execute(context.Background(), execution.Request{
		Input: map[string]any{"text": "great"},
		Manifest: model.SolutionManifest{
			Provider: model.ProviderOpenAICompatible,
			Runtime:  allowLocalNetwork(),
			Config: map[string]any{
				"base_url": server.URL + "/v1",
				"model":    "mock",
			},
			Output: &model.OutputMapping{Format: "json", LabelPath: "$.label"},
		},
	})
	if result.Error != nil {
		t.Fatalf("Execute() error = %#v", result.Error)
	}
	if result.NormalizedOutput["label"] != "positive" || result.Usage.TotalTokens != 13 {
		t.Fatalf("result = %#v", result)
	}
}

func TestOpenAIProviderUsesConfiguredSystemPrompt(t *testing.T) {
	t.Parallel()

	systemPrompts := make(chan string, 4)
	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, request *http.Request) {
		var body struct {
			Messages []struct {
				Role    string `json:"role"`
				Content string `json:"content"`
			} `json:"messages"`
		}
		if err := json.NewDecoder(request.Body).Decode(&body); err != nil {
			t.Errorf("decode request: %v", err)
		}
		for _, message := range body.Messages {
			if message.Role == "system" {
				select {
				case systemPrompts <- message.Content:
				default:
				}
			}
		}
		writer.Header().Set("Content-Type", "application/json")
		_, _ = writer.Write([]byte(`{"choices":[{"message":{"content":"{\"label\":\"positive\"}"}}]}`))
	}))
	defer server.Close()

	provider := NewOpenAIProvider([]string{"positive", "negative"})
	result := provider.Execute(context.Background(), execution.Request{
		Input: map[string]any{"text": "great"},
		Manifest: model.SolutionManifest{
			Provider: model.ProviderOpenAICompatible,
			Runtime:  allowLocalNetwork(),
			Config: map[string]any{
				"base_url":      server.URL,
				"model":         "mock",
				"system_prompt": "Summarize the input as JSON.",
			},
			Output: &model.OutputMapping{Format: "json", LabelPath: "$.label"},
		},
	})
	if result.Error != nil {
		t.Fatalf("Execute() error = %#v", result.Error)
	}
	select {
	case prompt := <-systemPrompts:
		if prompt != "Summarize the input as JSON." {
			t.Fatalf("system prompt = %q", prompt)
		}
	default:
		t.Fatal("no system prompt was sent")
	}
}

func TestGenericHTTPFormAndStaticHeaders(t *testing.T) {
	t.Parallel()

	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, request *http.Request) {
		if request.Header.Get("X-API-Key") != "resolved-key" {
			t.Errorf("API key = %q", request.Header.Get("X-API-Key"))
		}
		if err := request.ParseForm(); err != nil {
			t.Fatal(err)
		}
		if request.Form.Get("text") != "hello" {
			t.Errorf("form text = %q", request.Form.Get("text"))
		}
		writer.Header().Set("Content-Type", "application/json")
		_, _ = writer.Write([]byte(`{"result":{"label":"positive"}}`))
	}))
	defer server.Close()

	result := NewHTTPProvider().Execute(context.Background(), execution.Request{
		Input: map[string]any{"text": "hello"},
		Manifest: model.SolutionManifest{
			Provider: model.ProviderHTTP,
			Runtime:  allowLocalNetwork(),
			Config: map[string]any{
				"url":          server.URL,
				"protocol":     "form",
				"request_body": map[string]any{"text": "{{input.text}}"},
				"headers": map[string]any{
					"X-API-Key": "secret://test/api-key",
				},
			},
			Output: &model.OutputMapping{
				Format:          "json",
				ResponseMapping: map[string]string{"label": "$.result.label"},
			},
		},
		SecretResolver: testSecretResolver{"secret://test/api-key": "resolved-key"},
	})
	if result.Error != nil {
		t.Fatalf("Execute() error = %#v", result.Error)
	}
	if result.NormalizedOutput["label"] != "positive" {
		t.Fatalf("normalized output = %#v", result.NormalizedOutput)
	}
}

func TestGenericHTTPMultipartResourceAndBinaryResponse(t *testing.T) {
	t.Parallel()

	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, request *http.Request) {
		if err := request.ParseMultipartForm(1024 * 1024); err != nil {
			t.Fatal(err)
		}
		if request.FormValue("model") != "mock" {
			t.Errorf("model = %q", request.FormValue("model"))
		}
		file, header, err := request.FormFile("file")
		if err != nil {
			t.Fatal(err)
		}
		defer file.Close()
		data, err := io.ReadAll(file)
		if err != nil {
			t.Fatal(err)
		}
		if string(data) != "audio-bytes" || header.Filename != "stream.wav" {
			t.Errorf("file = %q %q", data, header.Filename)
		}
		writer.Header().Set("Content-Type", "audio/wav")
		writer.Header().Set("Content-Disposition", `attachment; filename="generated.wav"`)
		_, _ = writer.Write([]byte("binary-audio"))
	}))
	defer server.Close()

	provider := NewHTTPProvider()
	closed := false
	multipartResult := provider.Execute(context.Background(), execution.Request{
		Input: map[string]any{"artifact_id": "artifact-1"},
		Manifest: model.SolutionManifest{
			Provider: model.ProviderHTTP,
			Runtime:  allowLocalNetwork(),
			Config: map[string]any{
				"url":          server.URL,
				"protocol":     "multipart",
				"request_body": map[string]any{"model": "mock"},
				"files": []any{
					map[string]any{
						"field":  "file",
						"source": "{{input.artifact_id}}",
					},
				},
				"response": map[string]any{"encoding": "binary-base64"},
			},
			Output: &model.OutputMapping{
				Format: "json",
				ResponseMapping: map[string]string{
					"audio_base64": "$.audio_base64",
					"mime_type":    "$.mime_type",
					"filename":     "$.filename",
				},
			},
		},
		ResourceResolver: streamingResourceResolver{
			data:   []byte("audio-bytes"),
			closed: &closed,
		},
	})
	if multipartResult.Error != nil {
		t.Fatalf("multipart error = %#v", multipartResult.Error)
	}
	decoded, err := base64.StdEncoding.DecodeString(multipartResult.NormalizedOutput["audio_base64"].(string))
	if err != nil || string(decoded) != "binary-audio" {
		t.Fatalf("binary output = %#v, %v", multipartResult.NormalizedOutput, err)
	}
	if multipartResult.NormalizedOutput["mime_type"] != "audio/wav" ||
		multipartResult.NormalizedOutput["filename"] != "generated.wav" {
		t.Fatalf("binary metadata = %#v", multipartResult.NormalizedOutput)
	}
	if !closed {
		t.Fatal("multipart resource reader was not closed")
	}
}

func TestOpenResourceUsesBoundedRange(t *testing.T) {
	t.Parallel()

	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, request *http.Request) {
		if request.Header.Get("Range") != "bytes=0-10" {
			t.Errorf("Range header = %q", request.Header.Get("Range"))
		}
		writer.Header().Set("Content-Type", "audio/wav")
		writer.Header().Set("Content-Range", "bytes 0-5/6")
		writer.WriteHeader(http.StatusPartialContent)
		_, _ = writer.Write([]byte("audio!"))
	}))
	defer server.Close()

	policy, err := netpolicy.New([]string{"127.0.0.1"})
	if err != nil {
		t.Fatal(err)
	}
	reader, resource, err := NewHTTPProvider().openResource(
		netpolicy.WithPolicy(context.Background(), policy),
		execution.Request{},
		server.URL+"/media.wav",
		10,
	)
	if err != nil {
		t.Fatalf("openResource() error = %v", err)
	}
	defer reader.Close()
	data, err := io.ReadAll(reader)
	if err != nil {
		t.Fatal(err)
	}
	if string(data) != "audio!" || resource.SizeBytes != 6 {
		t.Fatalf("resource = %#v, data = %q", resource, data)
	}
}

func TestOpenResourceRejectsRangeOverBudget(t *testing.T) {
	t.Parallel()

	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, _ *http.Request) {
		writer.Header().Set("Content-Range", "bytes 0-10/100")
		writer.WriteHeader(http.StatusPartialContent)
		_, _ = writer.Write([]byte("0123456789a"))
	}))
	defer server.Close()

	policy, err := netpolicy.New([]string{"127.0.0.1"})
	if err != nil {
		t.Fatal(err)
	}
	_, _, err = NewHTTPProvider().openResource(
		netpolicy.WithPolicy(context.Background(), policy),
		execution.Request{},
		server.URL+"/large.bin",
		10,
	)
	if err == nil {
		t.Fatal("openResource() accepted a resource over the configured budget")
	}
}

func TestGenericHTTPBinaryRequest(t *testing.T) {
	t.Parallel()

	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, request *http.Request) {
		data, err := io.ReadAll(request.Body)
		if err != nil {
			t.Fatal(err)
		}
		if string(data) != "raw-media" || request.Header.Get("Content-Type") != "audio/wav" {
			t.Errorf("binary request = %q %q", data, request.Header.Get("Content-Type"))
		}
		writer.Header().Set("Content-Type", "application/json")
		_, _ = writer.Write([]byte(`{"text":"ok"}`))
	}))
	defer server.Close()

	result := NewHTTPProvider().Execute(context.Background(), execution.Request{
		Input: map[string]any{"artifact_id": "artifact-1"},
		Manifest: model.SolutionManifest{
			Provider: model.ProviderHTTP,
			Runtime:  allowLocalNetwork(),
			Config: map[string]any{
				"url":                server.URL,
				"protocol":           "binary-request",
				"request_body":       nil,
				"files":              []any{map[string]any{"field": "file", "source": "{{input.artifact_id}}"}},
				"max_response_bytes": 1024,
			},
			Output: &model.OutputMapping{
				Format:          "json",
				ResponseMapping: map[string]string{"text": "$.text"},
			},
		},
		ResourceResolver: testResourceResolver{resource: execution.Resource{
			Data:      []byte("raw-media"),
			MediaType: "audio/wav",
		}},
	})
	if result.Error != nil {
		t.Fatalf("Execute() error = %#v", result.Error)
	}
	if result.NormalizedOutput["text"] != "ok" {
		t.Fatalf("normalized output = %#v", result.NormalizedOutput)
	}
}

func TestGenericHTTPHonorsRetryAfter(t *testing.T) {
	t.Parallel()

	var calls int
	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, _ *http.Request) {
		calls++
		writer.Header().Set("Content-Type", "application/json")
		if calls == 1 {
			writer.Header().Set("Retry-After", "0")
			writer.WriteHeader(http.StatusTooManyRequests)
			_, _ = writer.Write([]byte(`{"error":"rate limited"}`))
			return
		}
		_, _ = writer.Write([]byte(`{"text":"ok"}`))
	}))
	defer server.Close()

	result := NewHTTPProvider().Execute(context.Background(), execution.Request{
		Input: map[string]any{"text": "hello"},
		Manifest: model.SolutionManifest{
			Provider: model.ProviderHTTP,
			Runtime:  allowLocalNetwork(),
			Config: map[string]any{
				"url":                server.URL,
				"protocol":           "json",
				"request_body":       map[string]any{"text": "{{input.text}}"},
				"max_response_bytes": int64(1024),
			},
			Output: &model.OutputMapping{
				Format:          "json",
				ResponseMapping: map[string]string{"text": "$.text"},
			},
		},
	})
	if result.Error != nil {
		t.Fatalf("Execute() error = %#v", result.Error)
	}
	if calls != 2 {
		t.Fatalf("calls = %d", calls)
	}
}

func TestGenericHTTPRetriesTransientServerErrors(t *testing.T) {
	t.Parallel()

	var calls atomic.Int32
	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, _ *http.Request) {
		if calls.Add(1) == 1 {
			writer.WriteHeader(http.StatusServiceUnavailable)
			_, _ = writer.Write([]byte(`{"error":"temporary"}`))
			return
		}
		writer.Header().Set("Content-Type", "application/json")
		_, _ = writer.Write([]byte(`{"text":"ok"}`))
	}))
	defer server.Close()

	result := NewHTTPProvider().Execute(context.Background(), execution.Request{
		Input: map[string]any{"text": "hello"},
		Manifest: model.SolutionManifest{
			Provider: model.ProviderHTTP,
			Runtime:  allowLocalNetwork(),
			Config: map[string]any{
				"url":          server.URL,
				"protocol":     "json",
				"request_body": map[string]any{"text": "{{input.text}}"},
			},
			Output: &model.OutputMapping{
				Format:          "json",
				ResponseMapping: map[string]string{"text": "$.text"},
			},
		},
	})
	if result.Error != nil {
		t.Fatalf("Execute() error = %#v", result.Error)
	}
	if calls.Load() != 2 {
		t.Fatalf("calls = %d", calls.Load())
	}
}

func TestGenericHTTPHonorsRuntimeTimeout(t *testing.T) {
	t.Parallel()

	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, _ *http.Request) {
		time.Sleep(1500 * time.Millisecond)
		writer.Header().Set("Content-Type", "application/json")
		_, _ = writer.Write([]byte(`{"text":"late"}`))
	}))
	defer server.Close()

	result := NewHTTPProvider().Execute(context.Background(), execution.Request{
		Input: map[string]any{"text": "hello"},
		Manifest: model.SolutionManifest{
			Provider: model.ProviderHTTP,
			Runtime: model.RuntimeLimits{
				TimeoutSeconds: 1,
				AllowNetwork:   []string{"127.0.0.1"},
			},
			Config: map[string]any{
				"url":          server.URL,
				"protocol":     "json",
				"request_body": map[string]any{"text": "{{input.text}}"},
			},
			Output: &model.OutputMapping{
				Format:          "json",
				ResponseMapping: map[string]string{"text": "$.text"},
			},
		},
	})
	if result.Error == nil || result.Error.Class != string(execution.ErrorTimeout) {
		t.Fatalf("Execute() error = %#v, want timeout", result.Error)
	}
}

func TestGenericHTTPHonorsMaximumConcurrency(t *testing.T) {
	t.Parallel()

	var active, maximum atomic.Int32
	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, _ *http.Request) {
		current := active.Add(1)
		for {
			observed := maximum.Load()
			if current <= observed || maximum.CompareAndSwap(observed, current) {
				break
			}
		}
		defer active.Add(-1)
		time.Sleep(30 * time.Millisecond)
		writer.Header().Set("Content-Type", "application/json")
		_, _ = writer.Write([]byte(`{"text":"ok"}`))
	}))
	defer server.Close()

	provider := NewHTTPProvider()
	manifest := model.SolutionManifest{
		Provider: model.ProviderHTTP,
		Runtime:  allowLocalNetwork(),
		Config: map[string]any{
			"url":             server.URL,
			"protocol":        "json",
			"request_body":    map[string]any{"text": "hello"},
			"max_concurrency": 1,
		},
		Output: &model.OutputMapping{
			Format:          "json",
			ResponseMapping: map[string]string{"text": "$.text"},
		},
	}

	var wait sync.WaitGroup
	for index := 0; index < 3; index++ {
		wait.Add(1)
		go func() {
			defer wait.Done()
			result := provider.Execute(context.Background(), execution.Request{
				Input:    map[string]any{"text": "hello"},
				Manifest: manifest,
			})
			if result.Error != nil {
				t.Errorf("Execute() error = %#v", result.Error)
			}
		}()
	}
	wait.Wait()
	if maximum.Load() != 1 {
		t.Fatalf("maximum concurrency = %d", maximum.Load())
	}
}

func TestProviderConfigPreflightErrors(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name      string
		config    map[string]any
		errorCode string
	}{
		{
			name:      "removed preset",
			config:    map[string]any{"preset": "generic-json"},
			errorCode: "provider_preset_removed",
		},
		{
			name:      "unknown protocol",
			config:    map[string]any{"protocol": "grpc"},
			errorCode: "invalid_protocol",
		},
		{
			name:      "removed authentication",
			config:    map[string]any{"auth": map[string]any{"type": "bearer"}},
			errorCode: "provider_auth_removed",
		},
		{
			name:      "removed interaction",
			config:    map[string]any{"interaction": "async-poll"},
			errorCode: "provider_interaction_removed",
		},
		{
			name:      "removed polling",
			config:    map[string]any{"poll": map[string]any{"url": "https://example.test/jobs"}},
			errorCode: "provider_poll_removed",
		},
		{
			name: "invalid response pipeline",
			config: map[string]any{
				"response": map[string]any{
					"pipeline": []any{map[string]any{"op": "execute-code", "path": "$.x"}},
				},
			},
			errorCode: "invalid_response_pipeline",
		},
	}
	for _, test := range tests {
		test := test
		t.Run(test.name, func(t *testing.T) {
			t.Parallel()
			err := ValidateManifest(model.SolutionManifest{
				Provider: model.ProviderHTTP,
				Config:   test.config,
			})
			if err == nil {
				t.Fatal("ValidateManifest() accepted invalid configuration")
			}
			var classified *execution.ClassifiedError
			if !errors.As(err, &classified) || classified.Code != test.errorCode {
				t.Fatalf("ValidateManifest() error = %#v", err)
			}
			if strings.TrimSpace(classified.Message) == "" {
				t.Fatal("field-specific error message is empty")
			}
		})
	}
}

func TestGenericHTTPDecodesSSEJSON(t *testing.T) {
	t.Parallel()

	server := httptest.NewServer(http.HandlerFunc(func(writer http.ResponseWriter, _ *http.Request) {
		writer.Header().Set("Content-Type", "text/event-stream")
		_, _ = fmt.Fprint(writer, "event: result\ndata: {\"text\":\"first\"}\n\n")
		_, _ = fmt.Fprint(writer, "event: result\ndata: {\"text\":\"second\"}\n\n")
		_, _ = fmt.Fprint(writer, "event: done\ndata: {\"text\":\"ignored\"}\n\n")
	}))
	defer server.Close()

	result := NewHTTPProvider().Execute(context.Background(), execution.Request{
		Input: map[string]any{"text": "hello"},
		Manifest: model.SolutionManifest{
			Provider: model.ProviderHTTP,
			Runtime:  allowLocalNetwork(),
			Config: map[string]any{
				"url":          server.URL,
				"protocol":     "json",
				"request_body": map[string]any{"text": "{{input.text}}"},
				"response": map[string]any{
					"encoding":    "sse-json",
					"event_field": "data",
					"stop_event":  "done",
				},
			},
			Output: &model.OutputMapping{
				Format:          "json",
				ResponseMapping: map[string]string{"text": "$.text"},
			},
		},
	})
	if result.Error != nil {
		t.Fatalf("Execute() error = %#v", result.Error)
	}
	if result.NormalizedOutput["text"] != "second" {
		t.Fatalf("normalized output = %#v", result.NormalizedOutput)
	}
}

func TestHTTPProfileUsesOrthogonalParameters(t *testing.T) {
	t.Parallel()

	profile, err := resolveProfile(model.SolutionManifest{
		Provider: model.ProviderHTTP,
		Config: map[string]any{
			"request": map[string]any{
				"encoding": "form",
			},
			"response": map[string]any{
				"encoding": "binary-base64",
			},
		},
	})
	if err != nil {
		t.Fatal(err)
	}
	if profile.Protocol != "form" || profile.Response.Encoding != "binary-base64" {
		t.Fatalf("profile = %#v", profile)
	}

	if _, err := resolveProfile(model.SolutionManifest{
		Provider: model.ProviderHTTP,
		Config:   map[string]any{"preset": "multipart-sync"},
	}); err == nil {
		t.Fatal("removed preset was accepted")
	}
}
