package telemetry

import (
	"context"
	"fmt"
	"os"
	"strings"
	"time"

	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/attribute"
	"go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp"
	"go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp"
	"go.opentelemetry.io/otel/metric"
	"go.opentelemetry.io/otel/propagation"
	sdkmetric "go.opentelemetry.io/otel/sdk/metric"
	"go.opentelemetry.io/otel/sdk/resource"
	sdktrace "go.opentelemetry.io/otel/sdk/trace"
	semconv "go.opentelemetry.io/otel/semconv/v1.37.0"
	"go.opentelemetry.io/otel/trace"
)

type Runtime struct {
	TracerProvider *sdktrace.TracerProvider
	MeterProvider  *sdkmetric.MeterProvider
}

func Init(ctx context.Context, serviceName string) (*Runtime, error) {
	res, err := resource.New(ctx,
		resource.WithAttributes(
			semconv.ServiceName(serviceName),
			semconv.ServiceVersion(envDefault("SOLUTIONBENCH_VERSION", "dev")),
		),
	)
	if err != nil {
		res = resource.Default()
	}
	options := []sdktrace.TracerProviderOption{sdktrace.WithResource(res)}
	metricOptions := []sdkmetric.Option{sdkmetric.WithResource(res)}
	if endpoint := strings.TrimSpace(os.Getenv("OTEL_EXPORTER_OTLP_ENDPOINT")); endpoint != "" {
		traceExporter, traceErr := otlptracehttp.New(ctx)
		if traceErr != nil {
			return nil, fmt.Errorf("create OTLP trace exporter: %w", traceErr)
		}
		metricExporter, metricErr := otlpmetrichttp.New(ctx)
		if metricErr != nil {
			return nil, fmt.Errorf("create OTLP metric exporter: %w", metricErr)
		}
		options = append(options, sdktrace.WithBatcher(traceExporter, sdktrace.WithBatchTimeout(5*time.Second)))
		metricOptions = append(metricOptions, sdkmetric.WithReader(sdkmetric.NewPeriodicReader(metricExporter)))
	}
	tracerProvider := sdktrace.NewTracerProvider(options...)
	meterProvider := sdkmetric.NewMeterProvider(metricOptions...)
	otel.SetTracerProvider(tracerProvider)
	otel.SetMeterProvider(meterProvider)
	otel.SetTextMapPropagator(propagation.NewCompositeTextMapPropagator(
		propagation.TraceContext{},
		propagation.Baggage{},
	))
	return &Runtime{TracerProvider: tracerProvider, MeterProvider: meterProvider}, nil
}

func (runtime *Runtime) Shutdown(ctx context.Context) error {
	if runtime == nil {
		return nil
	}
	var firstErr error
	if runtime.TracerProvider != nil {
		if err := runtime.TracerProvider.Shutdown(ctx); err != nil {
			firstErr = err
		}
	}
	if runtime.MeterProvider != nil {
		if err := runtime.MeterProvider.Shutdown(ctx); err != nil && firstErr == nil {
			firstErr = err
		}
	}
	return firstErr
}

func StartRunSpan(ctx context.Context, runID, correlationID string) (context.Context, trace.Span) {
	return otel.Tracer("solutionbench").Start(ctx, "run.execute",
		trace.WithAttributes(
			attribute.String("run.id", runID),
			attribute.String("correlation.id", correlationID),
		),
	)
}

func RecordCase(ctx context.Context, status string, latencyMS int64, costUSD float64, tokens int64) {
	meter := otel.Meter("solutionbench")
	counter, _ := meter.Int64Counter("solutionbench.cases")
	histogram, _ := meter.Int64Histogram("solutionbench.case.latency_ms")
	cost, _ := meter.Float64Counter("solutionbench.case.cost_usd")
	tokenCounter, _ := meter.Int64Counter("solutionbench.case.tokens")
	counter.Add(ctx, 1, metric.WithAttributes(attribute.String("status", status)))
	histogram.Record(ctx, latencyMS, metric.WithAttributes(attribute.String("status", status)))
	cost.Add(ctx, costUSD)
	tokenCounter.Add(ctx, tokens)
}

func InjectPayload(ctx context.Context, payload map[string]any) {
	carrier := propagation.MapCarrier{}
	propagation.TraceContext{}.Inject(ctx, carrier)
	for key, value := range carrier {
		payload[key] = value
	}
}

func ExtractPayload(ctx context.Context, payload map[string]any) context.Context {
	carrier := propagation.MapCarrier{}
	for _, key := range []string{"traceparent", "tracestate"} {
		if value, ok := payload[key].(string); ok {
			carrier[key] = value
		}
	}
	return propagation.TraceContext{}.Extract(ctx, carrier)
}

func RecordRun(ctx context.Context, status string, queueMS int64) {
	meter := otel.Meter("solutionbench")
	counter, _ := meter.Int64Counter("solutionbench.runs")
	latency, _ := meter.Int64Histogram("solutionbench.queue.wait_ms")
	counter.Add(ctx, 1, metric.WithAttributes(attribute.String("status", status)))
	latency.Record(ctx, queueMS)
}

func RecordAttempt(ctx context.Context, retries int, errorClass string) {
	meter := otel.Meter("solutionbench")
	retry, _ := meter.Int64Counter("solutionbench.provider.retries")
	retry.Add(ctx, int64(retries))
	if errorClass != "" {
		failures, _ := meter.Int64Counter("solutionbench.provider.errors")
		failures.Add(ctx, 1, metric.WithAttributes(attribute.String("class", errorClass)))
	}
}

func envDefault(key, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(key)); value != "" {
		return value
	}
	return fallback
}
