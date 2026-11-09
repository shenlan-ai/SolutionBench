package coderunner

import (
	"bytes"
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/netip"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
)

const adapterByteLimit = 8 << 20

var adapterReservedNetworks = []netip.Prefix{
	netip.MustParsePrefix("0.0.0.0/8"),
	netip.MustParsePrefix("100.64.0.0/10"),
	netip.MustParsePrefix("192.0.0.0/24"),
	netip.MustParsePrefix("192.0.2.0/24"),
	netip.MustParsePrefix("198.18.0.0/15"),
	netip.MustParsePrefix("198.51.100.0/24"),
	netip.MustParsePrefix("203.0.113.0/24"),
	netip.MustParsePrefix("240.0.0.0/4"),
	netip.MustParsePrefix("2001::/23"),
	netip.MustParsePrefix("2001:db8::/32"),
}

func adapterPublicIP(ip net.IP) bool {
	address, ok := netip.AddrFromSlice(ip)
	if !ok {
		return false
	}
	address = address.Unmap()
	if !address.IsGlobalUnicast() || address.IsPrivate() || address.IsLoopback() || address.IsLinkLocalUnicast() {
		return false
	}
	if address.Is6() && !netip.MustParsePrefix("2000::/3").Contains(address) {
		return false
	}
	for _, prefix := range adapterReservedNetworks {
		if prefix.Contains(address) {
			return false
		}
	}
	return true
}

type adapterBroker struct {
	ctx       context.Context
	server    *http.Server
	transport *http.Transport
	path      string
	token     string
	secrets   map[string]string
	hosts     map[string]bool
	mu        sync.Mutex
	remaining int
}

func (provider *Provider) startAdapter(ctx context.Context, request execution.Request) (*adapterBroker, map[string]any, error) {
	if (provider.Config.Mode != "grpc" && provider.Config.Mode != "unix") || provider.Config.Socket == "" {
		return nil, nil, errors.New("service-adapter requires an isolated grpc/unix Runner")
	}
	if len(request.Manifest.Dependencies) != 0 || (request.Manifest.Runtime.Network != "" && request.Manifest.Runtime.Network != "none") {
		return nil, nil, errors.New("service-adapter forbids online dependencies and direct Runner networking")
	}
	broker := &adapterBroker{ctx: ctx, secrets: map[string]string{}, hosts: map[string]bool{}, remaining: 10}
	for _, host := range request.Manifest.Runtime.AllowNetwork {
		host = strings.ToLower(strings.TrimSpace(host))
		if host == "" || strings.ContainsAny(host, "/:*@?#[] \\") || net.ParseIP(host) != nil {
			return nil, nil, errors.New("service-adapter requires exact public DNS hostnames")
		}
		broker.hosts[host] = true
	}
	if value, ok := request.Manifest.Config["max_requests"]; ok {
		encoded, _ := json.Marshal(value)
		if err := json.Unmarshal(encoded, &broker.remaining); err != nil || broker.remaining < 1 || broker.remaining > 100 {
			return nil, nil, errors.New("max_requests must be an integer from 1 to 100")
		}
	}
	if value, ok := request.Manifest.Config["secrets"]; ok {
		references, valid := value.(map[string]any)
		if !valid {
			return nil, nil, errors.New("secrets must map aliases to secret:// references")
		}
		for alias, raw := range references {
			reference, valid := raw.(string)
			if !valid || !strings.HasPrefix(reference, "secret://") || alias == "" || request.SecretResolver == nil {
				return nil, nil, errors.New("each declared secret requires an alias, secret:// reference and resolver")
			}
			secret, err := request.SecretResolver.Resolve(ctx, reference)
			if err != nil || secret == "" {
				return nil, nil, fmt.Errorf("could not resolve declared secret alias %q", alias)
			}
			broker.secrets[alias] = secret
		}
	}
	identity := make([]byte, 24)
	if _, err := rand.Read(identity); err != nil {
		return nil, nil, err
	}
	broker.token = hex.EncodeToString(identity)
	broker.path = filepath.Join(filepath.Dir(provider.Config.Socket), "a-"+broker.token[:16]+".sock")
	listener, err := net.Listen("unix", broker.path)
	if err != nil {
		return nil, nil, errors.New("cannot open adapter capability socket in shared Runner directory")
	}
	if err := os.Chmod(broker.path, 0o600); err != nil {
		_ = listener.Close()
		return nil, nil, err
	}
	protocols := new(http.Protocols)
	protocols.SetHTTP1(true)
	broker.transport = &http.Transport{DialContext: broker.dial, Protocols: protocols, TLSHandshakeTimeout: 10 * time.Second, ResponseHeaderTimeout: 30 * time.Second, DisableKeepAlives: true, MaxResponseHeaderBytes: 64 << 10}
	broker.server = &http.Server{Handler: broker, ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second, WriteTimeout: time.Hour, MaxHeaderBytes: 8192}
	go func() { _ = broker.server.Serve(listener) }()
	options, _ := request.Manifest.Config["options"].(map[string]any)
	return broker, map[string]any{"socket": broker.path, "token": broker.token, "options": options}, nil
}

func (broker *adapterBroker) close() {
	_ = broker.server.Close()
	broker.transport.CloseIdleConnections()
	_ = os.Remove(broker.path)
}

func (broker *adapterBroker) dial(ctx context.Context, network, address string) (net.Conn, error) {
	host, port, err := net.SplitHostPort(address)
	if err != nil || port != "443" || !broker.hosts[strings.ToLower(host)] {
		return nil, errors.New("adapter destination denied")
	}
	addresses, err := net.DefaultResolver.LookupIPAddr(ctx, host)
	if err != nil || len(addresses) == 0 {
		return nil, errors.New("adapter DNS lookup failed")
	}
	for _, address := range addresses {
		if !adapterPublicIP(address.IP) {
			return nil, errors.New("adapter destination is not a public IP")
		}
	}
	dialer := net.Dialer{Timeout: 15 * time.Second}
	for _, address := range addresses {
		connection, dialErr := dialer.DialContext(ctx, network, net.JoinHostPort(address.IP.String(), port))
		if dialErr == nil {
			return connection, nil
		}
	}
	return nil, errors.New("adapter connection failed")
}

func (broker *adapterBroker) ServeHTTP(writer http.ResponseWriter, incoming *http.Request) {
	writer.Header().Set("Content-Type", "application/json")
	if incoming.Method != http.MethodPost || subtle.ConstantTimeCompare([]byte(incoming.Header.Get("Authorization")), []byte("Bearer "+broker.token)) != 1 || broker.ctx.Err() != nil {
		http.Error(writer, "capability denied", http.StatusForbidden)
		return
	}
	var operation struct {
		Alias   string            `json:"alias"`
		Method  string            `json:"method"`
		URL     string            `json:"url"`
		Headers map[string]string `json:"headers"`
		Body    string            `json:"body_base64"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(writer, incoming.Body, adapterByteLimit*2)).Decode(&operation); err != nil {
		http.Error(writer, "invalid capability request", http.StatusBadRequest)
		return
	}
	if incoming.URL.Path == "/secret" {
		secret, ok := broker.secrets[operation.Alias]
		if !ok {
			http.Error(writer, "secret alias denied", http.StatusForbidden)
			return
		}
		_ = json.NewEncoder(writer).Encode(map[string]string{"value": secret})
		return
	}
	if incoming.URL.Path != "/http" {
		http.NotFound(writer, incoming)
		return
	}
	parsed, err := url.Parse(operation.URL)
	if err != nil || parsed.Scheme != "https" || parsed.User != nil || parsed.Fragment != "" || (parsed.Port() != "" && parsed.Port() != "443") || !broker.hosts[strings.ToLower(parsed.Hostname())] {
		http.Error(writer, "HTTPS destination denied", http.StatusForbidden)
		return
	}
	body, err := base64.StdEncoding.DecodeString(operation.Body)
	if err != nil || len(body) > adapterByteLimit {
		http.Error(writer, "request body exceeds limit", http.StatusBadRequest)
		return
	}
	outgoing, err := http.NewRequestWithContext(broker.ctx, operation.Method, operation.URL, bytes.NewReader(body))
	if err != nil {
		http.Error(writer, "invalid HTTP request", http.StatusBadRequest)
		return
	}
	for key, value := range operation.Headers {
		switch strings.ToLower(key) {
		case "host", "connection", "transfer-encoding", "content-length", "proxy-authorization", "proxy-connection", "upgrade":
			http.Error(writer, "reserved HTTP header", http.StatusBadRequest)
			return
		}
		outgoing.Header.Set(key, value)
	}
	broker.mu.Lock()
	allowed := broker.remaining > 0
	if allowed {
		broker.remaining--
	}
	broker.mu.Unlock()
	if !allowed {
		http.Error(writer, "HTTP request budget exhausted", http.StatusTooManyRequests)
		return
	}
	// Fresh HTTP/1 connections avoid transport retries; RoundTrip never follows redirects.
	response, err := broker.transport.RoundTrip(outgoing)
	if err != nil {
		http.Error(writer, "adapter HTTPS request to "+parsed.Hostname()+" failed", http.StatusBadGateway)
		return
	}
	defer response.Body.Close()
	body, err = io.ReadAll(io.LimitReader(response.Body, adapterByteLimit+1))
	if err != nil || len(body) > adapterByteLimit {
		http.Error(writer, "response body exceeds limit", http.StatusBadGateway)
		return
	}
	if response.StatusCode >= 300 && response.StatusCode < 400 {
		http.Error(writer, "HTTP redirects are disabled", http.StatusBadGateway)
		return
	}
	_ = json.NewEncoder(writer).Encode(map[string]any{"status": response.StatusCode, "headers": response.Header, "body_base64": base64.StdEncoding.EncodeToString(body)})
}

func (broker *adapterBroker) redact(value any) any {
	switch typed := value.(type) {
	case string:
		for _, secret := range broker.secrets {
			typed = strings.ReplaceAll(typed, secret, "[REDACTED]")
		}
		return typed
	case map[string]any:
		out := make(map[string]any, len(typed))
		for key, item := range typed {
			switch strings.ToLower(key) {
			case "authorization", "proxy-authorization", "cookie", "set-cookie", "access_token", "refresh_token", "access_key_id", "access_key_secret", "password", "api_key", "token", "secret":
				out[key] = "[REDACTED]"
			default:
				out[key] = broker.redact(item)
			}
		}
		return out
	case []any:
		out := make([]any, len(typed))
		for index, item := range typed {
			out[index] = broker.redact(item)
		}
		return out
	default:
		return value
	}
}

func (broker *adapterBroker) sanitize(result execution.Result, request execution.Request) execution.Result {
	result.RawOutput, _ = broker.redact(result.RawOutput).(map[string]any)
	result.NormalizedOutput, _ = broker.redact(result.NormalizedOutput).(map[string]any)
	result.MappingOutput = result.NormalizedOutput
	if metadata, ok := result.RawOutput["_service_adapter"].(map[string]any); ok {
		result.ProviderRequestID, _ = metadata["provider_request_id"].(string)
	}
	if result.Error != nil {
		result.Error.Message, _ = broker.redact(result.Error.Message).(string)
		result.Error.ProviderRaw = ""
	}
	identity, _ := json.Marshal(map[string]any{"runtime": result.EnvironmentHash, "code": request.Manifest.Code, "config": request.Manifest.Config, "limits": request.Manifest.Runtime})
	hash := sha256.Sum256(identity)
	result.EnvironmentHash = "sha256:" + hex.EncodeToString(hash[:])
	return result
}
