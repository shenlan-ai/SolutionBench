from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define

if TYPE_CHECKING:
    from ..models.gate_rule import GateRule


T = TypeVar("T", bound="GateRequest")


@_attrs_define
class GateRequest:
    """
    Attributes:
        baseline_run_id (str):
        candidate_run_id (str):
        rules (list[GateRule]):
    """

    baseline_run_id: str
    candidate_run_id: str
    rules: list[GateRule]

    def to_dict(self) -> dict[str, Any]:
        baseline_run_id = self.baseline_run_id

        candidate_run_id = self.candidate_run_id

        rules = []
        for rules_item_data in self.rules:
            rules_item = rules_item_data.to_dict()
            rules.append(rules_item)

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "baseline_run_id": baseline_run_id,
                "candidate_run_id": candidate_run_id,
                "rules": rules,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.gate_rule import GateRule  # noqa: PLC0415

        d = dict(src_dict)
        baseline_run_id = d.pop("baseline_run_id")

        candidate_run_id = d.pop("candidate_run_id")

        rules = []
        _rules = d.pop("rules")
        for rules_item_data in _rules:
            rules_item = GateRule.from_dict(rules_item_data)

            rules.append(rules_item)

        gate_request = cls(
            baseline_run_id=baseline_run_id,
            candidate_run_id=candidate_run_id,
            rules=rules,
        )

        return gate_request
