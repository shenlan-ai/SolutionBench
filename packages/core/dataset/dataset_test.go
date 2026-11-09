package dataset

import (
	"testing"

	"github.com/xitongsys/parquet-go-source/buffer"
	"github.com/xitongsys/parquet-go/writer"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestParseCSVAndInferSchema(t *testing.T) {
	t.Parallel()

	result, err := Parse("csv", []byte("case_id,text,label,channel\n1,hello,positive,web\n2,world,negative,mobile\n"), Options{})
	if err != nil {
		t.Fatalf("Parse() error = %v", err)
	}
	if result.Schema.IDField != "case_id" || result.Schema.LabelField != "label" {
		t.Fatalf("schema identifiers = %#v", result.Schema)
	}
	if len(result.Records) != 2 || len(result.Preview) != 2 {
		t.Fatalf("records=%d preview=%d", len(result.Records), len(result.Preview))
	}
	if len(result.Schema.SliceCandidates) == 0 {
		t.Fatal("expected slice candidates")
	}
}

func TestParseJSONLRejectsDuplicateIDs(t *testing.T) {
	t.Parallel()

	_, err := Parse("jsonl", []byte("{\"case_id\":\"1\",\"text\":\"a\"}\n{\"case_id\":\"1\",\"text\":\"b\"}\n"), Options{})
	if err == nil {
		t.Fatal("Parse() accepted duplicate identifiers")
	}
}

func TestParseJSONObject(t *testing.T) {
	t.Parallel()

	result, err := Parse("json", []byte(`{"cases":[{"id":"a","text":"hello","label":"yes"},{"id":"b","text":"bye","label":"no"}]}`), Options{})
	if err != nil {
		t.Fatalf("Parse() error = %v", err)
	}
	if len(result.Records) != 2 {
		t.Fatalf("record count = %d", len(result.Records))
	}
}

func TestParseParquet(t *testing.T) {
	t.Parallel()

	type row struct {
		CaseID string `parquet:"name=case_id, type=BYTE_ARRAY, convertedtype=UTF8"`
		Text   string `parquet:"name=text, type=BYTE_ARRAY, convertedtype=UTF8"`
		Label  string `parquet:"name=label, type=BYTE_ARRAY, convertedtype=UTF8"`
	}
	file := buffer.NewBufferFile()
	parquetWriter, err := writer.NewParquetWriter(file, new(row), 1)
	if err != nil {
		t.Fatal(err)
	}
	for _, item := range []row{
		{CaseID: "1", Text: "hello", Label: "positive"},
		{CaseID: "2", Text: "bye", Label: "negative"},
	} {
		if err := parquetWriter.Write(item); err != nil {
			t.Fatal(err)
		}
	}
	if err := parquetWriter.WriteStop(); err != nil {
		t.Fatal(err)
	}
	result, err := Parse("parquet", file.Bytes(), Options{})
	if err != nil {
		t.Fatalf("Parse() error = %v", err)
	}
	if len(result.Records) != 2 || result.Schema.IDField != "case_id" {
		t.Fatalf("Parquet result = %#v", result)
	}
}

func TestToCasesProducesStableReferences(t *testing.T) {
	t.Parallel()

	records := []map[string]any{
		{"case_id": "one", "text": "hello", "label": "positive"},
	}
	schema := model.DatasetSchema{
		IDField:    "case_id",
		LabelField: "label",
		SliceCandidates: []model.SliceCandidate{
			{Field: "text", Recommended: false},
		},
	}
	cases, err := ToCases(records, schema, "dsv_1")
	if err != nil {
		t.Fatalf("ToCases() error = %v", err)
	}
	if len(cases) != 1 || cases[0].ReferenceOutput["label"] != "positive" {
		t.Fatalf("cases = %#v", cases)
	}
}

func TestToCasesExtractsArtifactReferences(t *testing.T) {
	t.Parallel()

	records := []map[string]any{{
		"case_id":                   "one",
		"image_artifact_id":         "artifact_image",
		"image_artifact_uri":        "s3://bucket/image.png",
		"image_artifact_hash":       "sha256:image",
		"image_artifact_media_type": "image/png",
		"image_artifact_size_bytes": "128",
	}}
	cases, err := ToCases(records, model.DatasetSchema{IDField: "case_id"}, "dsv_1")
	if err != nil {
		t.Fatal(err)
	}
	if len(cases[0].Artifacts) != 1 {
		t.Fatalf("artifacts = %#v", cases[0].Artifacts)
	}
	artifact := cases[0].Artifacts[0]
	if artifact.ID != "artifact_image" || artifact.URI != "s3://bucket/image.png" || artifact.SizeBytes != 128 {
		t.Fatalf("artifact = %#v", artifact)
	}
}

func TestToCasesUsesMultimodalReferenceFields(t *testing.T) {
	t.Parallel()

	records := []map[string]any{{
		"case_id":         "one",
		"text":            "recognized",
		"reference_text":  "expected",
		"reference_audio": "ref.wav",
	}}
	cases, err := ToCases(
		records,
		model.DatasetSchema{
			IDField:         "case_id",
			ReferenceFields: []string{"reference_text"},
		},
		"dsv_1",
	)
	if err != nil {
		t.Fatal(err)
	}
	if cases[0].ReferenceOutput["reference_text"] != "expected" {
		t.Fatalf("reference output = %#v", cases[0].ReferenceOutput)
	}
}
