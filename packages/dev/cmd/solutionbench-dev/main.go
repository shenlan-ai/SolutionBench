package main

import (
	"os"

	"github.com/shenlan-ai/SolutionBench/packages/dev/internal/devcli"
)

func main() {
	os.Exit(devcli.Run(os.Args[1:], os.Stdout, os.Stderr))
}
