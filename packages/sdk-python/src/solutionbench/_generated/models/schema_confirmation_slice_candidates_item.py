from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

T = TypeVar("T", bound="SchemaConfirmationSliceCandidatesItem")


@_attrs_define
class SchemaConfirmationSliceCandidatesItem:
    """
    Attributes:
        distinct (int | Unset):
        field (str | Unset):
        recommended (bool | Unset):
    """

    distinct: int | Unset = UNSET
    field: str | Unset = UNSET
    recommended: bool | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        distinct = self.distinct

        field = self.field

        recommended = self.recommended

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update({})
        if distinct is not UNSET:
            field_dict["distinct"] = distinct
        if field is not UNSET:
            field_dict["field"] = field
        if recommended is not UNSET:
            field_dict["recommended"] = recommended

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        distinct = d.pop("distinct", UNSET)

        field = d.pop("field", UNSET)

        recommended = d.pop("recommended", UNSET)

        schema_confirmation_slice_candidates_item = cls(
            distinct=distinct,
            field=field,
            recommended=recommended,
        )

        schema_confirmation_slice_candidates_item.additional_properties = d
        return schema_confirmation_slice_candidates_item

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
