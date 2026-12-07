from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.decision_constraint_direction import DecisionConstraintDirection
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.decision_constraint_slice import DecisionConstraintSlice


T = TypeVar("T", bound="DecisionConstraint")


@_attrs_define
class DecisionConstraint:
    """
    Attributes:
        direction (DecisionConstraintDirection):
        metric (str):
        required (bool):
        threshold (float):
        metric_version (str | Unset):
        minimum_samples (int | Unset):
        slice_ (DecisionConstraintSlice | Unset):
    """

    direction: DecisionConstraintDirection
    metric: str
    required: bool
    threshold: float
    metric_version: str | Unset = UNSET
    minimum_samples: int | Unset = UNSET
    slice_: DecisionConstraintSlice | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        direction = self.direction.value

        metric = self.metric

        required = self.required

        threshold = self.threshold

        metric_version = self.metric_version

        minimum_samples = self.minimum_samples

        slice_: dict[str, Any] | Unset = UNSET
        if not isinstance(self.slice_, Unset):
            slice_ = self.slice_.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "direction": direction,
                "metric": metric,
                "required": required,
                "threshold": threshold,
            }
        )
        if metric_version is not UNSET:
            field_dict["metric_version"] = metric_version
        if minimum_samples is not UNSET:
            field_dict["minimum_samples"] = minimum_samples
        if slice_ is not UNSET:
            field_dict["slice"] = slice_

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.decision_constraint_slice import DecisionConstraintSlice  # noqa: PLC0415

        d = dict(src_dict)
        direction = DecisionConstraintDirection(d.pop("direction"))

        metric = d.pop("metric")

        required = d.pop("required")

        threshold = d.pop("threshold")

        metric_version = d.pop("metric_version", UNSET)

        minimum_samples = d.pop("minimum_samples", UNSET)

        _slice_ = d.pop("slice", UNSET)
        slice_: DecisionConstraintSlice | Unset
        if isinstance(_slice_, Unset):
            slice_ = UNSET
        else:
            slice_ = DecisionConstraintSlice.from_dict(_slice_)

        decision_constraint = cls(
            direction=direction,
            metric=metric,
            required=required,
            threshold=threshold,
            metric_version=metric_version,
            minimum_samples=minimum_samples,
            slice_=slice_,
        )

        decision_constraint.additional_properties = d
        return decision_constraint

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
