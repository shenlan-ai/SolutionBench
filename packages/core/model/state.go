package model

import (
	"errors"
	"fmt"
)

var ErrInvalidRunTransition = errors.New("invalid run state transition")

func CanTransitionRun(from, to RunStatus) bool {
	switch from {
	case RunQueued:
		return to == RunRunning || to == RunCancelled || to == RunFailed
	case RunRunning:
		return to == RunSucceeded || to == RunFailed || to == RunCancelled
	case RunSucceeded, RunFailed, RunCancelled:
		return false
	default:
		return false
	}
}

func TransitionRun(from, to RunStatus) error {
	if !CanTransitionRun(from, to) {
		return fmt.Errorf("%w: %s -> %s", ErrInvalidRunTransition, from, to)
	}
	return nil
}

func IsTerminalRunStatus(status RunStatus) bool {
	return status == RunSucceeded || status == RunFailed || status == RunCancelled
}
