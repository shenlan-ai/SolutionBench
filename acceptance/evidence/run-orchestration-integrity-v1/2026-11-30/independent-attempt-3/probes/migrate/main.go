package main

import (
	"fmt"
	"os"

	"github.com/shenlan-ai/SolutionBench/packages/core/migrations"
)

func main() {
	if len(os.Args) != 2 {
		fmt.Fprintln(os.Stderr, "usage: migrate <database-url>")
		os.Exit(2)
	}
	if err := migrations.Up(os.Args[1]); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	fmt.Println("migrations applied")
}
