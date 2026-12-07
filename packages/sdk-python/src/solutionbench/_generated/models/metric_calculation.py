from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define

from ..models.metric_calculation_aggregation import MetricCalculationAggregation
from ..models.metric_calculation_engine import MetricCalculationEngine
from ..models.metric_calculation_missing import MetricCalculationMissing
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.metric_calculation_bindings import MetricCalculationBindings
    from ..models.metric_calculation_variables_item import MetricCalculationVariablesItem


T = TypeVar("T", bound="MetricCalculation")


@_attrs_define
class MetricCalculation:
    """
    Attributes:
        engine (MetricCalculationEngine):
        expression (str):
        missing (MetricCalculationMissing):
        variables (list[MetricCalculationVariablesItem] | Unset):
        bindings (MetricCalculationBindings | Unset):
        aggregation (MetricCalculationAggregation | Unset):
        denominator (str | Unset):
        percentile (float | Unset):
    """

    engine: MetricCalculationEngine
    expression: str
    missing: MetricCalculationMissing
    variables: list[MetricCalculationVariablesItem] | Unset = UNSET
    bindings: MetricCalculationBindings | Unset = UNSET
    aggregation: MetricCalculationAggregation | Unset = UNSET
    denominator: str | Unset = UNSET
    percentile: float | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        engine = self.engine.value

        expression = self.expression

        missing = self.missing.value

        variables: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.variables, Unset):
            variables = []
            for variables_item_data in self.variables:
                variables_item = variables_item_data.to_dict()
                variables.append(variables_item)

        bindings: dict[str, Any] | Unset = UNSET
        if not isinstance(self.bindings, Unset):
            bindings = self.bindings.to_dict()

        aggregation: str | Unset = UNSET
        if not isinstance(self.aggregation, Unset):
            aggregation = self.aggregation.value

        denominator = self.denominator

        percentile = self.percentile

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "engine": engine,
                "expression": expression,
                "missing": missing,
            }
        )
        if variables is not UNSET:
            field_dict["variables"] = variables
        if bindings is not UNSET:
            field_dict["bindings"] = bindings
        if aggregation is not UNSET:
            field_dict["aggregation"] = aggregation
        if denominator is not UNSET:
            field_dict["denominator"] = denominator
        if percentile is not UNSET:
            field_dict["percentile"] = percentile

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.metric_calculation_bindings import MetricCalculationBindings  # noqa: PLC0415
        from ..models.metric_calculation_variables_item import MetricCalculationVariablesItem  # noqa: PLC0415

        d = dict(src_dict)
        engine = MetricCalculationEngine(d.pop("engine"))

        expression = d.pop("expression")

        missing = MetricCalculationMissing(d.pop("missing"))

        _variables = d.pop("variables", UNSET)
        variables: list[MetricCalculationVariablesItem] | Unset = UNSET
        if _variables is not UNSET:
            variables = []
            for variables_item_data in _variables:
                variables_item = MetricCalculationVariablesItem.from_dict(variables_item_data)

                variables.append(variables_item)

        _bindings = d.pop("bindings", UNSET)
        bindings: MetricCalculationBindings | Unset
        if isinstance(_bindings, Unset):
            bindings = UNSET
        else:
            bindings = MetricCalculationBindings.from_dict(_bindings)

        _aggregation = d.pop("aggregation", UNSET)
        aggregation: MetricCalculationAggregation | Unset
        if isinstance(_aggregation, Unset):
            aggregation = UNSET
        else:
            aggregation = MetricCalculationAggregation(_aggregation)

        denominator = d.pop("denominator", UNSET)

        percentile = d.pop("percentile", UNSET)

        metric_calculation = cls(
            engine=engine,
            expression=expression,
            missing=missing,
            variables=variables,
            bindings=bindings,
            aggregation=aggregation,
            denominator=denominator,
            percentile=percentile,
        )

        return metric_calculation
