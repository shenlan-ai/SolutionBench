package devcli

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"runtime"
	"sort"
	"strings"
	"time"
)

const (
	repoMarker       = "go.mod"
	openSpecMarker   = "openspec"
	defaultTimeout   = 20 * time.Minute
	verifyTimeout    = 2 * time.Hour
	doctorReadyLabel = "doctor"
)

var requiredPaths = []string{
	"AGENTS.md",
	"VERSION",
	"acceptance/registry.yaml",
	"acceptance/traceability.yaml",
	"apps/api",
	"apps/mcp",
	"apps/web/package.json",
	"docs/decisions/technical-decision-register.md",
	"infra/compose.yaml",
	"openspec/config.yaml",
	"packages/cli",
	"packages/contracts/schemas/task.schema.json",
	"packages/contracts/schemas/solution.schema.json",
	"packages/core/version",
	"packages/core/templates/builtins/ocr",
	"packages/core/templates/builtins/asr",
	"packages/core/templates/builtins/tts",
	"packages/core/templates/builtins/text-classification",
	"packages/sdk-go",
	"packages/sdk-go/generated/client.gen.go",
	"packages/sdk-python/pyproject.toml",
	"packages/sdk-python/src/solutionbench/_generated/__init__.py",
	"runners/code/pyproject.toml",
	"runners/local",
	"versions.json",
}

type checkResult struct {
	Name   string `json:"name"`
	OK     bool   `json:"ok"`
	Detail string `json:"detail"`
}

type doctorReport struct {
	OK     bool          `json:"ok"`
	Checks []checkResult `json:"checks"`
}

type options struct {
	json bool
}

func findRepositoryRoot(start string) (string, error) {
	if start == "" {
		var err error
		start, err = os.Getwd()
		if err != nil {
			return "", fmt.Errorf("get working directory: %w", err)
		}
	}

	current, err := filepath.Abs(start)
	if err != nil {
		return "", fmt.Errorf("resolve working directory: %w", err)
	}
	for {
		_, goModErr := os.Stat(filepath.Join(current, repoMarker))
		info, openSpecErr := os.Stat(filepath.Join(current, openSpecMarker))
		if goModErr == nil && openSpecErr == nil && info.IsDir() {
			return current, nil
		}
		parent := filepath.Dir(current)
		if parent == current {
			return "", errors.New("could not locate the SolutionBench repository root")
		}
		current = parent
	}
}

func Run(args []string, stdout, stderr io.Writer) int {
	opts, command, _, err := parseArgs(args)
	if err != nil {
		fmt.Fprintln(stderr, err)
		return 2
	}

	root, err := findRepositoryRoot("")
	if err != nil {
		fmt.Fprintln(stderr, err)
		return 2
	}

	timeout := commandTimeout(command)
	ctx, cancel := withTimeout(context.Background(), timeout)
	defer cancel()

	switch command {
	case doctorReadyLabel:
		return runDoctor(ctx, root, opts)
	case "validate":
		return report(stderr, runValidate(ctx, root, stdout, stderr))
	case "test":
		return report(stderr, runTest(ctx, root, stdout, stderr))
	case "lint":
		return report(stderr, runLint(ctx, root, stdout, stderr))
	case "typecheck":
		return report(stderr, runTypecheck(ctx, root, stdout, stderr))
	case "build":
		return report(stderr, runBuild(ctx, root, stdout, stderr))
	case "scale":
		return report(stderr, runScale(ctx, root, stdout, stderr))
	case "integration":
		return report(stderr, runIntegration(ctx, root, stdout, stderr))
	case "verify":
		fmt.Fprintf(stdout, "verify timeout: %s\n", timeout)
		return report(stderr, runVerify(ctx, root, stdout, stderr, opts))
	default:
		fmt.Fprintf(stderr, "unknown command %q\n", command)
		return 2
	}
}

func commandTimeout(command string) time.Duration {
	if command == "verify" {
		return verifyTimeout
	}
	return defaultTimeout
}

func report(stderr io.Writer, err error) int {
	if err == nil {
		return 0
	}
	fmt.Fprintln(stderr, err)
	return 1
}

func parseArgs(args []string) (options, string, []string, error) {
	var opts options
	remaining := make([]string, 0, len(args))
	for _, arg := range args {
		if arg == "--json" {
			opts.json = true
			continue
		}
		remaining = append(remaining, arg)
	}
	if len(remaining) == 0 {
		return opts, "", nil, errors.New("usage: solutionbench-dev [--json] <doctor|validate|test|lint|typecheck|build|integration|scale|verify>")
	}
	return opts, remaining[0], remaining[1:], nil
}

func collectDoctorChecks(ctx context.Context, root string) doctorReport {
	checks := make([]checkResult, 0, len(requiredPaths)+12)
	for _, relativePath := range requiredPaths {
		path := filepath.Join(root, filepath.FromSlash(relativePath))
		_, err := os.Stat(path)
		checks = append(checks, checkResult{
			Name:   "path:" + relativePath,
			OK:     err == nil,
			Detail: path,
		})
	}

	versions, versionsErr := loadVersions(root)
	if versionsErr != nil {
		checks = append(checks, checkResult{Name: "versions", OK: false, Detail: versionsErr.Error()})
	}

	toolNames := []string{"go", "gofmt", "gcc", "golangci-lint", "govulncheck", "node", "pnpm", "python", "uv", "openspec", "git", "docker"}
	for _, name := range toolNames {
		path, err := resolveTool(name)
		detail := path
		ok := err == nil
		if err != nil {
			detail = err.Error()
		} else if versionsErr == nil && len(toolSpecs[name].versionArgs) > 0 {
			output, outputErr := commandOutput(ctx, path, toolSpecs[name].versionArgs...)
			if outputErr != nil {
				ok = false
				detail = outputErr.Error()
			} else {
				expected := expectedToolVersion(name, versions)
				if expected != "" && !toolVersionMatches(name, output, expected) {
					ok = false
					detail = fmt.Sprintf("%s reports %q; expected %s", path, strings.TrimSpace(output), expected)
				} else {
					detail = fmt.Sprintf("%s (%s)", path, firstLine(output))
				}
			}
		}
		checks = append(checks, checkResult{Name: "tool:" + name, OK: ok, Detail: detail})
	}

	allOK := true
	for _, check := range checks {
		allOK = allOK && check.OK
	}
	return doctorReport{OK: allOK, Checks: checks}
}

func expectedToolVersion(name string, versions lockedVersions) string {
	switch name {
	case "go":
		return versions.Go
	case "gcc":
		if runtime.GOOS != "windows" {
			return ""
		}
		return versions.GCC
	case "golangci-lint":
		return versions.GolangciLint
	case "govulncheck":
		return versions.Govulncheck
	case "node":
		return versions.Node
	case "pnpm":
		return versions.PNPM
	case "python":
		return versions.Python
	case "uv":
		return versions.UV
	case "openspec":
		return versions.OpenSpec
	case "docker":
		if runtime.GOOS != "windows" {
			return ""
		}
		return versions.Docker
	default:
		return ""
	}
}

func toolVersionMatches(name, output, expected string) bool {
	normalized := strings.TrimSpace(output)
	for _, line := range strings.Split(normalized, "\n") {
		line = strings.TrimSpace(line)
		switch name {
		case "go":
			parts := strings.Fields(line)
			if len(parts) >= 3 && parts[0] == "go" && strings.TrimPrefix(parts[2], "go") == expected {
				return true
			}
		case "python":
			if strings.TrimSpace(strings.TrimPrefix(line, "Python")) == expected {
				return true
			}
		case "docker":
			if strings.Contains(line, expected) {
				return true
			}
		default:
			if versionMatches(strings.TrimPrefix(line, "v"), expected) || strings.Contains(line, expected) {
				return true
			}
		}
	}
	return false
}

func firstLine(value string) string {
	lines := strings.Split(strings.TrimSpace(value), "\n")
	if len(lines) == 0 {
		return ""
	}
	return strings.TrimSpace(lines[0])
}

func runDoctor(ctx context.Context, root string, opts options) int {
	result := collectDoctorChecks(ctx, root)
	if opts.json {
		encoded, err := json.MarshalIndent(result, "", "  ")
		if err != nil {
			fmt.Fprintf(os.Stderr, "encode doctor report: %v\n", err)
			return 1
		}
		fmt.Println(string(encoded))
	} else {
		for _, check := range result.Checks {
			status := "OK"
			if !check.OK {
				status = "FAIL"
			}
			fmt.Printf("[%s] %s: %s\n", status, check.Name, check.Detail)
		}
	}
	if !result.OK {
		return 1
	}
	return 0
}

func runValidate(
	ctx context.Context,
	root string,
	stdout io.Writer,
	stderr io.Writer,
) error {
	report := collectDoctorChecks(ctx, root)
	var pathFailures []checkResult
	for _, check := range report.Checks {
		if strings.HasPrefix(check.Name, "path:") && !check.OK {
			pathFailures = append(pathFailures, check)
		}
	}
	if len(pathFailures) > 0 {
		for _, failure := range pathFailures {
			fmt.Fprintf(stderr, "[FAIL] %s: %s\n", failure.Name, failure.Detail)
		}
		return errors.New("repository layout validation failed")
	}

	if err := validateRepositoryArtifacts(root); err != nil {
		return err
	}
	node, err := resolveTool("node")
	if err != nil {
		return err
	}
	if err := runCommand(
		ctx,
		root,
		stdout,
		stderr,
		node,
		filepath.Join("scripts", "check-web-i18n.mjs"),
	); err != nil {
		return err
	}
	if err := runCommand(
		ctx,
		root,
		stdout,
		stderr,
		node,
		filepath.Join("scripts", "check-web-design-system.mjs"),
	); err != nil {
		return err
	}
	openSpec, err := resolveTool("openspec")
	if err != nil {
		return err
	}
	return runCommand(ctx, root, stdout, stderr, openSpec, "validate", "--all", "--strict")
}

func runTest(ctx context.Context, root string, stdout, stderr io.Writer) error {
	reportExternalChecks(stdout)
	goTool, err := resolveTool("go")
	if err != nil {
		return err
	}
	if runtime.GOOS == "windows" {
		gcc, gccErr := resolveTool("gcc")
		if gccErr != nil {
			return gccErr
		}
		currentPath := os.Getenv("PATH")
		if currentPath == "" {
			currentPath = filepath.Dir(gcc)
		} else {
			currentPath = filepath.Dir(gcc) + string(os.PathListSeparator) + currentPath
		}
		if err := os.Setenv("PATH", currentPath); err != nil {
			return err
		}
		if err := os.Setenv("CGO_ENABLED", "1"); err != nil {
			return err
		}
	}
	if err := runCommand(ctx, root, stdout, stderr, goTool, "test", "-race", "./..."); err != nil {
		return err
	}
	if err := syncPython(ctx, root, stdout, stderr); err != nil {
		return err
	}
	uv, err := resolveTool("uv")
	if err != nil {
		return err
	}
	if err := runCommand(ctx, root, stdout, stderr, uv, "run", "pytest", "-q"); err != nil {
		return err
	}
	if err := pnpmInstall(ctx, root, stdout, stderr); err != nil {
		return err
	}
	pnpm, err := resolveTool("pnpm")
	if err != nil {
		return err
	}
	if err := runCommand(ctx, root, stdout, stderr, pnpm, "--dir", "apps/web", "test", "--", "run"); err != nil {
		return err
	}
	if os.Getenv("SOLUTIONBENCH_SKIP_E2E") == "true" {
		return nil
	}
	return runCommand(ctx, root, stdout, stderr, pnpm, "--dir", "apps/web", "run", "test:e2e")
}

func runLint(ctx context.Context, root string, stdout, stderr io.Writer) error {
	gofmt, err := resolveTool("gofmt")
	if err != nil {
		return err
	}
	files, err := findGoFiles(root)
	if err != nil {
		return err
	}
	if len(files) > 0 {
		args := append([]string{"-l"}, files...)
		output, outputErr := commandOutput(ctx, gofmt, args...)
		if outputErr != nil {
			return outputErr
		}
		if strings.TrimSpace(output) != "" {
			return fmt.Errorf("gofmt found unformatted files:\n%s", output)
		}
	}

	goTool, err := resolveTool("go")
	if err != nil {
		return err
	}
	if err := runCommand(ctx, root, stdout, stderr, goTool, "vet", "./..."); err != nil {
		return err
	}
	linter, err := resolveTool("golangci-lint")
	if err != nil {
		return err
	}
	if err := runCommand(ctx, root, stdout, stderr, linter, "run", "./..."); err != nil {
		return err
	}
	if err := syncPython(ctx, root, stdout, stderr); err != nil {
		return err
	}
	uv, err := resolveTool("uv")
	if err != nil {
		return err
	}
	if err := runCommand(ctx, root, stdout, stderr, uv, "run", "ruff", "check", "."); err != nil {
		return err
	}
	if err := runCommand(ctx, root, stdout, stderr, uv, "run", "ruff", "format", "--check", "."); err != nil {
		return err
	}
	if err := pnpmInstall(ctx, root, stdout, stderr); err != nil {
		return err
	}
	pnpm, err := resolveTool("pnpm")
	if err != nil {
		return err
	}
	return runCommand(ctx, root, stdout, stderr, pnpm, "--dir", "apps/web", "lint")
}

func runTypecheck(ctx context.Context, root string, stdout, stderr io.Writer) error {
	goTool, err := resolveTool("go")
	if err != nil {
		return err
	}
	if err := runCommand(ctx, root, stdout, stderr, goTool, "test", "-run", "^$", "./..."); err != nil {
		return err
	}
	if err := syncPython(ctx, root, stdout, stderr); err != nil {
		return err
	}
	uv, err := resolveTool("uv")
	if err != nil {
		return err
	}
	if err := runCommand(ctx, root, stdout, stderr, uv, "run", "pyright"); err != nil {
		return err
	}
	if err := pnpmInstall(ctx, root, stdout, stderr); err != nil {
		return err
	}
	pnpm, err := resolveTool("pnpm")
	if err != nil {
		return err
	}
	return runCommand(ctx, root, stdout, stderr, pnpm, "--dir", "apps/web", "typecheck")
}

func runVerify(
	ctx context.Context,
	root string,
	stdout io.Writer,
	stderr io.Writer,
	opts options,
) error {
	steps := []struct {
		name string
		run  func() error
	}{
		{name: "doctor", run: func() error {
			if runDoctor(ctx, root, opts) != 0 {
				return errors.New("doctor failed")
			}
			return nil
		}},
		{name: "validate", run: func() error { return runValidate(ctx, root, stdout, stderr) }},
		{name: "lint", run: func() error { return runLint(ctx, root, stdout, stderr) }},
		{name: "typecheck", run: func() error { return runTypecheck(ctx, root, stdout, stderr) }},
		{name: "test", run: func() error { return runTest(ctx, root, stdout, stderr) }},
		{name: "contracts", run: func() error { return runWebContractCheck(ctx, root, stdout, stderr) }},
		{name: "build", run: func() error { return runBuild(ctx, root, stdout, stderr) }},
		{name: "govulncheck", run: func() error {
			govulncheck, err := resolveTool("govulncheck")
			if err != nil {
				return err
			}
			return runCommand(ctx, root, stdout, stderr, govulncheck, "./...")
		}},
	}

	for _, step := range steps {
		fmt.Fprintf(stdout, "\n==> %s\n", step.name)
		if err := step.run(); err != nil {
			return fmt.Errorf("verification stopped at %s: %w", step.name, err)
		}
	}
	return nil
}

func validateRepositoryArtifacts(root string) error {
	versions, err := loadVersions(root)
	if err != nil {
		return err
	}
	if versions.Go == "" || versions.Node == "" || versions.PNPM == "" || versions.OpenSpec == "" {
		return errors.New("versions.json must lock Go, Node, pnpm, and OpenSpec")
	}

	openAPIPath := filepath.Join(root, "packages", "contracts", "openapi.yaml")
	if _, err := os.ReadFile(openAPIPath); err != nil {
		return fmt.Errorf("read OpenAPI contract: %w", err)
	}
	if err := validateOpenAPIPrefix(openAPIPath); err != nil {
		return err
	}
	if err := validateMigrationFiles(root); err != nil {
		return err
	}
	if err := validateVersionConsistency(root); err != nil {
		return err
	}
	if err := validateForbiddenPatterns(root); err != nil {
		return err
	}
	return validateAcceptance(root)
}

func validateForbiddenPatterns(root string) error {
	var violations []string
	err := filepath.WalkDir(root, func(path string, entry os.DirEntry, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		if entry.IsDir() {
			switch entry.Name() {
			case ".git", ".venv", "node_modules", "vendor":
				return filepath.SkipDir
			}
			return nil
		}
		switch {
		case entry.Name() == "go.mod" && filepath.Dir(path) != root:
			relative, _ := filepath.Rel(root, path)
			violations = append(violations, "nested Go module: "+relative)
		case strings.HasSuffix(entry.Name(), ".go"):
			if filepath.ToSlash(path) == filepath.ToSlash(filepath.Join(root, "packages", "dev", "internal", "devcli", "cli.go")) {
				return nil
			}
			data, readErr := os.ReadFile(path)
			if readErr != nil {
				return readErr
			}
			if strings.Contains(string(data), "AutoMigrate(") {
				relative, _ := filepath.Rel(root, path)
				violations = append(violations, "GORM AutoMigrate: "+relative)
			}
		}
		return nil
	})
	if err != nil {
		return err
	}
	if len(violations) > 0 {
		return errors.New(strings.Join(violations, "\n"))
	}
	return nil
}

func validateOpenAPIPrefix(path string) error {
	data, err := os.ReadFile(path)
	if err != nil {
		return fmt.Errorf("read OpenAPI contract: %w", err)
	}
	content := string(data)
	if !strings.Contains(content, "openapi: 3.0.3") {
		return errors.New("OpenAPI contract must use OpenAPI 3.0.3")
	}
	if !strings.Contains(content, "/api/v1/") {
		return errors.New("OpenAPI contract must expose /api/v1 endpoints")
	}
	return nil
}

func validateMigrationFiles(root string) error {
	migrationRoot := filepath.Join(root, "packages", "core", "migrations")
	entries, err := os.ReadDir(migrationRoot)
	if err != nil {
		return fmt.Errorf("read migration directory: %w", err)
	}
	var upCount, downCount int
	for _, entry := range entries {
		if entry.IsDir() {
			continue
		}
		switch {
		case strings.HasSuffix(entry.Name(), ".up.sql"):
			upCount++
		case strings.HasSuffix(entry.Name(), ".down.sql"):
			downCount++
		}
	}
	if upCount == 0 || upCount != downCount {
		return fmt.Errorf("migrations must contain matching up/down files: up=%d down=%d", upCount, downCount)
	}
	return nil
}

func findGoFiles(root string) ([]string, error) {
	var files []string
	err := filepath.WalkDir(root, func(path string, entry os.DirEntry, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		if entry.IsDir() {
			name := entry.Name()
			if name == ".git" || name == ".venv" || name == "node_modules" || name == "vendor" {
				return filepath.SkipDir
			}
			return nil
		}
		if strings.HasSuffix(entry.Name(), ".go") {
			relative, err := filepath.Rel(root, path)
			if err != nil {
				return err
			}
			files = append(files, relative)
		}
		return nil
	})
	sort.Strings(files)
	return files, err
}

func syncPython(ctx context.Context, root string, stdout, stderr io.Writer) error {
	uv, err := resolveTool("uv")
	if err != nil {
		return err
	}
	return runCommand(ctx, root, stdout, stderr, uv, "sync", "--all-packages", "--dev", "--frozen")
}

func pnpmInstall(ctx context.Context, root string, stdout, stderr io.Writer) error {
	pnpm, err := resolveTool("pnpm")
	if err != nil {
		return err
	}
	args := []string{"--dir", "apps/web", "install", "--frozen-lockfile"}
	if os.Getenv("CI") != "" || runtime.GOOS == "linux" {
		args = append(args, "--prod=false")
	}
	return runCommand(ctx, root, stdout, stderr, pnpm, args...)
}
