from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.evaluation_metric_binding_variable_bindings import (
        EvaluationMetricBindingVariableBindings,
    )
    from ..models.metric_calculation import MetricCalculation


T = TypeVar("T", bound="EvaluationMetricBinding")


@_attrs_define
class EvaluationMetricBinding:
    """
    Attributes:
        name (str):
        variable_bindings (EvaluationMetricBindingVariableBindings | Unset):
        enabled (bool | Unset):
        calculation (MetricCalculation | Unset):
    """

    name: str
    variable_bindings: EvaluationMetricBindingVariableBindings | Unset = UNSET
    enabled: bool | Unset = UNSET
    calculation: MetricCalculation | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        name = self.name

        variable_bindings: dict[str, Any] | Unset = UNSET
        if not isinstance(self.variable_bindings, Unset):
            variable_bindings = self.variable_bindings.to_dict()

        enabled = self.enabled

        calculation: dict[str, Any] | Unset = UNSET
        if not isinstance(self.calculation, Unset):
            calculation = self.calculation.to_dict()

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "name": name,
            }
        )
        if variable_bindings is not UNSET:
            field_dict["variable_bindings"] = variable_bindings
        if enabled is not UNSET:
            field_dict["enabled"] = enabled
        if calculation is not UNSET:
            field_dict["calculation"] = calculation

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.evaluation_metric_binding_variable_bindings import (
            EvaluationMetricBindingVariableBindings,  # noqa: PLC0415
        )
        from ..models.metric_calculation import MetricCalculation  # noqa: PLC0415

        d = dict(src_dict)
        name = d.pop("name")

        _variable_bindings = d.pop("variable_bindings", UNSET)
        variable_bindings: EvaluationMetricBindingVariableBindings | Unset
        if isinstance(_variable_bindings, Unset):
            variable_bindings = UNSET
        else:
            variable_bindings = EvaluationMetricBindingVariableBindings.from_dict(
                _variable_bindings
            )

        enabled = d.pop("enabled", UNSET)

        _calculation = d.pop("calculation", UNSET)
        calculation: MetricCalculation | Unset
        if isinstance(_calculation, Unset):
            calculation = UNSET
        else:
            calculation = MetricCalculation.from_dict(_calculation)

        evaluation_metric_binding = cls(
            name=name,
            variable_bindings=variable_bindings,
            enabled=enabled,
            calculation=calculation,
        )

        return evaluation_metric_binding
