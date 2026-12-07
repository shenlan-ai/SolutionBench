from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.evaluation_template_method_kind import EvaluationTemplateMethodKind
from ..models.evaluation_template_reference_policy import EvaluationTemplateReferencePolicy
from ..models.evaluation_template_source import EvaluationTemplateSource
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.evaluation_metric_definition import EvaluationMetricDefinition
    from ..models.human_review_config import HumanReviewConfig
    from ..models.plugin_reference import PluginReference
    from ..models.template_parameter import TemplateParameter


T = TypeVar("T", bound="EvaluationTemplate")


@_attrs_define
class EvaluationTemplate:
    """
    Attributes:
        content_hash (str):
        created_at (datetime.datetime):
        id (str):
        method_kind (EvaluationTemplateMethodKind):
        metrics (list[EvaluationMetricDefinition]):
        name (str):
        source (EvaluationTemplateSource):
        version (str):
        description (str | Unset):
        human_review (HumanReviewConfig | None | Unset):
        parameters (list[TemplateParameter] | Unset):
        plugin (None | PluginReference | Unset):
        required_input_paths (list[str] | Unset):
        required_reference_paths (list[str] | Unset):
        reference_policy (EvaluationTemplateReferencePolicy | Unset):
    """

    content_hash: str
    created_at: datetime.datetime
    id: str
    method_kind: EvaluationTemplateMethodKind
    metrics: list[EvaluationMetricDefinition]
    name: str
    source: EvaluationTemplateSource
    version: str
    description: str | Unset = UNSET
    human_review: HumanReviewConfig | None | Unset = UNSET
    parameters: list[TemplateParameter] | Unset = UNSET
    plugin: None | PluginReference | Unset = UNSET
    required_input_paths: list[str] | Unset = UNSET
    required_reference_paths: list[str] | Unset = UNSET
    reference_policy: EvaluationTemplateReferencePolicy | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        from ..models.human_review_config import HumanReviewConfig  # noqa: PLC0415
        from ..models.plugin_reference import PluginReference  # noqa: PLC0415

        content_hash = self.content_hash

        created_at = self.created_at.isoformat()

        id = self.id

        method_kind = self.method_kind.value

        metrics = []
        for metrics_item_data in self.metrics:
            metrics_item = metrics_item_data.to_dict()
            metrics.append(metrics_item)

        name = self.name

        source = self.source.value

        version = self.version

        description = self.description

        human_review: dict[str, Any] | None | Unset
        if isinstance(self.human_review, Unset):
            human_review = UNSET
        elif isinstance(self.human_review, HumanReviewConfig):
            human_review = self.human_review.to_dict()
        else:
            human_review = self.human_review

        parameters: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.parameters, Unset):
            parameters = []
            for parameters_item_data in self.parameters:
                parameters_item = parameters_item_data.to_dict()
                parameters.append(parameters_item)

        plugin: dict[str, Any] | None | Unset
        if isinstance(self.plugin, Unset):
            plugin = UNSET
        elif isinstance(self.plugin, PluginReference):
            plugin = self.plugin.to_dict()
        else:
            plugin = self.plugin

        required_input_paths: list[str] | Unset = UNSET
        if not isinstance(self.required_input_paths, Unset):
            required_input_paths = self.required_input_paths

        required_reference_paths: list[str] | Unset = UNSET
        if not isinstance(self.required_reference_paths, Unset):
            required_reference_paths = self.required_reference_paths

        reference_policy: str | Unset = UNSET
        if not isinstance(self.reference_policy, Unset):
            reference_policy = self.reference_policy.value

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "content_hash": content_hash,
                "created_at": created_at,
                "id": id,
                "method_kind": method_kind,
                "metrics": metrics,
                "name": name,
                "source": source,
                "version": version,
            }
        )
        if description is not UNSET:
            field_dict["description"] = description
        if human_review is not UNSET:
            field_dict["human_review"] = human_review
        if parameters is not UNSET:
            field_dict["parameters"] = parameters
        if plugin is not UNSET:
            field_dict["plugin"] = plugin
        if required_input_paths is not UNSET:
            field_dict["required_input_paths"] = required_input_paths
        if required_reference_paths is not UNSET:
            field_dict["required_reference_paths"] = required_reference_paths
        if reference_policy is not UNSET:
            field_dict["reference_policy"] = reference_policy

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.evaluation_metric_definition import EvaluationMetricDefinition  # noqa: PLC0415
        from ..models.human_review_config import HumanReviewConfig  # noqa: PLC0415
        from ..models.plugin_reference import PluginReference  # noqa: PLC0415
        from ..models.template_parameter import TemplateParameter  # noqa: PLC0415

        d = dict(src_dict)
        content_hash = d.pop("content_hash")

        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        id = d.pop("id")

        method_kind = EvaluationTemplateMethodKind(d.pop("method_kind"))

        metrics = []
        _metrics = d.pop("metrics")
        for metrics_item_data in _metrics:
            metrics_item = EvaluationMetricDefinition.from_dict(metrics_item_data)

            metrics.append(metrics_item)

        name = d.pop("name")

        source = EvaluationTemplateSource(d.pop("source"))

        version = d.pop("version")

        description = d.pop("description", UNSET)

        def _parse_human_review(data: object) -> HumanReviewConfig | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, dict):
                    raise TypeError()
                human_review_type_1 = HumanReviewConfig.from_dict(data)

                return human_review_type_1
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(HumanReviewConfig | None | Unset, data)

        human_review = _parse_human_review(d.pop("human_review", UNSET))

        _parameters = d.pop("parameters", UNSET)
        parameters: list[TemplateParameter] | Unset = UNSET
        if _parameters is not UNSET:
            parameters = []
            for parameters_item_data in _parameters:
                parameters_item = TemplateParameter.from_dict(parameters_item_data)

                parameters.append(parameters_item)

        def _parse_plugin(data: object) -> None | PluginReference | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, dict):
                    raise TypeError()
                plugin_type_1 = PluginReference.from_dict(data)

                return plugin_type_1
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(None | PluginReference | Unset, data)

        plugin = _parse_plugin(d.pop("plugin", UNSET))

        required_input_paths = cast(list[str], d.pop("required_input_paths", UNSET))

        required_reference_paths = cast(list[str], d.pop("required_reference_paths", UNSET))

        _reference_policy = d.pop("reference_policy", UNSET)
        reference_policy: EvaluationTemplateReferencePolicy | Unset
        if isinstance(_reference_policy, Unset):
            reference_policy = UNSET
        else:
            reference_policy = EvaluationTemplateReferencePolicy(_reference_policy)

        evaluation_template = cls(
            content_hash=content_hash,
            created_at=created_at,
            id=id,
            method_kind=method_kind,
            metrics=metrics,
            name=name,
            source=source,
            version=version,
            description=description,
            human_review=human_review,
            parameters=parameters,
            plugin=plugin,
            required_input_paths=required_input_paths,
            required_reference_paths=required_reference_paths,
            reference_policy=reference_policy,
        )

        evaluation_template.additional_properties = d
        return evaluation_template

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
