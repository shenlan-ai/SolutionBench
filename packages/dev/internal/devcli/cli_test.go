package devcli

import (
	"bytes"
	"context"
	"os"
	"path/filepath"
	"testing"
	"time"
)

func repositoryRoot(t *testing.T) string {
	t.Helper()
	root, err := findRepositoryRoot("")
	if err != nil {
		t.Fatalf("findRepositoryRoot() error = %v", err)
	}
	return root
}

func TestFindRepositoryRoot(t *testing.T) {
	root := repositoryRoot(t)
	if _, err := os.Stat(filepath.Join(root, "go.mod")); err != nil {
		t.Fatalf("go.mod is missing: %v", err)
	}
}

func TestRepositoryArtifactsValidate(t *testing.T) {
	if err := validateRepositoryArtifacts(repositoryRoot(t)); err != nil {
		t.Fatalf("validateRepositoryArtifacts() error = %v", err)
	}
}

func TestParseArgsSupportsJSONBeforeCommand(t *testing.T) {
	opts, command, remaining, err := parseArgs([]string{"--json", "doctor"})
	if err != nil {
		t.Fatalf("parseArgs() error = %v", err)
	}
	if !opts.json || command != "doctor" || len(remaining) != 0 {
		t.Fatalf("parseArgs() = (%v, %q, %v)", opts, command, remaining)
	}
}

func TestDoctorReportHasNoMissingTrackedPaths(t *testing.T) {
	report := collectDoctorChecks(context.Background(), repositoryRoot(t))
	for _, check := range report.Checks {
		if len(check.Name) >= 5 && check.Name[:5] == "path:" && !check.OK {
			t.Errorf("required path missing: %s", check.Name)
		}
	}
}

func TestRunRejectsUnknownCommand(t *testing.T) {
	var stdout, stderr bytes.Buffer
	exitCode := Run([]string{"unknown"}, &stdout, &stderr)
	if exitCode != 2 {
		t.Fatalf("Run() exit code = %d, want 2", exitCode)
	}
}

func TestCommandTimeoutUsesLongBudgetForVerify(t *testing.T) {
	if got := commandTimeout("verify"); got != verifyTimeout {
		t.Fatalf("commandTimeout(verify) = %s, want %s", got, verifyTimeout)
	}
	if got := commandTimeout("test"); got != defaultTimeout {
		t.Fatalf("commandTimeout(test) = %s, want %s", got, defaultTimeout)
	}
	if verifyTimeout <= 50*time.Minute {
		t.Fatalf("verifyTimeout = %s, must exceed the observed full-suite runtime", verifyTimeout)
	}
}
