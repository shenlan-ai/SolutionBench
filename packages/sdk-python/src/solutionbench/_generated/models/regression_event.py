from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

if TYPE_CHECKING:
    from ..models.regression_event_details import RegressionEventDetails


T = TypeVar("T", bound="RegressionEvent")


@_attrs_define
class RegressionEvent:
    """
    Attributes:
        created_at (datetime.datetime):
        details (RegressionEventDetails):
        execution_id (str):
        id (str):
        kind (str):
        plan_id (str):
        schedule_id (str):
        severity (str):
    """

    created_at: datetime.datetime
    details: RegressionEventDetails
    execution_id: str
    id: str
    kind: str
    plan_id: str
    schedule_id: str
    severity: str
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        created_at = self.created_at.isoformat()

        details = self.details.to_dict()

        execution_id = self.execution_id

        id = self.id

        kind = self.kind

        plan_id = self.plan_id

        schedule_id = self.schedule_id

        severity = self.severity

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "created_at": created_at,
                "details": details,
                "execution_id": execution_id,
                "id": id,
                "kind": kind,
                "plan_id": plan_id,
                "schedule_id": schedule_id,
                "severity": severity,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.regression_event_details import RegressionEventDetails  # noqa: PLC0415

        d = dict(src_dict)
        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        details = RegressionEventDetails.from_dict(d.pop("details"))

        execution_id = d.pop("execution_id")

        id = d.pop("id")

        kind = d.pop("kind")

        plan_id = d.pop("plan_id")

        schedule_id = d.pop("schedule_id")

        severity = d.pop("severity")

        regression_event = cls(
            created_at=created_at,
            details=details,
            execution_id=execution_id,
            id=id,
            kind=kind,
            plan_id=plan_id,
            schedule_id=schedule_id,
            severity=severity,
        )

        regression_event.additional_properties = d
        return regression_event

    @property
    def additional_keys(self) -> list[str]:
        return list(self.additional_properties.keys())

    def __getitem__(self, key: str) -> Any:
        return self.additional_properties[key]

    def __setitem__(self, key: str, value: Any) -> None:
        self.additional_properties[key] = value

    def __delitem__(self, key: str) -> None:
        del self.additional_properties[key]

    def __contains__(self, key: str) -> bool:
        return key in self.additional_properties
