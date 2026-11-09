package server

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"net/http"
	"reflect"
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestDatasetMetadataPreservesIdentityAndVersions(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()
	dataset := postJSON(t, api.server.URL+"/api/v1/datasets", map[string]any{"name": "original"}, http.StatusCreated)
	id := dataset["id"].(string)
	ctx := context.Background()
	if _, err := api.repository.CreateImportSession(ctx, model.ImportSession{ID: "import-metadata", DatasetID: id, Status: "preview"}); err != nil {
		t.Fatal(err)
	}
	if _, err := api.repository.ConfirmImport(ctx, "import-metadata", model.DatasetVersion{ID: "immutable", DatasetID: id, Version: 1, ImportSessionID: "import-metadata", ContentHash: "sha256:original", CaseCount: 1}, []model.Case{{ID: "case-immutable", DatasetVersionID: "immutable", ExternalID: "1"}}); err != nil {
		t.Fatal(err)
	}
	beforeVersions, _ := api.repository.ListDatasetVersions(ctx, id)
	beforeCases, _ := api.repository.ListCases(ctx, "immutable")
	put := func(resourceID, payload string, status int) map[string]any {
		t.Helper()
		request, err := http.NewRequest(http.MethodPut, api.server.URL+"/api/v1/datasets/"+resourceID, bytes.NewBufferString(payload))
		if err != nil {
			t.Fatal(err)
		}
		request.Header.Set("Content-Type", "application/json")
		response, err := http.DefaultClient.Do(request)
		if err != nil {
			t.Fatal(err)
		}
		defer response.Body.Close()
		body, _ := io.ReadAll(response.Body)
		if response.StatusCode != status {
			t.Fatalf("PUT status=%d body=%s", response.StatusCode, body)
		}
		var result map[string]any
		if err := json.Unmarshal(body, &result); err != nil {
			t.Fatal(err)
		}
		return result
	}
	updated := put(id, `{"name":" revised ","description":" notes "}`, http.StatusOK)
	if updated["id"] != id || updated["name"] != "revised" || updated["description"] != "notes" || updated["created_at"] != dataset["created_at"] {
		t.Fatalf("unexpected update: %#v", updated)
	}
	retried := put(id, `{"name":"revised","description":"notes"}`, http.StatusOK)
	if !reflect.DeepEqual(updated, retried) {
		t.Fatal("repeated metadata save changed the resource")
	}
	put(id, `{"name":" "}`, http.StatusBadRequest)
	put("missing", `{"name":"valid"}`, http.StatusNotFound)
	put(id, `{"name":"valid","id":"replacement"}`, http.StatusBadRequest)
	put(id, `{"name":"valid"} {"name":"second"}`, http.StatusBadRequest)
	put(id, `{"name":42}`, http.StatusBadRequest)
	put(id, `null`, http.StatusBadRequest)
	afterVersions, _ := api.repository.ListDatasetVersions(ctx, id)
	afterCases, _ := api.repository.ListCases(ctx, "immutable")
	if !reflect.DeepEqual(beforeVersions, afterVersions) || !reflect.DeepEqual(beforeCases, afterCases) {
		t.Fatal("metadata update mutated immutable data")
	}
	if final := getJSON(t, api.server.URL+"/api/v1/datasets/"+id, http.StatusOK); !reflect.DeepEqual(final, updated) {
		t.Fatal("invalid request changed metadata")
	}
}
