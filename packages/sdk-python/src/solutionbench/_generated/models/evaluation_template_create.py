from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define

from ..models.evaluation_template_create_method_kind import EvaluationTemplateCreateMethodKind
from ..models.evaluation_template_create_reference_policy import (
    EvaluationTemplateCreateReferencePolicy,
)
from ..models.evaluation_template_create_source import EvaluationTemplateCreateSource
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.evaluation_metric_definition import EvaluationMetricDefinition
    from ..models.human_review_config import HumanReviewConfig
    from ..models.plugin_reference import PluginReference
    from ..models.template_parameter import TemplateParameter


T = TypeVar("T", bound="EvaluationTemplateCreate")


@_attrs_define
class EvaluationTemplateCreate:
    """
    Attributes:
        id (str):
        version (str):
        name (str):
        method_kind (EvaluationTemplateCreateMethodKind):
        metrics (list[EvaluationMetricDefinition]):
        description (str | Unset):
        reference_policy (EvaluationTemplateCreateReferencePolicy | Unset):
        parameters (list[TemplateParameter] | Unset):
        required_input_paths (list[str] | Unset):
        required_reference_paths (list[str] | Unset):
        plugin (PluginReference | Unset):
        human_review (HumanReviewConfig | Unset):
        source (EvaluationTemplateCreateSource | Unset):
    """

    id: str
    version: str
    name: str
    method_kind: EvaluationTemplateCreateMethodKind
    metrics: list[EvaluationMetricDefinition]
    description: str | Unset = UNSET
    reference_policy: EvaluationTemplateCreateReferencePolicy | Unset = UNSET
    parameters: list[TemplateParameter] | Unset = UNSET
    required_input_paths: list[str] | Unset = UNSET
    required_reference_paths: list[str] | Unset = UNSET
    plugin: PluginReference | Unset = UNSET
    human_review: HumanReviewConfig | Unset = UNSET
    source: EvaluationTemplateCreateSource | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        id = self.id

        version = self.version

        name = self.name

        method_kind = self.method_kind.value

        metrics = []
        for metrics_item_data in self.metrics:
            metrics_item = metrics_item_data.to_dict()
            metrics.append(metrics_item)

        description = self.description

        reference_policy: str | Unset = UNSET
        if not isinstance(self.reference_policy, Unset):
            reference_policy = self.reference_policy.value

        parameters: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.parameters, Unset):
            parameters = []
            for parameters_item_data in self.parameters:
                parameters_item = parameters_item_data.to_dict()
                parameters.append(parameters_item)

        required_input_paths: list[str] | Unset = UNSET
        if not isinstance(self.required_input_paths, Unset):
            required_input_paths = self.required_input_paths

        required_reference_paths: list[str] | Unset = UNSET
        if not isinstance(self.required_reference_paths, Unset):
            required_reference_paths = self.required_reference_paths

        plugin: dict[str, Any] | Unset = UNSET
        if not isinstance(self.plugin, Unset):
            plugin = self.plugin.to_dict()

        human_review: dict[str, Any] | Unset = UNSET
        if not isinstance(self.human_review, Unset):
            human_review = self.human_review.to_dict()

        source: str | Unset = UNSET
        if not isinstance(self.source, Unset):
            source = self.source.value

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "id": id,
                "version": version,
                "name": name,
                "method_kind": method_kind,
                "metrics": metrics,
            }
        )
        if description is not UNSET:
            field_dict["description"] = description
        if reference_policy is not UNSET:
            field_dict["reference_policy"] = reference_policy
        if parameters is not UNSET:
            field_dict["parameters"] = parameters
        if required_input_paths is not UNSET:
            field_dict["required_input_paths"] = required_input_paths
        if required_reference_paths is not UNSET:
            field_dict["required_reference_paths"] = required_reference_paths
        if plugin is not UNSET:
            field_dict["plugin"] = plugin
        if human_review is not UNSET:
            field_dict["human_review"] = human_review
        if source is not UNSET:
            field_dict["source"] = source

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.evaluation_metric_definition import EvaluationMetricDefinition  # noqa: PLC0415
        from ..models.human_review_config import HumanReviewConfig  # noqa: PLC0415
        from ..models.plugin_reference import PluginReference  # noqa: PLC0415
        from ..models.template_parameter import TemplateParameter  # noqa: PLC0415

        d = dict(src_dict)
        id = d.pop("id")

        version = d.pop("version")

        name = d.pop("name")

        method_kind = EvaluationTemplateCreateMethodKind(d.pop("method_kind"))

        metrics = []
        _metrics = d.pop("metrics")
        for metrics_item_data in _metrics:
            metrics_item = EvaluationMetricDefinition.from_dict(metrics_item_data)

            metrics.append(metrics_item)

        description = d.pop("description", UNSET)

        _reference_policy = d.pop("reference_policy", UNSET)
        reference_policy: EvaluationTemplateCreateReferencePolicy | Unset
        if isinstance(_reference_policy, Unset):
            reference_policy = UNSET
        else:
            reference_policy = EvaluationTemplateCreateReferencePolicy(_reference_policy)

        _parameters = d.pop("parameters", UNSET)
        parameters: list[TemplateParameter] | Unset = UNSET
        if _parameters is not UNSET:
            parameters = []
            for parameters_item_data in _parameters:
                parameters_item = TemplateParameter.from_dict(parameters_item_data)

                parameters.append(parameters_item)

        required_input_paths = cast(list[str], d.pop("required_input_paths", UNSET))

        required_reference_paths = cast(list[str], d.pop("required_reference_paths", UNSET))

        _plugin = d.pop("plugin", UNSET)
        plugin: PluginReference | Unset
        if isinstance(_plugin, Unset):
            plugin = UNSET
        else:
            plugin = PluginReference.from_dict(_plugin)

        _human_review = d.pop("human_review", UNSET)
        human_review: HumanReviewConfig | Unset
        if isinstance(_human_review, Unset):
            human_review = UNSET
        else:
            human_review = HumanReviewConfig.from_dict(_human_review)

        _source = d.pop("source", UNSET)
        source: EvaluationTemplateCreateSource | Unset
        if isinstance(_source, Unset):
            source = UNSET
        else:
            source = EvaluationTemplateCreateSource(_source)

        evaluation_template_create = cls(
            id=id,
            version=version,
            name=name,
            method_kind=method_kind,
            metrics=metrics,
            description=description,
            reference_policy=reference_policy,
            parameters=parameters,
            required_input_paths=required_input_paths,
            required_reference_paths=required_reference_paths,
            plugin=plugin,
            human_review=human_review,
            source=source,
        )

        return evaluation_template_create
