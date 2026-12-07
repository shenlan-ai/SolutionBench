from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

if TYPE_CHECKING:
    from ..models.run_comparison_candidate import RunComparisonCandidate


T = TypeVar("T", bound="RunComparison")


@_attrs_define
class RunComparison:
    """
    Attributes:
        baseline_run_id (str):
        candidates (list[RunComparisonCandidate]):
        compatible (bool):
    """

    baseline_run_id: str
    candidates: list[RunComparisonCandidate]
    compatible: bool
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        baseline_run_id = self.baseline_run_id

        candidates = []
        for candidates_item_data in self.candidates:
            candidates_item = candidates_item_data.to_dict()
            candidates.append(candidates_item)

        compatible = self.compatible

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "baseline_run_id": baseline_run_id,
                "candidates": candidates,
                "compatible": compatible,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.run_comparison_candidate import RunComparisonCandidate  # noqa: PLC0415

        d = dict(src_dict)
        baseline_run_id = d.pop("baseline_run_id")

        candidates = []
        _candidates = d.pop("candidates")
        for candidates_item_data in _candidates:
            candidates_item = RunComparisonCandidate.from_dict(candidates_item_data)

            candidates.append(candidates_item)

        compatible = d.pop("compatible")

        run_comparison = cls(
            baseline_run_id=baseline_run_id,
            candidates=candidates,
            compatible=compatible,
        )

        run_comparison.additional_properties = d
        return run_comparison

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
