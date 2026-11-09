package cli

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"

	"gopkg.in/yaml.v3"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/stagekits"
	"github.com/shenlan-ai/SolutionBench/packages/core/statistics"
	"github.com/shenlan-ai/SolutionBench/packages/core/templates"
	sdk "github.com/shenlan-ai/SolutionBench/packages/sdk-go"
)

type CLI struct {
	Stdout io.Writer
	Stderr io.Writer
}

func (cli CLI) Run(args []string) int {
	if cli.Stdout == nil {
		cli.Stdout = os.Stdout
	}
	if cli.Stderr == nil {
		cli.Stderr = os.Stderr
	}
	if len(args) == 0 {
		cli.usage()
		return 2
	}
	global := flag.NewFlagSet("solutionbench", flag.ContinueOnError)
	global.SetOutput(cli.Stderr)
	apiURL := global.String("api-url", "", "Platform API base URL")
	clientType := global.String("client-type", "", "client type sent to the Platform API")
	apiToken := global.String("api-token", "", "optional bearer token; environment is preferred")
	configPath := global.String("config", "", "path to .solutionbench.yaml")
	jsonOutput := global.Bool("json", false, "emit machine-readable JSON")
	if err := global.Parse(args); err != nil {
		return 2
	}
	remaining := global.Args()
	if len(remaining) == 0 {
		cli.usage()
		return 2
	}

	config, err := LoadConfig(*configPath, Config{APIURL: *apiURL, ClientType: *clientType, APIToken: *apiToken})
	if err != nil {
		fmt.Fprintln(cli.Stderr, err)
		return 2
	}
	client := sdk.New(config.APIURL)
	client.ClientType = config.ClientType
	client.APIToken = config.APIToken
	client.CorrelationID = "cli_" + time.Now().UTC().Format("20060102T150405.000000000")
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Minute)
	defer cancel()

	var commandErr error
	switch remaining[0] {
	case "health":
		var result map[string]any
		result, commandErr = client.Health(ctx)
		if commandErr == nil {
			writeOutput(cli.Stdout, result, *jsonOutput)
		}
	case "task":
		commandErr = cli.task(ctx, client, remaining[1:], *jsonOutput)
	case "dataset":
		commandErr = cli.dataset(ctx, client, remaining[1:], config.DefaultTask, *jsonOutput)
	case "solution":
		commandErr = cli.solution(ctx, client, remaining[1:], *jsonOutput)
	case "solution-template":
		commandErr = cli.solutionTemplate(ctx, client, remaining[1:], *jsonOutput)
	case "evaluation-template":
		commandErr = cli.evaluationTemplate(ctx, client, remaining[1:], *jsonOutput)
	case "provider":
		commandErr = errors.New("provider is no longer a public resource; use solution-template instead")
	case "run":
		commandErr = cli.run(ctx, client, remaining[1:], *jsonOutput)
	case "results":
		commandErr = cli.results(ctx, client, remaining[1:], *jsonOutput)
	case "report":
		commandErr = cli.report(ctx, client, remaining[1:], *jsonOutput)
	case "review":
		commandErr = errors.New("review workflows are part of a result; use solutionbench results review")
	case "template":
		commandErr = errors.New("generic templates were replaced by solution-template and evaluation-template")
	case "stage-kit":
		commandErr = errors.New("stage-kit was replaced by solution-template, evaluation-template, and example projects")
	case "config":
		commandErr = cli.config(config, remaining[1:], *configPath, *apiURL, *clientType)
	case "project":
		commandErr = cli.project(ctx, client, remaining[1:], *jsonOutput)
	case "audit":
		commandErr = cli.audit(ctx, client, remaining[1:], *jsonOutput)
	case "maintenance":
		commandErr = cli.maintenance(ctx, client, remaining[1:], *jsonOutput)
	case "plan":
		commandErr = cli.plan(ctx, client, remaining[1:], *jsonOutput)
	case "rubric":
		commandErr = errors.New("rubric is now configured inside an evaluation-template with method_kind=llm-judge")
	case "judge":
		commandErr = cli.judge(ctx, client, remaining[1:], *jsonOutput)
	case "decision":
		commandErr = cli.decision(ctx, client, remaining[1:], *jsonOutput)
	case "regression":
		commandErr = cli.regression(ctx, client, remaining[1:], *jsonOutput)
	case "diagnostics":
		var result map[string]any
		result, commandErr = client.Diagnostics(ctx)
		if commandErr == nil {
			writeOutput(cli.Stdout, result, *jsonOutput)
		}
	default:
		cli.usage()
		return 2
	}
	if commandErr != nil {
		fmt.Fprintln(cli.Stderr, commandErr)
		return 1
	}
	return 0
}

func (cli CLI) usage() {
	fmt.Fprintln(cli.Stderr, "usage: solutionbench [--api-url URL] [--json] <health|task|dataset|solution|solution-template|evaluation-template|run|results|report|config|project|audit|maintenance|plan|judge|decision|regression|diagnostics>")
}

//nolint:unused
func (cli CLI) template(
	ctx context.Context,
	client *sdk.Client,
	args []string,
	asJSON bool,
) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench template <list|show|upload|export|instantiate>")
	}
	switch args[0] {
	case "list":
		flags := flag.NewFlagSet("template list", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		remote := flags.Bool("remote", false, "include templates stored in the local backend")
		source := flags.String("source", "", "filter remote templates by source")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if *remote {
			items, err := client.ListProjectTemplates(ctx, *source)
			if err != nil {
				return err
			}
			writeOutput(cli.Stdout, items, asJSON)
			return nil
		}
		items := make([]map[string]any, 0, len(templates.List())+len(stagekits.List()))
		for _, item := range templates.List() {
			items = append(items, map[string]any{
				"kind":        "media-template",
				"name":        item.Name,
				"description": item.Description,
			})
		}
		for _, item := range stagekits.List() {
			items = append(items, map[string]any{
				"kind":        "stage-kit",
				"name":        item.ID,
				"version":     item.Version,
				"description": item.Description,
				"parameters":  item.Parameters,
			})
		}
		writeOutput(cli.Stdout, items, asJSON)
		return nil
	case "show":
		flags := flag.NewFlagSet("template show", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		remote := flags.Bool("remote", false, "read the template from the local backend")
		version := flags.String("version", "", "template version")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 1 {
			return errors.New("usage: solutionbench template show [--remote] [--version VERSION] NAME")
		}
		name := flags.Arg(0)
		if *remote {
			projectTemplate, err := client.GetProjectTemplate(ctx, name, *version)
			if err != nil {
				return err
			}
			writeOutput(cli.Stdout, projectTemplate, asJSON)
			return nil
		}
		if kit, err := stagekits.Get(name); err == nil {
			writeOutput(cli.Stdout, kit, asJSON)
			return nil
		}
		value, err := templates.Get(name)
		if err != nil {
			return err
		}
		if asJSON {
			writeOutput(cli.Stdout, value, true)
			return nil
		}
		names := make([]string, 0, len(value.Files))
		for name := range value.Files {
			names = append(names, name)
		}
		sort.Strings(names)
		for _, name := range names {
			fmt.Fprintf(cli.Stdout, "===== %s =====\n%s\n", name, value.Files[name])
		}
		return nil
	case "upload":
		flags := flag.NewFlagSet("template upload", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 1 {
			return errors.New("usage: solutionbench template upload DIRECTORY")
		}
		template, err := readProjectTemplateDirectory(flags.Arg(0))
		if err != nil {
			return err
		}
		created, err := client.CreateProjectTemplate(ctx, template)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, created, asJSON)
		return nil
	case "export":
		flags := flag.NewFlagSet("template export", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		version := flags.String("version", "", "template version")
		outputDirectory := flags.String("output", "", "output directory")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 1 || *outputDirectory == "" {
			return errors.New("usage: solutionbench template export --output DIR [--version VERSION] TEMPLATE_ID")
		}
		template, err := client.GetProjectTemplate(ctx, flags.Arg(0), *version)
		if err != nil {
			return err
		}
		if err := writeProjectTemplateDirectory(*outputDirectory, template); err != nil {
			return err
		}
		writeOutput(cli.Stdout, map[string]any{
			"template_id": template.ID,
			"version":     template.Version,
			"output":      *outputDirectory,
		}, asJSON)
		return nil
	case "instantiate":
		flags := flag.NewFlagSet("template instantiate", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		version := flags.String("version", "", "template version")
		parametersJSON := flags.String("parameters", "{}", "JSON object of template parameters")
		outputDirectory := flags.String("output", "", "output directory")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 1 {
			return errors.New("usage: solutionbench template instantiate [--output DIR] [--version VERSION] TEMPLATE_ID")
		}
		parameters := map[string]any{}
		if err := json.Unmarshal([]byte(*parametersJSON), &parameters); err != nil {
			return fmt.Errorf("parse --parameters JSON: %w", err)
		}
		result, err := client.InstantiateProjectTemplate(ctx, flags.Arg(0), *version, parameters)
		if err != nil {
			return err
		}
		if *outputDirectory == "" {
			writeOutput(cli.Stdout, result, asJSON)
			return nil
		}
		if err := writeTemplateFiles(*outputDirectory, result.Files); err != nil {
			return err
		}
		writeOutput(cli.Stdout, map[string]any{
			"template_id":    result.Template.ID,
			"version":        result.Template.Version,
			"parameter_hash": result.ParameterHash,
			"output":         *outputDirectory,
		}, asJSON)
		return nil
	default:
		return fmt.Errorf("unknown template command %q", args[0])
	}
}

//nolint:unused
func readProjectTemplateDirectory(directory string) (model.ProjectTemplate, error) {
	var (
		manifest model.ProjectTemplate
		files    = map[string]string{}
	)
	err := filepath.WalkDir(directory, func(path string, entry os.DirEntry, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		if entry.IsDir() {
			return nil
		}
		if entry.Type()&os.ModeSymlink != 0 {
			return fmt.Errorf("template file %q must not be a symlink", path)
		}
		relative, err := filepath.Rel(directory, path)
		if err != nil {
			return err
		}
		relative = filepath.ToSlash(relative)
		data, err := os.ReadFile(path)
		if err != nil {
			return err
		}
		if relative == "template.yaml" || relative == "template.yml" || relative == "template.json" {
			if err := yaml.Unmarshal(data, &manifest); err != nil {
				return fmt.Errorf("parse %s: %w", relative, err)
			}
			return nil
		}
		files[relative] = string(data)
		return nil
	})
	if err != nil {
		return model.ProjectTemplate{}, err
	}
	if manifest.ID == "" {
		return model.ProjectTemplate{}, errors.New("template.yaml or template.json metadata file is required")
	}
	manifest.Files = files
	manifest.Source = model.TemplateSourceUser
	return manifest, nil
}

//nolint:unused
func writeProjectTemplateDirectory(directory string, template model.ProjectTemplate) error {
	manifest := map[string]any{
		"id":          template.ID,
		"version":     template.Version,
		"name":        template.Name,
		"description": template.Description,
		"category":    template.Category,
		"tags":        template.Tags,
		"parameters":  template.Parameters,
	}
	if err := os.MkdirAll(directory, 0o755); err != nil {
		return err
	}
	if err := writeYAML(filepath.Join(directory, "template.yaml"), manifest); err != nil {
		return err
	}
	return writeTemplateFiles(directory, template.Files)
}

//nolint:unused
func writeTemplateFiles(directory string, files map[string]string) error {
	for name, content := range files {
		target := filepath.Join(directory, filepath.FromSlash(name))
		if err := os.MkdirAll(filepath.Dir(target), 0o755); err != nil {
			return err
		}
		if err := writeAtomic(target, []byte(content)); err != nil {
			return err
		}
	}
	return nil
}

//nolint:unused
func (cli CLI) stageKit(args []string, asJSON bool) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench stage-kit <list|show|instantiate>")
	}
	switch args[0] {
	case "list":
		if len(args) != 1 {
			return errors.New("usage: solutionbench stage-kit list")
		}
		writeOutput(cli.Stdout, stagekits.List(), asJSON)
		return nil
	case "show":
		if len(args) != 2 {
			return errors.New("usage: solutionbench stage-kit show KIT_ID")
		}
		kit, err := stagekits.Get(args[1])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, kit, asJSON)
		return nil
	case "instantiate":
		flags := flag.NewFlagSet("stage-kit instantiate", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		taskID := flags.String("task-id", "", "Task identifier")
		taskName := flags.String("task-name", "", "Task name")
		taskVersion := flags.String("task-version", "1", "Task version")
		datasetVersion := flags.String("dataset-version", "", "DatasetVersion identifier")
		solutions := flags.String("solutions", "", "comma-separated candidate Solution identifiers")
		parametersJSON := flags.String("parameters", "{}", "JSON object of Stage Kit parameters")
		outputDirectory := flags.String("output", "", "directory for generated task.json, rubric.json, and plan.json")
		instantiatedAt := flags.String("at", "", "optional RFC3339 instantiation time")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 1 {
			return errors.New("usage: solutionbench stage-kit instantiate [flags] KIT_ID")
		}
		parameters := map[string]any{}
		if err := json.Unmarshal([]byte(*parametersJSON), &parameters); err != nil {
			return fmt.Errorf("parse --parameters JSON: %w", err)
		}
		request := stagekits.InstantiateRequest{
			TaskID:               *taskID,
			TaskName:             *taskName,
			TaskVersion:          *taskVersion,
			DatasetVersionID:     *datasetVersion,
			CandidateSolutionIDs: splitCSV(*solutions),
			Parameters:           parameters,
		}
		if *instantiatedAt != "" {
			parsed, err := time.Parse(time.RFC3339, *instantiatedAt)
			if err != nil {
				return fmt.Errorf("parse --at: %w", err)
			}
			request.InstantiatedAt = parsed
		}
		result, err := stagekits.Instantiate(flags.Arg(0), request)
		if err != nil {
			return err
		}
		if *outputDirectory == "" {
			writeOutput(cli.Stdout, result, asJSON)
			return nil
		}
		if err := os.MkdirAll(*outputDirectory, 0o755); err != nil {
			return err
		}
		for name, content := range result.GeneratedFiles {
			if err := writeAtomic(filepath.Join(*outputDirectory, name), []byte(content)); err != nil {
				return err
			}
		}
		writeOutput(cli.Stdout, map[string]any{
			"kit_id":         result.Kit.ID,
			"kit_version":    result.Kit.Version,
			"parameter_hash": result.ParameterHash,
			"output":         *outputDirectory,
		}, asJSON)
		return nil
	default:
		return fmt.Errorf("unknown stage-kit command %q", args[0])
	}
}

func (cli CLI) task(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench task <create|apply>")
	}
	switch args[0] {
	case "create":
		flags := flag.NewFlagSet("task create", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		id := flags.String("id", "text-classification", "task identifier")
		name := flags.String("name", "文本分类", "task name")
		version := flags.String("version", "1", "task version")
		labelsValue := flags.String("labels", "positive,negative", "comma-separated labels")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		labels := splitCSV(*labelsValue)
		task, err := client.CreateTask(ctx, map[string]any{
			"id":        *id,
			"name":      *name,
			"version":   *version,
			"task_kind": model.TaskKindTextClassification,
			"labels":    labels,
			"input_schema": map[string]any{
				"type":       "object",
				"required":   []string{"text"},
				"properties": map[string]any{"text": map[string]any{"type": "string"}},
			},
			"output_schema": map[string]any{
				"type":       "object",
				"required":   []string{"label"},
				"properties": map[string]any{"label": map[string]any{"type": "string", "enum": labels}},
			},
		})
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, task, asJSON)
		return nil
	case "apply":
		flags := flag.NewFlagSet("task apply", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		filePath := flags.String("file", "", "YAML or JSON task definition")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if *filePath == "" {
			return errors.New("--file is required")
		}
		data, err := os.ReadFile(*filePath)
		if err != nil {
			return err
		}
		var manifest struct {
			APIVersion      string              `json:"api_version" yaml:"api_version"`
			Kind            string              `json:"kind" yaml:"kind"`
			ID              string              `json:"id" yaml:"id"`
			Name            string              `json:"name" yaml:"name"`
			Version         string              `json:"version" yaml:"version"`
			TaskKind        model.TaskKind      `json:"task_kind" yaml:"task_kind"`
			Labels          []string            `json:"labels" yaml:"labels"`
			InputSchema     map[string]any      `json:"input_schema" yaml:"input_schema"`
			OutputSchema    map[string]any      `json:"output_schema" yaml:"output_schema"`
			ReferenceSchema map[string]any      `json:"reference_schema" yaml:"reference_schema"`
			AssetSchema     map[string]any      `json:"asset_schema" yaml:"asset_schema"`
			MetricConfig    *model.MetricConfig `json:"metric_config" yaml:"metric_config"`
		}
		decoder := yaml.NewDecoder(strings.NewReader(string(data)))
		decoder.KnownFields(true)
		if err := decoder.Decode(&manifest); err != nil {
			return fmt.Errorf("parse task definition: %w", err)
		}
		labels := manifest.Labels
		if labels == nil {
			labels = []string{}
		}
		request := map[string]any{
			"id":            manifest.ID,
			"name":          manifest.Name,
			"version":       manifest.Version,
			"task_kind":     manifest.TaskKind,
			"labels":        labels,
			"input_schema":  manifest.InputSchema,
			"output_schema": manifest.OutputSchema,
		}
		if manifest.ReferenceSchema != nil {
			request["reference_schema"] = manifest.ReferenceSchema
		}
		if manifest.AssetSchema != nil {
			request["asset_schema"] = manifest.AssetSchema
		}
		if manifest.MetricConfig != nil {
			request["metric_config"] = manifest.MetricConfig
		}
		task, err := client.CreateTask(ctx, request)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, task, asJSON)
		return nil
	default:
		return fmt.Errorf("unknown task command %q", args[0])
	}
}

func (cli CLI) dataset(
	ctx context.Context,
	client *sdk.Client,
	args []string,
	defaultTask string,
	asJSON bool,
) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench dataset <create|import|diff|quality>")
	}
	switch args[0] {
	case "create":
		flags := flag.NewFlagSet("dataset create", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		name := flags.String("name", "", "dataset name")
		description := flags.String("description", "", "dataset description")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if *name == "" {
			return errors.New("--name is required")
		}
		dataset, err := client.CreateDataset(ctx, map[string]any{"name": *name, "description": *description})
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, dataset, asJSON)
		return nil
	case "import":
		flags := flag.NewFlagSet("dataset import", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		datasetID := flags.String("dataset", "", "dataset identifier")
		datasetName := flags.String("dataset-name", "", "create a dataset with this name when --dataset is absent")
		formatValue := flags.String("format", "", "csv, jsonl, json, parquet, coco, label-studio, srt, or vtt")
		idField := flags.String("id-field", "", "stable case identifier field")
		labelField := flags.String("label-field", "", "reference label field")
		referenceFields := flags.String("reference-fields", "", "comma-separated canonical reference fields")
		sensitiveFields := flags.String("sensitive-fields", "", "comma-separated fields to redact")
		retentionDays := flags.Int("retention-days", 0, "media retention duration in days")
		yes := flags.Bool("yes", false, "confirm the inferred schema automatically")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 1 {
			return errors.New("dataset import requires exactly one file path")
		}
		filePath := flags.Arg(0)
		format := strings.ToLower(strings.TrimSpace(*formatValue))
		if format == "" {
			format = strings.TrimPrefix(strings.ToLower(filepath.Ext(filePath)), ".")
		}
		if *datasetID == "" {
			if *datasetName == "" {
				*datasetName = strings.TrimSuffix(filepath.Base(filePath), filepath.Ext(filePath))
			}
			dataset, err := client.CreateDataset(ctx, map[string]any{"name": *datasetName})
			if err != nil {
				return err
			}
			*datasetID = dataset.ID
		}
		file, err := os.Open(filePath)
		if err != nil {
			return err
		}
		defer file.Close()
		session, err := client.ImportDataset(ctx, *datasetID, sdk.ImportRequest{
			Format:          format,
			IDField:         *idField,
			LabelField:      *labelField,
			ReferenceFields: splitCSV(*referenceFields),
			SensitiveFields: splitCSV(*sensitiveFields),
			RetentionDays:   *retentionDays,
			Filename:        filepath.Base(filePath),
			Reader:          file,
		})
		if err != nil {
			return err
		}
		if !*yes {
			writeOutput(cli.Stdout, session, asJSON)
			return nil
		}
		version, err := client.ConfirmImport(ctx, session.ID, map[string]any{
			"id_field":         session.Schema.IDField,
			"label_field":      session.Schema.LabelField,
			"reference_fields": session.Schema.ReferenceFields,
			"sensitive_fields": session.Schema.SensitiveFields,
			"retention_days":   session.Schema.RetentionDays,
			"fields":           session.Schema.Fields,
			"slice_candidates": session.Schema.SliceCandidates,
		})
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, version, asJSON)
		_ = defaultTask
		return nil
	case "diff":
		flags := flag.NewFlagSet("dataset diff", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		versionID := flags.String("version", "", "baseline DatasetVersion")
		against := flags.String("against", "", "candidate DatasetVersion")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if *versionID == "" || *against == "" {
			return errors.New("--version and --against are required")
		}
		result, err := client.DatasetVersionDiff(ctx, *versionID, *against)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, result, asJSON)
		return nil
	case "quality":
		flags := flag.NewFlagSet("dataset quality", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		versionID := flags.String("version", "", "DatasetVersion")
		trainingVersion := flags.String("training-version", "", "optional training DatasetVersion")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if *versionID == "" {
			return errors.New("--version is required")
		}
		result, err := client.DatasetVersionQuality(ctx, *versionID, *trainingVersion)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, result, asJSON)
		return nil
	default:
		return fmt.Errorf("unknown dataset command %q", args[0])
	}
}

func (cli CLI) solution(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench solution <instantiate|validate>")
	}
	switch args[0] {
	case "apply":
		return errors.New("solution apply with a raw manifest was removed; use solution instantiate or solution-template instantiate")
	case "instantiate":
		flags := flag.NewFlagSet("solution instantiate", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		templateID := flags.String("template", "", "SolutionTemplate ID")
		templateVersion := flags.String("template-version", "", "SolutionTemplate version")
		taskID := flags.String("task-id", "", "Task ID")
		taskVersion := flags.String("task-version", "", "Task version")
		parametersJSON := flags.String("parameters", "{}", "JSON parameter object")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if strings.TrimSpace(*templateID) == "" || strings.TrimSpace(*taskID) == "" {
			return errors.New("usage: solutionbench solution instantiate --template TEMPLATE --task-id TASK [--task-version VERSION] [--parameters JSON]")
		}
		parameters, err := parseJSONObject(*parametersJSON)
		if err != nil {
			return err
		}
		solution, err := client.InstantiateSolution(
			ctx,
			*templateID,
			*templateVersion,
			*taskID,
			*taskVersion,
			parameters,
		)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, solution, asJSON)
		return nil
	case "validate":
		if len(args) != 2 {
			return errors.New("usage: solutionbench solution validate SOLUTION_ID")
		}
		result, err := client.ValidateSolution(ctx, args[1])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, result, asJSON)
		return nil
	default:
		return fmt.Errorf("unknown solution command %q", args[0])
	}
}

func (cli CLI) run(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench run <start|view|cancel>")
	}
	switch args[0] {
	case "start":
		flags := flag.NewFlagSet("run start", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		taskID := flags.String("task", "text-classification", "task identifier")
		versionID := flags.String("dataset-version", "", "dataset version identifier")
		solutionID := flags.String("solution", "", "solution identifier")
		baseline := flags.Bool("baseline", false, "mark as baseline")
		wait := flags.Bool("wait", false, "stream events until completion")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if *versionID == "" || *solutionID == "" {
			return errors.New("--dataset-version and --solution are required")
		}
		run, err := client.CreateRun(ctx, map[string]any{
			"task_id":            *taskID,
			"dataset_version_id": *versionID,
			"solution_id":        *solutionID,
			"baseline":           *baseline,
		}, "")
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, run, asJSON)
		if *wait {
			return streamUntilComplete(ctx, cli.Stdout, client, run.ID)
		}
		return nil
	case "view":
		if len(args) != 2 {
			return errors.New("usage: solutionbench run view RUN_ID")
		}
		run, err := client.GetRun(ctx, args[1])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, run, asJSON)
		return nil
	case "cancel":
		if len(args) != 2 {
			return errors.New("usage: solutionbench run cancel RUN_ID")
		}
		run, err := client.CancelRun(ctx, args[1])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, run, asJSON)
		return nil
	default:
		return fmt.Errorf("unknown run command %q", args[0])
	}
}

func (cli CLI) results(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	if len(args) > 0 && args[0] == "review" {
		return cli.review(ctx, client, args[1:], asJSON)
	}
	if len(args) != 1 {
		return errors.New("usage: solutionbench results <RUN_ID|review ...>")
	}
	run, err := client.GetRun(ctx, args[0])
	if err != nil {
		return err
	}
	if asJSON {
		sdkMetrics, metricErr := client.ListRunMetrics(ctx, args[0])
		if metricErr != nil {
			return metricErr
		}
		writeOutput(cli.Stdout, map[string]any{"run": run, "metrics": sdkMetrics}, true)
		return nil
	}
	writeOutput(cli.Stdout, run, false)
	metricResults, err := client.ListRunMetrics(ctx, args[0])
	if err != nil {
		return err
	}
	for _, metric := range metricResults {
		if metric.Scope == "aggregate" {
			fmt.Fprintf(cli.Stdout, "%s: %.6f (%d)\n", metric.MetricName, metric.Value, metric.SampleCount)
		}
	}
	return nil
}

func (cli CLI) report(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench report <run|gate>")
	}
	if args[0] == "gate" {
		return cli.reportGate(ctx, client, args[1:], asJSON)
	}
	if args[0] != "run" {
		return errors.New("usage: solutionbench report <run|gate>")
	}
	flags := flag.NewFlagSet("report run", flag.ContinueOnError)
	flags.SetOutput(cli.Stderr)
	format := flags.String("format", "json", "report format: json, html, or csv")
	outputPath := flags.String("output", "", "output file; stdout when omitted")
	if err := flags.Parse(args[1:]); err != nil {
		return err
	}
	if flags.NArg() != 1 {
		return errors.New("report run requires exactly one RUN_ID")
	}
	data, _, err := client.GetRunReportBytes(ctx, flags.Arg(0), *format)
	if err != nil {
		return err
	}
	if *outputPath == "" {
		_, err = cli.Stdout.Write(data)
		if err == nil && len(data) > 0 && data[len(data)-1] != '\n' {
			_, err = fmt.Fprintln(cli.Stdout)
		}
		return err
	}
	if err := writeAtomic(*outputPath, data); err != nil {
		return err
	}
	if asJSON {
		writeOutput(cli.Stdout, map[string]any{"path": *outputPath, "format": *format, "bytes": len(data)}, true)
		return nil
	}
	fmt.Fprintf(cli.Stdout, "report: %s (%s, %d bytes)\n", *outputPath, *format, len(data))
	return nil
}

func (cli CLI) reportGate(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	flags := flag.NewFlagSet("report gate", flag.ContinueOnError)
	flags.SetOutput(cli.Stderr)
	baseline := flags.String("baseline", "", "baseline Run identifier")
	candidate := flags.String("candidate", "", "candidate Run identifier")
	rulesPath := flags.String("rules", "", "YAML or JSON gate rules file")
	if err := flags.Parse(args); err != nil {
		return err
	}
	if *baseline == "" || *candidate == "" || *rulesPath == "" {
		return errors.New("--baseline, --candidate, and --rules are required")
	}
	data, err := os.ReadFile(*rulesPath)
	if err != nil {
		return err
	}
	var rulesFile struct {
		Rules []statistics.GateRule `json:"rules" yaml:"rules"`
	}
	if err := yaml.Unmarshal(data, &rulesFile); err != nil {
		return fmt.Errorf("parse gate rules: %w", err)
	}
	result, err := client.EvaluationGate(ctx, map[string]any{
		"baseline_run_id":  *baseline,
		"candidate_run_id": *candidate,
		"rules":            rulesFile.Rules,
	})
	if err != nil {
		return err
	}
	writeOutput(cli.Stdout, result, asJSON)
	if passed, ok := result["passed"].(bool); ok && !passed {
		return errors.New("gate failed")
	}
	return nil
}

func (cli CLI) review(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench results review <list|show|items|submit|adjudicate|complete|publish>")
	}
	switch args[0] {
	case "list":
		if len(args) != 2 {
			return errors.New("usage: solutionbench results review list RUN_ID")
		}
		sessions, err := client.ListReviews(ctx, args[1])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, sessions, asJSON)
		return nil
	case "show":
		if len(args) != 3 {
			return errors.New("usage: solutionbench results review show RUN_ID REVIEW_ID")
		}
		session, err := client.GetReview(ctx, args[1], args[2])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, session, asJSON)
		return nil
	case "items":
		if len(args) != 3 {
			return errors.New("usage: solutionbench results review items RUN_ID REVIEW_ID")
		}
		items, err := client.ListReviewItems(ctx, args[1], args[2])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, items, asJSON)
		return nil
	case "submit":
		flags := flag.NewFlagSet("review submit", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		verdict := flags.String("verdict", "", "pass, fail, or uncertain")
		score := flags.Int("score", 0, "optional score from 1 to 5")
		notes := flags.String("notes", "", "review notes")
		reviewer := flags.String("reviewer", "", "reviewer label")
		reviewOutput := flags.String("review-output", "{}", "structured review output JSON object")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 3 {
			return errors.New("usage: solutionbench results review submit RUN_ID REVIEW_ID ITEM_ID --verdict")
		}
		var scoreValue *int
		if *score > 0 {
			scoreValue = score
		}
		output, err := parseJSONObject(*reviewOutput)
		if err != nil {
			return err
		}
		item, session, err := client.UpdateReviewItem(ctx, flags.Arg(0), flags.Arg(1), flags.Arg(2), map[string]any{
			"verdict":       *verdict,
			"score":         scoreValue,
			"notes":         *notes,
			"reviewer":      *reviewer,
			"review_output": output,
		})
		if err != nil {
			return err
		}
		if asJSON {
			writeOutput(cli.Stdout, map[string]any{"item": item, "session": session}, true)
			return nil
		}
		fmt.Fprintf(cli.Stdout, "reviewed: %s verdict=%s\n", item.ID, item.Verdict)
		return nil
	case "complete":
		if len(args) != 3 {
			return errors.New("usage: solutionbench results review complete RUN_ID REVIEW_ID")
		}
		session, err := client.CompleteReview(ctx, args[1], args[2])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, session, asJSON)
		return nil
	case "adjudicate":
		flags := flag.NewFlagSet("review adjudicate", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		verdict := flags.String("verdict", "", "pass, fail, or uncertain")
		adjudicator := flags.String("adjudicator", "", "adjudicator label")
		reviewOutput := flags.String("review-output", "{}", "structured review output JSON object")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 3 {
			return errors.New("usage: solutionbench results review adjudicate --verdict ... RUN_ID REVIEW_ID ITEM_ID")
		}
		output, err := parseJSONObject(*reviewOutput)
		if err != nil {
			return err
		}
		item, session, err := client.AdjudicateReviewItem(ctx, flags.Arg(0), flags.Arg(1), flags.Arg(2), map[string]any{
			"verdict":       *verdict,
			"adjudicator":   *adjudicator,
			"review_output": output,
		})
		if err != nil {
			return err
		}
		if asJSON {
			writeOutput(cli.Stdout, map[string]any{"item": item, "session": session}, true)
			return nil
		}
		verdictLabel := ""
		if item.FinalVerdict != nil {
			verdictLabel = string(*item.FinalVerdict)
		}
		fmt.Fprintf(cli.Stdout, "adjudicated: %s verdict=%s\n", item.ID, verdictLabel)
		return nil
	case "publish":
		if len(args) != 3 {
			return errors.New("usage: solutionbench results review publish RUN_ID REVIEW_ID")
		}
		version, err := client.PublishReview(ctx, args[1], args[2])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, version, asJSON)
		return nil
	default:
		return fmt.Errorf("unknown review command %q", args[0])
	}
}

//nolint:unused
func (cli CLI) provider(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench provider <list|show>")
	}
	switch args[0] {
	case "list":
		if len(args) != 1 {
			return errors.New("usage: solutionbench provider list")
		}
		catalog, err := client.ProviderCatalog(ctx)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, catalog, asJSON)
		return nil
	case "show":
		if len(args) != 2 {
			return errors.New("usage: solutionbench provider show TEMPLATE")
		}
		template, err := client.ProviderTemplate(ctx, args[1])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, template, asJSON)
		return nil
	default:
		return fmt.Errorf("unknown provider command %q", args[0])
	}
}

func (cli CLI) plan(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench plan <list|apply|show|execute|executions|matrix|decision|trends>")
	}
	switch args[0] {
	case "list":
		items, err := client.ListBenchmarkPlans(ctx)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, items, asJSON)
		return nil
	case "apply":
		flags := flag.NewFlagSet("plan apply", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		filePath := flags.String("file", "", "YAML or JSON Benchmark Plan")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if *filePath == "" {
			return errors.New("--file is required")
		}
		var plan model.BenchmarkPlan
		if err := readYAMLFile(*filePath, &plan); err != nil {
			return err
		}
		created, err := client.CreateBenchmarkPlan(ctx, plan)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, created, asJSON)
		return nil
	case "show":
		if len(args) != 2 {
			return errors.New("usage: solutionbench plan show PLAN_ID")
		}
		plan, err := client.GetBenchmarkPlan(ctx, args[1])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, plan, asJSON)
		return nil
	case "execute":
		flags := flag.NewFlagSet("plan execute", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		wait := flags.Bool("wait", false, "wait for matrix Runs to reach terminal states")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 1 {
			return errors.New("usage: solutionbench plan execute [--wait] PLAN_ID")
		}
		execution, err := client.ExecuteBenchmarkPlan(ctx, flags.Arg(0), "")
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, execution, asJSON)
		if *wait {
			return waitPlanExecution(ctx, cli.Stdout, client, execution.ID)
		}
		return nil
	case "executions":
		if len(args) != 2 {
			return errors.New("usage: solutionbench plan executions PLAN_ID")
		}
		executions, err := client.ListPlanExecutions(ctx, args[1])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, executions, asJSON)
		return nil
	case "matrix":
		if len(args) != 2 {
			return errors.New("usage: solutionbench plan matrix EXECUTION_ID")
		}
		result, err := client.GetPlanExecution(ctx, args[1])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, result["matrix"], asJSON)
		return nil
	case "decision":
		if len(args) != 2 {
			return errors.New("usage: solutionbench plan decision PLAN_ID")
		}
		report, err := client.GetPlanDecisionReport(ctx, args[1])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, report, asJSON)
		return nil
	case "trends":
		if len(args) != 2 {
			return errors.New("usage: solutionbench plan trends PLAN_ID")
		}
		trends, err := client.GetPlanTrends(ctx, args[1])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, trends, asJSON)
		return nil
	default:
		return fmt.Errorf("unknown plan command %q", args[0])
	}
}

//nolint:unused
func (cli CLI) rubric(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench rubric <list|apply>")
	}
	switch args[0] {
	case "list":
		flags := flag.NewFlagSet("rubric list", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		taskID := flags.String("task", "", "filter by Task identifier")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		items, err := client.ListRubrics(ctx, *taskID)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, items, asJSON)
		return nil
	case "apply":
		flags := flag.NewFlagSet("rubric apply", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		filePath := flags.String("file", "", "YAML or JSON Rubric")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if *filePath == "" {
			return errors.New("--file is required")
		}
		var rubric model.Rubric
		if err := readYAMLFile(*filePath, &rubric); err != nil {
			return err
		}
		created, err := client.CreateRubric(ctx, rubric)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, created, asJSON)
		return nil
	default:
		return fmt.Errorf("unknown rubric command %q", args[0])
	}
}

func (cli CLI) judge(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench judge <start|report>")
	}
	switch args[0] {
	case "start":
		flags := flag.NewFlagSet("judge start", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		policyPath := flags.String("policy", "", "YAML or JSON JudgePolicy")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 1 || *policyPath == "" {
			return errors.New("usage: solutionbench judge start --policy FILE RUN_ID")
		}
		var policy model.JudgePolicy
		if err := readYAMLFile(*policyPath, &policy); err != nil {
			return err
		}
		result, err := client.StartRunJudge(ctx, flags.Arg(0), policy)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, result, asJSON)
		return nil
	case "report":
		if len(args) != 2 {
			return errors.New("usage: solutionbench judge report RUN_ID")
		}
		result, err := client.GetRunJudgeReport(ctx, args[1])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, result, asJSON)
		return nil
	default:
		return fmt.Errorf("unknown judge command %q", args[0])
	}
}

func (cli CLI) decision(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench decision <create|show|export>")
	}
	switch args[0] {
	case "create":
		flags := flag.NewFlagSet("decision create", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		executionID := flags.String("execution", "", "Plan execution identifier")
		baseline := flags.String("baseline", "", "baseline Run identifier")
		candidates := flags.String("candidates", "", "comma-separated candidate Run identifiers")
		policyPath := flags.String("policy", "", "optional DecisionPolicy YAML or JSON")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		request := map[string]any{
			"execution_id":      *executionID,
			"baseline_run_id":   *baseline,
			"candidate_run_ids": splitCSV(*candidates),
			"policy":            model.DecisionPolicy{Version: model.DecisionPolicyVersion},
		}
		if *policyPath != "" {
			var policy model.DecisionPolicy
			if err := readYAMLFile(*policyPath, &policy); err != nil {
				return err
			}
			request["policy"] = policy
		}
		report, err := client.CreateDecisionReport(ctx, request)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, report, asJSON)
		return nil
	case "show":
		if len(args) != 2 {
			return errors.New("usage: solutionbench decision show REPORT_ID")
		}
		report, err := client.GetDecisionReport(ctx, args[1])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, report, asJSON)
		return nil
	case "export":
		if len(args) != 3 {
			return errors.New("usage: solutionbench decision export REPORT_ID OUTPUT_PATH")
		}
		report, err := client.GetDecisionReport(ctx, args[1])
		if err != nil {
			return err
		}
		data, err := json.MarshalIndent(report.Report, "", "  ")
		if err != nil {
			return err
		}
		data = append(data, '\n')
		if err := writeAtomic(args[2], data); err != nil {
			return err
		}
		if asJSON {
			writeOutput(cli.Stdout, map[string]any{"path": args[2], "bytes": len(data), "content_hash": report.ContentHash}, true)
		} else {
			fmt.Fprintf(cli.Stdout, "decision report: %s (%d bytes, %s)\n", args[2], len(data), report.ContentHash)
		}
		return nil
	default:
		return fmt.Errorf("unknown decision command %q", args[0])
	}
}

func (cli CLI) regression(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench regression <create|list|trigger|events>")
	}
	switch args[0] {
	case "create":
		flags := flag.NewFlagSet("regression create", flag.ContinueOnError)
		flags.SetOutput(cli.Stderr)
		filePath := flags.String("file", "", "YAML or JSON regression schedule")
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if *filePath == "" {
			return errors.New("--file is required")
		}
		var schedule model.RegressionSchedule
		if err := readYAMLFile(*filePath, &schedule); err != nil {
			return err
		}
		created, err := client.CreateRegressionSchedule(ctx, schedule)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, created, asJSON)
		return nil
	case "list":
		schedules, err := client.ListRegressionSchedules(ctx, false)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, schedules, asJSON)
		return nil
	case "trigger":
		if len(args) != 2 {
			return errors.New("usage: solutionbench regression trigger SCHEDULE_ID")
		}
		result, err := client.TriggerRegressionSchedule(ctx, args[1])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, result, asJSON)
		return nil
	case "events":
		if len(args) != 2 {
			return errors.New("usage: solutionbench regression events SCHEDULE_ID")
		}
		events, err := client.ListRegressionEvents(ctx, args[1])
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, events, asJSON)
		return nil
	default:
		return fmt.Errorf("unknown regression command %q", args[0])
	}
}

func readYAMLFile(path string, target any) error {
	data, err := os.ReadFile(path)
	if err != nil {
		return err
	}
	decoder := yaml.NewDecoder(strings.NewReader(string(data)))
	decoder.KnownFields(false)
	if err := decoder.Decode(target); err != nil {
		return fmt.Errorf("parse %s: %w", path, err)
	}
	return nil
}

func waitPlanExecution(
	ctx context.Context,
	output io.Writer,
	client *sdk.Client,
	executionID string,
) error {
	for {
		document, err := client.GetPlanExecution(ctx, executionID)
		if err != nil {
			return err
		}
		runs, _ := document["runs"].([]any)
		remaining := 0
		for _, raw := range runs {
			run, _ := raw.(map[string]any)
			status, _ := run["status"].(string)
			if status != "succeeded" && status != "failed" && status != "cancelled" {
				remaining++
			}
		}
		if len(runs) > 0 && remaining == 0 {
			fmt.Fprintln(output, "plan execution completed")
			return nil
		}
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-time.After(250 * time.Millisecond):
		}
	}
}

func writeAtomic(path string, data []byte) error {
	directory := filepath.Dir(path)
	file, err := os.CreateTemp(directory, "."+filepath.Base(path)+".tmp-*")
	if err != nil {
		return err
	}
	tempPath := file.Name()
	defer os.Remove(tempPath)
	if _, err := file.Write(data); err != nil {
		file.Close()
		return err
	}
	if err := file.Sync(); err != nil {
		file.Close()
		return err
	}
	if err := file.Close(); err != nil {
		return err
	}
	if err := os.Rename(tempPath, path); err != nil {
		if removeErr := os.Remove(path); removeErr != nil && !os.IsNotExist(removeErr) {
			return err
		}
		return os.Rename(tempPath, path)
	}
	return nil
}

func streamUntilComplete(ctx context.Context, output io.Writer, client *sdk.Client, runID string) error {
	cursor := int64(0)
	for {
		err := client.RunEvents(ctx, runID, cursor, func(event map[string]any) error {
			if id, ok := event["id"].(float64); ok {
				cursor = int64(id)
			}
			eventType, _ := event["type"].(string)
			fmt.Fprintf(output, "%s\n", eventType)
			return nil
		})
		if err != nil {
			return err
		}
		run, err := client.GetRun(ctx, runID)
		if err != nil {
			return err
		}
		if run.Status == model.RunSucceeded || run.Status == model.RunFailed || run.Status == model.RunCancelled {
			fmt.Fprintf(output, "status: %s\n", run.Status)
			return nil
		}
		time.Sleep(250 * time.Millisecond)
	}
}

func writeOutput(output io.Writer, value any, asJSON bool) {
	if asJSON {
		encoded, err := json.MarshalIndent(value, "", "  ")
		if err != nil {
			fmt.Fprintf(output, "error: %v\n", err)
			return
		}
		fmt.Fprintln(output, string(encoded))
		return
	}
	switch typed := value.(type) {
	case model.Task:
		fmt.Fprintf(output, "task: %s (%s)\n", typed.ID, typed.Version)
	case model.Dataset:
		fmt.Fprintf(output, "dataset: %s\n", typed.ID)
	case model.ImportSession:
		fmt.Fprintf(output, "import: %s\ncases: %d\n", typed.ID, typed.CaseCount)
		fmt.Fprintf(output, "id_field: %s\nlabel_field: %s\n", typed.Schema.IDField, typed.Schema.LabelField)
	case model.DatasetVersion:
		fmt.Fprintf(output, "dataset_version: %s\nversion: %d\n", typed.ID, typed.Version)
	case model.Solution:
		fmt.Fprintf(output, "solution: %s\n", typed.ID)
	case model.Run:
		fmt.Fprintf(output, "run: %s\nstatus: %s\n", typed.ID, typed.Status)
	default:
		encoded, _ := json.MarshalIndent(value, "", "  ")
		fmt.Fprintln(output, string(encoded))
	}
}

func splitCSV(value string) []string {
	parts := strings.Split(value, ",")
	result := make([]string, 0, len(parts))
	for _, part := range parts {
		if trimmed := strings.TrimSpace(part); trimmed != "" {
			result = append(result, trimmed)
		}
	}
	return result
}
