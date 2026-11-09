// Package agent distributes the platform operator skill and the same read-only MCP guides.
package agent

import (
	"crypto/sha256"
	"embed"
	"fmt"
)

//go:embed skills/solutionbench/SKILL.md skills/solutionbench/references/*.md
var files embed.FS

var guides = []struct {
	Name        string
	Path        string
	Description string
}{
	{"skill", "SKILL.md", "SolutionBench 用户操作 skill；工作流和模板复用参考另见 guide URI。"},
	{"workflow", "references/workflow.md", "六类资源、操作 Plan/Apply、导入、执行和结果恢复。"},
	{"template-reuse", "references/template-reuse.md", "通用模板复用决策；分类与抽取共用一个执行模板。"},
}

func Resources(version string) []map[string]any {
	resources := make([]map[string]any, 0, len(guides))
	for _, guide := range guides {
		data, err := files.ReadFile("skills/solutionbench/" + guide.Path)
		if err != nil {
			continue
		}
		resources = append(resources, map[string]any{"uri": "solutionbench://guide/" + guide.Name, "name": guide.Name, "description": guide.Description, "mimeType": "text/markdown", "_meta": metadata(version, data)})
	}
	return resources
}

func Read(uri, version string) (map[string]any, error) {
	for _, guide := range guides {
		if uri != "solutionbench://guide/"+guide.Name {
			continue
		}
		data, err := files.ReadFile("skills/solutionbench/" + guide.Path)
		if err != nil {
			return nil, err
		}
		return map[string]any{"uri": uri, "mimeType": "text/markdown", "text": string(data), "_meta": metadata(version, data)}, nil
	}
	return nil, fmt.Errorf("unknown guide URI %q; list resources first", uri)
}

func metadata(version string, data []byte) map[string]any {
	if version == "" {
		version = "dev"
	}
	return map[string]any{"version": version, "content_hash": fmt.Sprintf("sha256:%x", sha256.Sum256(data)), "related_resources": map[string]string{"SKILL.md": "solutionbench://guide/skill", "references/workflow.md": "solutionbench://guide/workflow", "references/template-reuse.md": "solutionbench://guide/template-reuse"}}
}
