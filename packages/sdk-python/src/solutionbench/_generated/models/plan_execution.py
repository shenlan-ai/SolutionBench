from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.plan_execution_status import PlanExecutionStatus
from ..types import UNSET, Unset

T = TypeVar("T", bound="PlanExecution")


@_attrs_define
class PlanExecution:
    """
    Attributes:
        created_at (datetime.datetime):
        id (str):
        item_count (int):
        plan_id (str):
        plan_version (str):
        run_group_id (str):
        status (PlanExecutionStatus):
        completed_at (datetime.datetime | None | Unset):
        idempotency_key (str | Unset):
        started_at (datetime.datetime | None | Unset):
    """

    created_at: datetime.datetime
    id: str
    item_count: int
    plan_id: str
    plan_version: str
    run_group_id: str
    status: PlanExecutionStatus
    completed_at: datetime.datetime | None | Unset = UNSET
    idempotency_key: str | Unset = UNSET
    started_at: datetime.datetime | None | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        created_at = self.created_at.isoformat()

        id = self.id

        item_count = self.item_count

        plan_id = self.plan_id

        plan_version = self.plan_version

        run_group_id = self.run_group_id

        status = self.status.value

        completed_at: None | str | Unset
        if isinstance(self.completed_at, Unset):
            completed_at = UNSET
        elif isinstance(self.completed_at, datetime.datetime):
            completed_at = self.completed_at.isoformat()
        else:
            completed_at = self.completed_at

        idempotency_key = self.idempotency_key

        started_at: None | str | Unset
        if isinstance(self.started_at, Unset):
            started_at = UNSET
        elif isinstance(self.started_at, datetime.datetime):
            started_at = self.started_at.isoformat()
        else:
            started_at = self.started_at

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "created_at": created_at,
                "id": id,
                "item_count": item_count,
                "plan_id": plan_id,
                "plan_version": plan_version,
                "run_group_id": run_group_id,
                "status": status,
            }
        )
        if completed_at is not UNSET:
            field_dict["completed_at"] = completed_at
        if idempotency_key is not UNSET:
            field_dict["idempotency_key"] = idempotency_key
        if started_at is not UNSET:
            field_dict["started_at"] = started_at

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        id = d.pop("id")

        item_count = d.pop("item_count")

        plan_id = d.pop("plan_id")

        plan_version = d.pop("plan_version")

        run_group_id = d.pop("run_group_id")

        status = PlanExecutionStatus(d.pop("status"))

        def _parse_completed_at(data: object) -> datetime.datetime | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, str):
                    raise TypeError()
                completed_at_type_0 = datetime.datetime.fromisoformat(data)

                return completed_at_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(datetime.datetime | None | Unset, data)

        completed_at = _parse_completed_at(d.pop("completed_at", UNSET))

        idempotency_key = d.pop("idempotency_key", UNSET)

        def _parse_started_at(data: object) -> datetime.datetime | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, str):
                    raise TypeError()
                started_at_type_0 = datetime.datetime.fromisoformat(data)

                return started_at_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(datetime.datetime | None | Unset, data)

        started_at = _parse_started_at(d.pop("started_at", UNSET))

        plan_execution = cls(
            created_at=created_at,
            id=id,
            item_count=item_count,
            plan_id=plan_id,
            plan_version=plan_version,
            run_group_id=run_group_id,
            status=status,
            completed_at=completed_at,
            idempotency_key=idempotency_key,
            started_at=started_at,
        )

        plan_execution.additional_properties = d
        return plan_execution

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
