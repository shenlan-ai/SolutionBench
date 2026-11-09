package contracts

import (
	"embed"
	"fmt"
	"io"

	"github.com/santhosh-tekuri/jsonschema/v5"
)

//go:embed openapi.yaml schemas/*.json
var content embed.FS

func OpenAPI() ([]byte, error) {
	data, err := content.ReadFile("openapi.yaml")
	if err != nil {
		return nil, fmt.Errorf("read embedded OpenAPI document: %w", err)
	}
	return data, nil
}

func Schema(name string) ([]byte, error) {
	data, err := content.ReadFile("schemas/" + name)
	if err != nil {
		return nil, fmt.Errorf("read embedded schema %s: %w", name, err)
	}
	return data, nil
}

func MappingSchema() ([]byte, error) {
	return Schema("mapping.schema.json")
}

func ValidateTask(value any) error {
	return validate("task.schema.json", value)
}

func ValidateSolution(value any) error {
	return validate("solution.schema.json", value)
}

func validate(name string, value any) error {
	data, err := Schema(name)
	if err != nil {
		return err
	}
	compiler := jsonschema.NewCompiler()
	mappingData, err := Schema("mapping.schema.json")
	if err != nil {
		return err
	}
	if err := compiler.AddResource("https://solutionbench.dev/schemas/mapping.schema.json", io.NopCloser(newReader(mappingData))); err != nil {
		return fmt.Errorf("add mapping JSON schema resource: %w", err)
	}
	if err := compiler.AddResource(name, io.NopCloser(newReader(data))); err != nil {
		return fmt.Errorf("add JSON schema resource: %w", err)
	}
	schema, err := compiler.Compile(name)
	if err != nil {
		return fmt.Errorf("compile JSON schema: %w", err)
	}
	if err := schema.Validate(value); err != nil {
		return fmt.Errorf("validate %s: %w", name, err)
	}
	return nil
}

type byteReader struct {
	data   []byte
	offset int
}

func newReader(data []byte) *byteReader {
	return &byteReader{data: data}
}

func (reader *byteReader) Read(target []byte) (int, error) {
	if reader.offset >= len(reader.data) {
		return 0, io.EOF
	}
	count := copy(target, reader.data[reader.offset:])
	reader.offset += count
	return count, nil
}
