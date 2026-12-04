package devcli

import (
	"context"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
)

func TestPnpmCommandUsesNodeScriptOnWindows(t *testing.T) {
	if runtime.GOOS != "windows" {
		t.Skip("Windows pnpm launcher behavior")
	}
	pnpm, err := resolveTool("pnpm")
	if err != nil {
		t.Fatalf("resolveTool(pnpm) error = %v", err)
	}
	if !strings.EqualFold(filepath.Ext(pnpm), ".cjs") {
		t.Fatalf("resolveTool(pnpm) = %q, want a .cjs script", pnpm)
	}
	command, err := toolCommand(context.Background(), pnpm, "--version")
	if err != nil {
		t.Fatalf("toolCommand() error = %v", err)
	}
	if !strings.EqualFold(filepath.Base(command.Path), "node.exe") {
		t.Fatalf("toolCommand() executable = %q, want node.exe", command.Path)
	}
}
