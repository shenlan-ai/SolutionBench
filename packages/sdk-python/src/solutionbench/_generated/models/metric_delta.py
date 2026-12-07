from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.metric_delta_direction import MetricDeltaDirection
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.paired_result import PairedResult


T = TypeVar("T", bound="MetricDelta")


@_attrs_define
class MetricDelta:
    """
    Attributes:
        baseline (float):
        candidate (float):
        delta (float):
        is_regression (bool):
        name (str):
        statistical_status (str):
        version (str):
        direction (MetricDeltaDirection | Unset):
        statistical (PairedResult | Unset):
    """

    baseline: float
    candidate: float
    delta: float
    is_regression: bool
    name: str
    statistical_status: str
    version: str
    direction: MetricDeltaDirection | Unset = UNSET
    statistical: PairedResult | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        baseline = self.baseline

        candidate = self.candidate

        delta = self.delta

        is_regression = self.is_regression

        name = self.name

        statistical_status = self.statistical_status

        version = self.version

        direction: str | Unset = UNSET
        if not isinstance(self.direction, Unset):
            direction = self.direction.value

        statistical: dict[str, Any] | Unset = UNSET
        if not isinstance(self.statistical, Unset):
            statistical = self.statistical.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "baseline": baseline,
                "candidate": candidate,
                "delta": delta,
                "is_regression": is_regression,
                "name": name,
                "statistical_status": statistical_status,
                "version": version,
            }
        )
        if direction is not UNSET:
            field_dict["direction"] = direction
        if statistical is not UNSET:
            field_dict["statistical"] = statistical

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.paired_result import PairedResult  # noqa: PLC0415

        d = dict(src_dict)
        baseline = d.pop("baseline")

        candidate = d.pop("candidate")

        delta = d.pop("delta")

        is_regression = d.pop("is_regression")

        name = d.pop("name")

        statistical_status = d.pop("statistical_status")

        version = d.pop("version")

        _direction = d.pop("direction", UNSET)
        direction: MetricDeltaDirection | Unset
        if isinstance(_direction, Unset):
            direction = UNSET
        else:
            direction = MetricDeltaDirection(_direction)

        _statistical = d.pop("statistical", UNSET)
        statistical: PairedResult | Unset
        if isinstance(_statistical, Unset):
            statistical = UNSET
        else:
            statistical = PairedResult.from_dict(_statistical)

        metric_delta = cls(
            baseline=baseline,
            candidate=candidate,
            delta=delta,
            is_regression=is_regression,
            name=name,
            statistical_status=statistical_status,
            version=version,
            direction=direction,
            statistical=statistical,
        )

        metric_delta.additional_properties = d
        return metric_delta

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
