package devcli

import (
	"context"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
)

func runBuild(ctx context.Context, root string, stdout, stderr io.Writer) error {
	goTool, err := resolveTool("go")
	if err != nil {
		return err
	}
	if err := runCommand(ctx, root, stdout, stderr, goTool, "build", "./..."); err != nil {
		return err
	}
	pnpm, err := resolveTool("pnpm")
	if err != nil {
		return err
	}
	return runCommand(ctx, root, stdout, stderr, pnpm, "--dir", "apps/web", "build")
}

func runWebContractCheck(ctx context.Context, root string, stdout, stderr io.Writer) error {
	pnpm, err := resolveTool("pnpm")
	if err != nil {
		return err
	}
	return runCommand(ctx, filepath.Join(root, "apps", "web"), stdout, stderr, pnpm, "exec", "openapi-typescript", "../../packages/contracts/openapi.yaml", "-o", "src/generated/contracts.ts", "--check")
}

func reportExternalChecks(stdout io.Writer) {
	for _, key := range []string{"SOLUTIONBENCH_TEST_DATABASE_URL", "SOLUTIONBENCH_TEST_MINIO_ENDPOINT", "SOLUTIONBENCH_TEST_API_URL"} {
		if os.Getenv(key) == "" {
			fmt.Fprintf(stdout, "[SKIP] external integration: %s is unset; run solutionbench-dev integration for Compose coverage\n", key)
		}
	}
	if os.Getenv("SOLUTIONBENCH_SKIP_E2E") == "true" {
		fmt.Fprintln(stdout, "[SKIP] Playwright: SOLUTIONBENCH_SKIP_E2E=true")
	}
}

func runScale(ctx context.Context, root string, stdout, stderr io.Writer) error {
	goTool, err := resolveTool("go")
	if err != nil {
		return err
	}
	if err := runCommand(ctx, root, stdout, stderr, goTool, "test", "./packages/core/dataset", "-run", "^$", "-bench", "BenchmarkStreamingCases", "-benchmem", "-benchtime=1x", "-count=1"); err != nil {
		return err
	}
	return runCommand(ctx, root, stdout, stderr, goTool, "test", "./packages/core/worker", "-run", "Checkpoint", "-v", "-count=1")
}

func runIntegration(ctx context.Context, root string, stdout, stderr io.Writer) error {
	shell, err := exec.LookPath("pwsh")
	if err != nil {
		return fmt.Errorf("integration requires PowerShell 7: %w", err)
	}
	return runCommand(ctx, root, stdout, stderr, shell, "-NoProfile", "-File", "scripts/compose-smoke.ps1")
}
