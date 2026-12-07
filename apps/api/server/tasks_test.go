package server

import (
	"net/http"
	"regexp"
	"testing"
)

func TestTaskAPIGeneratesMissingID(t *testing.T) {
	t.Parallel()

	cases := []struct {
		name     string
		id       any
		expected string
	}{
		{name: "omitted"},
		{name: "blank", id: "   "},
		{name: "explicit", id: "explicit-task", expected: "explicit-task"},
	}
	for _, testCase := range cases {
		testCase := testCase
		t.Run(testCase.name, func(t *testing.T) {
			t.Parallel()

			api := newTestAPI(t)
			defer api.server.Close()
			base := api.server.URL + "/api/v1"
			body := map[string]any{
				"name":          "Generated task",
				"version":       "1",
				"task_kind":     "ocr",
				"input_schema":  map[string]any{"type": "object"},
				"output_schema": map[string]any{"type": "object"},
			}
			if testCase.id != nil {
				body["id"] = testCase.id
			}

			created := postJSON(t, base+"/tasks", body, http.StatusCreated)
			id, _ := created["id"].(string)
			if testCase.expected != "" {
				if id != testCase.expected {
					t.Fatalf("created task ID = %q, want %q", id, testCase.expected)
				}
			} else if !regexp.MustCompile(`^task-[0-9]+$`).MatchString(id) {
				t.Fatalf("generated task ID = %q", id)
			}

			fetched := getJSON(t, base+"/tasks/"+id, http.StatusOK)
			if fetched["id"] != id || fetched["name"] != "Generated task" {
				t.Fatalf("generated task = %#v", fetched)
			}
		})
	}
}
