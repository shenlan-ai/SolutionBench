package media

import (
	"context"
	"os"
	"testing"
)

func TestWorkspaceCreatesAndCleansRunDirectory(t *testing.T) {
	t.Parallel()

	root := t.TempDir()
	workspace, err := NewWorkspace(root, "run/../../escape")
	if err != nil {
		t.Fatal(err)
	}
	file, err := workspace.Create("media/input.wav")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := file.Write([]byte("audio")); err != nil {
		t.Fatal(err)
	}
	if err := file.Close(); err != nil {
		t.Fatal(err)
	}
	if _, err := workspace.Path("../../outside"); err == nil {
		t.Fatal("Path() accepted traversal outside the workspace")
	}
	if err := workspace.Cleanup(); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Stat(workspace.path); !os.IsNotExist(err) {
		t.Fatalf("workspace still exists after cleanup: %v", err)
	}
	entries, err := os.ReadDir(root)
	if err != nil {
		t.Fatal(err)
	}
	if len(entries) != 0 {
		t.Fatalf("media root contains %d entries after cleanup", len(entries))
	}
}

func TestWorkspaceContext(t *testing.T) {
	t.Parallel()

	workspace, err := NewWorkspace(t.TempDir(), "run-1")
	if err != nil {
		t.Fatal(err)
	}
	defer func() {
		_ = workspace.Cleanup()
	}()
	ctx := WithWorkspace(context.Background(), workspace)
	loaded, ok := FromContext(ctx)
	if !ok || loaded != workspace {
		t.Fatalf("FromContext() = %#v, %v", loaded, ok)
	}
}
