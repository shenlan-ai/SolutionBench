package model

import (
	"errors"
	"strings"
	"time"
)

type ResourceRef struct {
	Kind    string `json:"kind"`
	ID      string `json:"id"`
	Version string `json:"version,omitempty"`
}

func (ref ResourceRef) Normalize() (ResourceRef, error) {
	ref.ID = strings.TrimSpace(ref.ID)
	ref.Version = strings.TrimSpace(ref.Version)
	if ref.ID == "" {
		return ref, errors.New("resource id is required")
	}
	switch ref.Kind {
	case "datasets", "tasks", "solutions", "plans":
		ref.Version = ""
	case "solution-templates", "evaluation-templates":
		if ref.Version == "" {
			return ref, errors.New("an exact template version is required")
		}
	default:
		return ref, errors.New("unsupported evaluation resource kind")
	}
	return ref, nil
}

func (ref ResourceRef) Key() string { return ref.Kind + "\x00" + ref.ID + "\x00" + ref.Version }

type ResourceDeletion struct {
	Kind        string    `json:"kind" gorm:"column:kind;primaryKey"`
	ResourceID  string    `json:"resource_id" gorm:"column:resource_id;primaryKey"`
	Version     string    `json:"version,omitempty" gorm:"column:version;primaryKey"`
	Fingerprint string    `json:"fingerprint" gorm:"column:fingerprint"`
	DeletedAt   time.Time `json:"deleted_at" gorm:"column:deleted_at"`
}

type AffectedPlan struct {
	ID                string   `json:"id"`
	Name              string   `json:"name"`
	Version           string   `json:"version"`
	ConfigurationHash string   `json:"configuration_hash"`
	Reasons           []string `json:"reasons"`
}

type ResourceDeletionPlan struct {
	Resource           ResourceRef    `json:"resource"`
	Name               string         `json:"name"`
	Version            string         `json:"version,omitempty"`
	TargetHash         string         `json:"target_hash"`
	AffectedPlans      []AffectedPlan `json:"affected_plans"`
	AffectedPlanCount  int            `json:"affected_plan_count"`
	HistoricalRunCount int            `json:"historical_run_count"`
	ActiveRunCount     int            `json:"active_run_count"`
	Fingerprint        string         `json:"fingerprint"`
}

type ResourceDeletionRequest struct {
	Resource    ResourceRef `json:"resource"`
	Fingerprint string      `json:"fingerprint"`
	Confirmed   bool        `json:"confirmed"`
}

type PlanAvailability struct {
	Executable bool          `json:"executable"`
	Blockers   []ResourceRef `json:"blockers"`
}
