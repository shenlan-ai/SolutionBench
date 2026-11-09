package httprunner

type CapabilityCatalog struct {
	APIVersion         string             `json:"api_version"`
	TransportProtocols []string           `json:"transport_protocols"`
	RequestEncodings   []string           `json:"request_encodings"`
	ResponseEncodings  []string           `json:"response_encodings"`
	ResponseOperators  []string           `json:"response_operators"`
	Templates          []ProviderTemplate `json:"templates"`
}

func Catalog() CapabilityCatalog {
	return CapabilityCatalog{
		APIVersion:         ProviderProfileVersion,
		TransportProtocols: []string{TransportHTTP},
		RequestEncodings: []string{
			protocolJSON,
			protocolForm,
			protocolMultipart,
			protocolBinaryRequest,
		},
		ResponseEncodings: []string{
			responseJSON,
			responseBinaryBase64,
			responseSSEJSON,
		},
		ResponseOperators: []string{
			"select",
			"filter",
			"sort",
			"project",
			"join",
			"concat",
			"first",
			"last",
			"length",
			"count",
			"unique",
			"flatten",
		},
		Templates: []ProviderTemplate{httpTemplate},
	}
}

func GetTemplate(name string) (ProviderTemplate, bool) {
	if name == TransportHTTP {
		return httpTemplate, true
	}
	return ProviderTemplate{}, false
}
