package telemetry

import (
	"context"
	"strings"
	"testing"

	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/baggage"
	sdkmetric "go.opentelemetry.io/otel/sdk/metric"
	"go.opentelemetry.io/otel/sdk/metric/metricdata"
	sdktrace "go.opentelemetry.io/otel/sdk/trace"
	"go.opentelemetry.io/otel/sdk/trace/tracetest"

	"go.opentelemetry.io/otel/trace"
)

func TestDurableTracePropagationExcludesBaggage(t *testing.T) {
	id, _ := trace.TraceIDFromHex("00112233445566778899aabbccddeeff")
	spanID, _ := trace.SpanIDFromHex("0011223344556677")
	span := trace.NewSpanContext(trace.SpanContextConfig{TraceID: id, SpanID: spanID, TraceFlags: trace.FlagsSampled})
	payload := map[string]any{"run_id": "run"}
	InjectPayload(trace.ContextWithSpanContext(context.Background(), span), payload)
	if _, ok := payload["baggage"]; ok {
		t.Fatal("baggage persisted")
	}
	extracted := trace.SpanContextFromContext(ExtractPayload(context.Background(), payload))
	if extracted.TraceID() != id || extracted.SpanID() != spanID || !extracted.IsRemote() {
		t.Fatal(extracted)
	}
}

func TestExecutionMetricsAndTraceAvoidSensitiveAttributes(t *testing.T) {
	ctx := context.Background()
	reader := sdkmetric.NewManualReader()
	meter := sdkmetric.NewMeterProvider(sdkmetric.WithReader(reader))
	previousMeter := otel.GetMeterProvider()
	otel.SetMeterProvider(meter)
	defer func() { otel.SetMeterProvider(previousMeter); _ = meter.Shutdown(ctx) }()
	exporter := tracetest.NewInMemoryExporter()
	tracer := sdktrace.NewTracerProvider(sdktrace.WithSyncer(exporter))
	previousTracer := otel.GetTracerProvider()
	otel.SetTracerProvider(tracer)
	defer func() { otel.SetTracerProvider(previousTracer); _ = tracer.Shutdown(ctx) }()
	member, _ := baggage.NewMember("api_key", "sensitive-marker")
	bag, _ := baggage.New(member)
	ctx = baggage.ContextWithBaggage(ctx, bag)
	ctx, parent := otel.Tracer("test").Start(ctx, "api.request")
	payload := map[string]any{}
	InjectPayload(ctx, payload)
	worker, span := StartRunSpan(ExtractPayload(context.Background(), payload), "run-id", "correlation-id")
	RecordCase(worker, "succeeded", 25, 0.25, 14)
	RecordAttempt(worker, 2, "transient")
	RecordRun(worker, "succeeded", 40)
	span.End()
	parent.End()
	spans := exporter.GetSpans()
	if len(spans) != 2 || spans[0].SpanContext.TraceID() != spans[1].SpanContext.TraceID() || spans[0].Parent.SpanID() != spans[1].SpanContext.SpanID() {
		t.Fatalf("trace chain: %+v", spans)
	}
	var collected metricdata.ResourceMetrics
	if err := reader.Collect(ctx, &collected); err != nil {
		t.Fatal(err)
	}
	names := map[string]bool{}
	for _, scope := range collected.ScopeMetrics {
		for _, metric := range scope.Metrics {
			names[metric.Name] = true
			if data, ok := metric.Data.(metricdata.Sum[int64]); ok {
				for _, point := range data.DataPoints {
					if strings.Contains(point.Attributes.Encoded(nil), "sensitive-marker") {
						t.Fatal("sensitive metric")
					}
				}
			}
		}
	}
	for _, name := range []string{"solutionbench.cases", "solutionbench.case.latency_ms", "solutionbench.case.cost_usd", "solutionbench.case.tokens", "solutionbench.provider.retries", "solutionbench.provider.errors", "solutionbench.runs", "solutionbench.queue.wait_ms"} {
		if !names[name] {
			t.Errorf("missing metric %s", name)
		}
	}
	for _, span := range spans {
		for _, attr := range span.Attributes {
			if strings.Contains(attr.Value.AsString(), "sensitive-marker") {
				t.Fatal("sensitive span")
			}
		}
	}
	if _, ok := payload["baggage"]; ok {
		t.Fatal("baggage in durable payload")
	}
}
