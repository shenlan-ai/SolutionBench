package cli

import (
	"context"
	"errors"
	"flag"
	"net/url"
	"strconv"

	sdk "github.com/shenlan-ai/SolutionBench/packages/sdk-go"
)

func (cli CLI) audit(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	if len(args) != 1 || args[0] != "list" {
		return errors.New("usage: solutionbench audit list [--resource-type TYPE] [--resource-id ID]")
	}
	flags := flag.NewFlagSet("audit list", flag.ContinueOnError)
	resourceType := flags.String("resource-type", "", "resource type")
	resourceID := flags.String("resource-id", "", "resource id")
	correlationID := flags.String("correlation-id", "", "correlation id")
	limit := flags.Int("limit", 50, "maximum events")
	if err := flags.Parse(args[1:]); err != nil {
		return err
	}
	query := url.Values{}
	if *resourceType != "" {
		query.Set("resource_type", *resourceType)
	}
	if *resourceID != "" {
		query.Set("resource_id", *resourceID)
	}
	if *correlationID != "" {
		query.Set("correlation_id", *correlationID)
	}
	query.Set("limit", strconv.Itoa(*limit))
	events, err := client.ListAuditEvents(ctx, query)
	if err != nil {
		return err
	}
	writeOutput(cli.Stdout, map[string]any{"items": events}, asJSON)
	return nil
}

func (cli CLI) maintenance(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	if len(args) == 0 || args[0] != "cleanup" {
		return errors.New("usage: solutionbench maintenance cleanup [--apply] [--limit N]")
	}
	flags := flag.NewFlagSet("maintenance cleanup", flag.ContinueOnError)
	apply := flags.Bool("apply", false, "apply deletion instead of dry run")
	limit := flags.Int("limit", 100, "maximum objects")
	if err := flags.Parse(args[1:]); err != nil {
		return err
	}
	result, err := client.CleanupRetention(ctx, map[string]any{"dry_run": !*apply, "limit": *limit})
	if err != nil {
		return err
	}
	writeOutput(cli.Stdout, result, asJSON)
	return nil
}
