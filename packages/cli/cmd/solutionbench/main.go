package main

import (
	"os"

	"github.com/shenlan-ai/SolutionBench/packages/cli/internal/cli"
)

var version = "dev"

func main() {
	_ = version
	os.Exit(cli.CLI{}.Run(os.Args[1:]))
}
