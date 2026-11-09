package model

import (
	"errors"
	"fmt"
	"path/filepath"
	"regexp"
	"strings"
	"time"
)

type TemplateSource string

const (
	TemplateSourceBuiltin TemplateSource = "builtin"
	TemplateSourceUser    TemplateSource = "user"
)

var templateIDPattern = regexp.MustCompile(`^[a-z][a-z0-9-]{1,63}$`)

type TemplateParameterType string

const (
	TemplateParameterString     TemplateParameterType = "string"
	TemplateParameterStringList TemplateParameterType = "string-list"
	TemplateParameterBoolean    TemplateParameterType = "boolean"
	TemplateParameterObject     TemplateParameterType = "object"
	TemplateParameterInteger    TemplateParameterType = "integer"
	TemplateParameterNumber     TemplateParameterType = "number"
)

type TemplateParameter struct {
	Name        string                `json:"name" yaml:"name"`
	Description string                `json:"description" yaml:"description"`
	Type        TemplateParameterType `json:"type" yaml:"type"`
	Required    bool                  `json:"required" yaml:"required"`
	Advanced    bool                  `json:"advanced,omitempty" yaml:"advanced,omitempty"`
	Default     any                   `json:"default,omitempty" yaml:"default,omitempty"`
	Options     []string              `json:"options,omitempty" yaml:"options,omitempty"`
	MinItems    int                   `json:"min_items,omitempty" yaml:"min_items,omitempty"`
	Minimum     *float64              `json:"minimum,omitempty" yaml:"minimum,omitempty"`
	Maximum     *float64              `json:"maximum,omitempty" yaml:"maximum,omitempty"`
}

type ProjectTemplate struct {
	ID          string              `json:"id" yaml:"id" gorm:"column:id;primaryKey"`
	Version     string              `json:"version" yaml:"version" gorm:"column:version;primaryKey"`
	Name        string              `json:"name" yaml:"name" gorm:"column:name"`
	Description string              `json:"description" yaml:"description" gorm:"column:description"`
	Category    string              `json:"category" yaml:"category" gorm:"column:category"`
	Tags        []string            `json:"tags,omitempty" yaml:"tags,omitempty" gorm:"column:tags;type:jsonb;serializer:json"`
	Parameters  []TemplateParameter `json:"parameters,omitempty" yaml:"parameters,omitempty" gorm:"column:parameters;type:jsonb;serializer:json"`
	Files       map[string]string   `json:"files" yaml:"files" gorm:"column:files;type:jsonb;serializer:json"`
	ContentHash string              `json:"content_hash" yaml:"content_hash" gorm:"column:content_hash"`
	Source      TemplateSource      `json:"source" yaml:"source" gorm:"-"`
	CreatedAt   time.Time           `json:"created_at" yaml:"created_at" gorm:"column:created_at"`
	UpdatedAt   time.Time           `json:"updated_at" yaml:"updated_at" gorm:"column:updated_at"`
}

type ProjectTemplateInfo struct {
	ID          string              `json:"id"`
	Version     string              `json:"version"`
	Name        string              `json:"name"`
	Description string              `json:"description"`
	Category    string              `json:"category"`
	Tags        []string            `json:"tags,omitempty"`
	Parameters  []TemplateParameter `json:"parameters,omitempty"`
	Source      TemplateSource      `json:"source"`
	ContentHash string              `json:"content_hash,omitempty"`
}

type ProjectTemplateInstantiation struct {
	Template      ProjectTemplate   `json:"template"`
	ParameterHash string            `json:"parameter_hash"`
	Files         map[string]string `json:"files"`
	GeneratedAt   time.Time         `json:"generated_at"`
}

func (template ProjectTemplate) Info() ProjectTemplateInfo {
	return ProjectTemplateInfo{
		ID:          template.ID,
		Version:     template.Version,
		Name:        template.Name,
		Description: template.Description,
		Category:    template.Category,
		Tags:        append([]string(nil), template.Tags...),
		Parameters:  append([]TemplateParameter(nil), template.Parameters...),
		Source:      template.Source,
		ContentHash: template.ContentHash,
	}
}

func (template ProjectTemplate) ValidateUser() error {
	if strings.TrimSpace(template.ID) == "" || strings.TrimSpace(template.Version) == "" ||
		strings.TrimSpace(template.Name) == "" {
		return errors.New("template id, version, and name are required")
	}
	if !templateIDPattern.MatchString(template.ID) {
		return errors.New("template id must be lowercase kebab-case")
	}
	if template.Source != "" && template.Source != TemplateSourceUser {
		return errors.New("uploaded templates must use source=user")
	}
	if len(template.Files) == 0 {
		return errors.New("template must contain at least one file")
	}
	if len(template.Files) > 100 {
		return errors.New("template must contain at most 100 files")
	}
	totalBytes := 0
	for name, content := range template.Files {
		if err := validateTemplateFileName(name); err != nil {
			return err
		}
		if len(content) > 1024*1024 {
			return fmt.Errorf("template file %q exceeds 1 MiB", name)
		}
		totalBytes += len(content)
		extension := strings.ToLower(filepath.Ext(name))
		switch extension {
		case ".yaml", ".yml", ".json", ".md", ".csv", ".txt", ".py":
		default:
			return fmt.Errorf("template file %q has unsupported extension", name)
		}
	}
	if totalBytes > 5*1024*1024 {
		return errors.New("template exceeds 5 MiB")
	}
	for index, parameter := range template.Parameters {
		if strings.TrimSpace(parameter.Name) == "" || strings.TrimSpace(parameter.Description) == "" {
			return fmt.Errorf("template parameters[%d] require name and description", index)
		}
		switch parameter.Type {
		case TemplateParameterString, TemplateParameterStringList, TemplateParameterBoolean,
			TemplateParameterObject, TemplateParameterInteger, TemplateParameterNumber:
		default:
			return fmt.Errorf("template parameter %q has unsupported type %q", parameter.Name, parameter.Type)
		}
	}
	return nil
}

func validateTemplateFileName(name string) error {
	if strings.TrimSpace(name) == "" || strings.HasPrefix(name, "/") || strings.HasPrefix(name, "\\") {
		return fmt.Errorf("template file %q is not a relative path", name)
	}
	if strings.Contains(name, "..") || strings.ContainsRune(name, '\x00') {
		return fmt.Errorf("template file %q contains an unsafe path", name)
	}
	if len(name) > 200 {
		return fmt.Errorf("template file %q is too long", name)
	}
	return nil
}
