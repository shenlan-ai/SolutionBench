from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.confidence_interval import ConfidenceInterval


T = TypeVar("T", bound="PairedResult")


@_attrs_define
class PairedResult:
    """
    Attributes:
        delta (float):
        reproducible (bool):
        samples (int):
        interval (ConfidenceInterval | Unset):
        p_value (float | None | Unset):
    """

    delta: float
    reproducible: bool
    samples: int
    interval: ConfidenceInterval | Unset = UNSET
    p_value: float | None | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        delta = self.delta

        reproducible = self.reproducible

        samples = self.samples

        interval: dict[str, Any] | Unset = UNSET
        if not isinstance(self.interval, Unset):
            interval = self.interval.to_dict()

        p_value: float | None | Unset
        if isinstance(self.p_value, Unset):
            p_value = UNSET
        else:
            p_value = self.p_value

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "delta": delta,
                "reproducible": reproducible,
                "samples": samples,
            }
        )
        if interval is not UNSET:
            field_dict["interval"] = interval
        if p_value is not UNSET:
            field_dict["p_value"] = p_value

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.confidence_interval import ConfidenceInterval  # noqa: PLC0415

        d = dict(src_dict)
        delta = d.pop("delta")

        reproducible = d.pop("reproducible")

        samples = d.pop("samples")

        _interval = d.pop("interval", UNSET)
        interval: ConfidenceInterval | Unset
        if isinstance(_interval, Unset):
            interval = UNSET
        else:
            interval = ConfidenceInterval.from_dict(_interval)

        def _parse_p_value(data: object) -> float | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(float | None | Unset, data)

        p_value = _parse_p_value(d.pop("p_value", UNSET))

        paired_result = cls(
            delta=delta,
            reproducible=reproducible,
            samples=samples,
            interval=interval,
            p_value=p_value,
        )

        paired_result.additional_properties = d
        return paired_result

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
