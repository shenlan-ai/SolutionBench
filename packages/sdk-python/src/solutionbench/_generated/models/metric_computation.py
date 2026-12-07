from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.metric_calculation import MetricCalculation


T = TypeVar("T", bound="MetricComputation")


@_attrs_define
class MetricComputation:
    """
    Attributes:
        name (str):
        binding_name (str):
        definition_hash (str):
        calculation (MetricCalculation):
        total (int):
        evaluated (int):
        skipped (int):
        error_count (int):
        errors (list[str] | Unset):
    """

    name: str
    binding_name: str
    definition_hash: str
    calculation: MetricCalculation
    total: int
    evaluated: int
    skipped: int
    error_count: int
    errors: list[str] | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        name = self.name

        binding_name = self.binding_name

        definition_hash = self.definition_hash

        calculation = self.calculation.to_dict()

        total = self.total

        evaluated = self.evaluated

        skipped = self.skipped

        error_count = self.error_count

        errors: list[str] | Unset = UNSET
        if not isinstance(self.errors, Unset):
            errors = self.errors

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "name": name,
                "binding_name": binding_name,
                "definition_hash": definition_hash,
                "calculation": calculation,
                "total": total,
                "evaluated": evaluated,
                "skipped": skipped,
                "error_count": error_count,
            }
        )
        if errors is not UNSET:
            field_dict["errors"] = errors

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.metric_calculation import MetricCalculation  # noqa: PLC0415

        d = dict(src_dict)
        name = d.pop("name")

        binding_name = d.pop("binding_name")

        definition_hash = d.pop("definition_hash")

        calculation = MetricCalculation.from_dict(d.pop("calculation"))

        total = d.pop("total")

        evaluated = d.pop("evaluated")

        skipped = d.pop("skipped")

        error_count = d.pop("error_count")

        errors = cast(list[str], d.pop("errors", UNSET))

        metric_computation = cls(
            name=name,
            binding_name=binding_name,
            definition_hash=definition_hash,
            calculation=calculation,
            total=total,
            evaluated=evaluated,
            skipped=skipped,
            error_count=error_count,
            errors=errors,
        )

        metric_computation.additional_properties = d
        return metric_computation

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
