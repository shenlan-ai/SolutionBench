from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.resource_ref_kind import ResourceRefKind
from ..types import UNSET, Unset

T = TypeVar("T", bound="ResourceRef")


@_attrs_define
class ResourceRef:
    """
    Attributes:
        kind (ResourceRefKind):
        id (str):
        version (str | Unset): 模板必须提供精确版本；其他要素忽略此字段。
    """

    kind: ResourceRefKind
    id: str
    version: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        kind = self.kind.value

        id = self.id

        version = self.version

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "kind": kind,
                "id": id,
            }
        )
        if version is not UNSET:
            field_dict["version"] = version

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        kind = ResourceRefKind(d.pop("kind"))

        id = d.pop("id")

        version = d.pop("version", UNSET)

        resource_ref = cls(
            kind=kind,
            id=id,
            version=version,
        )

        resource_ref.additional_properties = d
        return resource_ref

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
