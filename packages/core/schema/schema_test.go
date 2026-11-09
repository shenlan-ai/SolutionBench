package schema

import (
	"encoding/json"
	"testing"
)

func TestValidatorRejectsMissingRequiredField(t *testing.T) {
	t.Parallel()

	validator, err := Compile(json.RawMessage(`{
		"type":"object",
		"required":["label"],
		"properties":{"label":{"type":"string"}}
	}`))
	if err != nil {
		t.Fatal(err)
	}
	if err := validator.Validate(map[string]any{"label": "positive"}); err != nil {
		t.Fatalf("Validate() valid value error = %v", err)
	}
	if err := validator.Validate(map[string]any{}); err == nil {
		t.Fatal("Validate() accepted missing required field")
	}
}
