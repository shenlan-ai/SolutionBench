package secrets

import (
	"context"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

type Resolver struct {
	AllowedFileRoot string
}

func (resolver Resolver) Resolve(ctx context.Context, reference string) (string, error) {
	if err := ctx.Err(); err != nil {
		return "", err
	}
	if !strings.HasPrefix(reference, "secret://") {
		return "", errors.New("secret reference must start with secret://")
	}
	trimmed := strings.TrimPrefix(reference, "secret://")
	parts := strings.SplitN(trimmed, "/", 2)
	if len(parts) != 2 || parts[1] == "" {
		return "", fmt.Errorf("invalid secret reference %q", reference)
	}
	switch parts[0] {
	case "env":
		value, ok := os.LookupEnv(parts[1])
		if !ok || value == "" {
			return "", fmt.Errorf("environment secret %q is not set", parts[1])
		}
		return value, nil
	case "file":
		root := resolver.AllowedFileRoot
		if root == "" {
			root = os.TempDir()
		}
		rootPath, err := filepath.Abs(root)
		if err != nil {
			return "", fmt.Errorf("resolve secret root: %w", err)
		}
		secretPath, err := filepath.Abs(filepath.Clean(parts[1]))
		if err != nil {
			return "", fmt.Errorf("resolve secret file: %w", err)
		}
		relative, err := filepath.Rel(rootPath, secretPath)
		if err != nil || strings.HasPrefix(relative, "..") || filepath.IsAbs(relative) {
			return "", errors.New("secret file is outside the allowed root")
		}
		data, err := os.ReadFile(secretPath)
		if err != nil {
			return "", fmt.Errorf("read secret file: %w", err)
		}
		return strings.TrimSpace(string(data)), nil
	default:
		return "", fmt.Errorf("unsupported secret provider %q", parts[0])
	}
}
