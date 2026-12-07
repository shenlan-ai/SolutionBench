from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define

from ..models.regression_schedule_trigger_skipped_reason import (
    RegressionScheduleTriggerSkippedReason,
)

T = TypeVar("T", bound="RegressionScheduleTriggerSkipped")


@_attrs_define
class RegressionScheduleTriggerSkipped:
    """
    Attributes:
        executed (bool):
        next_run_at (datetime.datetime):
        reason (RegressionScheduleTriggerSkippedReason):
    """

    executed: bool
    next_run_at: datetime.datetime
    reason: RegressionScheduleTriggerSkippedReason

    def to_dict(self) -> dict[str, Any]:
        executed = self.executed

        next_run_at = self.next_run_at.isoformat()

        reason = self.reason.value

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "executed": executed,
                "next_run_at": next_run_at,
                "reason": reason,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        executed = d.pop("executed")

        next_run_at = datetime.datetime.fromisoformat(d.pop("next_run_at"))

        reason = RegressionScheduleTriggerSkippedReason(d.pop("reason"))

        regression_schedule_trigger_skipped = cls(
            executed=executed,
            next_run_at=next_run_at,
            reason=reason,
        )

        return regression_schedule_trigger_skipped
