package devcli

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"strings"

	"github.com/BurntSushi/toml"
)

func validateVersionConsistency(root string) error {
	data, err := os.ReadFile(filepath.Join(root, "VERSION"))
	if err != nil {
		return fmt.Errorf("read VERSION: %w", err)
	}
	version := strings.TrimSpace(string(data))
	if version == "" {
		return fmt.Errorf("VERSION is empty")
	}

	var webPackage struct {
		Version string `json:"version"`
	}
	if err := readJSON(filepath.Join(root, "apps", "web", "package.json"), &webPackage); err != nil {
		return err
	}
	if webPackage.Version != version {
		return fmt.Errorf("web package version %s does not match VERSION %s", webPackage.Version, version)
	}

	for _, relative := range []string{
		"pyproject.toml",
		"packages/sdk-python/pyproject.toml",
		"runners/code/pyproject.toml",
	} {
		var project struct {
			Project struct {
				Version string `toml:"version"`
			} `toml:"project"`
		}
		if _, err := toml.DecodeFile(filepath.Join(root, filepath.FromSlash(relative)), &project); err != nil {
			return fmt.Errorf("parse %s: %w", relative, err)
		}
		if project.Project.Version != version {
			return fmt.Errorf("%s version %s does not match VERSION %s", relative, project.Project.Version, version)
		}
	}

	openAPI, err := os.ReadFile(filepath.Join(root, "packages", "contracts", "openapi.yaml"))
	if err != nil {
		return err
	}
	match := regexp.MustCompile(`(?m)^\s+version:\s*["']?([0-9]+\.[0-9]+\.[0-9]+)["']?\s*$`).FindStringSubmatch(string(openAPI))
	if len(match) != 2 || match[1] != version {
		return fmt.Errorf("OpenAPI version does not match VERSION %s", version)
	}

	versionSource, err := os.ReadFile(filepath.Join(root, "packages", "core", "version", "version.go"))
	if err != nil {
		return err
	}
	expectedConstant := `const Platform = "` + version + `"`
	if !strings.Contains(string(versionSource), expectedConstant) {
		return fmt.Errorf("packages/core/version/version.go does not define %s", expectedConstant)
	}
	return nil
}

func readJSON(path string, target any) error {
	data, err := os.ReadFile(path)
	if err != nil {
		return fmt.Errorf("read %s: %w", path, err)
	}
	if err := json.Unmarshal(data, target); err != nil {
		return fmt.Errorf("parse %s: %w", path, err)
	}
	return nil
}
