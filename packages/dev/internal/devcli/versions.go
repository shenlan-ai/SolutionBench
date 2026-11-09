package devcli

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

type lockedVersions struct {
	Go           string `json:"go"`
	GCC          string `json:"gcc"`
	GolangciLint string `json:"golangci_lint"`
	Govulncheck  string `json:"govulncheck"`
	Node         string `json:"node"`
	PNPM         string `json:"pnpm"`
	Python       string `json:"python"`
	UV           string `json:"uv"`
	OpenSpec     string `json:"openspec"`
	Docker       string `json:"docker"`
}

func loadVersions(root string) (lockedVersions, error) {
	path := filepath.Join(root, "versions.json")
	data, err := os.ReadFile(path)
	if err != nil {
		return lockedVersions{}, fmt.Errorf("read %s: %w", path, err)
	}

	var versions lockedVersions
	if err := json.Unmarshal(data, &versions); err != nil {
		return lockedVersions{}, fmt.Errorf("decode %s: %w", path, err)
	}
	return versions, nil
}

func versionMatches(output, expected string) bool {
	normalized := strings.TrimSpace(output)
	normalized = strings.TrimPrefix(normalized, "v")
	return normalized == expected || strings.HasPrefix(normalized, expected+" ")
}
