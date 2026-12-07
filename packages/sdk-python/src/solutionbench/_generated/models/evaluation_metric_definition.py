from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.evaluation_metric_definition_aggregation import EvaluationMetricDefinitionAggregation
from ..models.evaluation_metric_definition_direction import EvaluationMetricDefinitionDirection
from ..models.evaluation_metric_definition_scope import EvaluationMetricDefinitionScope
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.evaluation_metric_definition_evaluator_type_0 import (
        EvaluationMetricDefinitionEvaluatorType0,
    )
    from ..models.metric_calculation import MetricCalculation


T = TypeVar("T", bound="EvaluationMetricDefinition")


@_attrs_define
class EvaluationMetricDefinition:
    """
    Attributes:
        direction (EvaluationMetricDefinitionDirection):
        name (str):
        version (str):
        calculation (MetricCalculation | Unset):
        aggregation (EvaluationMetricDefinitionAggregation | Unset):
        description (str | Unset):
        evaluator (EvaluationMetricDefinitionEvaluatorType0 | None | Unset):
        scope (EvaluationMetricDefinitionScope | Unset):
        unit (str | Unset):
    """

    direction: EvaluationMetricDefinitionDirection
    name: str
    version: str
    calculation: MetricCalculation | Unset = UNSET
    aggregation: EvaluationMetricDefinitionAggregation | Unset = UNSET
    description: str | Unset = UNSET
    evaluator: EvaluationMetricDefinitionEvaluatorType0 | None | Unset = UNSET
    scope: EvaluationMetricDefinitionScope | Unset = UNSET
    unit: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        from ..models.evaluation_metric_definition_evaluator_type_0 import (
            EvaluationMetricDefinitionEvaluatorType0,  # noqa: PLC0415
        )

        direction = self.direction.value

        name = self.name

        version = self.version

        calculation: dict[str, Any] | Unset = UNSET
        if not isinstance(self.calculation, Unset):
            calculation = self.calculation.to_dict()

        aggregation: str | Unset = UNSET
        if not isinstance(self.aggregation, Unset):
            aggregation = self.aggregation.value

        description = self.description

        evaluator: dict[str, Any] | None | Unset
        if isinstance(self.evaluator, Unset):
            evaluator = UNSET
        elif isinstance(self.evaluator, EvaluationMetricDefinitionEvaluatorType0):
            evaluator = self.evaluator.to_dict()
        else:
            evaluator = self.evaluator

        scope: str | Unset = UNSET
        if not isinstance(self.scope, Unset):
            scope = self.scope.value

        unit = self.unit

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "direction": direction,
                "name": name,
                "version": version,
            }
        )
        if calculation is not UNSET:
            field_dict["calculation"] = calculation
        if aggregation is not UNSET:
            field_dict["aggregation"] = aggregation
        if description is not UNSET:
            field_dict["description"] = description
        if evaluator is not UNSET:
            field_dict["evaluator"] = evaluator
        if scope is not UNSET:
            field_dict["scope"] = scope
        if unit is not UNSET:
            field_dict["unit"] = unit

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.evaluation_metric_definition_evaluator_type_0 import (
            EvaluationMetricDefinitionEvaluatorType0,  # noqa: PLC0415
        )
        from ..models.metric_calculation import MetricCalculation  # noqa: PLC0415

        d = dict(src_dict)
        direction = EvaluationMetricDefinitionDirection(d.pop("direction"))

        name = d.pop("name")

        version = d.pop("version")

        _calculation = d.pop("calculation", UNSET)
        calculation: MetricCalculation | Unset
        if isinstance(_calculation, Unset):
            calculation = UNSET
        else:
            calculation = MetricCalculation.from_dict(_calculation)

        _aggregation = d.pop("aggregation", UNSET)
        aggregation: EvaluationMetricDefinitionAggregation | Unset
        if isinstance(_aggregation, Unset):
            aggregation = UNSET
        else:
            aggregation = EvaluationMetricDefinitionAggregation(_aggregation)

        description = d.pop("description", UNSET)

        def _parse_evaluator(
            data: object,
        ) -> EvaluationMetricDefinitionEvaluatorType0 | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, dict):
                    raise TypeError()
                evaluator_type_0 = EvaluationMetricDefinitionEvaluatorType0.from_dict(data)

                return evaluator_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(EvaluationMetricDefinitionEvaluatorType0 | None | Unset, data)

        evaluator = _parse_evaluator(d.pop("evaluator", UNSET))

        _scope = d.pop("scope", UNSET)
        scope: EvaluationMetricDefinitionScope | Unset
        if isinstance(_scope, Unset):
            scope = UNSET
        else:
            scope = EvaluationMetricDefinitionScope(_scope)

        unit = d.pop("unit", UNSET)

        evaluation_metric_definition = cls(
            direction=direction,
            name=name,
            version=version,
            calculation=calculation,
            aggregation=aggregation,
            description=description,
            evaluator=evaluator,
            scope=scope,
            unit=unit,
        )

        evaluation_metric_definition.additional_properties = d
        return evaluation_metric_definition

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
