package server

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/shenlan-ai/SolutionBench/packages/core/artifact"
	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/metrics"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/statistics"
)

type runGroupRequest struct {
	Name   string            `json:"name"`
	TaskID string            `json:"task_id"`
	Tags   map[string]string `json:"tags"`
}

func (app *App) createRunGroup(context *gin.Context) {
	var request runGroupRequest
	if !app.bindJSON(context, &request) {
		return
	}
	request.Name = strings.TrimSpace(request.Name)
	if request.Name == "" || request.TaskID == "" {
		app.writeError(context, http.StatusBadRequest, "invalid_run_group", "name and task_id are required", nil)
		return
	}
	if _, err := app.Repository.GetTask(context, request.TaskID); err != nil {
		mapStoreError(context, app, err, "task")
		return
	}
	now := time.Now().UTC()
	group, err := app.Repository.CreateRunGroup(context, model.RunGroup{
		ID:        common.NewID("group"),
		Name:      request.Name,
		TaskID:    request.TaskID,
		Tags:      request.Tags,
		CreatedAt: now,
		UpdatedAt: now,
	})
	if err != nil {
		mapStoreError(context, app, err, "run group")
		return
	}
	context.JSON(http.StatusCreated, group)
}

func (app *App) listRunGroups(context *gin.Context) {
	groups, err := app.Repository.ListRunGroups(context)
	if err != nil {
		mapStoreError(context, app, err, "run groups")
		return
	}
	context.JSON(http.StatusOK, gin.H{"items": groups})
}

func (app *App) getRunGroup(context *gin.Context) {
	group, err := app.Repository.GetRunGroup(context, context.Param("groupId"))
	if err != nil {
		mapStoreError(context, app, err, "run group")
		return
	}
	members, err := app.Repository.ListRunGroupMembers(context, group.ID)
	if err != nil {
		mapStoreError(context, app, err, "run group members")
		return
	}
	context.JSON(http.StatusOK, gin.H{"group": group, "run_ids": members})
}

func (app *App) addRunGroupMember(context *gin.Context) {
	var request struct {
		RunID string `json:"run_id"`
	}
	if !app.bindJSON(context, &request) {
		return
	}
	if strings.TrimSpace(request.RunID) == "" {
		app.writeError(context, http.StatusBadRequest, "invalid_member", "run_id is required", nil)
		return
	}
	if err := app.Repository.AddRunGroupMember(context, context.Param("groupId"), request.RunID, time.Now().UTC()); err != nil {
		mapStoreError(context, app, err, "run group member")
		return
	}
	app.getRunGroup(context)
}

func (app *App) setRunGroupBaseline(context *gin.Context) {
	var request struct {
		RunID string `json:"run_id"`
	}
	if !app.bindJSON(context, &request) {
		return
	}
	group, err := app.Repository.SetRunGroupBaseline(context, context.Param("groupId"), request.RunID, time.Now().UTC())
	if err != nil {
		mapStoreError(context, app, err, "run group baseline")
		return
	}
	context.JSON(http.StatusOK, group)
}

func (app *App) saveComparison(context *gin.Context) {
	groupID := context.Param("groupId")
	group, err := app.Repository.GetRunGroup(context, groupID)
	if err != nil {
		mapStoreError(context, app, err, "run group")
		return
	}
	var request struct {
		Name          string   `json:"name"`
		BaselineRunID string   `json:"baseline_run_id"`
		Candidates    []string `json:"candidate_run_ids"`
	}
	if !app.bindJSON(context, &request) {
		return
	}
	baselineID := strings.TrimSpace(request.BaselineRunID)
	if baselineID == "" {
		baselineID = group.BaselineRunID
	}
	if baselineID == "" || len(request.Candidates) == 0 {
		app.writeError(context, http.StatusBadRequest, "invalid_comparison", "baseline_run_id and candidate_run_ids are required", nil)
		return
	}
	document, err := app.compareRunsDocument(context, append([]string{baselineID}, request.Candidates...))
	if err != nil {
		app.writeError(context, http.StatusBadRequest, "comparison_failed", err.Error(), nil)
		return
	}
	name := strings.TrimSpace(request.Name)
	if name == "" {
		name = "comparison"
	}
	comparison, err := app.Repository.SaveComparison(context, model.SavedComparison{
		ID:            common.NewID("comparison"),
		RunGroupID:    group.ID,
		Name:          name,
		BaselineRunID: baselineID,
		CandidateIDs:  request.Candidates,
		Document:      document,
		CreatedAt:     time.Now().UTC(),
	})
	if err != nil {
		mapStoreError(context, app, err, "saved comparison")
		return
	}
	context.JSON(http.StatusCreated, comparison)
}

func (app *App) getSavedComparison(context *gin.Context) {
	comparison, err := app.Repository.GetSavedComparison(context, context.Param("comparisonId"))
	if err != nil {
		mapStoreError(context, app, err, "saved comparison")
		return
	}
	context.JSON(http.StatusOK, comparison)
}

func (app *App) listSavedComparisons(context *gin.Context) {
	comparisons, err := app.Repository.ListSavedComparisons(context, context.Param("groupId"))
	if err != nil {
		mapStoreError(context, app, err, "saved comparisons")
		return
	}
	context.JSON(http.StatusOK, gin.H{"items": comparisons})
}

func (app *App) createGateTemplate(context *gin.Context) {
	var request struct {
		Name       string                `json:"name"`
		RunGroupID string                `json:"run_group_id"`
		Rules      []statistics.GateRule `json:"rules"`
	}
	if !app.bindJSON(context, &request) {
		return
	}
	if strings.TrimSpace(request.Name) == "" || len(request.Rules) == 0 {
		app.writeError(context, http.StatusBadRequest, "invalid_gate_template", "name and rules are required", nil)
		return
	}
	rules := make([]map[string]any, 0, len(request.Rules))
	for _, rule := range request.Rules {
		encoded, _ := json.Marshal(rule)
		var value map[string]any
		_ = json.Unmarshal(encoded, &value)
		rules = append(rules, value)
	}
	now := time.Now().UTC()
	template, err := app.Repository.CreateGateTemplate(context, model.GateTemplate{
		ID:         common.NewID("gate"),
		Name:       strings.TrimSpace(request.Name),
		RunGroupID: request.RunGroupID,
		Rules:      rules,
		CreatedAt:  now,
		UpdatedAt:  now,
	})
	if err != nil {
		mapStoreError(context, app, err, "gate template")
		return
	}
	context.JSON(http.StatusCreated, template)
}

func (app *App) listGateTemplates(context *gin.Context) {
	templates, err := app.Repository.ListGateTemplates(context, context.Query("run_group_id"))
	if err != nil {
		mapStoreError(context, app, err, "gate templates")
		return
	}
	context.JSON(http.StatusOK, gin.H{"items": templates})
}

func (app *App) evaluateGateTemplate(context *gin.Context) {
	template, err := app.Repository.GetGateTemplate(context, context.Param("templateId"))
	if err != nil {
		mapStoreError(context, app, err, "gate template")
		return
	}
	var request struct {
		BaselineRunID  string `json:"baseline_run_id"`
		CandidateRunID string `json:"candidate_run_id"`
	}
	if !app.bindJSON(context, &request) {
		return
	}
	if request.BaselineRunID == "" && template.RunGroupID != "" {
		group, groupErr := app.Repository.GetRunGroup(context, template.RunGroupID)
		if groupErr != nil {
			mapStoreError(context, app, groupErr, "run group")
			return
		}
		request.BaselineRunID = group.BaselineRunID
	}
	if request.BaselineRunID == "" || request.CandidateRunID == "" {
		app.writeError(context, http.StatusBadRequest, "invalid_gate", "baseline_run_id and candidate_run_id are required", nil)
		return
	}
	baseline, err := app.Repository.ListMetricResults(context, request.BaselineRunID)
	if err != nil {
		mapStoreError(context, app, err, "baseline metrics")
		return
	}
	candidate, err := app.Repository.ListMetricResults(context, request.CandidateRunID)
	if err != nil {
		mapStoreError(context, app, err, "candidate metrics")
		return
	}
	encoded, _ := json.Marshal(template.Rules)
	var rules []statistics.GateRule
	if err := json.Unmarshal(encoded, &rules); err != nil {
		app.writeError(context, http.StatusInternalServerError, "invalid_gate_template", err.Error(), nil)
		return
	}
	context.JSON(http.StatusOK, statistics.EvaluateGate(baseline, candidate, rules))
}

func (app *App) compareRunsDocument(context *gin.Context, runIDs []string) (map[string]any, error) {
	runs := make([]model.Run, 0, len(runIDs))
	metricResults := make(map[string][]model.MetricResult, len(runIDs))
	caseResults := make(map[string][]model.CaseResult, len(runIDs))
	for _, runID := range runIDs {
		runID = strings.TrimSpace(runID)
		run, err := app.Repository.GetRun(context, runID)
		if err != nil {
			return nil, err
		}
		runMetrics, err := app.Repository.ListMetricResults(context, runID)
		if err != nil {
			return nil, err
		}
		runResults, err := app.Repository.ListCaseResults(context, runID)
		if err != nil {
			return nil, err
		}
		runs = append(runs, run)
		metricResults[runID] = runMetrics
		caseResults[runID] = runResults
	}
	comparison, err := metrics.CompareRuns(
		runs[0], metricResults[runs[0].ID], caseResults[runs[0].ID],
		runs[1:], metricResults, caseResults,
	)
	if err != nil {
		return nil, err
	}
	encoded, err := json.Marshal(comparison)
	if err != nil {
		return nil, err
	}
	var document map[string]any
	if err := json.Unmarshal(encoded, &document); err != nil {
		return nil, err
	}
	return document, nil
}

type uploadCreateRequest struct {
	Kind          string `json:"kind"`
	TargetID      string `json:"target_id"`
	Filename      string `json:"filename"`
	MediaType     string `json:"media_type"`
	DeclaredSize  int64  `json:"declared_size"`
	ExpectedHash  string `json:"expected_hash"`
	RetentionDays int    `json:"retention_days"`
}

func (app *App) createUpload(context *gin.Context) {
	var request uploadCreateRequest
	if !app.bindJSON(context, &request) {
		return
	}
	if request.DeclaredSize <= 0 || request.DeclaredSize > app.Config.UploadLimitBytes {
		app.writeError(context, http.StatusBadRequest, "invalid_upload_size", "declared_size must be within the configured upload limit", nil)
		return
	}
	if strings.TrimSpace(request.Filename) == "" {
		app.writeError(context, http.StatusBadRequest, "invalid_upload", "filename is required", nil)
		return
	}
	id := common.NewID("upload")
	root := app.Config.UploadRoot
	if root == "" {
		root = os.TempDir()
	}
	directory := filepath.Join(root, id)
	if err := os.MkdirAll(directory, 0o700); err != nil {
		app.writeError(context, http.StatusInternalServerError, "upload_storage_failed", err.Error(), nil)
		return
	}
	tempPath := filepath.Join(directory, "data")
	file, err := os.OpenFile(tempPath, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0o600)
	if err != nil {
		app.writeError(context, http.StatusInternalServerError, "upload_storage_failed", err.Error(), nil)
		return
	}
	_ = file.Close()
	now := time.Now().UTC()
	session, err := app.Repository.CreateUploadSession(context, model.UploadSession{
		ID:           id,
		Kind:         strings.TrimSpace(request.Kind),
		TargetID:     strings.TrimSpace(request.TargetID),
		Filename:     filepath.Base(request.Filename),
		MediaType:    strings.TrimSpace(request.MediaType),
		DeclaredSize: request.DeclaredSize,
		ExpectedHash: strings.TrimSpace(request.ExpectedHash),
		ChunkSize:    app.Config.UploadChunkBytes,
		Status:       "open",
		TempPath:     tempPath,
		CreatedAt:    now,
		UpdatedAt:    now,
		ExpiresAt:    now.Add(app.Config.UploadTTL),
	})
	if err != nil {
		_ = os.RemoveAll(directory)
		mapStoreError(context, app, err, "upload")
		return
	}
	_ = request.RetentionDays
	context.JSON(http.StatusCreated, session)
}

func (app *App) getUpload(context *gin.Context) {
	session, err := app.Repository.GetUploadSession(context, context.Param("uploadId"))
	if err != nil {
		mapStoreError(context, app, err, "upload")
		return
	}
	context.JSON(http.StatusOK, session)
}

func (app *App) uploadChunk(context *gin.Context) {
	session, err := app.Repository.GetUploadSession(context, context.Param("uploadId"))
	if err != nil {
		mapStoreError(context, app, err, "upload")
		return
	}
	if session.Status != "open" || session.CompletedAt != nil {
		app.writeError(context, http.StatusConflict, "upload_closed", "upload is not open", nil)
		return
	}
	offset, err := strconv.ParseInt(context.Query("offset"), 10, 64)
	if err != nil || offset != session.NextOffset {
		app.writeError(context, http.StatusConflict, "invalid_offset", fmt.Sprintf("next offset is %d", session.NextOffset), nil)
		return
	}
	data, err := io.ReadAll(io.LimitReader(context.Request.Body, session.ChunkSize+1))
	if err != nil || int64(len(data)) > session.ChunkSize {
		app.writeError(context, http.StatusBadRequest, "invalid_chunk", "chunk exceeds the declared chunk size", nil)
		return
	}
	expectedHash := strings.TrimSpace(context.GetHeader("X-Chunk-SHA256"))
	if expectedHash != "" && !hashMatches(data, expectedHash) {
		app.writeError(context, http.StatusBadRequest, "invalid_chunk_hash", "chunk hash does not match", nil)
		return
	}
	if session.ReceivedSize+int64(len(data)) > session.DeclaredSize {
		app.writeError(context, http.StatusBadRequest, "upload_size_exceeded", "upload exceeds declared size", nil)
		return
	}
	file, err := os.OpenFile(session.TempPath, os.O_WRONLY, 0o600)
	if err != nil {
		app.writeError(context, http.StatusInternalServerError, "upload_storage_failed", err.Error(), nil)
		return
	}
	if _, err := file.WriteAt(data, offset); err != nil {
		_ = file.Close()
		app.writeError(context, http.StatusInternalServerError, "upload_write_failed", err.Error(), nil)
		return
	}
	if err := file.Close(); err != nil {
		app.writeError(context, http.StatusInternalServerError, "upload_write_failed", err.Error(), nil)
		return
	}
	session.ReceivedSize += int64(len(data))
	session.NextOffset = offset + int64(len(data))
	session.UpdatedAt = time.Now().UTC()
	updated, err := app.Repository.UpdateUploadSession(context, session)
	if err != nil {
		mapStoreError(context, app, err, "upload")
		return
	}
	context.JSON(http.StatusOK, updated)
}

func (app *App) completeUpload(context *gin.Context) {
	session, err := app.Repository.GetUploadSession(context, context.Param("uploadId"))
	if err != nil {
		mapStoreError(context, app, err, "upload")
		return
	}
	if session.Status != "open" {
		app.writeError(context, http.StatusConflict, "upload_closed", "upload is not open", nil)
		return
	}
	if session.ReceivedSize != session.DeclaredSize {
		app.writeError(context, http.StatusConflict, "upload_incomplete", "upload size does not match declared size", nil)
		return
	}
	file, err := os.Open(session.TempPath)
	if err != nil {
		app.writeError(context, http.StatusInternalServerError, "upload_read_failed", err.Error(), nil)
		return
	}
	hasher := sha256.New()
	if _, err := io.Copy(hasher, file); err != nil {
		_ = file.Close()
		app.writeError(context, http.StatusInternalServerError, "upload_hash_failed", err.Error(), nil)
		return
	}
	_ = file.Close()
	actualHash := "sha256:" + hex.EncodeToString(hasher.Sum(nil))
	if session.ExpectedHash != "" && session.ExpectedHash != actualHash {
		app.writeError(context, http.StatusBadRequest, "upload_hash_mismatch", "completed upload hash does not match", nil)
		return
	}
	file, err = os.Open(session.TempPath)
	if err != nil {
		app.writeError(context, http.StatusInternalServerError, "upload_read_failed", err.Error(), nil)
		return
	}
	kind := model.ArtifactKind(session.Kind)
	if kind == "" {
		kind = model.ArtifactMedia
	}
	record, err := app.Artifacts.Put(context, artifact.PutRequest{
		Kind:        kind,
		Key:         fmt.Sprintf("uploads/%s/%s", session.ID, session.Filename),
		ContentType: session.MediaType,
		SizeBytes:   session.DeclaredSize,
		Reader:      file,
	})
	_ = file.Close()
	if err != nil {
		app.writeError(context, http.StatusBadGateway, "artifact_store_failed", err.Error(), nil)
		return
	}
	record.ContentHash = actualHash
	record, err = app.Repository.CreateArtifact(context, record)
	if err != nil {
		mapStoreError(context, app, err, "artifact")
		return
	}
	now := time.Now().UTC()
	session.Status = "completed"
	session.ArtifactID = record.ID
	session.CompletedAt = &now
	session.UpdatedAt = now
	updated, err := app.Repository.UpdateUploadSession(context, session)
	if err != nil {
		mapStoreError(context, app, err, "upload")
		return
	}
	_ = os.RemoveAll(filepath.Dir(session.TempPath))
	context.JSON(http.StatusOK, updated)
}

func (app *App) cancelUpload(context *gin.Context) {
	session, err := app.Repository.GetUploadSession(context, context.Param("uploadId"))
	if err != nil {
		mapStoreError(context, app, err, "upload")
		return
	}
	_ = os.RemoveAll(filepath.Dir(session.TempPath))
	session.Status = "cancelled"
	now := time.Now().UTC()
	session.CompletedAt = &now
	session.UpdatedAt = now
	updated, err := app.Repository.UpdateUploadSession(context, session)
	if err != nil {
		mapStoreError(context, app, err, "upload")
		return
	}
	context.JSON(http.StatusOK, updated)
}

func hashMatches(data []byte, expected string) bool {
	hash := sha256.Sum256(data)
	values := []string{"sha256:" + hex.EncodeToString(hash[:]), hex.EncodeToString(hash[:])}
	for _, value := range values {
		if strings.EqualFold(strings.TrimSpace(expected), value) {
			return true
		}
	}
	return false
}

func (app *App) listAuditEvents(context *gin.Context) {
	after, _ := strconv.ParseInt(context.Query("cursor"), 10, 64)
	limit, _ := strconv.Atoi(context.Query("limit"))
	events, err := app.Repository.ListAudit(context, model.AuditQuery{
		ClientType:    context.Query("client_type"),
		Operation:     context.Query("operation"),
		CorrelationID: context.Query("correlation_id"),
		ResourceType:  context.Query("resource_type"),
		ResourceID:    context.Query("resource_id"),
		Outcome:       context.Query("outcome"),
		AfterID:       after,
		Limit:         limit,
	})
	if err != nil {
		mapStoreError(context, app, err, "audit events")
		return
	}
	response := gin.H{"items": events}
	if len(events) > 0 {
		response["next_cursor"] = events[len(events)-1].ID
	}
	context.JSON(http.StatusOK, response)
}

func (app *App) cleanupRetention(context *gin.Context) {
	var request struct {
		DryRun bool `json:"dry_run"`
		Limit  int  `json:"limit"`
	}
	if context.Request.ContentLength > 0 && !app.bindJSON(context, &request) {
		return
	}
	if request.Limit <= 0 || request.Limit > 1000 {
		request.Limit = 100
	}
	now := time.Now().UTC()
	artifacts, err := app.Repository.ListExpiredArtifacts(context, now, request.Limit)
	if err != nil {
		mapStoreError(context, app, err, "expired artifacts")
		return
	}
	uploads, err := app.Repository.ListExpiredUploadSessions(context, now, request.Limit)
	if err != nil {
		mapStoreError(context, app, err, "expired uploads")
		return
	}
	result := gin.H{
		"dry_run":           request.DryRun,
		"artifacts":         artifacts,
		"uploads":           uploads,
		"deleted_artifacts": 0,
		"deleted_uploads":   0,
	}
	if !request.DryRun {
		deletedArtifacts := 0
		for _, record := range artifacts {
			if err := app.Artifacts.Delete(context, record); err != nil && !errors.Is(err, artifact.ErrNotFound) {
				app.writeError(context, http.StatusBadGateway, "artifact_cleanup_failed", err.Error(), nil)
				return
			}
			if err := app.Repository.MarkArtifactDeleted(context, record.ID, now); err != nil {
				mapStoreError(context, app, err, "artifact")
				return
			}
			deletedArtifacts++
		}
		deletedUploads := 0
		for _, session := range uploads {
			_ = os.RemoveAll(filepath.Dir(session.TempPath))
			session.Status = "expired"
			session.CompletedAt = &now
			session.UpdatedAt = now
			if _, err := app.Repository.UpdateUploadSession(context, session); err != nil {
				mapStoreError(context, app, err, "upload")
				return
			}
			deletedUploads++
		}
		result["deleted_artifacts"] = deletedArtifacts
		result["deleted_uploads"] = deletedUploads
	}
	context.JSON(http.StatusOK, result)
}
