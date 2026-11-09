package cli

import (
	"os"
	"path/filepath"
	"testing"
)

func TestConfigPrecedence(t *testing.T) {
	root := t.TempDir()
	projectPath := filepath.Join(root, ".solutionbench.yaml")
	if err := os.WriteFile(projectPath, []byte("api_url: http://project\nclient_type: project\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	t.Setenv("SOLUTIONBENCH_API_URL", "http://environment")
	t.Setenv("SOLUTIONBENCH_CLIENT", "environment")

	config, err := LoadConfig(projectPath, Config{APIURL: "http://argument", ClientType: "argument"})
	if err != nil {
		t.Fatal(err)
	}
	if config.APIURL != "http://argument" || config.ClientType != "argument" {
		t.Fatalf("config = %#v", config)
	}
}

func TestConfigRejectsInlineSecret(t *testing.T) {
	root := t.TempDir()
	projectPath := filepath.Join(root, ".solutionbench.yaml")
	if err := os.WriteFile(projectPath, []byte("api_url: http://127.0.0.1\napi_key: plaintext\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	if _, err := LoadConfig(projectPath, Config{}); err == nil {
		t.Fatal("LoadConfig() accepted an inline Secret")
	}
}
