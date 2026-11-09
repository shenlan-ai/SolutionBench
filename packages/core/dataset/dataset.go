package dataset

import (
	"bufio"
	"bytes"
	"encoding/csv"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/xitongsys/parquet-go-source/buffer"
	"github.com/xitongsys/parquet-go/parquet"
	"github.com/xitongsys/parquet-go/reader"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

var (
	ErrUnsupportedFormat = errors.New("unsupported dataset format")
	ErrMissingIdentifier = errors.New("dataset is missing a stable case identifier")
	ErrDuplicateID       = errors.New("dataset contains duplicate case identifiers")
)

type Options struct {
	IDField         string
	LabelField      string
	ReferenceFields []string
	SensitiveFields []string
	RetentionDays   int
}

type ParseResult struct {
	Records []map[string]any
	Schema  model.DatasetSchema
	Preview []map[string]any
	Errors  []model.FieldError
}

func Parse(format string, data []byte, options Options) (ParseResult, error) {
	normalizedFormat := strings.ToLower(strings.TrimSpace(format))
	normalizedFormat = strings.TrimPrefix(normalizedFormat, ".")
	if normalizedFormat == "ndjson" {
		normalizedFormat = "jsonl"
	}

	var (
		records []map[string]any
		err     error
	)
	switch normalizedFormat {
	case "csv":
		records, err = parseCSV(data)
	case "jsonl":
		records, err = parseJSONL(data)
	case "json":
		records, err = parseJSON(data)
	case "parquet":
		records, err = parseParquet(data)
	case "coco":
		records, err = parseCOCO(data)
	case "label-studio", "label_studio":
		records, err = parseLabelStudio(data)
	case "srt":
		records, err = parseSRT(data)
	case "vtt":
		records, err = parseVTT(data)
	default:
		return ParseResult{}, fmt.Errorf("%w: %s", ErrUnsupportedFormat, format)
	}
	if err != nil {
		return ParseResult{}, err
	}
	if len(records) == 0 {
		return ParseResult{}, errors.New("dataset is empty")
	}

	schema, fieldErrors := Infer(records, options)
	if len(fieldErrors) > 0 {
		return ParseResult{
			Records: records,
			Schema:  schema,
			Errors:  fieldErrors,
		}, ErrMissingIdentifier
	}
	return ParseResult{
		Records: records,
		Schema:  schema,
		Preview: Preview(records, 20),
	}, nil
}

func parseCSV(data []byte) ([]map[string]any, error) {
	reader := csv.NewReader(bufio.NewReader(bytes.NewReader(data)))
	reader.FieldsPerRecord = -1
	reader.TrimLeadingSpace = false

	header, err := reader.Read()
	if err != nil {
		return nil, fmt.Errorf("read CSV header: %w", err)
	}
	for index := range header {
		header[index] = strings.TrimSpace(header[index])
		if header[index] == "" {
			return nil, fmt.Errorf("CSV header column %d is empty", index+1)
		}
	}

	var records []map[string]any
	for rowNumber := 2; ; rowNumber++ {
		row, readErr := reader.Read()
		if errors.Is(readErr, io.EOF) {
			break
		}
		if readErr != nil {
			return nil, fmt.Errorf("read CSV row %d: %w", rowNumber, readErr)
		}
		if len(row) != len(header) {
			return nil, fmt.Errorf("CSV row %d has %d fields; expected %d", rowNumber, len(row), len(header))
		}
		record := make(map[string]any, len(header))
		for index, field := range header {
			if row[index] == "" {
				record[field] = nil
				continue
			}
			record[field] = row[index]
		}
		records = append(records, record)
	}
	return records, nil
}

func parseJSONL(data []byte) ([]map[string]any, error) {
	scanner := bufio.NewScanner(bytes.NewReader(data))
	scanner.Buffer(make([]byte, 64*1024), 16*1024*1024)

	var records []map[string]any
	for lineNumber := 1; scanner.Scan(); lineNumber++ {
		line := bytes.TrimSpace(scanner.Bytes())
		if len(line) == 0 {
			continue
		}
		var record map[string]any
		if err := json.Unmarshal(line, &record); err != nil {
			return nil, fmt.Errorf("parse JSONL line %d: %w", lineNumber, err)
		}
		records = append(records, record)
	}
	if err := scanner.Err(); err != nil {
		return nil, fmt.Errorf("scan JSONL: %w", err)
	}
	return records, nil
}

func parseJSON(data []byte) ([]map[string]any, error) {
	decoder := json.NewDecoder(bytes.NewReader(data))
	decoder.UseNumber()

	var value any
	if err := decoder.Decode(&value); err != nil {
		return nil, fmt.Errorf("parse JSON: %w", err)
	}

	var values []any
	switch typed := value.(type) {
	case []any:
		values = typed
	case map[string]any:
		for _, key := range []string{"cases", "records", "items", "data"} {
			if candidate, ok := typed[key].([]any); ok {
				values = candidate
				break
			}
		}
		if values == nil {
			values = []any{typed}
		}
	default:
		return nil, errors.New("JSON dataset must be an array or object containing an array")
	}

	records := make([]map[string]any, 0, len(values))
	for index, item := range values {
		record, ok := item.(map[string]any)
		if !ok {
			return nil, fmt.Errorf("JSON record %d must be an object", index+1)
		}
		records = append(records, record)
	}
	return records, nil
}

func parseParquet(data []byte) ([]map[string]any, error) {
	source := buffer.NewBufferFileFromBytes(data)
	metadataReader, err := reader.NewParquetColumnReader(source, 1)
	if err != nil {
		return nil, fmt.Errorf("open Parquet: %w", err)
	}
	if err := metadataReader.ReadFooter(); err != nil {
		metadataReader.ReadStop()
		return nil, fmt.Errorf("read Parquet footer: %w", err)
	}
	schema := metadataReader.Footer.GetSchema()
	metadataReader.ReadStop()
	if len(schema) == 0 {
		return nil, errors.New("parquet schema is empty")
	}
	jsonSchema, err := parquetJSONSchema(schema)
	if err != nil {
		return nil, err
	}

	parquetReader, err := reader.NewParquetReader(buffer.NewBufferFileFromBytes(data), jsonSchema, 1)
	if err != nil {
		return nil, fmt.Errorf("open Parquet with inferred schema: %w", err)
	}
	defer parquetReader.ReadStop()
	count := int(parquetReader.GetNumRows())
	if count < 0 {
		return nil, errors.New("parquet row count is invalid")
	}
	rows, err := parquetReader.ReadByNumber(count)
	if err != nil {
		return nil, fmt.Errorf("read Parquet rows: %w", err)
	}
	records := make([]map[string]any, 0, len(rows))
	for index, row := range rows {
		encoded, marshalErr := json.Marshal(row)
		if marshalErr != nil {
			return nil, fmt.Errorf("decode Parquet row %d: %w", index+1, marshalErr)
		}
		var record map[string]any
		if unmarshalErr := json.Unmarshal(encoded, &record); unmarshalErr != nil {
			return nil, fmt.Errorf("decode Parquet row %d fields: %w", index+1, unmarshalErr)
		}
		records = append(records, normalizeParquetRecord(record))
	}
	return records, nil
}

func parquetJSONSchema(schema []*parquet.SchemaElement) (string, error) {
	if len(schema) == 0 {
		return "", errors.New("parquet schema is empty")
	}
	root, _, err := parquetSchemaNode(schema, 0)
	if err != nil {
		return "", err
	}
	encoded, err := json.Marshal(root)
	if err != nil {
		return "", fmt.Errorf("encode inferred Parquet schema: %w", err)
	}
	return string(encoded), nil
}

func parquetSchemaNode(schema []*parquet.SchemaElement, index int) (map[string]any, int, error) {
	if index < 0 || index >= len(schema) {
		return nil, 0, errors.New("parquet schema index is invalid")
	}
	element := schema[index]
	tag := "name=" + element.GetName()
	if element.GetNumChildren() == 0 {
		tag += ", type=" + element.GetType().String()
		if element.ConvertedType != nil {
			tag += ", convertedtype=" + element.GetConvertedType().String()
		}
		if element.RepetitionType != nil {
			tag += ", repetitiontype=" + element.GetRepetitionType().String()
		}
		return map[string]any{"Tag": tag}, 1, nil
	}

	fields := make([]any, 0, element.GetNumChildren())
	childIndex := index + 1
	for child := 0; child < int(element.GetNumChildren()) && childIndex < len(schema); child++ {
		childNode, childSize, err := parquetSchemaNode(schema, childIndex)
		if err != nil {
			return nil, 0, err
		}
		fields = append(fields, childNode)
		childIndex += childSize
	}
	node := map[string]any{"Tag": tag, "Fields": fields}
	if element.RepetitionType != nil {
		node["Tag"] = tag + ", repetitiontype=" + element.GetRepetitionType().String()
	}
	return node, childIndex - index, nil
}

func normalizeParquetRecord(record map[string]any) map[string]any {
	normalized := make(map[string]any, len(record))
	for key, value := range record {
		normalized[normalizeParquetFieldName(key)] = value
	}
	return normalized
}

func normalizeParquetFieldName(value string) string {
	runes := []rune(value)
	result := make([]rune, 0, len(runes)+4)
	for index, current := range runes {
		if index > 0 && current >= 'A' && current <= 'Z' {
			previous := runes[index-1]
			if previous >= 'a' && previous <= 'z' {
				result = append(result, '_')
			}
		}
		if current >= 'A' && current <= 'Z' {
			current += 'a' - 'A'
		}
		result = append(result, current)
	}
	return string(result)
}

func Infer(records []map[string]any, options Options) (model.DatasetSchema, []model.FieldError) {
	idField := strings.TrimSpace(options.IDField)
	if idField == "" {
		idField = detectIDField(records)
	}

	schema := model.DatasetSchema{
		IDField:         idField,
		LabelField:      detectLabelField(records, options.LabelField),
		ReferenceFields: detectReferenceFields(records, options.ReferenceFields, options.LabelField),
		SensitiveFields: normalizeReferenceFields(options.SensitiveFields),
		RetentionDays:   max(options.RetentionDays, 0),
	}
	if idField == "" {
		return schema, []model.FieldError{{
			Code:    "missing_identifier",
			Message: "no stable case identifier column was found; configure id_field explicitly",
		}}
	}

	fieldNames := collectFieldNames(records)
	typeEvidence := make(map[string][]any, len(fieldNames))
	for _, fieldName := range fieldNames {
		for rowIndex, record := range records {
			value, exists := record[fieldName]
			if !exists || value == nil {
				continue
			}
			typeEvidence[fieldName] = append(typeEvidence[fieldName], value)
			_ = rowIndex
		}
	}

	fieldErrors := make([]model.FieldError, 0)
	caseIDs := make(map[string]int, len(records))
	for rowIndex, record := range records {
		rawID, exists := record[idField]
		if !exists || rawID == nil || strings.TrimSpace(fmt.Sprint(rawID)) == "" {
			fieldErrors = append(fieldErrors, model.FieldError{
				Field:   idField,
				Row:     rowIndex + 1,
				Code:    "missing_identifier",
				Message: "case identifier is required",
			})
			continue
		}
		caseID := strings.TrimSpace(fmt.Sprint(rawID))
		if previous, duplicate := caseIDs[caseID]; duplicate {
			fieldErrors = append(fieldErrors, model.FieldError{
				Field:   idField,
				Row:     rowIndex + 1,
				Code:    "duplicate_identifier",
				Message: fmt.Sprintf("case identifier %q duplicates row %d", caseID, previous+1),
			})
			continue
		}
		caseIDs[caseID] = rowIndex
	}

	for _, fieldName := range fieldNames {
		distinct := distinctCount(records, fieldName)
		fieldType := inferFieldType(typeEvidence[fieldName])
		var sample any
		if values := typeEvidence[fieldName]; len(values) > 0 {
			sample = values[0]
		}
		schema.Fields = append(schema.Fields, model.InferredField{
			Name:        fieldName,
			Type:        fieldType,
			Nullable:    nullable(records, fieldName),
			Distinct:    distinct,
			SampleValue: sample,
		})
		if fieldName != idField && fieldName != schema.LabelField && isSliceCandidate(fieldName, fieldType, distinct) {
			schema.SliceCandidates = append(schema.SliceCandidates, model.SliceCandidate{
				Field:       fieldName,
				Distinct:    distinct,
				Recommended: distinct >= 2 && distinct <= 20 && fieldName != idField,
			})
		}
	}
	sort.Slice(schema.Fields, func(i, j int) bool { return schema.Fields[i].Name < schema.Fields[j].Name })
	sort.Slice(schema.SliceCandidates, func(i, j int) bool {
		return schema.SliceCandidates[i].Field < schema.SliceCandidates[j].Field
	})
	return schema, fieldErrors
}

func ToCases(
	records []map[string]any,
	schema model.DatasetSchema,
	versionID string,
) ([]model.Case, error) {
	cases := make([]model.Case, 0, len(records))
	for index, record := range records {
		storedRecord := redactRecord(record, schema.SensitiveFields)
		externalID := strings.TrimSpace(fmt.Sprint(storedRecord[schema.IDField]))
		reference := make(map[string]any)
		if schema.LabelField != "" {
			if label, ok := storedRecord[schema.LabelField]; ok {
				key := schema.LabelField
				if schema.LabelField != "text" && schema.LabelField != "transcript" && schema.LabelField != "duration_seconds" {
					key = "label"
				}
				reference[key] = normalizeLabel(label)
			}
		}
		for _, field := range schema.ReferenceFields {
			if value, ok := storedRecord[field]; ok && value != nil {
				reference[field] = value
			}
		}
		slices := make(map[string]string)
		for _, candidate := range schema.SliceCandidates {
			if !candidate.Recommended {
				continue
			}
			if value, ok := storedRecord[candidate.Field]; ok && value != nil {
				slices[candidate.Field] = fmt.Sprint(value)
			}
		}
		contentHash, err := hashRecord(storedRecord)
		if err != nil {
			return nil, err
		}
		artifacts := extractArtifactRefs(record)
		cases = append(cases, model.Case{
			DatasetVersionID: versionID,
			ExternalID:       externalID,
			Input:            storedRecord,
			ReferenceOutput:  reference,
			Slices:           slices,
			Artifacts:        artifacts,
			Ordinal:          index,
			ContentHash:      contentHash,
		})
	}
	return cases, nil
}

func redactRecord(record map[string]any, sensitiveFields []string) map[string]any {
	result := make(map[string]any, len(record))
	for key, value := range record {
		result[key] = value
	}
	for _, field := range sensitiveFields {
		if _, ok := result[field]; ok {
			result[field] = "[redacted]"
		}
	}
	return result
}

func extractArtifactRefs(record map[string]any) []model.ArtifactRef {
	artifacts := make([]model.ArtifactRef, 0, len(record)/4)
	for field, rawID := range record {
		if rawID == nil || !strings.HasSuffix(field, "artifact_id") {
			continue
		}
		artifactID := strings.TrimSpace(fmt.Sprint(rawID))
		if artifactID == "" {
			continue
		}
		prefix := strings.TrimSuffix(field, "artifact_id")
		artifact := model.ArtifactRef{
			ID:          artifactID,
			ObjectKey:   optionalString(record, prefix+"artifact_object_key"),
			URI:         optionalString(record, prefix+"artifact_uri"),
			ContentHash: optionalString(record, prefix+"artifact_hash"),
			MediaType:   optionalString(record, prefix+"artifact_media_type"),
			SizeBytes:   optionalInt64(record, prefix+"artifact_size_bytes"),
		}
		artifacts = append(artifacts, artifact)
	}
	sort.Slice(artifacts, func(i, j int) bool { return artifacts[i].ID < artifacts[j].ID })
	return artifacts
}

func optionalString(record map[string]any, field string) string {
	value, ok := record[field]
	if !ok || value == nil {
		return ""
	}
	return strings.TrimSpace(fmt.Sprint(value))
}

func optionalInt64(record map[string]any, field string) int64 {
	value, ok := record[field]
	if !ok || value == nil {
		return 0
	}
	parsed, _ := strconv.ParseInt(strings.TrimSpace(fmt.Sprint(value)), 10, 64)
	return parsed
}

func Preview(records []map[string]any, limit int) []map[string]any {
	if limit <= 0 || limit > len(records) {
		limit = len(records)
	}
	preview := make([]map[string]any, 0, limit)
	preview = append(preview, records[:limit]...)
	return preview
}

func detectIDField(records []map[string]any) string {
	candidates := []string{"case_id", "id", "external_id", "sample_id"}
	for _, candidate := range candidates {
		for _, record := range records {
			if value, ok := record[candidate]; ok && value != nil && fmt.Sprint(value) != "" {
				return candidate
			}
		}
	}
	return ""
}

func detectLabelField(records []map[string]any, configured string) string {
	if configured != "" {
		return configured
	}
	candidates := []string{"label", "expected_label", "reference_label", "target"}
	for _, candidate := range candidates {
		for _, record := range records {
			if value, ok := record[candidate]; ok && value != nil && fmt.Sprint(value) != "" {
				return candidate
			}
		}
	}
	return ""
}

func detectReferenceFields(records []map[string]any, configured []string, labelField string) []string {
	if len(configured) > 0 {
		return normalizeReferenceFields(configured)
	}
	candidates := []string{"text", "transcript", "duration_seconds"}
	result := make([]string, 0, len(candidates)+1)
	if labelField != "" && labelField != "text" && labelField != "transcript" && labelField != "duration_seconds" {
		result = append(result, labelField)
	}
	for _, candidate := range candidates {
		for _, record := range records {
			if value, ok := record[candidate]; ok && value != nil && fmt.Sprint(value) != "" {
				result = append(result, candidate)
				break
			}
		}
	}
	return normalizeReferenceFields(result)
}

func normalizeReferenceFields(fields []string) []string {
	seen := make(map[string]struct{}, len(fields))
	result := make([]string, 0, len(fields))
	for _, field := range fields {
		field = strings.TrimSpace(field)
		if field == "" {
			continue
		}
		if _, exists := seen[field]; exists {
			continue
		}
		seen[field] = struct{}{}
		result = append(result, field)
	}
	sort.Strings(result)
	return result
}

func collectFieldNames(records []map[string]any) []string {
	fieldSet := make(map[string]struct{})
	for _, record := range records {
		for field := range record {
			fieldSet[field] = struct{}{}
		}
	}
	fields := make([]string, 0, len(fieldSet))
	for field := range fieldSet {
		fields = append(fields, field)
	}
	sort.Strings(fields)
	return fields
}

func inferFieldType(values []any) model.FieldType {
	if len(values) == 0 {
		return model.FieldNull
	}
	candidate := model.FieldNull
	for _, value := range values {
		current := scalarType(value)
		switch {
		case candidate == model.FieldNull:
			candidate = current
		case candidate == current:
		case isNumeric(candidate) && isNumeric(current):
			candidate = model.FieldNumber
		default:
			candidate = model.FieldString
		}
	}
	return candidate
}

func scalarType(value any) model.FieldType {
	switch typed := value.(type) {
	case nil:
		return model.FieldNull
	case bool:
		return model.FieldBoolean
	case int, int8, int16, int32, int64, uint, uint8, uint16, uint32, uint64:
		return model.FieldInteger
	case float32, float64, json.Number:
		if number, ok := typed.(json.Number); ok {
			if _, err := number.Int64(); err == nil {
				return model.FieldInteger
			}
		}
		return model.FieldNumber
	case time.Time:
		return model.FieldDatetime
	case map[string]any:
		return model.FieldObject
	case []any:
		return model.FieldArray
	case string:
		trimmed := strings.TrimSpace(typed)
		if trimmed == "" {
			return model.FieldNull
		}
		if _, err := strconv.ParseBool(trimmed); err == nil {
			return model.FieldBoolean
		}
		if _, err := strconv.ParseInt(trimmed, 10, 64); err == nil {
			return model.FieldInteger
		}
		if _, err := strconv.ParseFloat(trimmed, 64); err == nil {
			return model.FieldNumber
		}
		if _, err := time.Parse(time.RFC3339, trimmed); err == nil {
			return model.FieldDatetime
		}
		return model.FieldString
	default:
		return model.FieldString
	}
}

func isNumeric(fieldType model.FieldType) bool {
	return fieldType == model.FieldInteger || fieldType == model.FieldNumber
}

func nullable(records []map[string]any, field string) bool {
	for _, record := range records {
		value, ok := record[field]
		if !ok || value == nil || strings.TrimSpace(fmt.Sprint(value)) == "" {
			return true
		}
	}
	return false
}

func distinctCount(records []map[string]any, field string) int {
	values := make(map[string]struct{})
	for _, record := range records {
		value, ok := record[field]
		if !ok || value == nil {
			continue
		}
		values[fmt.Sprint(value)] = struct{}{}
	}
	return len(values)
}

func isSliceCandidate(field string, fieldType model.FieldType, distinct int) bool {
	if strings.HasPrefix(field, "_") || distinct == 0 || distinct > 100 {
		return false
	}
	switch fieldType {
	case model.FieldString, model.FieldBoolean, model.FieldInteger:
		return true
	case model.FieldNumber, model.FieldDatetime, model.FieldObject, model.FieldArray, model.FieldNull:
		return false
	default:
		return false
	}
}

func normalizeLabel(value any) string {
	return strings.TrimSpace(fmt.Sprint(value))
}

func hashRecord(record map[string]any) (string, error) {
	encoded, err := json.Marshal(record)
	if err != nil {
		return "", fmt.Errorf("marshal dataset record: %w", err)
	}
	sum := sha256Bytes(encoded)
	return "sha256:" + sum, nil
}
