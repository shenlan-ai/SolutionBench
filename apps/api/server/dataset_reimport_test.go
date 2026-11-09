package server

import (
	"context"
	"net/http"
	"reflect"
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestRepeatedDatasetUploadPreservesIndependentSourcesAndVersions(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()
	dataset := postJSON(t, api.server.URL+"/api/v1/datasets", map[string]any{"name": "reimport"}, http.StatusCreated)
	url := api.server.URL + "/api/v1/datasets/" + dataset["id"].(string) + "/imports"
	content := "id,text,label\n1,great,positive\n2,terrible,negative\n3,happy,positive\n"
	first := uploadText(t, url, "csv", "cases.csv", content)
	second := uploadText(t, url, "csv", "cases.csv", content)
	ctx := context.Background()
	source1, err := api.repository.GetArtifact(ctx, first["artifact_id"].(string))
	if err != nil {
		t.Fatal(err)
	}
	source2, err := api.repository.GetArtifact(ctx, second["artifact_id"].(string))
	if err != nil {
		t.Fatal(err)
	}
	if source1.ID == source2.ID || source1.ObjectKey == source2.ObjectKey || source1.ContentHash != source2.ContentHash {
		t.Fatalf("repeated uploads must have independent identities and equal hashes: %#v %#v", source1, source2)
	}
	for index, session := range []map[string]any{first, second} {
		references := []string{"label", "text"}
		if index == 1 {
			references = []string{"label"}
		}
		version := postJSON(t, api.server.URL+"/api/v1/import-sessions/"+session["id"].(string)+"/confirm", map[string]any{
			"id_field": "id", "label_field": "label", "reference_fields": references,
			"fields": session["schema"].(map[string]any)["fields"],
		}, http.StatusCreated)
		cases, listErr := api.repository.ListCases(ctx, version["id"].(string))
		if listErr != nil || len(cases) != 3 {
			t.Fatalf("cases=%d error=%v", len(cases), listErr)
		}
		if len(cases[0].ReferenceOutput) != len(references) {
			t.Fatalf("reference fields = %#v", cases[0].ReferenceOutput)
		}
	}
	versions, err := api.repository.ListDatasetVersions(ctx, dataset["id"].(string))
	if err != nil || len(versions) != 2 {
		t.Fatalf("versions=%d error=%v", len(versions), err)
	}
}

func TestDatasetImportContinuesAfterVersionGap(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()
	ctx := context.Background()
	dataset := postJSON(t, api.server.URL+"/api/v1/datasets", map[string]any{"name": "version gap"}, http.StatusCreated)
	datasetID := dataset["id"].(string)
	importURL := api.server.URL + "/api/v1/datasets/" + datasetID + "/imports"
	content := "id,text,label\n1,great,positive\n"
	first := uploadText(t, importURL, "csv", "cases.csv", content)
	preserved := model.DatasetVersion{ID: "kept-v2", DatasetID: datasetID, Version: 2, Status: model.DatasetVersionActive, ImportSessionID: first["id"].(string), CaseCount: 1}
	preservedCases := []model.Case{{ID: "kept-case", DatasetVersionID: preserved.ID, ExternalID: "1", Input: map[string]any{"text": "great"}, ReferenceOutput: map[string]any{"label": "positive"}}}
	if _, err := api.repository.ConfirmImport(ctx, preserved.ImportSessionID, preserved, preservedCases); err != nil {
		t.Fatal(err)
	}
	second := uploadText(t, importURL, "csv", "cases.csv", content)
	created := postJSON(t, api.server.URL+"/api/v1/import-sessions/"+second["id"].(string)+"/confirm", map[string]any{
		"id_field": "id", "label_field": "label", "reference_fields": []string{"label"},
		"fields": second["schema"].(map[string]any)["fields"],
	}, http.StatusCreated)
	if created["version"] != float64(3) {
		t.Fatalf("next version after v2 must be v3: %#v", created)
	}
	after, err := api.repository.GetDatasetVersion(ctx, preserved.ID)
	if err != nil || !reflect.DeepEqual(after, preserved) {
		t.Fatalf("preserved version changed: %#v err=%v", after, err)
	}
	cases, err := api.repository.ListCases(ctx, preserved.ID)
	if err != nil || !reflect.DeepEqual(cases, preservedCases) {
		t.Fatalf("preserved cases changed: %#v err=%v", cases, err)
	}
}
