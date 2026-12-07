from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

T = TypeVar("T", bound="EvaluateGateTemplateBody")


@_attrs_define
class EvaluateGateTemplateBody:
    """
    Attributes:
        candidate_run_id (str):
        baseline_run_id (str | Unset):
    """

    candidate_run_id: str
    baseline_run_id: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        candidate_run_id = self.candidate_run_id

        baseline_run_id = self.baseline_run_id

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "candidate_run_id": candidate_run_id,
            }
        )
        if baseline_run_id is not UNSET:
            field_dict["baseline_run_id"] = baseline_run_id

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        candidate_run_id = d.pop("candidate_run_id")

        baseline_run_id = d.pop("baseline_run_id", UNSET)

        evaluate_gate_template_body = cls(
            candidate_run_id=candidate_run_id,
            baseline_run_id=baseline_run_id,
        )

        evaluate_gate_template_body.additional_properties = d
        return evaluate_gate_template_body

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
