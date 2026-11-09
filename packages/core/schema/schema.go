package schema

import (
	"bytes"
	"encoding/json"
	"fmt"

	"github.com/santhosh-tekuri/jsonschema/v5"
)

type Validator struct {
	compiled *jsonschema.Schema
}

func Compile(raw json.RawMessage) (*Validator, error) {
	if len(bytes.TrimSpace(raw)) == 0 {
		return &Validator{}, nil
	}
	compiler := jsonschema.NewCompiler()
	const resource = "inline://task-output.json"
	if err := compiler.AddResource(resource, bytes.NewReader(raw)); err != nil {
		return nil, fmt.Errorf("add schema resource: %w", err)
	}
	compiled, err := compiler.Compile(resource)
	if err != nil {
		return nil, fmt.Errorf("compile schema: %w", err)
	}
	return &Validator{compiled: compiled}, nil
}

func (validator *Validator) Validate(value any) error {
	if validator == nil || validator.compiled == nil {
		return nil
	}
	if err := validator.compiled.Validate(value); err != nil {
		return fmt.Errorf("validate output schema: %w", err)
	}
	return nil
}
