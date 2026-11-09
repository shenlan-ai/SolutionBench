package templates

import (
	"embed"
	"fmt"
	"io/fs"
	"sort"
	"strings"
)

//go:embed builtins/*
var builtins embed.FS

type Info struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

type Template struct {
	Name  string            `json:"name"`
	Files map[string]string `json:"files"`
}

var descriptions = map[string]string{
	"ocr":                 "Image text recognition task with URL or Artifact input.",
	"asr":                 "Speech recognition task with audio URL or Artifact input.",
	"tts":                 "Speech synthesis task with audio output and timing metrics.",
	"text-classification": "Text classification task with reference labels and macro quality metrics.",
}

func List() []Info {
	result := make([]Info, 0, len(descriptions))
	for name, description := range descriptions {
		result = append(result, Info{Name: name, Description: description})
	}
	sort.Slice(result, func(i, j int) bool { return result[i].Name < result[j].Name })
	return result
}

func Get(name string) (Template, error) {
	name = strings.TrimSpace(strings.ToLower(name))
	if _, ok := descriptions[name]; !ok {
		return Template{}, fmt.Errorf("template %q was not found", name)
	}
	root := "builtins/" + name
	files := make(map[string]string)
	err := fs.WalkDir(builtins, root, func(path string, entry fs.DirEntry, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		if entry.IsDir() {
			return nil
		}
		data, readErr := builtins.ReadFile(path)
		if readErr != nil {
			return readErr
		}
		files[strings.TrimPrefix(path, root+"/")] = string(data)
		return nil
	})
	if err != nil {
		return Template{}, fmt.Errorf("read template %q: %w", name, err)
	}
	return Template{Name: name, Files: files}, nil
}
