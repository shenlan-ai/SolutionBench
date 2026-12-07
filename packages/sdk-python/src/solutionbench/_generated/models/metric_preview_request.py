from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

if TYPE_CHECKING:
    from ..models.metric_calculation import MetricCalculation
    from ..models.metric_preview_request_samples_item import MetricPreviewRequestSamplesItem


T = TypeVar("T", bound="MetricPreviewRequest")


@_attrs_define
class MetricPreviewRequest:
    """
    Attributes:
        calculation (MetricCalculation):
        samples (list[MetricPreviewRequestSamplesItem]):
    """

    calculation: MetricCalculation
    samples: list[MetricPreviewRequestSamplesItem]
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        calculation = self.calculation.to_dict()

        samples = []
        for samples_item_data in self.samples:
            samples_item = samples_item_data.to_dict()
            samples.append(samples_item)

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "calculation": calculation,
                "samples": samples,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.metric_calculation import MetricCalculation  # noqa: PLC0415
        from ..models.metric_preview_request_samples_item import MetricPreviewRequestSamplesItem  # noqa: PLC0415

        d = dict(src_dict)
        calculation = MetricCalculation.from_dict(d.pop("calculation"))

        samples = []
        _samples = d.pop("samples")
        for samples_item_data in _samples:
            samples_item = MetricPreviewRequestSamplesItem.from_dict(samples_item_data)

            samples.append(samples_item)

        metric_preview_request = cls(
            calculation=calculation,
            samples=samples,
        )

        metric_preview_request.additional_properties = d
        return metric_preview_request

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
