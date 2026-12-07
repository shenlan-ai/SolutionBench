from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

T = TypeVar("T", bound="ResourceDeletion")


@_attrs_define
class ResourceDeletion:
    """
    Attributes:
        kind (str):
        resource_id (str):
        fingerprint (str):
        deleted_at (datetime.datetime):
        version (str | Unset):
    """

    kind: str
    resource_id: str
    fingerprint: str
    deleted_at: datetime.datetime
    version: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        kind = self.kind

        resource_id = self.resource_id

        fingerprint = self.fingerprint

        deleted_at = self.deleted_at.isoformat()

        version = self.version

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "kind": kind,
                "resource_id": resource_id,
                "fingerprint": fingerprint,
                "deleted_at": deleted_at,
            }
        )
        if version is not UNSET:
            field_dict["version"] = version

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        kind = d.pop("kind")

        resource_id = d.pop("resource_id")

        fingerprint = d.pop("fingerprint")

        deleted_at = datetime.datetime.fromisoformat(d.pop("deleted_at"))

        version = d.pop("version", UNSET)

        resource_deletion = cls(
            kind=kind,
            resource_id=resource_id,
            fingerprint=fingerprint,
            deleted_at=deleted_at,
            version=version,
        )

        resource_deletion.additional_properties = d
        return resource_deletion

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
