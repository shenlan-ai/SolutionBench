from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.metric_preview_result_components_item import MetricPreviewResultComponentsItem
    from ..models.metric_preview_result_samples_item import MetricPreviewResultSamplesItem


T = TypeVar("T", bound="MetricPreviewResult")


@_attrs_define
class MetricPreviewResult:
    """
    Attributes:
        value (float | None | Unset):
        numerator (float | Unset):
        denominator (float | Unset):
        evaluated (int | Unset):
        skipped (int | Unset):
        error_count (int | Unset):
        errors (list[str] | Unset):
        samples (list[MetricPreviewResultSamplesItem] | Unset):
        components (list[MetricPreviewResultComponentsItem] | Unset):
    """

    value: float | None | Unset = UNSET
    numerator: float | Unset = UNSET
    denominator: float | Unset = UNSET
    evaluated: int | Unset = UNSET
    skipped: int | Unset = UNSET
    error_count: int | Unset = UNSET
    errors: list[str] | Unset = UNSET
    samples: list[MetricPreviewResultSamplesItem] | Unset = UNSET
    components: list[MetricPreviewResultComponentsItem] | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        value: float | None | Unset
        if isinstance(self.value, Unset):
            value = UNSET
        else:
            value = self.value

        numerator = self.numerator

        denominator = self.denominator

        evaluated = self.evaluated

        skipped = self.skipped

        error_count = self.error_count

        errors: list[str] | Unset = UNSET
        if not isinstance(self.errors, Unset):
            errors = self.errors

        samples: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.samples, Unset):
            samples = []
            for samples_item_data in self.samples:
                samples_item = samples_item_data.to_dict()
                samples.append(samples_item)

        components: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.components, Unset):
            components = []
            for components_item_data in self.components:
                components_item = components_item_data.to_dict()
                components.append(components_item)

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update({})
        if value is not UNSET:
            field_dict["value"] = value
        if numerator is not UNSET:
            field_dict["numerator"] = numerator
        if denominator is not UNSET:
            field_dict["denominator"] = denominator
        if evaluated is not UNSET:
            field_dict["evaluated"] = evaluated
        if skipped is not UNSET:
            field_dict["skipped"] = skipped
        if error_count is not UNSET:
            field_dict["error_count"] = error_count
        if errors is not UNSET:
            field_dict["errors"] = errors
        if samples is not UNSET:
            field_dict["samples"] = samples
        if components is not UNSET:
            field_dict["components"] = components

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.metric_preview_result_components_item import MetricPreviewResultComponentsItem  # noqa: PLC0415
        from ..models.metric_preview_result_samples_item import MetricPreviewResultSamplesItem  # noqa: PLC0415

        d = dict(src_dict)

        def _parse_value(data: object) -> float | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(float | None | Unset, data)

        value = _parse_value(d.pop("value", UNSET))

        numerator = d.pop("numerator", UNSET)

        denominator = d.pop("denominator", UNSET)

        evaluated = d.pop("evaluated", UNSET)

        skipped = d.pop("skipped", UNSET)

        error_count = d.pop("error_count", UNSET)

        errors = cast(list[str], d.pop("errors", UNSET))

        _samples = d.pop("samples", UNSET)
        samples: list[MetricPreviewResultSamplesItem] | Unset = UNSET
        if _samples is not UNSET:
            samples = []
            for samples_item_data in _samples:
                samples_item = MetricPreviewResultSamplesItem.from_dict(samples_item_data)

                samples.append(samples_item)

        _components = d.pop("components", UNSET)
        components: list[MetricPreviewResultComponentsItem] | Unset = UNSET
        if _components is not UNSET:
            components = []
            for components_item_data in _components:
                components_item = MetricPreviewResultComponentsItem.from_dict(components_item_data)

                components.append(components_item)

        metric_preview_result = cls(
            value=value,
            numerator=numerator,
            denominator=denominator,
            evaluated=evaluated,
            skipped=skipped,
            error_count=error_count,
            errors=errors,
            samples=samples,
            components=components,
        )

        metric_preview_result.additional_properties = d
        return metric_preview_result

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
