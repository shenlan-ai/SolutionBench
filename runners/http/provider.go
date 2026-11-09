package httprunner

import (
	"bufio"
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"mime/multipart"
	"net"
	"net/http"
	"net/url"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"

	"go.opentelemetry.io/otel/propagation"

	"golang.org/x/time/rate"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/netpolicy"
)

const (
	maxResponseBytes = int64(16 * 1024 * 1024)
	maxResourceBytes = int64(64 * 1024 * 1024)
	maxRetries       = 10
)

type HTTPProvider struct {
	Client      *http.Client
	MaxAttempts int
	limiterMu   sync.Mutex
	limiters    map[string]*rate.Limiter
	semaphores  map[string]chan struct{}
}

func NewHTTPProvider() *HTTPProvider {
	transport := http.DefaultTransport.(*http.Transport).Clone()
	transport.Proxy = nil
	transport.DialContext = func(ctx context.Context, network, address string) (net.Conn, error) {
		policy, ok := netpolicy.FromContext(ctx)
		if !ok {
			return nil, fmt.Errorf("network policy is missing from request context")
		}
		return policy.DialContext(ctx, network, address)
	}
	return &HTTPProvider{
		Client: &http.Client{
			Timeout:       30 * time.Second,
			Transport:     &policyTransport{base: transport},
			CheckRedirect: netpolicy.CheckRedirect,
		},
		MaxAttempts: 3,
		limiters:    make(map[string]*rate.Limiter),
		semaphores:  make(map[string]chan struct{}),
	}
}

func (provider *HTTPProvider) Execute(ctx context.Context, request execution.Request) execution.Result {
	started := time.Now()
	result := execution.Result{
		RawOutput:        map[string]any{},
		NormalizedOutput: map[string]any{},
	}
	if timeout := request.Manifest.Runtime.TimeoutSeconds; timeout > 0 {
		var cancel context.CancelFunc
		ctx, cancel = context.WithTimeout(ctx, time.Duration(timeout)*time.Second)
		defer cancel()
	}

	profile, err := resolveProfile(request.Manifest)
	if err != nil {
		result.Latency = time.Since(started)
		result.EnvironmentHash = environmentHash(request.Manifest)
		result.Error = execution.Classify(err)
		return result
	}
	policy, err := netpolicy.New(request.Manifest.Runtime.AllowNetwork)
	if err != nil {
		result.Latency = time.Since(started)
		result.EnvironmentHash = environmentHash(request.Manifest)
		result.Error = execution.Classify(execution.NewError(
			execution.ErrorConfiguration,
			"invalid_network_policy",
			err.Error(),
			err,
		))
		return result
	}
	ctx = netpolicy.WithPolicy(ctx, policy)

	var responseBody map[string]any
	attempts := provider.MaxAttempts
	if rawRetries, exists := profile.Config["max_retries"]; exists && rawRetries != nil {
		retries := intNumber(rawRetries)
		if retries < 0 {
			retries = 0
		}
		if retries > maxRetries {
			retries = maxRetries
		}
		attempts = retries + 1
	}
	err = execution.Retry(ctx, attempts, func() error {
		var executeErr error
		responseBody, executeErr = provider.executeProfile(ctx, request, profile)
		return executeErr
	})
	result.Latency = time.Since(started)
	result.EnvironmentHash = environmentHash(request.Manifest)
	if err != nil {
		result.Error = execution.Classify(err)
		return result
	}
	result.RawOutput = responseBody
	result.Usage = extractUsage(responseBody)
	responseBody, err = applyResponsePipeline(responseBody, profile.Response.Pipeline)
	if err != nil {
		result.Error = execution.Classify(err)
		return result
	}

	result.MappingOutput = responseBody
	if !request.Manifest.Mapping.IsZero() {
		return result
	}
	normalized, err := mapOutput(responseBody, request.Manifest.Output)
	if err != nil {
		result.Error = execution.Classify(err)
		return result
	}
	result.NormalizedOutput = normalized
	if usage := extractUsage(responseBody); usage.TotalTokens > 0 {
		result.Usage = usage
	}
	return result
}

type policyTransport struct {
	base http.RoundTripper
}

func (transport *policyTransport) RoundTrip(request *http.Request) (*http.Response, error) {
	policy, ok := netpolicy.FromContext(request.Context())
	if !ok {
		return nil, fmt.Errorf("network policy is missing from request context")
	}
	if err := policy.ValidateURL(request.Context(), request.URL.String()); err != nil {
		return nil, execution.NewError(execution.ErrorConfiguration, "network_policy_denied", err.Error(), err)
	}
	return transport.base.RoundTrip(request)
}

func (provider *HTTPProvider) executeProfile(
	ctx context.Context,
	request execution.Request,
	profile providerProfile,
) (map[string]any, error) {
	response, err := provider.doRequest(ctx, request, profile, request.Input, request.CaseID)
	if err != nil {
		return nil, err
	}
	return decodeProviderResponse(response, profile)
}

func (provider *HTTPProvider) doRequest(
	ctx context.Context,
	executionRequest execution.Request,
	profile providerProfile,
	input map[string]any,
	caseID string,
) (httpResponse, error) {
	urlValue := stringConfig(profile.Config, "url")
	resolvedURL, err := renderStringWithRoot(urlValue, map[string]any{"input": input}, caseID)
	if err != nil {
		return httpResponse{}, execution.NewError(execution.ErrorConfiguration, "invalid_url_template", err.Error(), err)
	}
	parsedURL, err := url.Parse(fmt.Sprint(resolvedURL))
	if err != nil || parsedURL.Scheme == "" || parsedURL.Host == "" {
		return httpResponse{}, execution.NewError(execution.ErrorConfiguration, "invalid_url", "config.url is invalid", err)
	}
	if rawQuery, exists := profile.Config["query"]; exists && rawQuery != nil {
		rendered, renderErr := renderValue(rawQuery, input, caseID)
		if renderErr != nil {
			return httpResponse{}, execution.NewError(execution.ErrorConfiguration, "invalid_query", renderErr.Error(), renderErr)
		}
		queryObject, ok := rendered.(map[string]any)
		if !ok {
			return httpResponse{}, execution.NewError(execution.ErrorConfiguration, "invalid_query", "config.query must be an object", nil)
		}
		values := parsedURL.Query()
		for key, value := range queryObject {
			switch typed := value.(type) {
			case nil:
				continue
			case []any:
				for _, item := range typed {
					values.Add(key, fmt.Sprint(item))
				}
			default:
				values.Set(key, fmt.Sprint(typed))
			}
		}
		parsedURL.RawQuery = values.Encode()
	}
	release, err := provider.acquire(ctx, profile, parsedURL.String())
	if err != nil {
		return httpResponse{}, err
	}
	defer release()
	method := strings.ToUpper(stringConfig(profile.Config, "method"))
	if method == "" {
		method = http.MethodPost
	}

	bodyValue := profile.Config["request_body"]
	if bodyValue == nil {
		if !executionRequest.Manifest.Mapping.IsZero() {
			bodyValue = input
		} else {
			bodyValue = map[string]any{"input": map[string]any{"case": input}}
		}
	}
	body, contentLength, contentType, err := provider.buildRequestBody(
		ctx,
		executionRequest,
		profile,
		bodyValue,
		input,
		caseID,
	)
	if err != nil {
		return httpResponse{}, err
	}
	if body != nil {
		defer body.Close()
	}

	httpRequest, err := http.NewRequestWithContext(ctx, method, parsedURL.String(), body)
	if err != nil {
		return httpResponse{}, execution.NewError(execution.ErrorConfiguration, "create_request", err.Error(), err)
	}
	if contentLength >= 0 {
		httpRequest.ContentLength = contentLength
	}
	if contentType != "" {
		httpRequest.Header.Set("Content-Type", contentType)
	}
	httpRequest.Header.Set("Accept", "application/json")
	if err := applyHeaders(ctx, httpRequest, executionRequest, profile.Headers); err != nil {
		return httpResponse{}, err
	}

	propagation.TraceContext{}.Inject(ctx, propagation.HeaderCarrier(httpRequest.Header))
	response, err := provider.Client.Do(httpRequest)
	if err != nil {
		if errors.Is(ctx.Err(), context.Canceled) {
			return httpResponse{}, execution.NewError(execution.ErrorCancelled, "cancelled", "HTTP request was cancelled", err)
		}
		if errors.Is(ctx.Err(), context.DeadlineExceeded) {
			return httpResponse{}, execution.NewError(execution.ErrorTimeout, "timeout", "HTTP request timed out", err)
		}
		return httpResponse{}, execution.NewError(execution.ErrorTransient, "transport_error", err.Error(), err)
	}
	defer response.Body.Close()

	if response.StatusCode < 200 || response.StatusCode >= 300 {
		data, err := io.ReadAll(io.LimitReader(response.Body, profile.MaxResponseBytes+1))
		if err != nil {
			return httpResponse{}, execution.NewError(execution.ErrorTransient, "read_response", err.Error(), err)
		}
		return httpResponse{}, classifyHTTPStatus(response.StatusCode, response.Header, data)
	}
	if profile.Response.Encoding == responseSSEJSON {
		decoded, err := decodeSSEJSON(response.Body, profile)
		if err != nil {
			return httpResponse{}, err
		}
		return httpResponse{
			Status:      response.StatusCode,
			Header:      response.Header.Clone(),
			ContentType: response.Header.Get("Content-Type"),
			Decoded:     decoded,
		}, nil
	}
	data, err := io.ReadAll(io.LimitReader(response.Body, profile.MaxResponseBytes+1))
	if err != nil {
		return httpResponse{}, execution.NewError(execution.ErrorTransient, "read_response", err.Error(), err)
	}
	if int64(len(data)) > profile.MaxResponseBytes {
		return httpResponse{}, execution.NewError(execution.ErrorInvalid, "response_too_large", "HTTP response exceeded the configured size limit", nil)
	}
	return httpResponse{
		Status:      response.StatusCode,
		Header:      response.Header.Clone(),
		Body:        data,
		ContentType: response.Header.Get("Content-Type"),
	}, nil
}

func (provider *HTTPProvider) acquire(
	ctx context.Context,
	profile providerProfile,
	requestURL string,
) (func(), error) {
	if profile.RateLimit <= 0 && profile.MaxConcurrency <= 0 {
		return func() {}, nil
	}
	keyPayload, _ := common.HashJSON(map[string]any{
		"url":             requestURL,
		"protocol":        profile.Protocol,
		"rate_limit":      profile.RateLimit,
		"max_concurrency": profile.MaxConcurrency,
	})
	var limiter *rate.Limiter
	var semaphore chan struct{}
	provider.limiterMu.Lock()
	if profile.RateLimit > 0 {
		limiter = provider.limiters[keyPayload]
		if limiter == nil {
			limiter = rate.NewLimiter(rate.Limit(profile.RateLimit), profile.RateBurst)
			provider.limiters[keyPayload] = limiter
		}
	}
	if profile.MaxConcurrency > 0 {
		semaphore = provider.semaphores[keyPayload]
		if semaphore == nil {
			semaphore = make(chan struct{}, profile.MaxConcurrency)
			provider.semaphores[keyPayload] = semaphore
		}
	}
	provider.limiterMu.Unlock()

	if limiter != nil {
		if err := limiter.Wait(ctx); err != nil {
			return nil, execution.NewError(execution.ErrorCancelled, "rate_limit_cancelled", "rate limit wait was cancelled", err)
		}
	}
	if semaphore != nil {
		select {
		case semaphore <- struct{}{}:
		case <-ctx.Done():
			return nil, execution.NewError(execution.ErrorCancelled, "concurrency_wait_cancelled", "concurrency wait was cancelled", ctx.Err())
		}
	}
	return func() {
		if semaphore != nil {
			<-semaphore
		}
	}, nil
}

type httpResponse struct {
	Status      int
	Header      http.Header
	Body        []byte
	ContentType string
	Decoded     map[string]any
}

func (provider *HTTPProvider) buildRequestBody(
	ctx context.Context,
	executionRequest execution.Request,
	profile providerProfile,
	bodyValue any,
	input map[string]any,
	caseID string,
) (io.ReadCloser, int64, string, error) {
	if bodyValue == nil {
		return nil, 0, "", nil
	}
	switch profile.Protocol {
	case protocolJSON:
		rendered, err := renderValue(bodyValue, input, caseID)
		if err != nil {
			return nil, 0, "", execution.NewError(execution.ErrorConfiguration, "invalid_request_mapping", err.Error(), err)
		}
		rendered, err = provider.resolveResourceValues(ctx, executionRequest, rendered, profile.MaxResourceBytes)
		if err != nil {
			return nil, 0, "", err
		}
		payload, err := json.Marshal(rendered)
		if err != nil {
			return nil, 0, "", execution.NewError(execution.ErrorConfiguration, "invalid_request_body", err.Error(), err)
		}
		return io.NopCloser(bytes.NewReader(payload)), int64(len(payload)), "application/json", nil
	case protocolForm:
		rendered, err := renderValue(bodyValue, input, caseID)
		if err != nil {
			return nil, 0, "", execution.NewError(execution.ErrorConfiguration, "invalid_request_mapping", err.Error(), err)
		}
		rendered, err = provider.resolveResourceValues(ctx, executionRequest, rendered, profile.MaxResourceBytes)
		if err != nil {
			return nil, 0, "", err
		}
		object, ok := rendered.(map[string]any)
		if !ok {
			return nil, 0, "", execution.NewError(execution.ErrorConfiguration, "invalid_form_body", "form protocol requires an object request body", nil)
		}
		values := url.Values{}
		for key, value := range object {
			values.Set(key, fmt.Sprint(value))
		}
		payload := []byte(values.Encode())
		return io.NopCloser(bytes.NewReader(payload)), int64(len(payload)), "application/x-www-form-urlencoded", nil
	case protocolMultipart:
		rendered, err := renderValue(bodyValue, input, caseID)
		if err != nil {
			return nil, 0, "", execution.NewError(execution.ErrorConfiguration, "invalid_request_mapping", err.Error(), err)
		}
		object, _ := rendered.(map[string]any)
		reader, writer := io.Pipe()
		multipartWriter := multipart.NewWriter(writer)
		contentType := multipartWriter.FormDataContentType()
		go func() {
			if err := writeMultipartBody(
				ctx,
				provider,
				executionRequest,
				profile,
				multipartWriter,
				object,
				input,
				caseID,
			); err != nil {
				_ = writer.CloseWithError(err)
				return
			}
			_ = writer.CloseWithError(multipartWriter.Close())
		}()
		return reader, -1, contentType, nil
	case protocolBinaryRequest:
		if len(profile.Files) != 1 {
			return nil, 0, "", execution.NewError(execution.ErrorConfiguration, "invalid_binary_request_files", "binary-request requires exactly one file", nil)
		}
		file := profile.Files[0]
		sourceValue, err := renderStringWithRoot(file.Source, map[string]any{"input": input}, caseID)
		if err != nil {
			return nil, 0, "", execution.NewError(execution.ErrorConfiguration, "invalid_file_source", err.Error(), err)
		}
		reader, resource, err := provider.openResource(ctx, executionRequest, fmt.Sprint(sourceValue), profile.MaxResourceBytes)
		if err != nil {
			return nil, 0, "", err
		}
		contentType := file.ContentType
		if contentType == "" {
			contentType = resource.MediaType
		}
		if contentType == "" {
			contentType = "application/octet-stream"
		}
		return reader, resource.SizeBytes, contentType, nil
	default:
		return nil, 0, "", execution.NewError(execution.ErrorConfiguration, "invalid_protocol", "unsupported request protocol", nil)
	}
}

func writeMultipartBody(
	ctx context.Context,
	provider *HTTPProvider,
	executionRequest execution.Request,
	profile providerProfile,
	writer *multipart.Writer,
	fields map[string]any,
	input map[string]any,
	caseID string,
) error {
	keys := make([]string, 0, len(fields))
	for key := range fields {
		keys = append(keys, key)
	}
	sort.Strings(keys)
	for _, key := range keys {
		if err := writer.WriteField(key, fmt.Sprint(fields[key])); err != nil {
			return execution.NewError(execution.ErrorConfiguration, "multipart_write_failed", err.Error(), err)
		}
	}
	for _, file := range profile.Files {
		sourceValue, err := renderStringWithRoot(file.Source, map[string]any{"input": input}, caseID)
		if err != nil {
			return execution.NewError(execution.ErrorConfiguration, "invalid_file_source", err.Error(), err)
		}
		reader, resource, err := provider.openResource(
			ctx,
			executionRequest,
			fmt.Sprint(sourceValue),
			profile.MaxResourceBytes,
		)
		if err != nil {
			return err
		}
		filename := file.Filename
		if filename == "" {
			filename = resource.Filename
		}
		if filename == "" {
			filename = "input.bin"
		}
		part, err := writer.CreateFormFile(file.Field, filename)
		if err != nil {
			reader.Close()
			return execution.NewError(execution.ErrorConfiguration, "multipart_file_failed", err.Error(), err)
		}
		written, copyErr := io.Copy(part, io.LimitReader(reader, profile.MaxResourceBytes+1))
		closeErr := reader.Close()
		if copyErr != nil {
			return execution.NewError(execution.ErrorTransient, "multipart_file_write_failed", copyErr.Error(), copyErr)
		}
		if closeErr != nil {
			return execution.NewError(execution.ErrorTransient, "resource_close_failed", closeErr.Error(), closeErr)
		}
		if written > profile.MaxResourceBytes {
			return execution.NewError(execution.ErrorInvalid, "resource_too_large", "resource exceeded the configured size limit", nil)
		}
	}
	return nil
}

func (provider *HTTPProvider) openResource(
	ctx context.Context,
	request execution.Request,
	source string,
	maxBytes int64,
) (io.ReadCloser, execution.Resource, error) {
	source = strings.TrimSpace(source)
	if source == "" {
		return nil, execution.Resource{}, execution.NewError(execution.ErrorConfiguration, "empty_resource", "file source is empty", nil)
	}
	if strings.HasPrefix(source, "http://") || strings.HasPrefix(source, "https://") {
		httpRequest, err := http.NewRequestWithContext(ctx, http.MethodGet, source, nil)
		if err != nil {
			return nil, execution.Resource{}, execution.NewError(execution.ErrorConfiguration, "invalid_resource_url", err.Error(), err)
		}
		if maxBytes > 0 {
			httpRequest.Header.Set("Range", fmt.Sprintf("bytes=0-%d", maxBytes))
		}
		propagation.TraceContext{}.Inject(ctx, propagation.HeaderCarrier(httpRequest.Header))
		response, err := provider.Client.Do(httpRequest)
		if err != nil {
			return nil, execution.Resource{}, execution.NewError(execution.ErrorTransient, "resource_download_failed", err.Error(), err)
		}
		if response.StatusCode < 200 || response.StatusCode >= 300 {
			_ = response.Body.Close()
			return nil, execution.Resource{}, classifyHTTPStatus(response.StatusCode, response.Header, nil)
		}
		if total, known, rangeErr := parseContentRangeTotal(response.Header.Get("Content-Range")); rangeErr != nil {
			_ = response.Body.Close()
			return nil, execution.Resource{}, execution.NewError(execution.ErrorInvalid, "invalid_content_range", rangeErr.Error(), rangeErr)
		} else if known && maxBytes > 0 && total > maxBytes {
			_ = response.Body.Close()
			return nil, execution.Resource{}, execution.NewError(execution.ErrorInvalid, "resource_too_large", "resource exceeded the configured size limit", nil)
		} else if maxBytes > 0 && response.ContentLength > maxBytes {
			_ = response.Body.Close()
			return nil, execution.Resource{}, execution.NewError(execution.ErrorInvalid, "resource_too_large", "resource exceeded the configured size limit", nil)
		}
		if maxBytes > 0 && response.ContentLength < 0 {
			response.Body = &sizeLimitedReadCloser{ReadCloser: response.Body, remaining: maxBytes}
		} else if maxBytes > 0 {
			response.Body = &sizeLimitedReadCloser{ReadCloser: response.Body, remaining: maxBytes + 1}
		}
		filename := filepath.Base(response.Request.URL.Path)
		if filename == "." || filename == "/" || filename == "" {
			filename = "resource.bin"
		}
		return response.Body, execution.Resource{
			Filename:  filename,
			MediaType: response.Header.Get("Content-Type"),
			SizeBytes: response.ContentLength,
		}, nil
	}
	if request.ResourceResolver == nil {
		return nil, execution.Resource{}, execution.NewError(
			execution.ErrorConfiguration,
			"resource_resolver_missing",
			"artifact resource resolver is required for non-HTTP file sources",
			nil,
		)
	}
	resource, err := request.ResourceResolver.ResolveResource(ctx, source)
	if err != nil {
		return nil, execution.Resource{}, execution.NewError(execution.ErrorConfiguration, "resource_resolution_failed", err.Error(), err)
	}
	if resource.SizeBytes > maxBytes || int64(len(resource.Data)) > maxBytes {
		return nil, execution.Resource{}, execution.NewError(execution.ErrorInvalid, "resource_too_large", "resource exceeded the configured size limit", nil)
	}
	if resource.OpenRange != nil {
		reader, err := resource.OpenRange(0, -1)
		if err != nil {
			return nil, execution.Resource{}, execution.NewError(execution.ErrorConfiguration, "resource_open_failed", err.Error(), err)
		}
		return &sizeLimitedReadCloser{ReadCloser: reader, remaining: maxBytes + 1}, resource, nil
	}
	if resource.Open != nil {
		reader, err := resource.Open()
		if err != nil {
			return nil, execution.Resource{}, execution.NewError(execution.ErrorConfiguration, "resource_open_failed", err.Error(), err)
		}
		return &sizeLimitedReadCloser{ReadCloser: reader, remaining: maxBytes + 1}, resource, nil
	}
	if resource.Data != nil {
		return io.NopCloser(bytes.NewReader(resource.Data)), resource, nil
	}
	return nil, execution.Resource{}, execution.NewError(execution.ErrorConfiguration, "resource_empty", "resource has no readable content", nil)
}

type sizeLimitedReadCloser struct {
	io.ReadCloser
	remaining int64
}

func (reader *sizeLimitedReadCloser) Read(buffer []byte) (int, error) {
	if reader.remaining <= 0 {
		return 0, execution.NewError(
			execution.ErrorInvalid,
			"resource_too_large",
			"resource exceeded the configured size limit",
			nil,
		)
	}
	if int64(len(buffer)) > reader.remaining {
		buffer = buffer[:reader.remaining]
	}
	count, err := reader.ReadCloser.Read(buffer)
	reader.remaining -= int64(count)
	return count, err
}

func parseContentRangeTotal(value string) (int64, bool, error) {
	value = strings.TrimSpace(value)
	if value == "" {
		return 0, false, nil
	}
	parts := strings.Split(value, "/")
	if len(parts) != 2 || strings.TrimSpace(parts[1]) == "*" {
		return 0, false, nil
	}
	total, err := strconv.ParseInt(strings.TrimSpace(parts[1]), 10, 64)
	if err != nil || total < 0 {
		return 0, false, fmt.Errorf("invalid Content-Range %q", value)
	}
	return total, true, nil
}

func decodeProviderResponse(response httpResponse, profile providerProfile) (map[string]any, error) {
	if response.Decoded != nil {
		return response.Decoded, nil
	}
	if profile.Response.Encoding == responseBinaryBase64 {
		result := map[string]any{
			profile.Response.Base64Field: base64.StdEncoding.EncodeToString(response.Body),
			"_http_status":               response.Status,
		}
		if profile.Response.MimeTypeField != "" {
			result[profile.Response.MimeTypeField] = response.ContentType
		}
		if profile.Response.FilenameField != "" {
			result[profile.Response.FilenameField] = responseFilename(response)
		}
		return result, nil
	}
	parsed, err := decodeObject(response.Body)
	if err != nil {
		return nil, execution.NewError(execution.ErrorInvalid, "invalid_json_response", err.Error(), err)
	}
	parsed["_http_status"] = response.Status
	return parsed, nil
}

func decodeSSEJSON(reader io.Reader, profile providerProfile) (map[string]any, error) {
	scanner := bufio.NewScanner(reader)
	scanner.Buffer(make([]byte, 64*1024), 4*1024*1024)
	eventField := profile.Response.EventField
	if eventField == "" {
		eventField = "data"
	}
	currentEvent := "message"
	dataLines := make([]string, 0, 1)
	var last map[string]any
	events := 0
	consume := func() error {
		if len(dataLines) == 0 || currentEvent == "" {
			dataLines = dataLines[:0]
			return nil
		}
		events++
		var payload any
		if err := json.Unmarshal([]byte(strings.Join(dataLines, "\n")), &payload); err != nil {
			return execution.NewError(execution.ErrorInvalid, "invalid_stream_event", err.Error(), err)
		}
		if profile.Response.ResultPath != "" {
			object, ok := payload.(map[string]any)
			if !ok {
				return execution.NewError(execution.ErrorInvalid, "invalid_stream_event", "stream event is not a JSON object", nil)
			}
			result, err := lookupPathAny(object, profile.Response.ResultPath)
			if err != nil {
				return execution.NewError(execution.ErrorInvalid, "stream_result_missing", err.Error(), err)
			}
			payload = result
		}
		if object, ok := payload.(map[string]any); ok {
			last = object
		} else {
			last = map[string]any{"content": payload}
		}
		dataLines = dataLines[:0]
		return nil
	}
	for scanner.Scan() {
		line := strings.TrimSuffix(scanner.Text(), "\r")
		if line == "" {
			if profile.Response.StopEvent != "" && currentEvent == profile.Response.StopEvent {
				dataLines = dataLines[:0]
				break
			}
			if err := consume(); err != nil {
				return nil, err
			}
			currentEvent = "message"
			continue
		}
		switch {
		case strings.HasPrefix(line, "event:"):
			currentEvent = strings.TrimSpace(strings.TrimPrefix(line, "event:"))
		case strings.HasPrefix(line, eventField+":"):
			value := strings.TrimPrefix(line, eventField+":")
			dataLines = append(dataLines, strings.TrimPrefix(value, " "))
		}
		if events >= 10000 {
			return nil, execution.NewError(execution.ErrorInvalid, "stream_too_many_events", "stream exceeded the event limit", nil)
		}
	}
	if err := scanner.Err(); err != nil {
		return nil, execution.NewError(execution.ErrorTransient, "stream_read_failed", err.Error(), err)
	}
	if len(dataLines) > 0 {
		if err := consume(); err != nil {
			return nil, err
		}
	}
	if last == nil {
		return nil, execution.NewError(execution.ErrorInvalid, "stream_empty", "stream produced no JSON events", nil)
	}
	return last, nil
}

func responseFilename(response httpResponse) string {
	disposition := response.Header.Get("Content-Disposition")
	for _, part := range strings.Split(disposition, ";") {
		part = strings.TrimSpace(part)
		if strings.HasPrefix(part, "filename=") {
			return strings.Trim(strings.TrimPrefix(part, "filename="), `"`)
		}
	}
	return "response.bin"
}

func classifyHTTPStatus(statusCode int, headers http.Header, data []byte) error {
	class := execution.ErrorTransient
	code := fmt.Sprintf("http_%d", statusCode)
	switch {
	case statusCode == http.StatusUnauthorized || statusCode == http.StatusForbidden:
		class = execution.ErrorAuth
	case statusCode == http.StatusTooManyRequests:
		class = execution.ErrorRateLimit
	case statusCode >= 400 && statusCode < 500:
		class = execution.ErrorConfiguration
	}
	message := strings.TrimSpace(string(data))
	if len(message) > 500 {
		message = message[:500]
	}
	if statusCode == http.StatusTooManyRequests {
		if retryAfter := parseRetryAfter(headers.Get("Retry-After")); retryAfter > 0 {
			return execution.NewErrorWithRetryAfter(class, code, message, retryAfter, nil)
		}
	}
	return execution.NewError(class, code, message, nil)
}

func parseRetryAfter(value string) time.Duration {
	value = strings.TrimSpace(value)
	if value == "" {
		return 0
	}
	if seconds, err := strconv.Atoi(value); err == nil && seconds >= 0 {
		return time.Duration(seconds) * time.Second
	}
	if retryAt, err := http.ParseTime(value); err == nil {
		delay := time.Until(retryAt)
		if delay > 0 {
			return delay
		}
	}
	return 0
}

func mapOutput(raw map[string]any, mapping *model.OutputMapping) (map[string]any, error) {
	if mapping == nil {
		return nil, execution.NewError(execution.ErrorConfiguration, "output_mapping_missing", "http solutions require output mapping", nil)
	}
	if len(mapping.ResponseMapping) > 0 {
		normalized := make(map[string]any, len(mapping.ResponseMapping))
		for target, sourcePath := range mapping.ResponseMapping {
			value, err := lookupPath(raw, sourcePath)
			if err != nil {
				return nil, execution.NewError(execution.ErrorInvalid, "output_mapping_failed", err.Error(), err)
			}
			normalized[target] = value
		}
		return normalized, nil
	}
	return map[string]any{"value": raw}, nil
}

func applyHeaders(
	ctx context.Context,
	request *http.Request,
	executionRequest execution.Request,
	headers map[string]any,
) error {
	for key, rawValue := range headers {
		value := fmt.Sprint(rawValue)
		resolved, err := resolveSecretValue(ctx, executionRequest, value)
		if err != nil {
			return err
		}
		request.Header.Set(key, resolved)
	}
	return nil
}

func resolveSecretValue(ctx context.Context, request execution.Request, value string) (string, error) {
	if !strings.HasPrefix(value, "secret://") {
		return value, nil
	}
	if request.SecretResolver == nil {
		return "", execution.NewError(execution.ErrorConfiguration, "secret_resolver_missing", "no Secret resolver is configured", nil)
	}
	resolved, err := request.SecretResolver.Resolve(ctx, value)
	if err != nil {
		return "", execution.NewError(execution.ErrorConfiguration, "secret_resolution_failed", err.Error(), err)
	}
	return resolved, nil
}

func renderValue(value any, input map[string]any, caseID string) (any, error) {
	return renderValueWithRoot(value, map[string]any{"input": input}, caseID)
}

func renderValueWithRoot(value any, root map[string]any, caseID string) (any, error) {
	switch typed := value.(type) {
	case string:
		return renderStringWithRoot(typed, root, caseID)
	case map[string]any:
		result := make(map[string]any, len(typed))
		for key, child := range typed {
			rendered, err := renderValueWithRoot(child, root, caseID)
			if err != nil {
				return nil, err
			}
			result[key] = rendered
		}
		return result, nil
	case []any:
		result := make([]any, 0, len(typed))
		for _, child := range typed {
			rendered, err := renderValueWithRoot(child, root, caseID)
			if err != nil {
				return nil, err
			}
			result = append(result, rendered)
		}
		return result, nil
	default:
		return value, nil
	}
}

func renderStringWithRoot(value string, root map[string]any, caseID string) (any, error) {
	const prefix = "{{"
	const suffix = "}}"
	if strings.HasPrefix(value, prefix) && strings.HasSuffix(value, suffix) &&
		strings.Count(value, prefix) == 1 && strings.Count(value, suffix) == 1 {
		path := strings.TrimSpace(value[len(prefix) : len(value)-len(suffix)])
		if path == "case.id" || path == "input.case_id" {
			return caseID, nil
		}
		return lookupTemplatePath(root, path)
	}

	result := value
	for {
		start := strings.Index(result, prefix)
		if start < 0 {
			return result, nil
		}
		endRelative := strings.Index(result[start+len(prefix):], suffix)
		if endRelative < 0 {
			return nil, errors.New("unterminated template expression")
		}
		end := start + len(prefix) + endRelative
		path := strings.TrimSpace(result[start+len(prefix) : end])
		var replacement any
		var err error
		if path == "case.id" {
			replacement = caseID
		} else {
			replacement, err = lookupTemplatePath(root, path)
			if err != nil {
				return nil, err
			}
		}
		result = result[:start] + fmt.Sprint(replacement) + result[end+len(suffix):]
	}
}

func lookupTemplatePath(root map[string]any, path string) (any, error) {
	switch {
	case strings.HasPrefix(path, "input."):
		input, _ := root["input"].(map[string]any)
		if input == nil {
			return nil, fmt.Errorf("template path %q has no input root", path)
		}
		return lookupSimple(input, strings.TrimPrefix(path, "input."))
	case strings.HasPrefix(path, "response."):
		response, _ := root["response"].(map[string]any)
		if response == nil {
			return nil, fmt.Errorf("template path %q has no response root", path)
		}
		return lookupSimple(response, strings.TrimPrefix(path, "response."))
	default:
		return lookupSimple(root, path)
	}
}

func lookupSimple(value map[string]any, path string) (any, error) {
	if path == "" {
		return nil, errors.New("template path is empty")
	}
	var current any = value
	for _, segment := range strings.Split(path, ".") {
		object, ok := current.(map[string]any)
		if !ok {
			return nil, fmt.Errorf("template path %q is not an object", path)
		}
		next, ok := object[segment]
		if !ok {
			return nil, fmt.Errorf("template path %q is missing field %q", path, segment)
		}
		current = next
	}
	return current, nil
}

func lookupPath(value map[string]any, path string) (any, error) {
	return lookupPathAny(value, path)
}

func lookupPathAny(value map[string]any, path string) (any, error) {
	trimmed := strings.TrimPrefix(strings.TrimSpace(path), "$.")
	if trimmed == "" {
		return value, nil
	}
	return lookupSimple(value, trimmed)
}

func decodeObject(data []byte) (map[string]any, error) {
	trimmed := bytes.TrimSpace(data)
	if len(trimmed) == 0 {
		return map[string]any{}, nil
	}
	var object map[string]any
	if err := json.Unmarshal(trimmed, &object); err == nil {
		return object, nil
	}
	var value any
	if err := json.Unmarshal(trimmed, &value); err != nil {
		return nil, fmt.Errorf("decode response JSON: %w", err)
	}
	return map[string]any{"content": value}, nil
}

func extractUsage(value map[string]any) model.Usage {
	usageValue, ok := value["usage"].(map[string]any)
	if !ok {
		return model.Usage{}
	}
	prompt := intNumber(usageValue["prompt_tokens"])
	completion := intNumber(usageValue["completion_tokens"])
	if prompt == 0 {
		prompt = intNumber(usageValue["input_tokens"])
	}
	if completion == 0 {
		completion = intNumber(usageValue["output_tokens"])
	}
	total := intNumber(usageValue["total_tokens"])
	if total == 0 {
		total = prompt + completion
	}
	return model.Usage{InputTokens: prompt, OutputTokens: completion, TotalTokens: total}
}

func intNumber(value any) int {
	switch typed := value.(type) {
	case int:
		return typed
	case int64:
		return int(typed)
	case float64:
		return int(typed)
	case json.Number:
		parsed, _ := typed.Int64()
		return int(parsed)
	default:
		return 0
	}
}

func int64Number(value any) int64 {
	switch typed := value.(type) {
	case int:
		return int64(typed)
	case int64:
		return typed
	case float64:
		return int64(typed)
	case json.Number:
		parsed, _ := typed.Int64()
		return parsed
	default:
		return 0
	}
}

func stringConfig(config map[string]any, key string) string {
	value, _ := config[key].(string)
	return strings.TrimSpace(value)
}

func environmentHash(manifest model.SolutionManifest) string {
	redacted := redactSecrets(manifest.Config)
	hash, err := common.HashJSON(map[string]any{
		"provider": manifest.Provider,
		"config":   redacted,
		"runtime":  manifest.Runtime,
	})
	if err != nil {
		return "sha256:unavailable"
	}
	return hash
}

func redactSecrets(value any) any {
	switch typed := value.(type) {
	case map[string]any:
		result := make(map[string]any, len(typed))
		for key, child := range typed {
			if text, ok := child.(string); ok && strings.HasPrefix(text, "secret://") {
				result[key] = "secret-ref"
				continue
			}
			result[key] = redactSecrets(child)
		}
		return result
	case []any:
		result := make([]any, len(typed))
		for index, child := range typed {
			result[index] = redactSecrets(child)
		}
		return result
	default:
		return value
	}
}
