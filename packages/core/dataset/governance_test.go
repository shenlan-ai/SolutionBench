package dataset

import (
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestParseCOCOAndLabelStudio(t *testing.T) {
	t.Parallel()

	coco, err := Parse("coco", []byte(`{
		"images":[{"id":1,"file_name":"receipt.png","width":100,"height":50}],
		"categories":[{"id":1,"name":"total"}],
		"annotations":[{"id":1,"image_id":1,"category_id":1,"bbox":[10,10,20,10]}]
	}`), Options{})
	if err != nil {
		t.Fatal(err)
	}
	if coco.Records[0]["case_id"] != "coco-1" || coco.Records[0]["image_url"] != "receipt.png" {
		t.Fatalf("COCO records = %#v", coco.Records)
	}

	labelStudio, err := Parse("label-studio", []byte(`[
		{"id":7,"data":{"image":"https://example/test.png"},"annotations":[{"result":[
			{"type":"rectanglelabels","value":{"x":1,"y":2,"width":10,"height":5,"rectanglelabels":["receipt"],"text":"total"}}
		]}]}
	]`), Options{})
	if err != nil {
		t.Fatal(err)
	}
	if labelStudio.Records[0]["case_id"] != "7" || labelStudio.Records[0]["label"] != "receipt" {
		t.Fatalf("Label Studio records = %#v", labelStudio.Records)
	}
}

func TestParseSubtitlesAndGovernance(t *testing.T) {
	t.Parallel()

	parsed, err := Parse("srt", []byte("1\n00:00:01,000 --> 00:00:02,500\nhello world\n"), Options{})
	if err != nil {
		t.Fatal(err)
	}
	if parsed.Records[0]["text"] != "hello world" || parsed.Records[0]["start_seconds"] != 1.0 {
		t.Fatalf("subtitle records = %#v", parsed.Records)
	}

	baseline := []model.Case{{ExternalID: "1", ContentHash: "a"}}
	candidate := []model.Case{{ExternalID: "1", ContentHash: "b"}, {ExternalID: "2", ContentHash: "c"}}
	diff := DiffCases(baseline, candidate)
	if len(diff.Added) != 1 || len(diff.Changed) != 1 || len(diff.Removed) != 0 {
		t.Fatalf("diff = %#v", diff)
	}

	issues := DetectQualityIssues(
		[]model.Case{{
			ExternalID:      "1",
			ReferenceOutput: map[string]any{"text": "same text"},
			Artifacts: []model.ArtifactRef{
				{ID: "a", ContentHash: "same"},
				{ID: "b", ContentHash: "same"},
			},
		}},
		[]model.Case{{ExternalID: "train-1", ReferenceOutput: map[string]any{"text": "same text"}}},
	)
	if len(issues) < 2 {
		t.Fatalf("quality issues = %#v", issues)
	}
}
