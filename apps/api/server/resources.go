package server

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/store"

	"github.com/gin-gonic/gin"

	"github.com/shenlan-ai/SolutionBench/packages/contracts"
	"github.com/shenlan-ai/SolutionBench/packages/core/artifact"
	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	datasetpkg "github.com/shenlan-ai/SolutionBench/packages/core/dataset"
	"github.com/shenlan-ai/SolutionBench/packages/core/mapping"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	coreschema "github.com/shenlan-ai/SolutionBench/packages/core/schema"
	httprunner "github.com/shenlan-ai/SolutionBench/runners/http"
)

type taskCreateRequest struct {
	ID              string              `json:"id"`
	Name            string              `json:"name"`
	Version         string              `json:"version"`
	TaskKind        model.TaskKind      `json:"task_kind"`
	Labels          []string            `json:"labels"`
	InputSchema     map[string]any      `json:"input_schema"`
	OutputSchema    map[string]any      `json:"output_schema"`
	ReferenceSchema map[string]any      `json:"reference_schema"`
	AssetSchema     map[string]any      `json:"asset_schema"`
	MetricConfig    *model.MetricConfig `json:"metric_config"`
}

func (app *App) createTask(context *gin.Context) {
	var request taskCreateRequest
	if !app.bindJSON(context, &request) {
		return
	}
	if request.MetricConfig != nil {
		app.writeError(
			context,
			http.StatusUnprocessableEntity,
			"migration_required",
			"Task metric_config is no longer accepted; select an EvaluationTemplate in the BenchmarkPlan",
			gin.H{"concept": "task-metric-config", "replacement": "/api/v1/evaluation-templates"},
		)
		return
	}
	inputSchema, _ := common.CanonicalJSON(request.InputSchema)
	outputSchema, _ := common.CanonicalJSON(request.OutputSchema)
	referenceSchema, _ := common.CanonicalJSON(request.ReferenceSchema)
	assetSchema, _ := common.CanonicalJSON(request.AssetSchema)
	labels := request.Labels
	if labels == nil {
		labels = []string{}
	}
	id := request.ID
	if strings.TrimSpace(id) == "" {
		id = common.NewKebabID("task")
	}
	task := model.Task{
		ID:              id,
		Name:            request.Name,
		Version:         request.Version,
		Kind:            request.TaskKind,
		Labels:          labels,
		InputSchema:     inputSchema,
		OutputSchema:    outputSchema,
		ReferenceSchema: referenceSchema,
		AssetSchema:     assetSchema,
		CreatedAt:       time.Now().UTC(),
		SchemaVersion:   2,
	}
	contractTask := map[string]any{
		"api_version":   "solutionbench/v1",
		"kind":          "Task",
		"id":            task.ID,
		"name":          task.Name,
		"version":       task.Version,
		"task_kind":     string(task.Kind),
		"labels":        labels,
		"input_schema":  request.InputSchema,
		"output_schema": request.OutputSchema,
	}
	if request.ReferenceSchema != nil {
		contractTask["reference_schema"] = request.ReferenceSchema
	}
	if request.AssetSchema != nil {
		contractTask["asset_schema"] = request.AssetSchema
	}
	if err := contracts.ValidateTask(jsonValue(contractTask)); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_task", err.Error(), nil)
		return
	}
	if err := task.Validate(); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_task", err.Error(), nil)
		return
	}
	created, err := app.Repository.CreateTask(context, task)
	if err != nil {
		mapStoreError(context, app, err, "task")
		return
	}
	context.JSON(http.StatusCreated, created)
}

func (app *App) getTask(context *gin.Context) {
	task, err := app.Repository.GetTask(context, context.Param("taskId"))
	if err != nil {
		mapStoreError(context, app, err, "task")
		return
	}
	if !app.requireActiveResource(context, model.ResourceRef{Kind: "tasks", ID: task.ID}) {
		return
	}
	context.JSON(http.StatusOK, task)
}

type datasetCreateRequest struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

func (app *App) createDataset(context *gin.Context) {
	var request datasetCreateRequest
	if !app.bindJSON(context, &request) {
		return
	}
	if strings.TrimSpace(request.Name) == "" {
		app.writeError(context, http.StatusBadRequest, "invalid_dataset", "name is required", nil)
		return
	}
	now := time.Now().UTC()
	created, err := app.Repository.CreateDataset(context, model.Dataset{
		ID:          common.NewID("dataset"),
		Name:        strings.TrimSpace(request.Name),
		Description: strings.TrimSpace(request.Description),
		CreatedAt:   now,
		UpdatedAt:   now,
	})
	if err != nil {
		mapStoreError(context, app, err, "dataset")
		return
	}
	context.JSON(http.StatusCreated, created)
}

func (app *App) getDataset(context *gin.Context) {
	dataset, err := app.Repository.GetDataset(context, context.Param("datasetId"))
	if err != nil {
		mapStoreError(context, app, err, "dataset")
		return
	}
	if !app.requireActiveResource(context, model.ResourceRef{Kind: "datasets", ID: dataset.ID}) {
		return
	}
	context.JSON(http.StatusOK, dataset)
}

func (app *App) updateDatasetMetadata(context *gin.Context) {
	var request datasetCreateRequest
	decoder := json.NewDecoder(context.Request.Body)
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(&request); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_json", err.Error(), nil)
		return
	}
	if err := decoder.Decode(new(any)); err != io.EOF {
		app.writeError(context, http.StatusBadRequest, "invalid_json", "request must contain one JSON object", nil)
		return
	}
	name := strings.TrimSpace(request.Name)
	if name == "" {
		app.writeError(context, http.StatusBadRequest, "invalid_dataset", "name is required", nil)
		return
	}
	dataset, err := app.Repository.UpdateDatasetMetadata(context, context.Param("datasetId"), name, strings.TrimSpace(request.Description))
	if err != nil {
		mapStoreError(context, app, err, "dataset")
		return
	}
	context.JSON(http.StatusOK, dataset)
}

func (app *App) importDataset(context *gin.Context) {
	if _, err := app.Repository.GetDataset(context, context.Param("datasetId")); err != nil {
		mapStoreError(context, app, err, "dataset")
		return
	}
	format := strings.ToLower(strings.TrimSpace(context.PostForm("format")))
	if format == "" {
		app.writeError(context, http.StatusBadRequest, "missing_format", "format is required", nil)
		return
	}
	var (
		source         io.ReadCloser
		artifactRecord model.Artifact
		filename       string
		err            error
	)
	artifactID := strings.TrimSpace(context.PostForm("artifact_id"))
	uploadID := strings.TrimSpace(context.PostForm("upload_id"))
	if uploadID != "" {
		session, sessionErr := app.Repository.GetUploadSession(context, uploadID)
		if sessionErr != nil {
			mapStoreError(context, app, sessionErr, "upload")
			return
		}
		if session.Status != "completed" || session.ArtifactID == "" {
			app.writeError(context, http.StatusConflict, "upload_incomplete", "upload must be completed before import", nil)
			return
		}
		artifactID = session.ArtifactID
		if filename == "" {
			filename = session.Filename
		}
	}
	if artifactID != "" {
		artifactRecord, err = app.Repository.GetArtifact(context, artifactID)
		if err != nil {
			mapStoreError(context, app, err, "artifact")
			return
		}
		reader, openErr := app.Artifacts.Open(context, artifactRecord)
		if openErr != nil {
			app.writeError(context, http.StatusBadGateway, "artifact_read_failed", openErr.Error(), nil)
			return
		}
		source = reader
		if filename == "" {
			filename = filepath.Base(artifactRecord.ObjectKey)
		}
	} else {
		fileHeader, fileErr := context.FormFile("file")
		if fileErr != nil {
			app.writeError(context, http.StatusBadRequest, "missing_file", "file, artifact_id, or upload_id is required", nil)
			return
		}
		filename = filepath.Base(fileHeader.Filename)
		if fileHeader.Size > app.Config.UploadLimitBytes {
			app.writeError(context, http.StatusBadRequest, "upload_limit_exceeded", "file exceeds the configured import limit", nil)
			return
		}
		source, err = fileHeader.Open()
		if err != nil {
			app.writeError(context, http.StatusBadRequest, "invalid_upload", err.Error(), nil)
			return
		}
	}

	defer source.Close()
	temporary, err := os.CreateTemp("", "solutionbench-import-*")
	if err != nil {
		app.writeError(context, http.StatusInternalServerError, "import_spool_failed", err.Error(), nil)
		return
	}
	defer func() { _ = temporary.Close(); _ = os.Remove(temporary.Name()) }()
	hash := sha256.New()
	size, err := io.Copy(io.MultiWriter(temporary, hash), io.LimitReader(source, app.Config.UploadLimitBytes+1))
	if err != nil || size > app.Config.UploadLimitBytes {
		app.writeError(context, http.StatusBadRequest, "upload_limit_exceeded", "cannot read import within configured limit", nil)
		return
	}
	if _, err := temporary.Seek(0, io.SeekStart); err != nil {
		app.writeError(context, http.StatusInternalServerError, "import_spool_failed", err.Error(), nil)
		return
	}
	retentionDays, _ := strconv.Atoi(strings.TrimSpace(context.PostForm("retention_days")))
	parseResult, parseErr := datasetpkg.InferReader(format, temporary, datasetpkg.Options{
		IDField:         context.PostForm("id_field"),
		LabelField:      context.PostForm("label_field"),
		ReferenceFields: splitFormList(context.PostForm("reference_fields")),
		SensitiveFields: splitFormList(context.PostForm("sensitive_fields")),
		RetentionDays:   retentionDays,
	})
	if parseErr != nil {
		details := parseResult.Errors
		if len(details) == 0 {
			details = []model.FieldError{{
				Code:    "parse_error",
				Message: parseErr.Error(),
			}}
		}
		app.writeError(context, http.StatusBadRequest, "invalid_dataset_file", parseErr.Error(), details)
		return
	}

	contentHash := "sha256:" + hex.EncodeToString(hash.Sum(nil))
	if _, err := temporary.Seek(0, io.SeekStart); err != nil {
		app.writeError(context, http.StatusInternalServerError, "import_spool_failed", err.Error(), nil)
		return
	}
	if artifactRecord.ID == "" {
		artifactRecord, err = app.Artifacts.Put(context, artifact.PutRequest{
			Kind:        model.ArtifactDatasetSource,
			Key:         fmt.Sprintf("datasets/%s/%s/%s-%s", context.Param("datasetId"), common.NewID("source"), strings.TrimPrefix(contentHash, "sha256:"), filename),
			ContentType: mediaTypeForFormat(format),
			SizeBytes:   size,
			Reader:      temporary,
		})
		if err != nil {
			app.writeError(context, http.StatusBadGateway, "artifact_store_failed", err.Error(), nil)
			return
		}
		artifactRecord, err = app.Repository.CreateArtifact(context, artifactRecord)
		if err != nil {
			mapStoreError(context, app, err, "artifact")
			return
		}
	}
	session := model.ImportSession{
		ID:         common.NewID("import"),
		DatasetID:  context.Param("datasetId"),
		Status:     "preview",
		Format:     format,
		Filename:   filename,
		ArtifactID: artifactRecord.ID,
		Schema:     parseResult.Schema,
		Preview:    parseResult.Preview,
		Errors:     parseResult.Errors,
		CaseCount:  parseResult.Count,
		CreatedAt:  time.Now().UTC(),
	}
	created, err := app.Repository.CreateImportSession(context, session)
	if err != nil {
		mapStoreError(context, app, err, "import session")
		return
	}
	context.JSON(http.StatusAccepted, created)
}

func (app *App) listDatasetVersions(context *gin.Context) {
	serveResourcePage(context, app, func(query store.PageQuery) (store.Page[model.DatasetVersion], error) {
		query.ParentID = context.Param("datasetId")
		return app.Repository.PageDatasetVersions(context, query)
	})
}

func (app *App) getDatasetVersion(context *gin.Context) {
	item, err := app.Repository.GetDatasetVersion(context, context.Param("versionId"))
	if err != nil {
		mapStoreError(context, app, err, "dataset version")
		return
	}
	context.JSON(http.StatusOK, item)
}

func (app *App) getImportSession(context *gin.Context) {
	session, err := app.Repository.GetImportSession(context, context.Param("importId"))
	if err != nil {
		mapStoreError(context, app, err, "import session")
		return
	}
	context.JSON(http.StatusOK, session)
}

type schemaConfirmation struct {
	IDField         string                 `json:"id_field"`
	LabelField      string                 `json:"label_field"`
	ReferenceFields []string               `json:"reference_fields"`
	SensitiveFields []string               `json:"sensitive_fields"`
	RetentionDays   int                    `json:"retention_days"`
	Fields          []model.InferredField  `json:"fields"`
	SliceCandidates []model.SliceCandidate `json:"slice_candidates"`
	DataCard        model.DataCard         `json:"data_card"`
}

func (app *App) confirmImport(context *gin.Context) {
	session, err := app.Repository.GetImportSession(context, context.Param("importId"))
	if err != nil {
		mapStoreError(context, app, err, "import session")
		return
	}
	if session.ConfirmedAt != nil {
		app.writeError(context, http.StatusConflict, "import_confirmed", "import session is already confirmed", nil)
		return
	}
	var request schemaConfirmation
	if !app.bindJSON(context, &request) {
		return
	}
	if len(request.Fields) == 0 || request.IDField == "" {
		app.writeError(context, http.StatusBadRequest, "invalid_schema", "id_field and fields are required", nil)
		return
	}
	artifactRecord, err := app.Repository.GetArtifact(context, session.ArtifactID)
	if err != nil {
		mapStoreError(context, app, err, "artifact")
		return
	}
	reader, err := app.Artifacts.Open(context, artifactRecord)
	if err != nil {
		app.writeError(context, http.StatusBadGateway, "artifact_read_failed", err.Error(), nil)
		return
	}
	defer reader.Close()
	parseResult, err := datasetpkg.InferReader(session.Format, reader, datasetpkg.Options{
		IDField:         request.IDField,
		LabelField:      request.LabelField,
		ReferenceFields: request.ReferenceFields,
		SensitiveFields: request.SensitiveFields,
		RetentionDays:   request.RetentionDays,
	})
	if err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_confirmed_schema", err.Error(), parseResult.Errors)
		return
	}
	if err := validateConfirmedFields(request.Fields, parseResult.Schema.Fields); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_confirmed_schema", err.Error(), nil)
		return
	}
	schema := parseResult.Schema
	schema.Fields = request.Fields
	schema.SliceCandidates = request.SliceCandidates
	schema.LabelField = request.LabelField
	schema.ReferenceFields = request.ReferenceFields
	schema.SensitiveFields = request.SensitiveFields
	schema.RetentionDays = max(request.RetentionDays, 0)
	schema.Confirmed = true

	versions, err := app.Repository.ListDatasetVersions(context, session.DatasetID)
	if err != nil {
		mapStoreError(context, app, err, "dataset versions")
		return
	}
	versionID := common.NewID("dsv")
	contentHash := parseResult.ContentHash
	source := store.CaseSource(func(yield func([]model.Case) error) error {
		sourceReader, err := app.Artifacts.Open(context, artifactRecord)
		if err != nil {
			return err
		}
		defer sourceReader.Close()
		batch := make([]map[string]any, 0, 500)
		ordinal := 0
		flush := func() error {
			if len(batch) == 0 {
				return nil
			}
			cases, err := datasetpkg.ToCases(batch, schema, versionID)
			if err != nil {
				return err
			}
			for index := range cases {
				cases[index].ID = common.DeterministicID("case", versionID, cases[index].ExternalID)
				cases[index].Ordinal = ordinal
				ordinal++
				for artifactIndex := range cases[index].Artifacts {
					reference := &cases[index].Artifacts[artifactIndex]
					record, err := app.Repository.GetArtifact(context, reference.ID)
					if err != nil {
						return fmt.Errorf("case %s references missing artifact %s", cases[index].ExternalID, reference.ID)
					}
					if reference.URI == "" {
						reference.URI = record.URI
					}
					if reference.ObjectKey == "" {
						reference.ObjectKey = record.ObjectKey
					}
					if reference.ContentHash == "" {
						reference.ContentHash = record.ContentHash
					}
					if reference.MediaType == "" {
						reference.MediaType = record.MediaType
					}
					if reference.SizeBytes == 0 {
						reference.SizeBytes = record.SizeBytes
					}
				}
			}
			if err := yield(cases); err != nil {
				return err
			}
			batch = batch[:0]
			return nil
		}
		if err := datasetpkg.Stream(session.Format, sourceReader, func(record map[string]any) error {
			batch = append(batch, record)
			if len(batch) == 500 {
				return flush()
			}
			return nil
		}); err != nil {
			return err
		}
		return flush()
	})
	now := time.Now().UTC()
	version := model.DatasetVersion{
		ID:        versionID,
		DatasetID: session.DatasetID,
		Version:   datasetpkg.NextVersionNumber(versions),
		Status:    model.DatasetVersionActive,
		Schema:    schema,
		SourceManifest: model.SourceManifest{
			Format:   session.Format,
			Filename: session.Filename,
			Artifact: model.ArtifactRef{
				ID:          artifactRecord.ID,
				URI:         artifactRecord.URI,
				ContentHash: artifactRecord.ContentHash,
				MediaType:   artifactRecord.MediaType,
				SizeBytes:   artifactRecord.SizeBytes,
			},
			ContentHash: artifactRecord.ContentHash,
			SizeBytes:   artifactRecord.SizeBytes,
			ImportedAt:  session.CreatedAt,
		},
		CaseCount:       parseResult.Count,
		ContentHash:     contentHash,
		CreatedAt:       now,
		ConfirmedAt:     &now,
		ImportSessionID: session.ID,
		DataCard:        request.DataCard,
	}
	confirmed, err := app.Repository.ConfirmImportStream(context, session.ID, version, source)
	if err != nil {
		mapStoreError(context, app, err, "dataset version")
		return
	}
	context.JSON(http.StatusCreated, confirmed)
}

func validateConfirmedFields(
	confirmed []model.InferredField,
	inferred []model.InferredField,
) error {
	inferredByName := make(map[string]model.InferredField, len(inferred))
	for _, field := range inferred {
		inferredByName[field.Name] = field
	}
	for _, field := range confirmed {
		actual, ok := inferredByName[field.Name]
		if !ok {
			return fmt.Errorf("confirmed field %q does not exist in the source data", field.Name)
		}
		if actual.Type != field.Type {
			return fmt.Errorf("confirmed type %q for field %q does not match inferred type %q", field.Type, field.Name, actual.Type)
		}
	}
	return nil
}

//nolint:unused
func (app *App) createSolution(context *gin.Context) {
	var manifest model.SolutionManifest
	if !app.bindJSON(context, &manifest) {
		return
	}
	if err := manifest.ValidateForCreation(); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_solution", err.Error(), nil)
		return
	}
	if err := contracts.ValidateSolution(jsonValue(manifest)); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_solution", err.Error(), nil)
		return
	}
	if manifest.Provider == model.ProviderHTTP {
		if err := httprunner.ValidateManifest(manifest); err != nil {
			app.writeError(context, http.StatusBadRequest, "invalid_provider_config", err.Error(), nil)
			return
		}
	}
	task, err := app.Repository.GetTask(context, manifest.Task.ID)
	if err != nil {
		mapStoreError(context, app, err, "task")
		return
	}
	if manifest.Task.Version != task.Version || manifest.Task.Kind != string(task.Kind) {
		app.writeError(context, http.StatusBadRequest, "task_mismatch", "solution task does not match the persisted task version", nil)
		return
	}
	if _, err := mapping.Compile(manifest.Mapping); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_mapping", err.Error(), nil)
		return
	}
	if _, err := coreschema.Compile(task.OutputSchema); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_task_output_schema", err.Error(), nil)
		return
	}
	now := time.Now().UTC()
	solution := model.Solution{
		ID:        common.NewID("solution"),
		Name:      manifest.Name,
		Version:   manifest.Version,
		TaskID:    task.ID,
		Provider:  manifest.Provider,
		Manifest:  manifest,
		CreatedAt: now,
		UpdatedAt: now,
	}
	created, err := app.Repository.CreateSolution(context, solution)
	if err != nil {
		mapStoreError(context, app, err, "solution")
		return
	}
	context.JSON(http.StatusCreated, created)
}

func (app *App) getSolution(context *gin.Context) {
	solution, err := app.Repository.GetSolution(context, context.Param("solutionId"))
	if err != nil {
		mapStoreError(context, app, err, "solution")
		return
	}
	if !app.requireActiveResource(context, model.ResourceRef{Kind: "solutions", ID: solution.ID}) {
		return
	}
	context.JSON(http.StatusOK, solution)
}

func (app *App) validateSolution(context *gin.Context) {
	solution, err := app.Repository.GetSolution(context, context.Param("solutionId"))
	if err != nil {
		mapStoreError(context, app, err, "solution")
		return
	}
	errs := make([]string, 0)
	if contractErr := contracts.ValidateSolution(jsonValue(solution.Manifest)); contractErr != nil {
		errs = append(errs, contractErr.Error())
	}
	if validationErr := solution.Manifest.ValidateForCreation(); validationErr != nil {
		errs = append(errs, validationErr.Error())
	}
	if solution.Provider == model.ProviderHTTP {
		if providerErr := httprunner.ValidateManifest(solution.Manifest); providerErr != nil {
			errs = append(errs, providerErr.Error())
		}
	}
	task, taskErr := app.Repository.GetTask(context, solution.TaskID)
	if taskErr != nil {
		errs = append(errs, taskErr.Error())
	} else if solution.Manifest.Task.Version != task.Version {
		errs = append(errs, "solution task version does not match the persisted task")
	} else if _, mappingErr := mapping.Compile(solution.Manifest.Mapping); mappingErr != nil {
		errs = append(errs, mappingErr.Error())
	} else if _, schemaErr := coreschema.Compile(task.OutputSchema); schemaErr != nil {
		errs = append(errs, schemaErr.Error())
	}
	context.JSON(http.StatusOK, gin.H{"valid": len(errs) == 0, "errors": errs})
}

func (app *App) createArtifact(context *gin.Context) {
	kind := model.ArtifactKind(strings.TrimSpace(context.PostForm("kind")))
	switch kind {
	case model.ArtifactDatasetSource, model.ArtifactMedia, model.ArtifactRawResult, model.ArtifactReport:
	default:
		app.writeError(context, http.StatusBadRequest, "invalid_artifact_kind", "kind is invalid", nil)
		return
	}
	fileHeader, err := context.FormFile("file")
	if err != nil {
		app.writeError(context, http.StatusBadRequest, "missing_file", "file is required", nil)
		return
	}
	data, err := readUpload(fileHeader, app.Config.UploadLimitBytes)
	if err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_upload", err.Error(), nil)
		return
	}
	contentHash := common.HashBytes(data)
	record, err := app.Artifacts.Put(context, artifact.PutRequest{
		Kind:        kind,
		Key:         fmt.Sprintf("artifacts/%s/%s-%s", kind, strings.TrimPrefix(contentHash, "sha256:"), filepath.Base(fileHeader.Filename)),
		ContentType: fileHeader.Header.Get("Content-Type"),
		SizeBytes:   int64(len(data)),
		Reader:      bytes.NewReader(data),
	})
	if err != nil {
		app.writeError(context, http.StatusBadGateway, "artifact_store_failed", err.Error(), nil)
		return
	}
	created, err := app.Repository.CreateArtifact(context, record)
	if err != nil {
		mapStoreError(context, app, err, "artifact")
		return
	}
	context.JSON(http.StatusCreated, created)
}

func (app *App) getArtifact(context *gin.Context) {
	artifactRecord, err := app.Repository.GetArtifact(context, context.Param("artifactId"))
	if err != nil {
		mapStoreError(context, app, err, "artifact")
		return
	}
	context.JSON(http.StatusOK, artifactRecord)
}

func readUpload(fileHeader *multipart.FileHeader, limit int64) ([]byte, error) {
	if fileHeader.Size > limit {
		return nil, errors.New("uploaded file exceeds the configured limit")
	}
	file, err := fileHeader.Open()
	if err != nil {
		return nil, err
	}
	defer file.Close()
	data, err := io.ReadAll(io.LimitReader(file, limit+1))
	if err != nil {
		return nil, err
	}
	if int64(len(data)) > limit {
		return nil, errors.New("uploaded file exceeds the configured limit")
	}
	return data, nil
}

func mediaTypeForFormat(format string) string {
	switch format {
	case "csv":
		return "text/csv"
	case "json":
		return "application/json"
	case "jsonl":
		return "application/x-ndjson"
	case "parquet":
		return "application/vnd.apache.parquet"
	default:
		return "application/octet-stream"
	}
}

func splitFormList(value string) []string {
	if strings.TrimSpace(value) == "" {
		return nil
	}
	parts := strings.Split(value, ",")
	result := make([]string, 0, len(parts))
	for _, part := range parts {
		if trimmed := strings.TrimSpace(part); trimmed != "" {
			result = append(result, trimmed)
		}
	}
	return result
}

func jsonValue(value any) any {
	encoded, err := json.Marshal(value)
	if err != nil {
		return value
	}
	var decoded any
	if err := json.Unmarshal(encoded, &decoded); err != nil {
		return value
	}
	return decoded
}
