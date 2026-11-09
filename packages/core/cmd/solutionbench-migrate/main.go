package main

import (
	"flag"
	"fmt"
	"os"

	"github.com/shenlan-ai/SolutionBench/packages/core/migrations"
)

func main() {
	status := flag.Bool("status", false, "print the current schema version without applying migrations")
	flag.Parse()

	databaseURL := os.Getenv("SOLUTIONBENCH_DATABASE_URL")
	if databaseURL == "" {
		fmt.Fprintln(os.Stderr, "SOLUTIONBENCH_DATABASE_URL is required")
		os.Exit(2)
	}
	if *status {
		version, dirty, err := migrations.Version(databaseURL)
		if err != nil {
			fmt.Fprintln(os.Stderr, err)
			os.Exit(1)
		}
		fmt.Printf("version=%d dirty=%t\n", version, dirty)
		return
	}
	if err := migrations.Up(databaseURL); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	fmt.Println("migrations applied")
}
