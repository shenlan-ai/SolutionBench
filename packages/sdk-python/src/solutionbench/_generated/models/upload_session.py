from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

T = TypeVar("T", bound="UploadSession")


@_attrs_define
class UploadSession:
    """
    Attributes:
        chunk_size (int):
        declared_size (int):
        expires_at (datetime.datetime):
        filename (str):
        id (str):
        next_offset (int):
        received_size (int):
        status (str):
        artifact_id (str | Unset):
        completed_at (datetime.datetime | None | Unset):
        created_at (datetime.datetime | Unset):
        expected_hash (str | Unset):
        kind (str | Unset):
        media_type (str | Unset):
        target_id (str | Unset):
        updated_at (datetime.datetime | Unset):
    """

    chunk_size: int
    declared_size: int
    expires_at: datetime.datetime
    filename: str
    id: str
    next_offset: int
    received_size: int
    status: str
    artifact_id: str | Unset = UNSET
    completed_at: datetime.datetime | None | Unset = UNSET
    created_at: datetime.datetime | Unset = UNSET
    expected_hash: str | Unset = UNSET
    kind: str | Unset = UNSET
    media_type: str | Unset = UNSET
    target_id: str | Unset = UNSET
    updated_at: datetime.datetime | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        chunk_size = self.chunk_size

        declared_size = self.declared_size

        expires_at = self.expires_at.isoformat()

        filename = self.filename

        id = self.id

        next_offset = self.next_offset

        received_size = self.received_size

        status = self.status

        artifact_id = self.artifact_id

        completed_at: None | str | Unset
        if isinstance(self.completed_at, Unset):
            completed_at = UNSET
        elif isinstance(self.completed_at, datetime.datetime):
            completed_at = self.completed_at.isoformat()
        else:
            completed_at = self.completed_at

        created_at: str | Unset = UNSET
        if not isinstance(self.created_at, Unset):
            created_at = self.created_at.isoformat()

        expected_hash = self.expected_hash

        kind = self.kind

        media_type = self.media_type

        target_id = self.target_id

        updated_at: str | Unset = UNSET
        if not isinstance(self.updated_at, Unset):
            updated_at = self.updated_at.isoformat()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "chunk_size": chunk_size,
                "declared_size": declared_size,
                "expires_at": expires_at,
                "filename": filename,
                "id": id,
                "next_offset": next_offset,
                "received_size": received_size,
                "status": status,
            }
        )
        if artifact_id is not UNSET:
            field_dict["artifact_id"] = artifact_id
        if completed_at is not UNSET:
            field_dict["completed_at"] = completed_at
        if created_at is not UNSET:
            field_dict["created_at"] = created_at
        if expected_hash is not UNSET:
            field_dict["expected_hash"] = expected_hash
        if kind is not UNSET:
            field_dict["kind"] = kind
        if media_type is not UNSET:
            field_dict["media_type"] = media_type
        if target_id is not UNSET:
            field_dict["target_id"] = target_id
        if updated_at is not UNSET:
            field_dict["updated_at"] = updated_at

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        chunk_size = d.pop("chunk_size")

        declared_size = d.pop("declared_size")

        expires_at = datetime.datetime.fromisoformat(d.pop("expires_at"))

        filename = d.pop("filename")

        id = d.pop("id")

        next_offset = d.pop("next_offset")

        received_size = d.pop("received_size")

        status = d.pop("status")

        artifact_id = d.pop("artifact_id", UNSET)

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

        _created_at = d.pop("created_at", UNSET)
        created_at: datetime.datetime | Unset
        if isinstance(_created_at, Unset):
            created_at = UNSET
        else:
            created_at = datetime.datetime.fromisoformat(_created_at)

        expected_hash = d.pop("expected_hash", UNSET)

        kind = d.pop("kind", UNSET)

        media_type = d.pop("media_type", UNSET)

        target_id = d.pop("target_id", UNSET)

        _updated_at = d.pop("updated_at", UNSET)
        updated_at: datetime.datetime | Unset
        if isinstance(_updated_at, Unset):
            updated_at = UNSET
        else:
            updated_at = datetime.datetime.fromisoformat(_updated_at)

        upload_session = cls(
            chunk_size=chunk_size,
            declared_size=declared_size,
            expires_at=expires_at,
            filename=filename,
            id=id,
            next_offset=next_offset,
            received_size=received_size,
            status=status,
            artifact_id=artifact_id,
            completed_at=completed_at,
            created_at=created_at,
            expected_hash=expected_hash,
            kind=kind,
            media_type=media_type,
            target_id=target_id,
            updated_at=updated_at,
        )

        upload_session.additional_properties = d
        return upload_session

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
