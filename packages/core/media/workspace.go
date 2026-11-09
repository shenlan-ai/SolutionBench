package media

import (
	"context"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"sync"
)

type workspaceContextKey struct{}

type Workspace struct {
	root       string
	path       string
	cleanup    sync.Once
	cleanupErr error
}

func NewWorkspace(root, runID string) (*Workspace, error) {
	root = strings.TrimSpace(root)
	if root == "" {
		root = os.TempDir()
	}
	if err := os.MkdirAll(root, 0o700); err != nil {
		return nil, fmt.Errorf("create media root: %w", err)
	}
	prefix := "solutionbench-" + safeName(runID) + "-"
	path, err := os.MkdirTemp(root, prefix)
	if err != nil {
		return nil, fmt.Errorf("create run media workspace: %w", err)
	}
	return &Workspace{root: root, path: path}, nil
}

func (workspace *Workspace) Path(parts ...string) (string, error) {
	if workspace == nil || workspace.path == "" {
		return "", fmt.Errorf("media workspace is not initialized")
	}
	candidate := filepath.Join(append([]string{workspace.path}, parts...)...)
	relative, err := filepath.Rel(workspace.path, candidate)
	if err != nil {
		return "", fmt.Errorf("resolve media workspace path: %w", err)
	}
	if relative == ".." || strings.HasPrefix(relative, ".."+string(filepath.Separator)) {
		return "", fmt.Errorf("media workspace path escapes the run directory")
	}
	return candidate, nil
}

func (workspace *Workspace) Create(name string) (*os.File, error) {
	path, err := workspace.Path(name)
	if err != nil {
		return nil, err
	}
	if err := os.MkdirAll(filepath.Dir(path), 0o700); err != nil {
		return nil, fmt.Errorf("create media workspace directory: %w", err)
	}
	file, err := os.Create(path)
	if err != nil {
		return nil, fmt.Errorf("create media workspace file: %w", err)
	}
	return file, nil
}

func (workspace *Workspace) Cleanup() error {
	if workspace == nil {
		return nil
	}
	workspace.cleanup.Do(func() {
		if workspace.path == "" {
			return
		}
		workspace.cleanupErr = os.RemoveAll(workspace.path)
	})
	return workspace.cleanupErr
}

func WithWorkspace(ctx context.Context, workspace *Workspace) context.Context {
	return context.WithValue(ctx, workspaceContextKey{}, workspace)
}

func FromContext(ctx context.Context) (*Workspace, bool) {
	workspace, ok := ctx.Value(workspaceContextKey{}).(*Workspace)
	return workspace, ok && workspace != nil
}

func safeName(value string) string {
	value = strings.TrimSpace(value)
	if value == "" {
		return "run"
	}
	return strings.Map(func(character rune) rune {
		switch {
		case character >= 'a' && character <= 'z':
			return character
		case character >= 'A' && character <= 'Z':
			return character
		case character >= '0' && character <= '9':
			return character
		case character == '-', character == '_', character == '.':
			return character
		default:
			return '-'
		}
	}, value)
}
