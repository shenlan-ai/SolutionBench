package cli

import (
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"gopkg.in/yaml.v3"
)

type Config struct {
	APIURL      string `yaml:"api_url"`
	ClientType  string `yaml:"client_type"`
	DefaultTask string `yaml:"default_task,omitempty"`
	APIToken    string `yaml:"-"`
}

func LoadConfig(projectPath string, arguments Config) (Config, error) {
	config := Config{
		APIURL:     "http://127.0.0.1:8080",
		ClientType: "cli",
	}
	projectFile, err := discoverProjectConfig(projectPath)
	if err != nil {
		return Config{}, err
	}
	if projectFile != "" {
		if err := mergeConfigFile(&config, projectFile); err != nil {
			return Config{}, err
		}
	}
	userFile := userConfigPath()
	if userFile != "" {
		if err := mergeConfigFile(&config, userFile); err != nil {
			return Config{}, err
		}
	}
	if value := strings.TrimSpace(os.Getenv("SOLUTIONBENCH_API_URL")); value != "" {
		config.APIURL = value
	}
	if value := strings.TrimSpace(os.Getenv("SOLUTIONBENCH_CLIENT")); value != "" {
		config.ClientType = value
	}
	if value := strings.TrimSpace(os.Getenv("SOLUTIONBENCH_API_TOKEN")); value != "" {
		config.APIToken = value
	}
	if value := strings.TrimSpace(arguments.APIURL); value != "" {
		config.APIURL = value
	}
	if value := strings.TrimSpace(arguments.ClientType); value != "" {
		config.ClientType = value
	}
	if value := strings.TrimSpace(arguments.APIToken); value != "" {
		config.APIToken = value
	}
	if strings.TrimSpace(config.APIURL) == "" {
		return Config{}, errors.New("API URL is empty")
	}
	return config, nil
}

func mergeConfigFile(config *Config, path string) error {
	data, err := os.ReadFile(path)
	if err != nil {
		if os.IsNotExist(err) {
			return nil
		}
		return fmt.Errorf("read config %s: %w", path, err)
	}
	var fileConfig Config
	decoder := yaml.NewDecoder(strings.NewReader(string(data)))
	decoder.KnownFields(true)
	if err := decoder.Decode(&fileConfig); err != nil && err.Error() != "EOF" {
		return fmt.Errorf("parse config %s: %w", path, err)
	}
	if containsInlineSecret(data) {
		return fmt.Errorf("config %s contains a possible inline Secret; use a secret:// reference", path)
	}
	if value := strings.TrimSpace(fileConfig.APIURL); value != "" {
		config.APIURL = value
	}
	if value := strings.TrimSpace(fileConfig.ClientType); value != "" {
		config.ClientType = value
	}
	if value := strings.TrimSpace(fileConfig.DefaultTask); value != "" {
		config.DefaultTask = value
	}
	return nil
}

func discoverProjectConfig(explicit string) (string, error) {
	if explicit != "" {
		path, err := filepath.Abs(explicit)
		if err != nil {
			return "", err
		}
		if _, err := os.Stat(path); err != nil {
			return "", fmt.Errorf("project config %s: %w", path, err)
		}
		return path, nil
	}
	current, err := os.Getwd()
	if err != nil {
		return "", err
	}
	for {
		candidate := filepath.Join(current, ".solutionbench.yaml")
		if _, statErr := os.Stat(candidate); statErr == nil {
			return candidate, nil
		}
		parent := filepath.Dir(current)
		if parent == current {
			return "", nil
		}
		current = parent
	}
}

func userConfigPath() string {
	root, err := os.UserConfigDir()
	if err != nil {
		return ""
	}
	return filepath.Join(root, "solutionbench", "config.yaml")
}

func containsInlineSecret(data []byte) bool {
	lower := strings.ToLower(string(data))
	for _, marker := range []string{"password:", "secret:", "api_key:", "token:"} {
		index := strings.Index(lower, marker)
		if index < 0 {
			continue
		}
		lineEnd := strings.IndexByte(lower[index:], '\n')
		if lineEnd < 0 {
			lineEnd = len(lower) - index
		}
		line := strings.TrimSpace(lower[index : index+lineEnd])
		if !strings.Contains(line, "secret://") {
			return true
		}
	}
	return false
}
