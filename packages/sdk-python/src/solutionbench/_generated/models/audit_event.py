from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.audit_event_details import AuditEventDetails


T = TypeVar("T", bound="AuditEvent")


@_attrs_define
class AuditEvent:
    """
    Attributes:
        client_type (str):
        correlation_id (str):
        created_at (datetime.datetime):
        id (int):
        operation (str):
        outcome (str):
        resource_id (str):
        resource_type (str):
        details (AuditEventDetails | Unset):
    """

    client_type: str
    correlation_id: str
    created_at: datetime.datetime
    id: int
    operation: str
    outcome: str
    resource_id: str
    resource_type: str
    details: AuditEventDetails | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        client_type = self.client_type

        correlation_id = self.correlation_id

        created_at = self.created_at.isoformat()

        id = self.id

        operation = self.operation

        outcome = self.outcome

        resource_id = self.resource_id

        resource_type = self.resource_type

        details: dict[str, Any] | Unset = UNSET
        if not isinstance(self.details, Unset):
            details = self.details.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "client_type": client_type,
                "correlation_id": correlation_id,
                "created_at": created_at,
                "id": id,
                "operation": operation,
                "outcome": outcome,
                "resource_id": resource_id,
                "resource_type": resource_type,
            }
        )
        if details is not UNSET:
            field_dict["details"] = details

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.audit_event_details import AuditEventDetails  # noqa: PLC0415

        d = dict(src_dict)
        client_type = d.pop("client_type")

        correlation_id = d.pop("correlation_id")

        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        id = d.pop("id")

        operation = d.pop("operation")

        outcome = d.pop("outcome")

        resource_id = d.pop("resource_id")

        resource_type = d.pop("resource_type")

        _details = d.pop("details", UNSET)
        details: AuditEventDetails | Unset
        if isinstance(_details, Unset):
            details = UNSET
        else:
            details = AuditEventDetails.from_dict(_details)

        audit_event = cls(
            client_type=client_type,
            correlation_id=correlation_id,
            created_at=created_at,
            id=id,
            operation=operation,
            outcome=outcome,
            resource_id=resource_id,
            resource_type=resource_type,
            details=details,
        )

        audit_event.additional_properties = d
        return audit_event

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
