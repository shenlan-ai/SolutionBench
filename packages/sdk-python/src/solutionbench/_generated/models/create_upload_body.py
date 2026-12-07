from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

T = TypeVar("T", bound="CreateUploadBody")


@_attrs_define
class CreateUploadBody:
    """
    Attributes:
        declared_size (int):
        filename (str):
        expected_hash (str | Unset):
        kind (str | Unset):
        media_type (str | Unset):
        retention_days (int | Unset):
        target_id (str | Unset):
    """

    declared_size: int
    filename: str
    expected_hash: str | Unset = UNSET
    kind: str | Unset = UNSET
    media_type: str | Unset = UNSET
    retention_days: int | Unset = UNSET
    target_id: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        declared_size = self.declared_size

        filename = self.filename

        expected_hash = self.expected_hash

        kind = self.kind

        media_type = self.media_type

        retention_days = self.retention_days

        target_id = self.target_id

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "declared_size": declared_size,
                "filename": filename,
            }
        )
        if expected_hash is not UNSET:
            field_dict["expected_hash"] = expected_hash
        if kind is not UNSET:
            field_dict["kind"] = kind
        if media_type is not UNSET:
            field_dict["media_type"] = media_type
        if retention_days is not UNSET:
            field_dict["retention_days"] = retention_days
        if target_id is not UNSET:
            field_dict["target_id"] = target_id

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        declared_size = d.pop("declared_size")

        filename = d.pop("filename")

        expected_hash = d.pop("expected_hash", UNSET)

        kind = d.pop("kind", UNSET)

        media_type = d.pop("media_type", UNSET)

        retention_days = d.pop("retention_days", UNSET)

        target_id = d.pop("target_id", UNSET)

        create_upload_body = cls(
            declared_size=declared_size,
            filename=filename,
            expected_hash=expected_hash,
            kind=kind,
            media_type=media_type,
            retention_days=retention_days,
            target_id=target_id,
        )

        create_upload_body.additional_properties = d
        return create_upload_body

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
