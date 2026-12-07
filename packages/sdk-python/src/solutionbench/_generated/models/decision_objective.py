from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.decision_objective_direction import DecisionObjectiveDirection
from ..models.decision_objective_normalize import DecisionObjectiveNormalize
from ..types import UNSET, Unset

T = TypeVar("T", bound="DecisionObjective")


@_attrs_define
class DecisionObjective:
    """
    Attributes:
        direction (DecisionObjectiveDirection):
        metric (str):
        name (str):
        metric_version (str | Unset):
        normalize (DecisionObjectiveNormalize | Unset):
        weight (float | Unset):
    """

    direction: DecisionObjectiveDirection
    metric: str
    name: str
    metric_version: str | Unset = UNSET
    normalize: DecisionObjectiveNormalize | Unset = UNSET
    weight: float | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        direction = self.direction.value

        metric = self.metric

        name = self.name

        metric_version = self.metric_version

        normalize: str | Unset = UNSET
        if not isinstance(self.normalize, Unset):
            normalize = self.normalize.value

        weight = self.weight

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "direction": direction,
                "metric": metric,
                "name": name,
            }
        )
        if metric_version is not UNSET:
            field_dict["metric_version"] = metric_version
        if normalize is not UNSET:
            field_dict["normalize"] = normalize
        if weight is not UNSET:
            field_dict["weight"] = weight

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        direction = DecisionObjectiveDirection(d.pop("direction"))

        metric = d.pop("metric")

        name = d.pop("name")

        metric_version = d.pop("metric_version", UNSET)

        _normalize = d.pop("normalize", UNSET)
        normalize: DecisionObjectiveNormalize | Unset
        if isinstance(_normalize, Unset):
            normalize = UNSET
        else:
            normalize = DecisionObjectiveNormalize(_normalize)

        weight = d.pop("weight", UNSET)

        decision_objective = cls(
            direction=direction,
            metric=metric,
            name=name,
            metric_version=metric_version,
            normalize=normalize,
            weight=weight,
        )

        decision_objective.additional_properties = d
        return decision_objective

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
