from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.metric_confidence_interval_slice import MetricConfidenceIntervalSlice


T = TypeVar("T", bound="MetricConfidenceInterval")


@_attrs_define
class MetricConfidenceInterval:
    """
    Attributes:
        available (bool):
        confidence (float):
        metric_name (str):
        metric_version (str):
        sample_count (int):
        value (float):
        lower (float | None | Unset):
        reason (str | Unset):
        slice_ (MetricConfidenceIntervalSlice | Unset):
        upper (float | None | Unset):
    """

    available: bool
    confidence: float
    metric_name: str
    metric_version: str
    sample_count: int
    value: float
    lower: float | None | Unset = UNSET
    reason: str | Unset = UNSET
    slice_: MetricConfidenceIntervalSlice | Unset = UNSET
    upper: float | None | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        available = self.available

        confidence = self.confidence

        metric_name = self.metric_name

        metric_version = self.metric_version

        sample_count = self.sample_count

        value = self.value

        lower: float | None | Unset
        if isinstance(self.lower, Unset):
            lower = UNSET
        else:
            lower = self.lower

        reason = self.reason

        slice_: dict[str, Any] | Unset = UNSET
        if not isinstance(self.slice_, Unset):
            slice_ = self.slice_.to_dict()

        upper: float | None | Unset
        if isinstance(self.upper, Unset):
            upper = UNSET
        else:
            upper = self.upper

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "available": available,
                "confidence": confidence,
                "metric_name": metric_name,
                "metric_version": metric_version,
                "sample_count": sample_count,
                "value": value,
            }
        )
        if lower is not UNSET:
            field_dict["lower"] = lower
        if reason is not UNSET:
            field_dict["reason"] = reason
        if slice_ is not UNSET:
            field_dict["slice"] = slice_
        if upper is not UNSET:
            field_dict["upper"] = upper

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.metric_confidence_interval_slice import MetricConfidenceIntervalSlice  # noqa: PLC0415

        d = dict(src_dict)
        available = d.pop("available")

        confidence = d.pop("confidence")

        metric_name = d.pop("metric_name")

        metric_version = d.pop("metric_version")

        sample_count = d.pop("sample_count")

        value = d.pop("value")

        def _parse_lower(data: object) -> float | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(float | None | Unset, data)

        lower = _parse_lower(d.pop("lower", UNSET))

        reason = d.pop("reason", UNSET)

        _slice_ = d.pop("slice", UNSET)
        slice_: MetricConfidenceIntervalSlice | Unset
        if isinstance(_slice_, Unset):
            slice_ = UNSET
        else:
            slice_ = MetricConfidenceIntervalSlice.from_dict(_slice_)

        def _parse_upper(data: object) -> float | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(float | None | Unset, data)

        upper = _parse_upper(d.pop("upper", UNSET))

        metric_confidence_interval = cls(
            available=available,
            confidence=confidence,
            metric_name=metric_name,
            metric_version=metric_version,
            sample_count=sample_count,
            value=value,
            lower=lower,
            reason=reason,
            slice_=slice_,
            upper=upper,
        )

        metric_confidence_interval.additional_properties = d
        return metric_confidence_interval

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
