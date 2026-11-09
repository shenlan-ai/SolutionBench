package server

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	coreschema "github.com/shenlan-ai/SolutionBench/packages/core/schema"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

type reviewItemUpdateRequest struct {
	Verdict      model.ReviewVerdict `json:"verdict"`
	Score        *int                `json:"score"`
	Notes        string              `json:"notes"`
	Reviewer     string              `json:"reviewer"`
	ReviewOutput map[string]any      `json:"review_output"`
}

type reviewAdjudicationRequest struct {
	Verdict      model.ReviewVerdict `json:"verdict"`
	Adjudicator  string              `json:"adjudicator"`
	ReviewOutput map[string]any      `json:"review_output"`
}

func (request reviewItemUpdateRequest) Validate() error {
	switch request.Verdict {
	case model.ReviewVerdictPending, model.ReviewVerdictPass, model.ReviewVerdictFail, model.ReviewVerdictUncertain:
	default:
		return fmt.Errorf("unsupported review verdict %q", request.Verdict)
	}
	if request.Score != nil && (*request.Score < 1 || *request.Score > 5) {
		return fmt.Errorf("review score must be between 1 and 5")
	}
	if request.Verdict != model.ReviewVerdictPending && strings.TrimSpace(request.Reviewer) == "" {
		return fmt.Errorf("reviewed items require a reviewer")
	}
	return nil
}

func (app *App) listReviews(context *gin.Context) {
	runID := strings.TrimSpace(context.Param("runId"))
	if _, err := app.Repository.GetRun(context, runID); err != nil {
		mapStoreError(context, app, err, "run")
		return
	}
	sessions, err := app.Repository.ListReviewSessions(context, runID)
	if err != nil {
		mapStoreError(context, app, err, "review sessions")
		return
	}
	context.JSON(http.StatusOK, gin.H{"items": sessions})
}

func (app *App) getReview(context *gin.Context) {
	session, err := app.reviewSessionForRun(context)
	if err != nil {
		mapStoreError(context, app, err, "review session")
		return
	}
	context.JSON(http.StatusOK, session)
}

func (app *App) listReviewItems(context *gin.Context) {
	session, err := app.reviewSessionForRun(context)
	if err != nil {
		mapStoreError(context, app, err, "review session")
		return
	}
	items, err := app.Repository.ListReviewItems(context, context.Param("reviewId"))
	if err != nil {
		mapStoreError(context, app, err, "review items")
		return
	}
	items, err = app.projectReviewItems(context, session, items)
	if err != nil {
		mapStoreError(context, app, err, "review item projection")
		return
	}
	context.JSON(http.StatusOK, gin.H{"items": items})
}

func (app *App) updateReviewItem(context *gin.Context) {
	var request reviewItemUpdateRequest
	if !app.bindJSON(context, &request) {
		return
	}
	reviewedAt := time.Now().UTC()
	session, err := app.reviewSessionForRun(context)
	if err != nil {
		mapStoreError(context, app, err, "review session")
		return
	}
	if err := app.ensureReviewItem(context, session.ID); err != nil {
		mapStoreError(context, app, err, "review item")
		return
	}
	if err := validateReviewOutput(session, request.ReviewOutput); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_review_output", err.Error(), nil)
		return
	}
	item := model.ReviewItem{
		ID:           context.Param("itemId"),
		SessionID:    context.Param("reviewId"),
		Verdict:      request.Verdict,
		Score:        request.Score,
		Notes:        strings.TrimSpace(request.Notes),
		Reviewer:     strings.TrimSpace(request.Reviewer),
		ReviewedAt:   &reviewedAt,
		ReviewOutput: request.ReviewOutput,
	}
	if request.Verdict == model.ReviewVerdictPending {
		item.Score = nil
		item.Reviewer = ""
		item.ReviewedAt = nil
	}
	if request.Verdict != model.ReviewVerdictPending {
		item.Decisions = []model.ReviewDecision{{
			ID:           common.NewID("decision"),
			ItemID:       item.ID,
			Reviewer:     item.Reviewer,
			Verdict:      item.Verdict,
			Score:        item.Score,
			Notes:        item.Notes,
			ReviewedAt:   reviewedAt,
			ReviewOutput: request.ReviewOutput,
		}}
	}
	if err := request.Validate(); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_review_item", err.Error(), nil)
		return
	}
	updated, session, err := app.Repository.UpdateReviewItem(context, item)
	if err != nil {
		mapStoreError(context, app, err, "review item")
		return
	}
	projected, err := app.projectReviewItems(context, session, []model.ReviewItem{updated})
	if err != nil {
		mapStoreError(context, app, err, "review item projection")
		return
	}
	updated = projected[0]
	context.JSON(http.StatusOK, gin.H{"item": updated, "session": session})
}

func (app *App) adjudicateReviewItem(context *gin.Context) {
	var request reviewAdjudicationRequest
	if !app.bindJSON(context, &request) {
		return
	}
	request.Adjudicator = strings.TrimSpace(request.Adjudicator)
	switch request.Verdict {
	case model.ReviewVerdictPass, model.ReviewVerdictFail, model.ReviewVerdictUncertain:
	case model.ReviewVerdictPending:
		app.writeError(context, http.StatusBadRequest, "invalid_adjudication", "verdict must be pass, fail, or uncertain", nil)
		return
	default:
		app.writeError(context, http.StatusBadRequest, "invalid_adjudication", "verdict must be pass, fail, or uncertain", nil)
		return
	}
	if request.Adjudicator == "" {
		app.writeError(context, http.StatusBadRequest, "invalid_adjudication", "adjudicator is required", nil)
		return
	}
	sessionBefore, err := app.reviewSessionForRun(context)
	if err != nil {
		mapStoreError(context, app, err, "review session")
		return
	}
	if err := app.ensureReviewItem(context, sessionBefore.ID); err != nil {
		mapStoreError(context, app, err, "review item")
		return
	}
	if err := validateReviewOutput(sessionBefore, request.ReviewOutput); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_review_output", err.Error(), nil)
		return
	}
	item, session, err := app.Repository.AdjudicateReviewItem(
		context,
		context.Param("reviewId"),
		context.Param("itemId"),
		request.Verdict,
		request.ReviewOutput,
		request.Adjudicator,
		time.Now().UTC(),
	)
	if err != nil {
		mapStoreError(context, app, err, "review item")
		return
	}
	projected, err := app.projectReviewItems(context, session, []model.ReviewItem{item})
	if err != nil {
		mapStoreError(context, app, err, "review item projection")
		return
	}
	item = projected[0]
	context.JSON(http.StatusOK, gin.H{"item": item, "session": session})
}

func validateReviewOutput(session model.ReviewSession, output map[string]any) error {
	if session.ReviewConfig == nil || len(session.ReviewConfig.OutputSchema) == 0 {
		return nil
	}
	encoded, err := json.Marshal(session.ReviewConfig.OutputSchema)
	if err != nil {
		return err
	}
	validator, err := coreschema.Compile(encoded)
	if err != nil {
		return err
	}
	return validator.Validate(output)
}

func (app *App) completeReview(context *gin.Context) {
	session, err := app.reviewSessionForRun(context)
	if err != nil {
		mapStoreError(context, app, err, "review session")
		return
	}
	items, err := app.Repository.ListReviewItems(context, session.ID)
	if err != nil {
		mapStoreError(context, app, err, "review items")
		return
	}
	if err := model.ValidateReviewCompletion(session, items); err != nil {
		app.writeError(context, http.StatusConflict, "review_incomplete", err.Error(), nil)
		return
	}
	if session.ReviewConfig != nil {
		for _, item := range items {
			output, ok := model.ResolveFinalReviewOutput(item)
			if !ok {
				app.writeError(
					context,
					http.StatusConflict,
					"review_incomplete",
					fmt.Sprintf("review item %s has no resolved structured output", item.ExternalID),
					nil,
				)
				return
			}
			if err := validateReviewOutput(session, output); err != nil {
				app.writeError(context, http.StatusConflict, "invalid_review_output", err.Error(), nil)
				return
			}
		}
	}
	session, err = app.Repository.CompleteReviewSession(context, session.ID, time.Now().UTC())
	if err != nil {
		mapStoreError(context, app, err, "review session")
		return
	}
	context.JSON(http.StatusOK, session)
}

func (app *App) publishReview(context *gin.Context) {
	session, err := app.reviewSessionForRun(context)
	if err != nil {
		mapStoreError(context, app, err, "review session")
		return
	}
	version, err := app.Process.PublishReviewDatasetVersion(
		context,
		context.Param("runId"),
		session.ID,
		time.Now().UTC(),
	)
	if err != nil {
		app.writeError(context, http.StatusConflict, "review_publication_failed", err.Error(), nil)
		return
	}
	context.JSON(http.StatusCreated, version)
}

func (app *App) projectReviewItems(
	ctx *gin.Context,
	session model.ReviewSession,
	items []model.ReviewItem,
) ([]model.ReviewItem, error) {
	if len(items) == 0 {
		return items, nil
	}
	run, err := app.Repository.GetRun(ctx, session.RunID)
	if err != nil {
		return nil, err
	}
	solution, err := app.Repository.GetSolution(ctx, run.SolutionID)
	if err != nil {
		return nil, err
	}
	hidden := session.Status == model.ReviewStatusOpen
	visibility := model.HumanReviewFullContext
	if session.ReviewConfig != nil {
		visibility = session.ReviewConfig.Visibility
	}
	for index := range items {
		blind := session.Blind || visibility == model.HumanReviewBlindOutput
		hideOutput := visibility == model.HumanReviewInputOnly
		if hideOutput && hidden {
			items[index].NormalizedOutput = map[string]any{}
			items[index].ReferenceOutput = map[string]any{}
		}
		if (!blind || !hidden) && (!hideOutput || !hidden) {
			items[index].SolutionID = solution.ID
			items[index].SolutionName = solution.Name
		}
		if (session.HideMetrics || visibility == model.HumanReviewBlindOutput || hideOutput) && hidden {
			items[index].AutomaticMetrics = map[string]float64{}
		}
	}
	return items, nil
}

func (app *App) reviewSessionForRun(context *gin.Context) (model.ReviewSession, error) {
	session, err := app.Repository.GetReviewSession(context, context.Param("reviewId"))
	if err != nil {
		return model.ReviewSession{}, err
	}
	if session.RunID != context.Param("runId") {
		return model.ReviewSession{}, store.ErrNotFound
	}
	return session, nil
}

func (app *App) ensureReviewItem(context *gin.Context, sessionID string) error {
	items, err := app.Repository.ListReviewItems(context, sessionID)
	if err != nil {
		return err
	}
	for _, item := range items {
		if item.ID == context.Param("itemId") {
			return nil
		}
	}
	return store.ErrNotFound
}
