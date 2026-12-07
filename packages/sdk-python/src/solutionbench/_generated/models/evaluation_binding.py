from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.evaluation_binding_parameters import EvaluationBindingParameters
    from ..models.evaluation_metric_binding import EvaluationMetricBinding
    from ..models.slice_selector import SliceSelector


T = TypeVar("T", bound="EvaluationBinding")


@_attrs_define
class EvaluationBinding:
    """
    Attributes:
        name (str):
        template_id (str):
        template_version (str):
        metrics (list[EvaluationMetricBinding] | Unset):
        parameters (EvaluationBindingParameters | Unset):
        slices (list[SliceSelector] | Unset):
        version (str | Unset):
    """

    name: str
    template_id: str
    template_version: str
    metrics: list[EvaluationMetricBinding] | Unset = UNSET
    parameters: EvaluationBindingParameters | Unset = UNSET
    slices: list[SliceSelector] | Unset = UNSET
    version: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        name = self.name

        template_id = self.template_id

        template_version = self.template_version

        metrics: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.metrics, Unset):
            metrics = []
            for metrics_item_data in self.metrics:
                metrics_item = metrics_item_data.to_dict()
                metrics.append(metrics_item)

        parameters: dict[str, Any] | Unset = UNSET
        if not isinstance(self.parameters, Unset):
            parameters = self.parameters.to_dict()

        slices: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.slices, Unset):
            slices = []
            for slices_item_data in self.slices:
                slices_item = slices_item_data.to_dict()
                slices.append(slices_item)

        version = self.version

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "name": name,
                "template_id": template_id,
                "template_version": template_version,
            }
        )
        if metrics is not UNSET:
            field_dict["metrics"] = metrics
        if parameters is not UNSET:
            field_dict["parameters"] = parameters
        if slices is not UNSET:
            field_dict["slices"] = slices
        if version is not UNSET:
            field_dict["version"] = version

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.evaluation_binding_parameters import EvaluationBindingParameters  # noqa: PLC0415
        from ..models.evaluation_metric_binding import EvaluationMetricBinding  # noqa: PLC0415
        from ..models.slice_selector import SliceSelector  # noqa: PLC0415

        d = dict(src_dict)
        name = d.pop("name")

        template_id = d.pop("template_id")

        template_version = d.pop("template_version")

        _metrics = d.pop("metrics", UNSET)
        metrics: list[EvaluationMetricBinding] | Unset = UNSET
        if _metrics is not UNSET:
            metrics = []
            for metrics_item_data in _metrics:
                metrics_item = EvaluationMetricBinding.from_dict(metrics_item_data)

                metrics.append(metrics_item)

        _parameters = d.pop("parameters", UNSET)
        parameters: EvaluationBindingParameters | Unset
        if isinstance(_parameters, Unset):
            parameters = UNSET
        else:
            parameters = EvaluationBindingParameters.from_dict(_parameters)

        _slices = d.pop("slices", UNSET)
        slices: list[SliceSelector] | Unset = UNSET
        if _slices is not UNSET:
            slices = []
            for slices_item_data in _slices:
                slices_item = SliceSelector.from_dict(slices_item_data)

                slices.append(slices_item)

        version = d.pop("version", UNSET)

        evaluation_binding = cls(
            name=name,
            template_id=template_id,
            template_version=template_version,
            metrics=metrics,
            parameters=parameters,
            slices=slices,
            version=version,
        )

        evaluation_binding.additional_properties = d
        return evaluation_binding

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
