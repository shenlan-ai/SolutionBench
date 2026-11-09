package devcli

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"gopkg.in/yaml.v3"
)

type acceptanceRegistry struct {
	Criteria []acceptanceCriterion `yaml:"criteria"`
}

type acceptanceCriterion struct {
	ID           string `yaml:"id"`
	Version      int    `yaml:"version"`
	Status       string `yaml:"status"`
	Verification []struct {
		Command string `yaml:"command"`
	} `yaml:"verification"`
}

type acceptanceTraceability struct {
	Links []acceptanceLink `yaml:"links"`
}

type acceptanceLink struct {
	Criterion string   `yaml:"criterion"`
	Change    string   `yaml:"change"`
	Specs     []string `yaml:"specs"`
	Code      []string `yaml:"code"`
	Tests     []string `yaml:"tests"`
	Evidence  []string `yaml:"evidence"`
}

func validateAcceptance(root string) error {
	var registry acceptanceRegistry
	if err := readYAML(filepath.Join(root, "acceptance", "registry.yaml"), &registry); err != nil {
		return err
	}
	var traceability acceptanceTraceability
	if err := readYAML(filepath.Join(root, "acceptance", "traceability.yaml"), &traceability); err != nil {
		return err
	}

	links := make(map[string]acceptanceLink, len(traceability.Links))
	for _, link := range traceability.Links {
		if _, duplicate := links[link.Criterion]; duplicate {
			return fmt.Errorf("duplicate acceptance traceability link %s", link.Criterion)
		}
		links[link.Criterion] = link
	}

	for _, criterion := range registry.Criteria {
		if criterion.Status != "active" && criterion.Status != "proposed" {
			continue
		}
		key := fmt.Sprintf("%s@%d", criterion.ID, criterion.Version)
		link, ok := links[key]
		if !ok {
			return fmt.Errorf("active acceptance criterion %s has no traceability link", key)
		}
		if len(criterion.Verification) == 0 {
			return fmt.Errorf("acceptance criterion %s has no verification command", key)
		}
		if len(link.Specs) == 0 {
			return fmt.Errorf("acceptance criterion %s has no specification reference", key)
		}
		for _, spec := range link.Specs {
			if link.Change == "" {
				return fmt.Errorf("acceptance criterion %s has no OpenSpec change", key)
			}
			if !acceptanceSpecExists(root, link.Change, spec) {
				return fmt.Errorf("acceptance criterion %s references missing spec %s", key, spec)
			}
		}
		paths := append(append(append([]string{}, link.Code...), link.Tests...), link.Evidence...)
		for _, path := range paths {
			if err := validateTracePath(root, path); err != nil {
				return fmt.Errorf("acceptance criterion %s: %w", key, err)
			}
		}
	}
	return nil
}

func acceptanceSpecExists(root, change, spec string) bool {
	candidates := []string{
		filepath.Join(root, "openspec", "changes", change, "specs", spec, "spec.md"),
		filepath.Join(root, "openspec", "specs", spec, "spec.md"),
	}
	for _, candidate := range candidates {
		if _, err := os.Stat(candidate); err == nil {
			return true
		}
	}
	archiveRoot := filepath.Join(root, "openspec", "changes", "archive")
	entries, err := os.ReadDir(archiveRoot)
	if err != nil {
		return false
	}
	for _, entry := range entries {
		if !entry.IsDir() {
			continue
		}
		name := entry.Name()
		if name != change && !strings.HasSuffix(name, "-"+change) {
			continue
		}
		candidate := filepath.Join(archiveRoot, name, "specs", spec, "spec.md")
		if _, err := os.Stat(candidate); err == nil {
			return true
		}
	}
	return false
}

func readYAML(path string, target any) error {
	data, err := os.ReadFile(path)
	if err != nil {
		return fmt.Errorf("read %s: %w", path, err)
	}
	if err := yaml.Unmarshal(data, target); err != nil {
		return fmt.Errorf("parse %s: %w", path, err)
	}
	return nil
}

func validateTracePath(root, relative string) error {
	if strings.TrimSpace(relative) == "" {
		return fmt.Errorf("traceability contains an empty path")
	}
	if marker := strings.Index(relative, "/.../"); marker >= 0 {
		base := relative[:marker]
		suffix := relative[marker+len("/.../"):]
		basePath := filepath.Join(root, filepath.FromSlash(base))
		matches := 0
		err := filepath.WalkDir(basePath, func(path string, entry os.DirEntry, walkErr error) error {
			if walkErr != nil {
				return walkErr
			}
			if entry.IsDir() {
				return nil
			}
			matchTarget := entry.Name()
			if strings.Contains(suffix, "/") {
				relativeToBase, err := filepath.Rel(basePath, path)
				if err != nil {
					return err
				}
				matchTarget = relativeToBase
			}
			matched, err := filepath.Match(filepath.FromSlash(suffix), matchTarget)
			if err != nil {
				return err
			}
			if matched {
				matches++
			}
			return nil
		})
		if err != nil {
			return fmt.Errorf("traceability pattern %s is invalid: %w", relative, err)
		}
		if matches == 0 {
			return fmt.Errorf("traceability pattern %s matched no files", relative)
		}
		return nil
	}

	pattern := relative
	absolute := filepath.Join(root, filepath.FromSlash(pattern))
	if !strings.ContainsAny(pattern, "*?[") {
		if _, err := os.Stat(absolute); err != nil {
			return fmt.Errorf("traceability path %s does not exist", relative)
		}
		return nil
	}
	matches, err := filepath.Glob(absolute)
	if err != nil {
		return fmt.Errorf("traceability pattern %s is invalid: %w", relative, err)
	}
	if len(matches) == 0 {
		return fmt.Errorf("traceability pattern %s matched no files", relative)
	}
	return nil
}
