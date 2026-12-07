from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.artifact_kind import ArtifactKind
from ..types import UNSET, Unset

T = TypeVar("T", bound="Artifact")


@_attrs_define
class Artifact:
    """
    Attributes:
        content_hash (str):
        created_at (datetime.datetime):
        id (str):
        kind (ArtifactKind):
        media_type (str):
        object_key (str):
        size_bytes (int):
        uri (str):
        deleted_at (datetime.datetime | None | Unset):
        retention_days (int | Unset):
        retention_expires_at (datetime.datetime | None | Unset):
    """

    content_hash: str
    created_at: datetime.datetime
    id: str
    kind: ArtifactKind
    media_type: str
    object_key: str
    size_bytes: int
    uri: str
    deleted_at: datetime.datetime | None | Unset = UNSET
    retention_days: int | Unset = UNSET
    retention_expires_at: datetime.datetime | None | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        content_hash = self.content_hash

        created_at = self.created_at.isoformat()

        id = self.id

        kind = self.kind.value

        media_type = self.media_type

        object_key = self.object_key

        size_bytes = self.size_bytes

        uri = self.uri

        deleted_at: None | str | Unset
        if isinstance(self.deleted_at, Unset):
            deleted_at = UNSET
        elif isinstance(self.deleted_at, datetime.datetime):
            deleted_at = self.deleted_at.isoformat()
        else:
            deleted_at = self.deleted_at

        retention_days = self.retention_days

        retention_expires_at: None | str | Unset
        if isinstance(self.retention_expires_at, Unset):
            retention_expires_at = UNSET
        elif isinstance(self.retention_expires_at, datetime.datetime):
            retention_expires_at = self.retention_expires_at.isoformat()
        else:
            retention_expires_at = self.retention_expires_at

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "content_hash": content_hash,
                "created_at": created_at,
                "id": id,
                "kind": kind,
                "media_type": media_type,
                "object_key": object_key,
                "size_bytes": size_bytes,
                "uri": uri,
            }
        )
        if deleted_at is not UNSET:
            field_dict["deleted_at"] = deleted_at
        if retention_days is not UNSET:
            field_dict["retention_days"] = retention_days
        if retention_expires_at is not UNSET:
            field_dict["retention_expires_at"] = retention_expires_at

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        content_hash = d.pop("content_hash")

        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        id = d.pop("id")

        kind = ArtifactKind(d.pop("kind"))

        media_type = d.pop("media_type")

        object_key = d.pop("object_key")

        size_bytes = d.pop("size_bytes")

        uri = d.pop("uri")

        def _parse_deleted_at(data: object) -> datetime.datetime | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, str):
                    raise TypeError()
                deleted_at_type_0 = datetime.datetime.fromisoformat(data)

                return deleted_at_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(datetime.datetime | None | Unset, data)

        deleted_at = _parse_deleted_at(d.pop("deleted_at", UNSET))

        retention_days = d.pop("retention_days", UNSET)

        def _parse_retention_expires_at(data: object) -> datetime.datetime | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, str):
                    raise TypeError()
                retention_expires_at_type_0 = datetime.datetime.fromisoformat(data)

                return retention_expires_at_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(datetime.datetime | None | Unset, data)

        retention_expires_at = _parse_retention_expires_at(d.pop("retention_expires_at", UNSET))

        artifact = cls(
            content_hash=content_hash,
            created_at=created_at,
            id=id,
            kind=kind,
            media_type=media_type,
            object_key=object_key,
            size_bytes=size_bytes,
            uri=uri,
            deleted_at=deleted_at,
            retention_days=retention_days,
            retention_expires_at=retention_expires_at,
        )

        artifact.additional_properties = d
        return artifact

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
