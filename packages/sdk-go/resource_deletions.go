package sdk

import (
	"context"
	"net/http"
	"net/url"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func (client *Client) PlanResourceDeletion(ctx context.Context, resource model.ResourceRef) (model.ResourceDeletionPlan, error) {
	var result model.ResourceDeletionPlan
	err := client.do(ctx, http.MethodPost, "/api/v1/resource-deletions/plan", map[string]any{"resource": resource}, "", &result)
	return result, err
}

func (client *Client) ApplyResourceDeletion(ctx context.Context, request model.ResourceDeletionRequest) (model.ResourceDeletion, error) {
	var result model.ResourceDeletion
	err := client.do(ctx, http.MethodPost, "/api/v1/resource-deletions/apply", request, "", &result)
	return result, err
}

func (client *Client) GetPlanAvailability(ctx context.Context, planID string) (model.PlanAvailability, error) {
	var result model.PlanAvailability
	err := client.do(ctx, http.MethodGet, "/api/v1/plans/"+url.PathEscape(planID)+"/availability", nil, "", &result)
	return result, err
}
