from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define

if TYPE_CHECKING:
    from ..models.plan_execution import PlanExecution


T = TypeVar("T", bound="RegressionScheduleTriggered")


@_attrs_define
class RegressionScheduleTriggered:
    """
    Attributes:
        executed (bool):
        execution (PlanExecution):
        reused (bool): True when the trigger reused an existing idempotent Plan execution.
    """

    executed: bool
    execution: PlanExecution
    reused: bool

    def to_dict(self) -> dict[str, Any]:
        executed = self.executed

        execution = self.execution.to_dict()

        reused = self.reused

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "executed": executed,
                "execution": execution,
                "reused": reused,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.plan_execution import PlanExecution  # noqa: PLC0415

        d = dict(src_dict)
        executed = d.pop("executed")

        execution = PlanExecution.from_dict(d.pop("execution"))

        reused = d.pop("reused")

        regression_schedule_triggered = cls(
            executed=executed,
            execution=execution,
            reused=reused,
        )

        return regression_schedule_triggered
