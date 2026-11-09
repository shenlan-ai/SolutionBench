package agent

import (
	"os"
	"strings"
	"testing"
)

func TestEmbeddedGuidesMatchSkillSources(t *testing.T) {
	for _, guide := range guides {
		t.Run(guide.Name, func(t *testing.T) {
			source, err := os.ReadFile("skills/solutionbench/" + guide.Path)
			if err != nil {
				t.Fatal(err)
			}
			resource, err := Read("solutionbench://guide/"+guide.Name, "test")
			if err != nil || resource["text"] != string(source) {
				t.Fatalf("embedded guide differs: %v", err)
			}
		})
	}
	for _, guide := range []string{"skill", "workflow", "template-reuse"} {
		r, err := Read("solutionbench://guide/"+guide, "test")
		if err != nil || !strings.Contains(r["text"].(string), "variable_bindings") {
			t.Fatalf("guide %s lacks current formula workflow: %v", guide, err)
		}
	}
}
