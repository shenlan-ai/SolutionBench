package secrets

import (
	"context"
	"os"
	"path/filepath"
	"testing"
)

func TestResolverReadsEnvironmentAndRestrictedFile(t *testing.T) {
	t.Setenv("SOLUTIONBENCH_TEST_SECRET", "super-secret")
	resolver := Resolver{AllowedFileRoot: t.TempDir()}
	value, err := resolver.Resolve(context.Background(), "secret://env/SOLUTIONBENCH_TEST_SECRET")
	if err != nil || value != "super-secret" {
		t.Fatalf("Resolve(env) = %q, %v", value, err)
	}

	path := filepath.Join(resolver.AllowedFileRoot, "token.txt")
	if err := os.WriteFile(path, []byte("file-secret\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	value, err = resolver.Resolve(context.Background(), "secret://file/"+filepath.ToSlash(path))
	if err != nil || value != "file-secret" {
		t.Fatalf("Resolve(file) = %q, %v", value, err)
	}
}

func TestResolverRejectsFileOutsideRoot(t *testing.T) {
	t.Parallel()

	resolver := Resolver{AllowedFileRoot: t.TempDir()}
	outside := filepath.Join(t.TempDir(), "secret.txt")
	if err := os.WriteFile(outside, []byte("outside"), 0o600); err != nil {
		t.Fatal(err)
	}
	if _, err := resolver.Resolve(context.Background(), "secret://file/"+filepath.ToSlash(outside)); err == nil {
		t.Fatal("Resolve() accepted a file outside the allowed root")
	}
}
