from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.decision_constraint import DecisionConstraint
    from ..models.decision_objective import DecisionObjective


T = TypeVar("T", bound="DecisionPolicy")


@_attrs_define
class DecisionPolicy:
    """
    Attributes:
        allow_weighted_recommendation (bool | Unset):
        hard_constraints (list[DecisionConstraint] | Unset):
        minimum_sample_count (int | Unset):
        objectives (list[DecisionObjective] | Unset):
        unacceptable_failure_classes (list[str] | Unset):
        version (str | Unset):
    """

    allow_weighted_recommendation: bool | Unset = UNSET
    hard_constraints: list[DecisionConstraint] | Unset = UNSET
    minimum_sample_count: int | Unset = UNSET
    objectives: list[DecisionObjective] | Unset = UNSET
    unacceptable_failure_classes: list[str] | Unset = UNSET
    version: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        allow_weighted_recommendation = self.allow_weighted_recommendation

        hard_constraints: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.hard_constraints, Unset):
            hard_constraints = []
            for hard_constraints_item_data in self.hard_constraints:
                hard_constraints_item = hard_constraints_item_data.to_dict()
                hard_constraints.append(hard_constraints_item)

        minimum_sample_count = self.minimum_sample_count

        objectives: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.objectives, Unset):
            objectives = []
            for objectives_item_data in self.objectives:
                objectives_item = objectives_item_data.to_dict()
                objectives.append(objectives_item)

        unacceptable_failure_classes: list[str] | Unset = UNSET
        if not isinstance(self.unacceptable_failure_classes, Unset):
            unacceptable_failure_classes = self.unacceptable_failure_classes

        version = self.version

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update({})
        if allow_weighted_recommendation is not UNSET:
            field_dict["allow_weighted_recommendation"] = allow_weighted_recommendation
        if hard_constraints is not UNSET:
            field_dict["hard_constraints"] = hard_constraints
        if minimum_sample_count is not UNSET:
            field_dict["minimum_sample_count"] = minimum_sample_count
        if objectives is not UNSET:
            field_dict["objectives"] = objectives
        if unacceptable_failure_classes is not UNSET:
            field_dict["unacceptable_failure_classes"] = unacceptable_failure_classes
        if version is not UNSET:
            field_dict["version"] = version

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.decision_constraint import DecisionConstraint  # noqa: PLC0415
        from ..models.decision_objective import DecisionObjective  # noqa: PLC0415

        d = dict(src_dict)
        allow_weighted_recommendation = d.pop("allow_weighted_recommendation", UNSET)

        _hard_constraints = d.pop("hard_constraints", UNSET)
        hard_constraints: list[DecisionConstraint] | Unset = UNSET
        if _hard_constraints is not UNSET:
            hard_constraints = []
            for hard_constraints_item_data in _hard_constraints:
                hard_constraints_item = DecisionConstraint.from_dict(hard_constraints_item_data)

                hard_constraints.append(hard_constraints_item)

        minimum_sample_count = d.pop("minimum_sample_count", UNSET)

        _objectives = d.pop("objectives", UNSET)
        objectives: list[DecisionObjective] | Unset = UNSET
        if _objectives is not UNSET:
            objectives = []
            for objectives_item_data in _objectives:
                objectives_item = DecisionObjective.from_dict(objectives_item_data)

                objectives.append(objectives_item)

        unacceptable_failure_classes = cast(list[str], d.pop("unacceptable_failure_classes", UNSET))

        version = d.pop("version", UNSET)

        decision_policy = cls(
            allow_weighted_recommendation=allow_weighted_recommendation,
            hard_constraints=hard_constraints,
            minimum_sample_count=minimum_sample_count,
            objectives=objectives,
            unacceptable_failure_classes=unacceptable_failure_classes,
            version=version,
        )

        decision_policy.additional_properties = d
        return decision_policy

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
