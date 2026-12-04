package devcli

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"time"
)

type toolSpec struct {
	name        string
	versionArgs []string
	windowsPath []string
	pathNames   []string
}

var toolSpecs = map[string]toolSpec{
	"go": {
		name:        "go",
		versionArgs: []string{"version"},
		windowsPath: []string{`D:\Devtools\go\bin\go.exe`},
		pathNames:   []string{"go"},
	},
	"gofmt": {
		name:        "gofmt",
		windowsPath: []string{`D:\Devtools\go\bin\gofmt.exe`},
		pathNames:   []string{"gofmt"},
	},
	"gcc": {
		name:        "gcc",
		versionArgs: []string{"--version"},
		windowsPath: []string{`D:\Devtools\mingw\mingw64\bin\gcc.exe`},
		pathNames:   []string{"gcc", "gcc.exe"},
	},
	"golangci-lint": {
		name:        "golangci-lint",
		versionArgs: []string{"version"},
		windowsPath: []string{`D:\Devtools\golangci-lint\golangci-lint.exe`},
		pathNames:   []string{"golangci-lint"},
	},
	"govulncheck": {
		name:        "govulncheck",
		versionArgs: []string{"-version"},
		windowsPath: []string{`D:\Devtools\govulncheck\govulncheck.exe`},
		pathNames:   []string{"govulncheck"},
	},
	"node": {
		name:        "node",
		versionArgs: []string{"--version"},
		windowsPath: []string{`D:\Devtools\node\node.exe`},
		pathNames:   []string{"node"},
	},
	"pnpm": {
		name:        "pnpm",
		versionArgs: []string{"--version"},
		windowsPath: []string{`D:\Devtools\pnpm\node_modules\pnpm\bin\pnpm.cjs`},
		pathNames:   []string{"pnpm", "pnpm.cmd"},
	},
	"python": {
		name:        "python",
		versionArgs: []string{"--version"},
		windowsPath: []string{`D:\Devtools\python\python.exe`},
		pathNames:   []string{"python", "python.exe"},
	},
	"uv": {
		name:        "uv",
		versionArgs: []string{"--version"},
		windowsPath: []string{`D:\Devtools\uv\uv.exe`},
		pathNames:   []string{"uv", "uv.exe"},
	},
	"openspec": {
		name:        "openspec",
		versionArgs: []string{"--version"},
		windowsPath: []string{`D:\Devtools\openspec\openspec.cmd`},
		pathNames:   []string{"openspec", "openspec.cmd"},
	},
	"git": {
		name:        "git",
		versionArgs: []string{"--version"},
		windowsPath: []string{`D:\Devtools\git\cmd\git.exe`, `D:\Devtools\git\bin\git.exe`},
		pathNames:   []string{"git", "git.exe"},
	},
	"docker": {
		name:        "docker",
		versionArgs: []string{"--version"},
		windowsPath: []string{`D:\DevTools\DockerCLI\docker.exe`},
		pathNames:   []string{"docker", "docker.exe"},
	},
}

func resolveTool(name string) (string, error) {
	spec, ok := toolSpecs[name]
	if !ok {
		return "", fmt.Errorf("unknown tool %q", name)
	}

	if runtime.GOOS == "windows" {
		for _, candidate := range spec.windowsPath {
			if info, err := os.Stat(candidate); err == nil && !info.IsDir() {
				return candidate, nil
			}
		}
	}

	for _, candidate := range spec.pathNames {
		if path, err := exec.LookPath(candidate); err == nil {
			return path, nil
		}
	}
	return "", fmt.Errorf("%s was not found in its canonical location or PATH", name)
}

func toolCommand(ctx context.Context, executable string, args ...string) (*exec.Cmd, error) {
	var command *exec.Cmd
	if runtime.GOOS == "windows" && strings.EqualFold(filepath.Ext(executable), ".cjs") {
		node, err := resolveTool("node")
		if err != nil {
			return nil, err
		}
		command = exec.CommandContext(ctx, node, append([]string{executable}, args...)...)
	} else {
		command = exec.CommandContext(ctx, executable, args...)
	}
	configureCommandCancellation(command)
	return command, nil
}

func configureCommandCancellation(command *exec.Cmd) {
	if runtime.GOOS != "windows" {
		return
	}
	command.Cancel = func() error {
		if command.Process == nil {
			return os.ErrProcessDone
		}
		process := command.Process
		//nolint:gosec // taskkill receives a fixed executable and the integer PID of the child process created above.
		killer := exec.Command("taskkill.exe", "/T", "/F", "/PID", strconv.Itoa(process.Pid))
		if err := killer.Run(); err == nil {
			return nil
		}
		return process.Kill()
	}
}

func commandOutput(ctx context.Context, executable string, args ...string) (string, error) {
	command, err := toolCommand(ctx, executable, args...)
	if err != nil {
		return "", err
	}
	var stdout bytes.Buffer
	var stderr bytes.Buffer
	command.Stdout = &stdout
	command.Stderr = &stderr
	if err := command.Run(); err != nil {
		message := strings.TrimSpace(stderr.String())
		if message == "" {
			message = strings.TrimSpace(stdout.String())
		}
		if message == "" {
			message = err.Error()
		}
		return "", errors.New(message)
	}
	return strings.TrimSpace(stdout.String() + "\n" + stderr.String()), nil
}

func runCommand(
	ctx context.Context,
	root string,
	stdout io.Writer,
	stderr io.Writer,
	executable string,
	args ...string,
) error {
	fmt.Fprintf(stdout, "+ %s %s\n", filepath.Base(executable), strings.Join(args, " "))
	command, err := toolCommand(ctx, executable, args...)
	if err != nil {
		return err
	}
	command.Dir = root
	command.Stdout = stdout
	command.Stderr = stderr
	command.Stdin = os.Stdin
	if err := command.Run(); err != nil {
		return fmt.Errorf("%s failed: %w", filepath.Base(executable), err)
	}
	return nil
}

func withTimeout(parent context.Context, duration time.Duration) (context.Context, context.CancelFunc) {
	return context.WithTimeout(parent, duration)
}
