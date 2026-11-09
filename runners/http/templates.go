package httprunner

const (
	ProviderProfileVersion = "solutionbench/provider-profile/v1"
	TransportHTTP          = "http"
)

type TemplateParameter struct {
	Name        string   `json:"name"`
	Description string   `json:"description"`
	Type        string   `json:"type"`
	Required    bool     `json:"required"`
	Options     []string `json:"options,omitempty"`
	Default     any      `json:"default,omitempty"`
}

type ProviderTemplate struct {
	ID                string              `json:"id"`
	Name              string              `json:"name"`
	Description       string              `json:"description"`
	TransportProtocol string              `json:"transport_protocol"`
	Parameters        []TemplateParameter `json:"parameters"`
}

var httpTemplate = ProviderTemplate{
	ID:                TransportHTTP,
	Name:              "HTTP",
	Description:       "Synchronous HTTP provider template for request construction, request encoding, response decoding, resources, and response pipelines.",
	TransportProtocol: TransportHTTP,
	Parameters: []TemplateParameter{
		{
			Name:        "url",
			Description: "HTTP endpoint URL.",
			Type:        "string",
			Required:    true,
		},
		{
			Name:        "method",
			Description: "HTTP method.",
			Type:        "string",
			Required:    false,
			Default:     "POST",
		},
		{
			Name:        "headers",
			Description: "Request Header values, including secret:// references.",
			Type:        "object",
			Required:    false,
		},
		{
			Name:        "request_body",
			Description: "Request body template and input mapping.",
			Type:        "object",
			Required:    false,
		},
		{
			Name:        "request.encoding",
			Description: "Request body encoding.",
			Type:        "enum",
			Required:    false,
			Options: []string{
				protocolJSON,
				protocolForm,
				protocolMultipart,
				protocolBinaryRequest,
			},
			Default: protocolJSON,
		},
		{
			Name:        "response.encoding",
			Description: "Response decoding strategy.",
			Type:        "enum",
			Required:    false,
			Options: []string{
				responseJSON,
				responseBinaryBase64,
				responseSSEJSON,
			},
			Default: responseJSON,
		},
		{
			Name:        "files",
			Description: "Multipart or binary-request resource bindings.",
			Type:        "array",
			Required:    false,
		},
		{
			Name:        "response.pipeline",
			Description: "Deterministic response projection pipeline.",
			Type:        "array",
			Required:    false,
		},
	},
}
