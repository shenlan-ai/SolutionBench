from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

T = TypeVar("T", bound="EvaluatorSpecFieldsItem")


@_attrs_define
class EvaluatorSpecFieldsItem:
    """
    Attributes:
        output_path (str):
        reference_path (str):
        weight (float):
    """

    output_path: str
    reference_path: str
    weight: float
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        output_path = self.output_path

        reference_path = self.reference_path

        weight = self.weight

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "output_path": output_path,
                "reference_path": reference_path,
                "weight": weight,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        output_path = d.pop("output_path")

        reference_path = d.pop("reference_path")

        weight = d.pop("weight")

        evaluator_spec_fields_item = cls(
            output_path=output_path,
            reference_path=reference_path,
            weight=weight,
        )

        evaluator_spec_fields_item.additional_properties = d
        return evaluator_spec_fields_item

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
