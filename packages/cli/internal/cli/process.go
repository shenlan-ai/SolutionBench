package cli

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"os"
	"strings"

	"gopkg.in/yaml.v3"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	sdk "github.com/shenlan-ai/SolutionBench/packages/sdk-go"
)

func (cli CLI) solutionTemplate(
	ctx context.Context,
	client *sdk.Client,
	args []string,
	asJSON bool,
) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench solution-template <list|show|apply|instantiate>")
	}
	switch args[0] {
	case "list":
		flags := flag.NewFlagSet("solution-template list", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		provider := flags.String("provider", "", "filter by http, openai-compatible, or python-code")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		items, err := client.ListSolutionTemplates(ctx, model.ProviderType(*provider))
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, items, asJSON)
		return nil
	case "show":
		flags := flag.NewFlagSet("solution-template show", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		version := flags.String("version", "", "template version")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 1 {
			return errors.New("usage: solutionbench solution-template show [--version VERSION] TEMPLATE_ID")
		}
		template, err := client.GetSolutionTemplate(ctx, flags.Arg(0), *version)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, template, asJSON)
		return nil
	case "apply":
		flags := flag.NewFlagSet("solution-template apply", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		filePath := flags.String("file", "", "template YAML or JSON file")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if *filePath == "" {
			return errors.New("usage: solutionbench solution-template apply --file FILE")
		}
		template, err := readSolutionTemplateFile(*filePath)
		if err != nil {
			return err
		}
		created, err := client.CreateSolutionTemplate(ctx, template)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, created, asJSON)
		return nil
	case "instantiate":
		flags := flag.NewFlagSet("solution-template instantiate", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		version := flags.String("version", "", "template version")
		taskID := flags.String("task-id", "", "Task ID")
		taskVersion := flags.String("task-version", "", "Task version")
		parametersJSON := flags.String("parameters", "{}", "JSON parameter object")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 1 || strings.TrimSpace(*taskID) == "" {
			return errors.New("usage: solutionbench solution-template instantiate --task-id TASK [--task-version VERSION] [--parameters JSON] TEMPLATE_ID")
		}
		parameters, err := parseJSONObject(*parametersJSON)
		if err != nil {
			return err
		}
		solution, err := client.InstantiateSolution(ctx, flags.Arg(0), *version, *taskID, *taskVersion, parameters)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, solution, asJSON)
		return nil
	default:
		return errors.New("usage: solutionbench solution-template <list|show|apply|instantiate>")
	}
}

func readSolutionTemplateFile(path string) (model.SolutionTemplate, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return model.SolutionTemplate{}, err
	}
	var raw map[string]any
	if err := yaml.Unmarshal(data, &raw); err != nil {
		return model.SolutionTemplate{}, fmt.Errorf("parse %s: %w", path, err)
	}
	if _, exists := raw["kind"]; exists {
		return model.SolutionTemplate{}, errors.New(
			"SolutionTemplate top-level kind has been removed; use manifest.provider",
		)
	}
	var template model.SolutionTemplate
	if err := yaml.Unmarshal(data, &template); err != nil {
		return model.SolutionTemplate{}, fmt.Errorf("parse %s: %w", path, err)
	}
	return template, nil
}

func (cli CLI) evaluationTemplate(
	ctx context.Context,
	client *sdk.Client,
	args []string,
	asJSON bool,
) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench evaluation-template <list|show|apply>")
	}
	switch args[0] {
	case "list":
		flags := flag.NewFlagSet("evaluation-template list", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		methodKind := flags.String("method-kind", "", "filter by evaluation method kind")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		items, err := client.ListEvaluationTemplates(ctx, model.EvaluationMethodKind(*methodKind))
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, items, asJSON)
		return nil
	case "show":
		flags := flag.NewFlagSet("evaluation-template show", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		version := flags.String("version", "", "template version")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 1 {
			return errors.New("usage: solutionbench evaluation-template show [--version VERSION] TEMPLATE_ID")
		}
		template, err := client.GetEvaluationTemplate(ctx, flags.Arg(0), *version)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, template, asJSON)
		return nil
	case "apply":
		flags := flag.NewFlagSet("evaluation-template apply", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		filePath := flags.String("file", "", "template YAML or JSON file")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if *filePath == "" {
			return errors.New("usage: solutionbench evaluation-template apply --file FILE")
		}
		var template model.EvaluationTemplate
		if err := readYAMLFile(*filePath, &template); err != nil {
			return err
		}
		created, err := client.CreateEvaluationTemplate(ctx, template)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, created, asJSON)
		return nil
	default:
		return errors.New("usage: solutionbench evaluation-template <list|show|apply>")
	}
}

func parseJSONObject(value string) (map[string]any, error) {
	trimmed := strings.TrimSpace(value)
	if trimmed == "" {
		return map[string]any{}, nil
	}
	var result map[string]any
	if err := json.Unmarshal([]byte(trimmed), &result); err != nil {
		return nil, fmt.Errorf("parse parameters: %w", err)
	}
	return result, nil
}
