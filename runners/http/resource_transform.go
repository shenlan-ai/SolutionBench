package httprunner

import (
	"context"
	"encoding/base64"
	"fmt"
	"io"
	"strings"

	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
)

func (provider *HTTPProvider) resolveResourceValues(
	ctx context.Context,
	request execution.Request,
	value any,
	maxBytes int64,
) (any, error) {
	switch typed := value.(type) {
	case map[string]any:
		if raw, ok := typed["$resource"]; ok {
			return provider.resolveResourceValue(ctx, request, raw, maxBytes)
		}
		result := make(map[string]any, len(typed))
		for key, child := range typed {
			resolved, err := provider.resolveResourceValues(ctx, request, child, maxBytes)
			if err != nil {
				return nil, err
			}
			result[key] = resolved
		}
		return result, nil
	case []any:
		result := make([]any, len(typed))
		for index, child := range typed {
			resolved, err := provider.resolveResourceValues(ctx, request, child, maxBytes)
			if err != nil {
				return nil, err
			}
			result[index] = resolved
		}
		return result, nil
	default:
		return value, nil
	}
}

func (provider *HTTPProvider) resolveResourceValue(
	ctx context.Context,
	request execution.Request,
	value any,
	maxBytes int64,
) (any, error) {
	spec, ok := value.(map[string]any)
	if !ok {
		return nil, execution.NewError(
			execution.ErrorConfiguration,
			"invalid_resource_transform",
			"$resource must be an object",
			nil,
		)
	}
	source := strings.TrimSpace(fmt.Sprint(spec["source"]))
	if source == "" || source == "<nil>" {
		return nil, execution.NewError(
			execution.ErrorConfiguration,
			"invalid_resource_source",
			"$resource.source is required",
			nil,
		)
	}
	encoding := strings.ToLower(strings.TrimSpace(fmt.Sprint(spec["encoding"])))
	if encoding == "" || encoding == "<nil>" {
		encoding = "base64"
	}
	reader, resource, err := provider.openResource(ctx, request, source, maxBytes)
	if err != nil {
		return nil, err
	}
	defer reader.Close()
	data, err := io.ReadAll(io.LimitReader(reader, maxBytes+1))
	if err != nil {
		return nil, execution.NewError(execution.ErrorTransient, "resource_read_failed", err.Error(), err)
	}
	if int64(len(data)) > maxBytes {
		return nil, execution.NewError(
			execution.ErrorInvalid,
			"resource_too_large",
			"resource exceeded the configured size limit",
			nil,
		)
	}
	switch encoding {
	case "base64":
		return base64.StdEncoding.EncodeToString(data), nil
	case "data-uri", "data-url":
		mediaType := strings.TrimSpace(fmt.Sprint(spec["media_type"]))
		if mediaType == "" || mediaType == "<nil>" {
			mediaType = resource.MediaType
		}
		if mediaType == "" {
			mediaType = "application/octet-stream"
		}
		return "data:" + mediaType + ";base64," + base64.StdEncoding.EncodeToString(data), nil
	default:
		return nil, execution.NewError(
			execution.ErrorConfiguration,
			"invalid_resource_encoding",
			fmt.Sprintf("unsupported $resource.encoding %q", encoding),
			nil,
		)
	}
}
