package dataset

import (
	"bufio"
	"bytes"
	"crypto/sha256"
	"encoding/csv"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"sort"
	"strings"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

// Stream retains one record at a time for CSV and JSONL. Other formats keep their existing parsers.
func Stream(format string, source io.Reader, yield func(map[string]any) error) error {
	switch strings.ToLower(strings.TrimPrefix(format, ".")) {
	case "csv":
		reader := csv.NewReader(source)
		reader.FieldsPerRecord = -1
		header, err := reader.Read()
		if err != nil {
			return err
		}
		for index, name := range header {
			header[index] = strings.TrimSpace(name)
			if header[index] == "" {
				return fmt.Errorf("CSV header column %d is empty", index+1)
			}
		}
		for row := 2; ; row++ {
			values, err := reader.Read()
			if errors.Is(err, io.EOF) {
				return nil
			}
			if err != nil {
				return fmt.Errorf("read CSV row %d: %w", row, err)
			}
			if len(values) != len(header) {
				return fmt.Errorf("CSV row %d has %d fields; expected %d", row, len(values), len(header))
			}
			record := map[string]any{}
			for index, name := range header {
				if values[index] == "" {
					record[name] = nil
				} else {
					record[name] = values[index]
				}
			}
			if err := yield(record); err != nil {
				return err
			}
		}
	case "jsonl", "ndjson":
		scanner := bufio.NewScanner(source)
		scanner.Buffer(make([]byte, 64*1024), 16*1024*1024)
		for row := 1; scanner.Scan(); row++ {
			line := bytes.TrimSpace(scanner.Bytes())
			if len(line) == 0 {
				continue
			}
			var record map[string]any
			if err := json.Unmarshal(line, &record); err != nil {
				return fmt.Errorf("parse JSONL line %d: %w", row, err)
			}
			if err := yield(record); err != nil {
				return err
			}
		}
		return scanner.Err()
	default:
		data, err := io.ReadAll(source)
		if err != nil {
			return err
		}
		parsed, err := Parse(format, data, Options{})
		if err != nil && !errors.Is(err, ErrMissingIdentifier) {
			return err
		}
		for _, record := range parsed.Records {
			if err := yield(record); err != nil {
				return err
			}
		}
		return nil
	}
}

type StreamResult struct {
	Schema      model.DatasetSchema
	Preview     []map[string]any
	Errors      []model.FieldError
	Count       int
	ContentHash string
}
type fieldEvidence struct {
	kind        model.FieldType
	sample      any
	present     int
	nonnull     int
	nullable    bool
	distinct    map[[32]byte]struct{}
	identifiers map[[32]byte]int
	errors      []model.FieldError
}

func InferReader(format string, source io.Reader, options Options) (StreamResult, error) {
	result := StreamResult{}
	fields := map[string]*fieldEvidence{}
	hash := sha256.New()
	_, _ = hash.Write([]byte("["))
	err := Stream(format, source, func(record map[string]any) error {
		if result.Count > 0 {
			_, _ = hash.Write([]byte(","))
		}
		data, err := json.Marshal(record)
		if err != nil {
			return err
		}
		_, _ = hash.Write(data)
		result.Count++
		if len(result.Preview) < 20 {
			result.Preview = append(result.Preview, record)
		}
		for name, value := range record {
			evidence := fields[name]
			if evidence == nil {
				evidence = &fieldEvidence{kind: model.FieldNull, distinct: map[[32]byte]struct{}{}}
				fields[name] = evidence
			}
			evidence.present++
			if value == nil {
				evidence.nullable = true
				continue
			}
			text := fmt.Sprint(value)
			evidence.distinct[sha256.Sum256([]byte(text))] = struct{}{}
			if evidence.sample == nil {
				evidence.sample = value
			}
			current := scalarType(value)
			if evidence.kind == model.FieldNull {
				evidence.kind = current
			} else if evidence.kind != current {
				if isNumeric(evidence.kind) && isNumeric(current) {
					evidence.kind = model.FieldNumber
				} else {
					evidence.kind = model.FieldString
				}
			}
			if strings.TrimSpace(text) == "" {
				evidence.nullable = true
				continue
			}
			evidence.nonnull++
			if name == options.IDField || name == "case_id" || name == "id" || name == "external_id" || name == "sample_id" {
				if evidence.identifiers == nil {
					evidence.identifiers = map[[32]byte]int{}
				}
				key := sha256.Sum256([]byte(strings.TrimSpace(text)))
				if previous, exists := evidence.identifiers[key]; exists {
					evidence.errors = append(evidence.errors, model.FieldError{Field: name, Row: result.Count, Code: "duplicate_identifier", Message: fmt.Sprintf("case identifier %q duplicates row %d", text, previous)})
				} else {
					evidence.identifiers[key] = result.Count
				}
			}
		}
		return nil
	})
	if err != nil {
		return result, err
	}
	if result.Count == 0 {
		return result, errors.New("dataset is empty")
	}
	_, _ = hash.Write([]byte("]"))
	result.ContentHash = "sha256:" + hex.EncodeToString(hash.Sum(nil))
	schema := model.DatasetSchema{IDField: strings.TrimSpace(options.IDField), LabelField: options.LabelField, ReferenceFields: normalizeReferenceFields(options.ReferenceFields), SensitiveFields: normalizeReferenceFields(options.SensitiveFields), RetentionDays: max(options.RetentionDays, 0)}
	if schema.IDField == "" {
		for _, name := range []string{"case_id", "id", "external_id", "sample_id"} {
			if field := fields[name]; field != nil && field.nonnull > 0 {
				schema.IDField = name
				break
			}
		}
	}
	if schema.LabelField == "" {
		for _, name := range []string{"label", "expected_label", "reference_label", "target"} {
			if field := fields[name]; field != nil && field.nonnull > 0 {
				schema.LabelField = name
				break
			}
		}
	}
	if len(schema.ReferenceFields) == 0 {
		names := []string{"text", "transcript", "duration_seconds"}
		if options.LabelField != "" {
			names = append(names, options.LabelField)
		}
		for _, name := range names {
			if field := fields[name]; field != nil && field.nonnull > 0 {
				schema.ReferenceFields = append(schema.ReferenceFields, name)
			}
		}
		schema.ReferenceFields = normalizeReferenceFields(schema.ReferenceFields)
	}
	for name, field := range fields {
		distinct := len(field.distinct)
		schema.Fields = append(schema.Fields, model.InferredField{Name: name, Type: field.kind, SampleValue: field.sample, Nullable: field.nullable || field.present < result.Count, Distinct: distinct})
		if name != schema.IDField && name != schema.LabelField && isSliceCandidate(name, field.kind, distinct) {
			schema.SliceCandidates = append(schema.SliceCandidates, model.SliceCandidate{Field: name, Distinct: distinct, Recommended: distinct >= 2 && distinct <= 20})
		}
	}
	sort.Slice(schema.Fields, func(i, j int) bool { return schema.Fields[i].Name < schema.Fields[j].Name })
	sort.Slice(schema.SliceCandidates, func(i, j int) bool { return schema.SliceCandidates[i].Field < schema.SliceCandidates[j].Field })
	if id := fields[schema.IDField]; id == nil || id.nonnull != result.Count {
		result.Errors = append(result.Errors, model.FieldError{Field: schema.IDField, Code: "missing_identifier", Message: "case identifier is required for every record"})
	} else {
		result.Errors = append(result.Errors, id.errors...)
	}
	result.Schema = schema
	if len(result.Errors) > 0 {
		return result, ErrMissingIdentifier
	}
	return result, nil
}
