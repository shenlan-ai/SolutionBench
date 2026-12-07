from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.inferred_field_type_type_1 import InferredFieldTypeType1
from ..types import UNSET, Unset

T = TypeVar("T", bound="InferredField")


@_attrs_define
class InferredField:
    """
    Attributes:
        distinct (int):
        name (str):
        nullable (bool):
        type_ (InferredFieldTypeType1 | None):
        sample_value (Any | Unset):
    """

    distinct: int
    name: str
    nullable: bool
    type_: InferredFieldTypeType1 | None
    sample_value: Any | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        distinct = self.distinct

        name = self.name

        nullable = self.nullable

        type_: None | str
        if isinstance(self.type_, InferredFieldTypeType1):
            type_ = self.type_.value
        else:
            type_ = self.type_

        sample_value = self.sample_value

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "distinct": distinct,
                "name": name,
                "nullable": nullable,
                "type": type_,
            }
        )
        if sample_value is not UNSET:
            field_dict["sample_value"] = sample_value

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        distinct = d.pop("distinct")

        name = d.pop("name")

        nullable = d.pop("nullable")

        def _parse_type_(data: object) -> InferredFieldTypeType1 | None:
            if data is None:
                return data
            try:
                if not isinstance(data, str):
                    raise TypeError()
                type_type_1 = InferredFieldTypeType1(data)

                return type_type_1
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(InferredFieldTypeType1 | None, data)

        type_ = _parse_type_(d.pop("type"))

        sample_value = d.pop("sample_value", UNSET)

        inferred_field = cls(
            distinct=distinct,
            name=name,
            nullable=nullable,
            type_=type_,
            sample_value=sample_value,
        )

        inferred_field.additional_properties = d
        return inferred_field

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
