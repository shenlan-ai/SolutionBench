from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.regression_schedule_cadence import RegressionScheduleCadence
from ..models.regression_schedule_notification_policy import RegressionScheduleNotificationPolicy
from ..types import UNSET, Unset

T = TypeVar("T", bound="RegressionSchedule")


@_attrs_define
class RegressionSchedule:
    """
    Attributes:
        cadence (RegressionScheduleCadence):
        enabled (bool):
        idempotency_window_seconds (int):
        name (str):
        next_run_at (datetime.datetime):
        notification_policy (RegressionScheduleNotificationPolicy):
        plan_id (str):
        timezone (str):
        created_at (datetime.datetime | Unset):
        id (str | Unset):
        updated_at (datetime.datetime | Unset):
    """

    cadence: RegressionScheduleCadence
    enabled: bool
    idempotency_window_seconds: int
    name: str
    next_run_at: datetime.datetime
    notification_policy: RegressionScheduleNotificationPolicy
    plan_id: str
    timezone: str
    created_at: datetime.datetime | Unset = UNSET
    id: str | Unset = UNSET
    updated_at: datetime.datetime | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        cadence = self.cadence.value

        enabled = self.enabled

        idempotency_window_seconds = self.idempotency_window_seconds

        name = self.name

        next_run_at = self.next_run_at.isoformat()

        notification_policy = self.notification_policy.value

        plan_id = self.plan_id

        timezone = self.timezone

        created_at: str | Unset = UNSET
        if not isinstance(self.created_at, Unset):
            created_at = self.created_at.isoformat()

        id = self.id

        updated_at: str | Unset = UNSET
        if not isinstance(self.updated_at, Unset):
            updated_at = self.updated_at.isoformat()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "cadence": cadence,
                "enabled": enabled,
                "idempotency_window_seconds": idempotency_window_seconds,
                "name": name,
                "next_run_at": next_run_at,
                "notification_policy": notification_policy,
                "plan_id": plan_id,
                "timezone": timezone,
            }
        )
        if created_at is not UNSET:
            field_dict["created_at"] = created_at
        if id is not UNSET:
            field_dict["id"] = id
        if updated_at is not UNSET:
            field_dict["updated_at"] = updated_at

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        cadence = RegressionScheduleCadence(d.pop("cadence"))

        enabled = d.pop("enabled")

        idempotency_window_seconds = d.pop("idempotency_window_seconds")

        name = d.pop("name")

        next_run_at = datetime.datetime.fromisoformat(d.pop("next_run_at"))

        notification_policy = RegressionScheduleNotificationPolicy(d.pop("notification_policy"))

        plan_id = d.pop("plan_id")

        timezone = d.pop("timezone")

        _created_at = d.pop("created_at", UNSET)
        created_at: datetime.datetime | Unset
        if isinstance(_created_at, Unset):
            created_at = UNSET
        else:
            created_at = datetime.datetime.fromisoformat(_created_at)

        id = d.pop("id", UNSET)

        _updated_at = d.pop("updated_at", UNSET)
        updated_at: datetime.datetime | Unset
        if isinstance(_updated_at, Unset):
            updated_at = UNSET
        else:
            updated_at = datetime.datetime.fromisoformat(_updated_at)

        regression_schedule = cls(
            cadence=cadence,
            enabled=enabled,
            idempotency_window_seconds=idempotency_window_seconds,
            name=name,
            next_run_at=next_run_at,
            notification_policy=notification_policy,
            plan_id=plan_id,
            timezone=timezone,
            created_at=created_at,
            id=id,
            updated_at=updated_at,
        )

        regression_schedule.additional_properties = d
        return regression_schedule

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
