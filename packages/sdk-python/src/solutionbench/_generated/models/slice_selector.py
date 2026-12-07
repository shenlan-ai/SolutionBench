from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

T = TypeVar("T", bound="SliceSelector")


@_attrs_define
class SliceSelector:
    """
    Attributes:
        field (str):
        challenge (bool | Unset):
        holdout (bool | Unset):
        values (list[str] | Unset):
    """

    field: str
    challenge: bool | Unset = UNSET
    holdout: bool | Unset = UNSET
    values: list[str] | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        field = self.field

        challenge = self.challenge

        holdout = self.holdout

        values: list[str] | Unset = UNSET
        if not isinstance(self.values, Unset):
            values = self.values

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "field": field,
            }
        )
        if challenge is not UNSET:
            field_dict["challenge"] = challenge
        if holdout is not UNSET:
            field_dict["holdout"] = holdout
        if values is not UNSET:
            field_dict["values"] = values

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        field = d.pop("field")

        challenge = d.pop("challenge", UNSET)

        holdout = d.pop("holdout", UNSET)

        values = cast(list[str], d.pop("values", UNSET))

        slice_selector = cls(
            field=field,
            challenge=challenge,
            holdout=holdout,
            values=values,
        )

        slice_selector.additional_properties = d
        return slice_selector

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
