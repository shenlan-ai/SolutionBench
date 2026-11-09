package cli

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"gopkg.in/yaml.v3"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	sdk "github.com/shenlan-ai/SolutionBench/packages/sdk-go"
)

type projectIndex struct {
	Format  string `yaml:"format"`
	Version int    `yaml:"version"`
}

type projectSnapshot struct {
	SolutionTemplates   []model.SolutionTemplate   `yaml:"solution_templates"`
	EvaluationTemplates []model.EvaluationTemplate `yaml:"evaluation_templates"`
	Tasks               []model.Task               `yaml:"tasks"`
	Solutions           []model.Solution           `yaml:"solutions"`
	Plans               []model.BenchmarkPlan      `yaml:"plans"`
}

func (cli CLI) config(config Config, args []string, configPath, apiArgument, clientArgument string) error {
	if len(args) != 1 || args[0] != "show" {
		return errors.New("usage: solutionbench config show")
	}
	projectFile, _ := discoverProjectConfig(configPath)
	userFile := userConfigPath()
	apiSource := configSource(apiArgument, "SOLUTIONBENCH_API_URL", userFile, projectFile)
	clientSource := configSource(clientArgument, "SOLUTIONBENCH_CLIENT", userFile, projectFile)
	values := []map[string]string{
		{"key": "api_url", "value": config.APIURL, "source": apiSource},
		{"key": "client_type", "value": config.ClientType, "source": clientSource},
		{"key": "default_task", "value": config.DefaultTask, "source": "project/user"},
	}
	writeOutput(cli.Stdout, map[string]any{"values": values}, false)
	return nil
}

func configSource(argument, environment, userFile, projectFile string) string {
	if strings.TrimSpace(argument) != "" {
		return "argument"
	}
	if strings.TrimSpace(os.Getenv(environment)) != "" {
		return "environment"
	}
	if userFile != "" {
		if _, err := os.Stat(userFile); err == nil {
			return "user"
		}
	}
	if projectFile != "" {
		if _, err := os.Stat(projectFile); err == nil {
			return "project"
		}
	}
	return "default"
}

func (cli CLI) project(ctx context.Context, client *sdk.Client, args []string, asJSON bool) error {
	if len(args) == 0 {
		return errors.New("usage: solutionbench project <export|import|diff|sync> [DIR]")
	}
	switch args[0] {
	case "export":
		flags := flag.NewFlagSet("project export", flag.ContinueOnError)
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 1 {
			return errors.New("usage: solutionbench project export DIR")
		}
		snapshot, err := fetchProjectSnapshot(ctx, client)
		if err != nil {
			return err
		}
		if err := writeProjectSnapshot(flags.Arg(0), snapshot); err != nil {
			return err
		}
		writeOutput(cli.Stdout, map[string]any{
			"directory": flags.Arg(0),
			"resources": len(snapshot.SolutionTemplates) +
				len(snapshot.EvaluationTemplates) +
				len(snapshot.Tasks) +
				len(snapshot.Solutions) +
				len(snapshot.Plans),
		}, asJSON)
		return nil
	case "diff":
		flags := flag.NewFlagSet("project diff", flag.ContinueOnError)
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 1 {
			return errors.New("usage: solutionbench project diff DIR")
		}
		local, err := readProjectSnapshot(flags.Arg(0))
		if err != nil {
			return err
		}
		remote, err := fetchProjectSnapshot(ctx, client)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, diffSnapshots(local, remote), asJSON)
		return nil
	case "import", "sync":
		flags := flag.NewFlagSet("project "+args[0], flag.ContinueOnError)
		if err := flags.Parse(args[1:]); err != nil {
			return err
		}
		if flags.NArg() != 1 {
			return fmt.Errorf("usage: solutionbench project %s DIR", args[0])
		}
		local, err := readProjectSnapshot(flags.Arg(0))
		if err != nil {
			return err
		}
		remote, err := fetchProjectSnapshot(ctx, client)
		if err != nil {
			return err
		}
		result, err := syncProjectSnapshot(ctx, client, local, remote)
		if err != nil {
			return err
		}
		writeOutput(cli.Stdout, result, asJSON)
		return nil
	default:
		return fmt.Errorf("unknown project command %q", args[0])
	}
}

func fetchProjectSnapshot(ctx context.Context, client *sdk.Client) (projectSnapshot, error) {
	solutionTemplates, err := client.ListSolutionTemplates(ctx, "")
	if err != nil {
		return projectSnapshot{}, err
	}
	evaluationTemplates, err := client.ListEvaluationTemplates(ctx, "")
	if err != nil {
		return projectSnapshot{}, err
	}
	tasks, err := client.ListTasks(ctx)
	if err != nil {
		return projectSnapshot{}, err
	}
	solutions, err := client.ListSolutions(ctx)
	if err != nil {
		return projectSnapshot{}, err
	}
	plans, err := client.ListBenchmarkPlans(ctx)
	if err != nil {
		return projectSnapshot{}, err
	}
	return projectSnapshot{
		SolutionTemplates:   solutionTemplates,
		EvaluationTemplates: evaluationTemplates,
		Tasks:               tasks,
		Solutions:           solutions,
		Plans:               plans,
	}, nil
}

func writeProjectSnapshot(directory string, snapshot projectSnapshot) error {
	for _, name := range []string{
		"solution-templates",
		"evaluation-templates",
		"tasks",
		"solutions",
		"plans",
	} {
		if err := os.MkdirAll(filepath.Join(directory, name), 0o755); err != nil {
			return err
		}
	}
	if err := writeYAML(filepath.Join(directory, "project.yaml"), projectIndex{Format: "solutionbench/project/v2", Version: 2}); err != nil {
		return err
	}
	lock := map[string]string{}
	for _, template := range snapshot.SolutionTemplates {
		if template.Source == model.TemplateSourceBuiltin {
			continue
		}
		path := filepath.Join(directory, "solution-templates", slug(template.ID+"-"+template.Version)+".yaml")
		if err := writeYAML(path, template); err != nil {
			return err
		}
		hash, _ := common.HashJSON(template)
		lock["solution-template:"+template.ID+"@"+template.Version] = hash
	}
	for _, template := range snapshot.EvaluationTemplates {
		if template.Source == model.TemplateSourceBuiltin {
			continue
		}
		path := filepath.Join(directory, "evaluation-templates", slug(template.ID+"-"+template.Version)+".yaml")
		if err := writeYAML(path, template); err != nil {
			return err
		}
		hash, _ := common.HashJSON(template)
		lock["evaluation-template:"+template.ID+"@"+template.Version] = hash
	}
	for _, task := range snapshot.Tasks {
		path := filepath.Join(directory, "tasks", slug(task.Name+"-"+task.Version)+".yaml")
		if err := writeYAML(path, task); err != nil {
			return err
		}
		hash, _ := common.HashJSON(task)
		lock["task:"+task.ID] = hash
	}
	for _, solution := range snapshot.Solutions {
		path := filepath.Join(directory, "solutions", slug(solution.Name+"-"+solution.Version)+".yaml")
		if err := writeYAML(path, solution); err != nil {
			return err
		}
		hash, _ := common.HashJSON(solution)
		lock["solution:"+solution.ID] = hash
	}
	for _, plan := range snapshot.Plans {
		path := filepath.Join(directory, "plans", slug(plan.Name+"-"+plan.Version)+".yaml")
		if err := writeYAML(path, plan); err != nil {
			return err
		}
		hash, _ := common.HashJSON(plan)
		lock["plan:"+plan.ID] = hash
	}
	encoded, err := json.MarshalIndent(lock, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(filepath.Join(directory, "project.lock.json"), encoded, 0o600)
}

func readProjectSnapshot(directory string) (projectSnapshot, error) {
	var snapshot projectSnapshot
	var err error
	if snapshot.SolutionTemplates, err = readYAMLDirectory[model.SolutionTemplate](filepath.Join(directory, "solution-templates")); err != nil {
		return projectSnapshot{}, err
	}
	if snapshot.EvaluationTemplates, err = readYAMLDirectory[model.EvaluationTemplate](filepath.Join(directory, "evaluation-templates")); err != nil {
		return projectSnapshot{}, err
	}
	if snapshot.Tasks, err = readYAMLDirectory[model.Task](filepath.Join(directory, "tasks")); err != nil {
		return projectSnapshot{}, err
	}
	if snapshot.Solutions, err = readYAMLDirectory[model.Solution](filepath.Join(directory, "solutions")); err != nil {
		return projectSnapshot{}, err
	}
	if snapshot.Plans, err = readYAMLDirectory[model.BenchmarkPlan](filepath.Join(directory, "plans")); err != nil {
		return projectSnapshot{}, err
	}
	return snapshot, nil
}

func readYAMLDirectory[T any](directory string) ([]T, error) {
	entries, err := os.ReadDir(directory)
	if err != nil {
		if os.IsNotExist(err) {
			return []T{}, nil
		}
		return nil, err
	}
	result := make([]T, 0, len(entries))
	for _, entry := range entries {
		if entry.IsDir() || !strings.HasSuffix(entry.Name(), ".yaml") {
			continue
		}
		data, err := os.ReadFile(filepath.Join(directory, entry.Name()))
		if err != nil {
			return nil, err
		}
		var value T
		if err := yaml.Unmarshal(data, &value); err != nil {
			return nil, fmt.Errorf("parse %s: %w", entry.Name(), err)
		}
		result = append(result, value)
	}
	return result, nil
}

func diffSnapshots(local, remote projectSnapshot) map[string]any {
	localValues := snapshotMap(local)
	remoteValues := snapshotMap(remote)
	added := []string{}
	changed := []string{}
	removed := []string{}
	for key, value := range localValues {
		remoteValue, ok := remoteValues[key]
		if !ok {
			added = append(added, key)
			continue
		}
		left, _ := common.HashJSON(value)
		right, _ := common.HashJSON(remoteValue)
		if left != right {
			changed = append(changed, key)
		}
	}
	for key := range remoteValues {
		if _, ok := localValues[key]; !ok {
			removed = append(removed, key)
		}
	}
	return map[string]any{"added": added, "changed": changed, "removed": removed}
}

func syncProjectSnapshot(
	ctx context.Context,
	client *sdk.Client,
	local projectSnapshot,
	remote projectSnapshot,
) (map[string]any, error) {
	conflicts := []string{}
	createdSolutionTemplates := 0
	createdEvaluationTemplates := 0
	createdTasks := 0
	createdSolutions := 0
	createdPlans := 0

	remoteSolutionTemplates := map[string]model.SolutionTemplate{}
	for _, template := range remote.SolutionTemplates {
		remoteSolutionTemplates[template.ID+"@"+template.Version] = template
	}
	for _, template := range local.SolutionTemplates {
		key := template.ID + "@" + template.Version
		if existing, ok := remoteSolutionTemplates[key]; ok {
			left, _ := common.HashJSON(template)
			right, _ := common.HashJSON(existing)
			if left != right {
				conflicts = append(conflicts, "solution-template:"+key)
			}
			continue
		}
		template.Source = model.TemplateSourceUser
		if _, err := client.CreateSolutionTemplate(ctx, template); err != nil {
			return nil, err
		}
		createdSolutionTemplates++
	}
	remoteEvaluationTemplates := map[string]model.EvaluationTemplate{}
	for _, template := range remote.EvaluationTemplates {
		remoteEvaluationTemplates[template.ID+"@"+template.Version] = template
	}
	for _, template := range local.EvaluationTemplates {
		key := template.ID + "@" + template.Version
		if existing, ok := remoteEvaluationTemplates[key]; ok {
			left, _ := common.HashJSON(template)
			right, _ := common.HashJSON(existing)
			if left != right {
				conflicts = append(conflicts, "evaluation-template:"+key)
			}
			continue
		}
		template.Source = model.TemplateSourceUser
		if _, err := client.CreateEvaluationTemplate(ctx, template); err != nil {
			return nil, err
		}
		createdEvaluationTemplates++
	}
	remoteTasks := map[string]model.Task{}
	for _, task := range remote.Tasks {
		remoteTasks[task.ID] = task
	}
	for _, task := range local.Tasks {
		if existing, ok := remoteTasks[task.ID]; ok {
			left, _ := common.HashJSON(task)
			right, _ := common.HashJSON(existing)
			if left != right {
				conflicts = append(conflicts, "task:"+task.ID)
			}
			continue
		}
		if _, err := client.CreateTask(ctx, task); err != nil {
			return nil, err
		}
		createdTasks++
	}
	remoteSolutions := map[string]model.Solution{}
	for _, solution := range remote.Solutions {
		remoteSolutions[solution.ID] = solution
	}
	for _, solution := range local.Solutions {
		if existing, ok := remoteSolutions[solution.ID]; ok {
			left, _ := common.HashJSON(solution)
			right, _ := common.HashJSON(existing)
			if left != right {
				conflicts = append(conflicts, "solution:"+solution.ID)
			}
			continue
		}
		if solution.SolutionTemplateID == "" {
			return nil, fmt.Errorf("solution %s is a legacy or raw-manifest resource and cannot be imported", solution.ID)
		}
		if _, err := client.InstantiateSolution(
			ctx,
			solution.SolutionTemplateID,
			solution.SolutionTemplateVer,
			solution.TaskID,
			solution.TaskVersion,
			solution.ResolvedParameters,
		); err != nil {
			return nil, err
		}
		createdSolutions++
	}
	remotePlans := map[string]model.BenchmarkPlan{}
	for _, plan := range remote.Plans {
		remotePlans[plan.Name+"@"+plan.Version] = plan
	}
	for _, plan := range local.Plans {
		key := plan.Name + "@" + plan.Version
		if existing, ok := remotePlans[key]; ok {
			left, _ := common.HashJSON(plan)
			right, _ := common.HashJSON(existing)
			if left != right {
				conflicts = append(conflicts, "plan:"+plan.ID)
			}
			continue
		}
		plan.ID = ""
		if _, err := client.CreateBenchmarkPlan(ctx, plan); err != nil {
			return nil, err
		}
		createdPlans++
	}
	if len(conflicts) > 0 {
		return map[string]any{"conflicts": conflicts}, errors.New("project sync stopped because both sides changed")
	}
	return map[string]any{
		"created_solution_templates":   createdSolutionTemplates,
		"created_evaluation_templates": createdEvaluationTemplates,
		"created_tasks":                createdTasks,
		"created_solutions":            createdSolutions,
		"created_plans":                createdPlans,
		"conflicts":                    conflicts,
	}, nil
}

func snapshotMap(snapshot projectSnapshot) map[string]any {
	result := map[string]any{}
	for _, template := range snapshot.SolutionTemplates {
		result["solution-template:"+template.ID+"@"+template.Version] = template
	}
	for _, template := range snapshot.EvaluationTemplates {
		result["evaluation-template:"+template.ID+"@"+template.Version] = template
	}
	for _, task := range snapshot.Tasks {
		result["task:"+task.ID] = task
	}
	for _, solution := range snapshot.Solutions {
		result["solution:"+solution.ID] = solution
	}
	for _, plan := range snapshot.Plans {
		result["plan:"+plan.ID] = plan
	}
	return result
}

func writeYAML(path string, value any) error {
	data, err := yaml.Marshal(value)
	if err != nil {
		return err
	}
	return os.WriteFile(path, data, 0o600)
}

func slug(value string) string {
	value = strings.ToLower(strings.TrimSpace(value))
	var builder strings.Builder
	for _, character := range value {
		switch {
		case character >= 'a' && character <= 'z':
			builder.WriteRune(character)
		case character >= '0' && character <= '9':
			builder.WriteRune(character)
		case character == '-', character == '_':
			builder.WriteRune(character)
		default:
			builder.WriteByte('-')
		}
	}
	result := strings.Trim(builder.String(), "-")
	if result == "" {
		return "resource"
	}
	return result
}
