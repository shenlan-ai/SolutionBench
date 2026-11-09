package stagekits

import (
	"embed"
	"encoding/json"
	"fmt"
	"io/fs"
	"path/filepath"
	"sort"
	"strings"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

//go:embed builtins/*.json
var builtins embed.FS

var registry map[string]Kit

func init() {
	registry = mustLoad()
}

func List() []Info {
	result := make([]Info, 0, len(registry))
	for _, kit := range registry {
		result = append(result, kit.Info())
	}
	sort.Slice(result, func(i, j int) bool { return result[i].ID < result[j].ID })
	return result
}

func Get(id string) (Kit, error) {
	id = normalizeID(id)
	kit, ok := registry[id]
	if !ok {
		return Kit{}, fmt.Errorf("stage kit %q was not found", id)
	}
	return clone(kit), nil
}

func mustLoad() map[string]Kit {
	result := map[string]Kit{}
	err := fs.WalkDir(builtins, "builtins", func(path string, entry fs.DirEntry, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		if entry.IsDir() || filepath.Ext(entry.Name()) != ".json" {
			return nil
		}
		data, err := builtins.ReadFile(path)
		if err != nil {
			return err
		}
		var kit Kit
		if err := json.Unmarshal(data, &kit); err != nil {
			return fmt.Errorf("parse %s: %w", path, err)
		}
		if err := validateKit(kit); err != nil {
			return fmt.Errorf("validate %s: %w", path, err)
		}
		result[kit.ID] = kit
		return nil
	})
	if err != nil {
		panic(err)
	}
	if len(result) != 6 {
		panic(fmt.Sprintf("expected 6 built-in stage kits, got %d", len(result)))
	}
	return result
}

func validateKit(kit Kit) error {
	if kit.APIVersion != APIVersion {
		return fmt.Errorf("unsupported api_version %q", kit.APIVersion)
	}
	if normalizeID(kit.ID) != kit.ID {
		return fmt.Errorf("id %q must be lowercase kebab-case", kit.ID)
	}
	if kit.Version == "" || kit.Name == "" || kit.Description == "" {
		return fmt.Errorf("id, version, name, and description are required")
	}
	switch kit.TaskKind {
	case model.TaskKindTextClassification, model.TaskKindSingleStage:
	case model.TaskKindOCR, model.TaskKindASR, model.TaskKindTTS:
		return fmt.Errorf("unsupported task kind %q", kit.TaskKind)
	default:
		return fmt.Errorf("unsupported task kind %q", kit.TaskKind)
	}
	if len(kit.InputSchema) == 0 || len(kit.OutputSchema) == 0 || len(kit.ReferenceSchema) == 0 {
		return fmt.Errorf("input, output, and reference schemas are required")
	}
	if len(kit.RequiredMetrics) == 0 {
		return fmt.Errorf("at least one required metric is required")
	}
	if len(kit.FailureClasses) == 0 {
		return fmt.Errorf("at least one failure class is required")
	}
	if len(kit.Rubric.Dimensions) == 0 || strings.TrimSpace(kit.Rubric.PromptTemplate) == "" {
		return fmt.Errorf("rubric dimensions and prompt template are required")
	}
	if kit.Budget.Currency == "" {
		return fmt.Errorf("budget currency is required")
	}
	for _, parameter := range kit.Parameters {
		if strings.TrimSpace(parameter.Name) == "" || strings.TrimSpace(parameter.Description) == "" {
			return fmt.Errorf("parameter name and description are required")
		}
		switch parameter.Type {
		case ParameterString, ParameterStringList, ParameterBoolean, ParameterObject, ParameterJSONSchema:
		default:
			return fmt.Errorf("parameter %q has unsupported type %q", parameter.Name, parameter.Type)
		}
	}
	return nil
}

func normalizeID(id string) string {
	return strings.ToLower(strings.TrimSpace(id))
}

func clone(kit Kit) Kit {
	encoded, err := json.Marshal(kit)
	if err != nil {
		return kit
	}
	var result Kit
	if err := json.Unmarshal(encoded, &result); err != nil {
		return kit
	}
	return result
}
