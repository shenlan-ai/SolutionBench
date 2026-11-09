package mcp

import (
	"bufio"
	"context"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"strings"
	"sync"
	"time"

	agent "github.com/shenlan-ai/SolutionBench/packages/agent"
	sdk "github.com/shenlan-ai/SolutionBench/packages/sdk-go"
)

const protocolVersion = "2025-03-26"

type Server struct {
	Client  *sdk.Client
	Input   io.Reader
	Output  io.Writer
	Version string
	PlanTTL time.Duration
	mu      sync.Mutex
	plans   map[string]*operationPlan
}

type request struct {
	JSONRPC string          `json:"jsonrpc"`
	ID      json.RawMessage `json:"id,omitempty"`
	Method  string          `json:"method"`
	Params  json.RawMessage `json:"params,omitempty"`
}

type response struct {
	JSONRPC string    `json:"jsonrpc"`
	ID      any       `json:"id,omitempty"`
	Result  any       `json:"result,omitempty"`
	Error   *rpcError `json:"error,omitempty"`
}

type rpcError struct {
	Code    int    `json:"code"`
	Message string `json:"message"`
	Data    any    `json:"data,omitempty"`
}

func (server *Server) Serve(ctx context.Context) error {
	if server.Client == nil || server.Input == nil || server.Output == nil {
		return errors.New("MCP client, input, and output are required")
	}
	if err := prepareSchemas(); err != nil {
		return err
	}
	cleanupContext, cancel := context.WithCancel(ctx)
	defer cancel()
	go server.cleanupPlans(cleanupContext)
	scanner := bufio.NewScanner(server.Input)
	scanner.Buffer(make([]byte, 64*1024), 8*1024*1024)
	encoder := json.NewEncoder(server.Output)
	for scanner.Scan() {
		if err := ctx.Err(); err != nil {
			return err
		}
		line := strings.TrimSpace(scanner.Text())
		if line == "" {
			continue
		}
		var call request
		if err := json.Unmarshal([]byte(line), &call); err != nil {
			if encodeErr := encoder.Encode(response{JSONRPC: "2.0", Error: &rpcError{Code: -32700, Message: "parse error"}}); encodeErr != nil {
				return encodeErr
			}
			continue
		}
		// Notifications cannot execute tools or apply mutations.
		if call.ID == nil {
			continue
		}
		result, rpcErr := server.handle(ctx, call)
		var id any
		_ = json.Unmarshal(call.ID, &id)
		if err := encoder.Encode(response{JSONRPC: "2.0", ID: id, Result: result, Error: rpcErr}); err != nil {
			return err
		}
	}
	if err := scanner.Err(); err != nil {
		return fmt.Errorf("MCP message exceeds 8 MiB or input failed; use upload_id/artifact_id for large imports: %w", err)
	}
	return nil
}

func (server *Server) handle(ctx context.Context, call request) (any, *rpcError) {
	switch call.Method {
	case "initialize":
		version := server.Version
		if version == "" {
			version = "dev"
		}
		return map[string]any{"protocolVersion": protocolVersion,
			"capabilities": map[string]any{"tools": map[string]any{"listChanged": false}, "resources": map[string]any{"listChanged": false, "subscribe": false}},
			"serverInfo":   map[string]any{"name": "solutionbench", "version": version},
			"instructions": "Read solutionbench://guide/skill and discover tools before authoring resources. Reuse generic SolutionTemplates. Mutations require an operation Plan and Apply within the user's authorization."}, nil
	case "ping", "notifications/initialized":
		return map[string]any{}, nil
	case "tools/list":
		if err := prepareSchemas(); err != nil {
			return nil, rpcFailure(err)
		}
		return map[string]any{"tools": toolDefinitions()}, nil
	case "tools/call":
		return server.callTool(ctx, call.Params)
	case "resources/list":
		return map[string]any{"resources": agent.Resources(server.Version)}, nil
	case "resources/read":
		var args struct {
			URI string `json:"uri"`
		}
		if err := json.Unmarshal(call.Params, &args); err != nil {
			return nil, &rpcError{Code: -32602, Message: "uri is required"}
		}
		resource, err := agent.Read(args.URI, server.Version)
		if err != nil {
			return nil, &rpcError{Code: -32602, Message: err.Error()}
		}
		return map[string]any{"contents": []any{resource}}, nil
	default:
		return nil, &rpcError{Code: -32601, Message: "method not found"}
	}
}

func (server *Server) callTool(ctx context.Context, params json.RawMessage) (any, *rpcError) {
	var call struct {
		Name      string         `json:"name"`
		Arguments map[string]any `json:"arguments"`
	}
	if err := json.Unmarshal(params, &call); err != nil {
		return nil, &rpcError{Code: -32602, Message: "invalid tool arguments"}
	}
	if err := prepareSchemas(); err != nil {
		return nil, rpcFailure(err)
	}
	validator, ok := toolValidators[call.Name]
	if !ok {
		return nil, &rpcError{Code: -32601, Message: "tool not found"}
	}
	if call.Arguments == nil {
		call.Arguments = map[string]any{}
	}
	if err := validator.Validate(call.Arguments); err != nil {
		return nil, &rpcError{Code: -32602, Message: "invalid arguments; inspect tools/list; mutations require a current operation plan", Data: err.Error()}
	}
	var result any
	var err error
	switch call.Name {
	case "plan_change":
		payload, _ := call.Arguments["payload"].(map[string]any)
		result, err = server.planChange(ctx, stringArgument(call.Arguments, "operation"), payload)
	case "apply_change":
		result, err = server.applyChange(ctx, stringArgument(call.Arguments, "operation_plan_id"), "")
	case "plan_run":
		result, err = server.planChange(ctx, "create_run", call.Arguments)
	case "plan_import":
		result, err = server.planChange(ctx, "import_dataset", call.Arguments)
	case "create_run":
		result, err = server.applyChange(ctx, stringArgument(call.Arguments, "plan_id"), "create_run")
	case "apply_import":
		result, err = server.applyChange(ctx, stringArgument(call.Arguments, "plan_id"), "import_dataset")
	default:
		if operation, exists := legacyOperations[call.Name]; exists {
			if token := stringArgument(call.Arguments, "operation_plan_id"); token != "" {
				result, err = server.applyChange(ctx, token, operation)
			} else {
				payload := call.Arguments
				if operation == "create_solution_template" || operation == "create_evaluation_template" {
					payload, _ = call.Arguments["template"].(map[string]any)
				}
				if operation == "execute_benchmark_plan" {
					payload = map[string]any{"benchmark_plan_id": call.Arguments["plan_id"]}
					if key, ok := call.Arguments["idempotency_key"]; ok {
						payload["idempotency_key"] = key
					}
				}
				result, err = server.planChange(ctx, operation, payload)
			}
		} else {
			result, err = server.readTool(ctx, call.Name, call.Arguments)
		}
	}
	if err != nil {
		return nil, rpcFailure(err)
	}
	return toolResult(result)
}

func toolResult(value any) (any, *rpcError) {
	encoded, err := json.Marshal(value)
	if err != nil {
		return nil, rpcFailure(err)
	}
	var object map[string]any
	if err := json.Unmarshal(encoded, &object); err != nil {
		object = map[string]any{"items": value, "complete": true}
	}
	return map[string]any{"content": []map[string]any{{"type": "text", "text": string(encoded)}}, "structuredContent": object, "isError": false}, nil
}

func rpcFailure(err error) *rpcError {
	data := map[string]any{"code": "mcp_error"}
	var apiError *sdk.APIError
	if errors.As(err, &apiError) {
		data = map[string]any{"code": apiError.Code, "status_code": apiError.StatusCode, "details": apiError.Details, "correlation_id": apiError.CorrelationID}
	}
	var operationError *operationFailure
	if errors.As(err, &operationError) {
		data = operationError.Details
	}
	return &rpcError{Code: -32000, Message: err.Error(), Data: data}
}

func randomToken() (string, error) {
	data := make([]byte, 16)
	if _, err := rand.Read(data); err != nil {
		return "", err
	}
	return "plan_" + hex.EncodeToString(data), nil
}

func stringArgument(arguments map[string]any, key string) string {
	value, _ := arguments[key].(string)
	return strings.TrimSpace(value)
}
func boolArgument(arguments map[string]any, key string) bool {
	value, _ := arguments[key].(bool)
	return value
}
func stringSliceArgument(arguments map[string]any, key string) []string {
	values, _ := arguments[key].([]any)
	result := make([]string, 0, len(values))
	for _, value := range values {
		if value, ok := value.(string); ok {
			result = append(result, value)
		}
	}
	return result
}
func (server *Server) String() string {
	return fmt.Sprintf("SolutionBench MCP server with %d tools", len(toolDefinitions()))
}
