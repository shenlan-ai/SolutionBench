package netpolicy

import (
	"context"
	"fmt"
	"net"
	"net/http"
	"net/url"
	"strings"
	"time"
)

const DefaultMaxRedirects = 3

type policyContextKey struct{}

type Policy struct {
	allow       []string
	maxRedirect int
}

func WithPolicy(ctx context.Context, policy Policy) context.Context {
	return context.WithValue(ctx, policyContextKey{}, policy)
}

func FromContext(ctx context.Context) (Policy, bool) {
	policy, ok := ctx.Value(policyContextKey{}).(Policy)
	return policy, ok
}

func CheckRedirect(request *http.Request, via []*http.Request) error {
	policy, ok := FromContext(request.Context())
	if !ok {
		return fmt.Errorf("network policy is missing from request context")
	}
	return policy.CheckRedirect(request, via)
}

func New(allow []string) (Policy, error) {
	policy := Policy{maxRedirect: DefaultMaxRedirects}
	for _, raw := range allow {
		value := strings.TrimSpace(strings.ToLower(raw))
		if value == "" {
			continue
		}
		if strings.ContainsAny(value, " \t\r\n") {
			return Policy{}, fmt.Errorf("network allowlist entry %q contains whitespace", raw)
		}
		policy.allow = append(policy.allow, value)
	}
	return policy, nil
}

func (policy Policy) MaxRedirects() int {
	if policy.maxRedirect <= 0 {
		return DefaultMaxRedirects
	}
	return policy.maxRedirect
}

func (policy Policy) ValidateURL(ctx context.Context, rawURL string) error {
	parsed, err := url.Parse(strings.TrimSpace(rawURL))
	if err != nil {
		return fmt.Errorf("parse URL: %w", err)
	}
	if parsed.Scheme != "http" && parsed.Scheme != "https" {
		return fmt.Errorf("network policy allows only http and https URLs")
	}
	host := strings.ToLower(parsed.Hostname())
	if host == "" {
		return fmt.Errorf("URL host is empty")
	}
	if !policy.hostAllowed(host) {
		return fmt.Errorf("host %q is not in the network allowlist", host)
	}
	if ip := net.ParseIP(host); ip != nil {
		return policy.validateIP(host, ip)
	}
	addresses, err := net.DefaultResolver.LookupIPAddr(ctx, host)
	if err != nil {
		return fmt.Errorf("resolve host %q: %w", host, err)
	}
	if len(addresses) == 0 {
		return fmt.Errorf("host %q resolved to no addresses", host)
	}
	for _, address := range addresses {
		if err := policy.validateIP(host, address.IP); err != nil {
			return err
		}
	}
	return nil
}

func (policy Policy) DialContext(
	ctx context.Context,
	network string,
	address string,
) (net.Conn, error) {
	host, _, err := net.SplitHostPort(address)
	if err != nil {
		return nil, fmt.Errorf("parse dial address %q: %w", address, err)
	}
	if ip := net.ParseIP(strings.Trim(host, "[]")); ip != nil {
		if err := policy.validateIP(strings.ToLower(strings.Trim(host, "[]")), ip); err != nil {
			return nil, err
		}
	}
	dialer := &net.Dialer{
		Timeout:   30 * time.Second,
		KeepAlive: 30 * time.Second,
	}
	return dialer.DialContext(ctx, network, address)
}

func (policy Policy) CheckRedirect(request *http.Request, via []*http.Request) error {
	if len(via) >= policy.MaxRedirects() {
		return fmt.Errorf("stopped after %d redirects", policy.MaxRedirects())
	}
	return policy.ValidateURL(request.Context(), request.URL.String())
}

func (policy Policy) validateIP(host string, ip net.IP) error {
	if ip == nil {
		return fmt.Errorf("host %q resolved to an invalid address", host)
	}
	if policy.explicitlyAllowedIP(host, ip) {
		return nil
	}
	if ip.IsLoopback() || ip.IsPrivate() || ip.IsLinkLocalUnicast() ||
		ip.IsLinkLocalMulticast() || ip.IsMulticast() || ip.IsUnspecified() {
		return fmt.Errorf("address %s for host %q is not publicly routable and is not allowed", ip, host)
	}
	if isMetadataAddress(ip) {
		return fmt.Errorf("metadata address %s is not allowed", ip)
	}
	return nil
}

func (policy Policy) hostAllowed(host string) bool {
	if len(policy.allow) == 0 {
		return true
	}
	for _, entry := range policy.allow {
		hostEntry, _, splitErr := net.SplitHostPort(entry)
		if splitErr == nil {
			entry = hostEntry
		}
		if _, cidr, err := net.ParseCIDR(entry); err == nil {
			if ip := net.ParseIP(host); ip != nil && cidr.Contains(ip) {
				return true
			}
			continue
		}
		if strings.HasPrefix(entry, "*.") {
			if strings.HasSuffix(host, strings.TrimPrefix(entry, "*")) {
				return true
			}
			continue
		}
		if host == entry {
			return true
		}
	}
	return false
}

func (policy Policy) explicitlyAllowedIP(host string, ip net.IP) bool {
	for _, entry := range policy.allow {
		hostEntry, _, splitErr := net.SplitHostPort(entry)
		if splitErr == nil {
			entry = hostEntry
		}
		if _, cidr, err := net.ParseCIDR(entry); err == nil && cidr.Contains(ip) {
			return true
		}
		if entry == host {
			return true
		}
		if strings.HasPrefix(entry, "*.") && strings.HasSuffix(host, strings.TrimPrefix(entry, "*")) {
			return true
		}
		if allowedIP := net.ParseIP(entry); allowedIP != nil && allowedIP.Equal(ip) {
			return true
		}
	}
	return false
}

func isMetadataAddress(ip net.IP) bool {
	return ip.Equal(net.ParseIP("169.254.169.254")) ||
		ip.Equal(net.ParseIP("fd00:ec2::254"))
}
