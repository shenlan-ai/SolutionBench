package netpolicy

import (
	"context"
	"strings"
	"testing"
)

func TestPolicyDeniesPrivateAndMetadataByDefault(t *testing.T) {
	t.Parallel()

	policy, err := New(nil)
	if err != nil {
		t.Fatal(err)
	}
	for _, rawURL := range []string{
		"http://127.0.0.1:8080",
		"http://10.0.0.1",
		"http://169.254.169.254/latest/meta-data",
		"http://[::1]:8080",
	} {
		if err := policy.ValidateURL(context.Background(), rawURL); err == nil {
			t.Errorf("URL %q was accepted", rawURL)
		}
	}
}

func TestPolicyAllowsExplicitPrivateHost(t *testing.T) {
	t.Parallel()

	policy, err := New([]string{"127.0.0.1", "mock-provider"})
	if err != nil {
		t.Fatal(err)
	}
	if err := policy.ValidateURL(context.Background(), "http://127.0.0.1:8080/health"); err != nil {
		t.Fatal(err)
	}
	if err := policy.ValidateURL(context.Background(), "http://192.168.1.1"); err == nil ||
		!strings.Contains(err.Error(), "not in the network allowlist") {
		t.Fatalf("unexpected non-allowlisted error: %v", err)
	}
}

func TestPolicyAllowsPublicURLByDefault(t *testing.T) {
	t.Parallel()

	policy, err := New(nil)
	if err != nil {
		t.Fatal(err)
	}
	if err := policy.ValidateURL(context.Background(), "https://1.1.1.1/dns-query"); err != nil {
		t.Fatal(err)
	}
}
