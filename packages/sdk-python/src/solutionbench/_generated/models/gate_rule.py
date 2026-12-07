from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define

from ..models.gate_rule_direction import GateRuleDirection
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.gate_rule_slice import GateRuleSlice


T = TypeVar("T", bound="GateRule")


@_attrs_define
class GateRule:
    """
    Attributes:
        direction (GateRuleDirection):
        metric (str):
        required (bool):
        threshold (float):
        minimum_samples (int | Unset):
        slice_ (GateRuleSlice | Unset):
    """

    direction: GateRuleDirection
    metric: str
    required: bool
    threshold: float
    minimum_samples: int | Unset = UNSET
    slice_: GateRuleSlice | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        direction = self.direction.value

        metric = self.metric

        required = self.required

        threshold = self.threshold

        minimum_samples = self.minimum_samples

        slice_: dict[str, Any] | Unset = UNSET
        if not isinstance(self.slice_, Unset):
            slice_ = self.slice_.to_dict()

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "direction": direction,
                "metric": metric,
                "required": required,
                "threshold": threshold,
            }
        )
        if minimum_samples is not UNSET:
            field_dict["minimum_samples"] = minimum_samples
        if slice_ is not UNSET:
            field_dict["slice"] = slice_

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.gate_rule_slice import GateRuleSlice  # noqa: PLC0415

        d = dict(src_dict)
        direction = GateRuleDirection(d.pop("direction"))

        metric = d.pop("metric")

        required = d.pop("required")

        threshold = d.pop("threshold")

        minimum_samples = d.pop("minimum_samples", UNSET)

        _slice_ = d.pop("slice", UNSET)
        slice_: GateRuleSlice | Unset
        if isinstance(_slice_, Unset):
            slice_ = UNSET
        else:
            slice_ = GateRuleSlice.from_dict(_slice_)

        gate_rule = cls(
            direction=direction,
            metric=metric,
            required=required,
            threshold=threshold,
            minimum_samples=minimum_samples,
            slice_=slice_,
        )

        return gate_rule
