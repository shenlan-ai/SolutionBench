from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.metric_computation import MetricComputation
    from ..models.run_execution_statistics import RunExecutionStatistics
    from ..models.run_summary_cost import RunSummaryCost
    from ..models.run_summary_mapping_type_0 import RunSummaryMappingType0
    from ..models.run_summary_metrics_item import RunSummaryMetricsItem
    from ..models.run_summary_usage import RunSummaryUsage


T = TypeVar("T", bound="RunSummary")


@_attrs_define
class RunSummary:
    """
    Attributes:
        execution (RunExecutionStatistics | Unset): 系统从已完成个案聚合的执行统计，独立于评测指标；无结果时成功率和耗时为 null。
        computations (list[MetricComputation] | Unset):
        cost (RunSummaryCost | Unset):
        mapping (None | RunSummaryMappingType0 | Unset):
        metrics (list[RunSummaryMetricsItem] | Unset):
        usage (RunSummaryUsage | Unset):
    """

    execution: RunExecutionStatistics | Unset = UNSET
    computations: list[MetricComputation] | Unset = UNSET
    cost: RunSummaryCost | Unset = UNSET
    mapping: None | RunSummaryMappingType0 | Unset = UNSET
    metrics: list[RunSummaryMetricsItem] | Unset = UNSET
    usage: RunSummaryUsage | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        from ..models.run_summary_mapping_type_0 import RunSummaryMappingType0  # noqa: PLC0415

        execution: dict[str, Any] | Unset = UNSET
        if not isinstance(self.execution, Unset):
            execution = self.execution.to_dict()

        computations: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.computations, Unset):
            computations = []
            for computations_item_data in self.computations:
                computations_item = computations_item_data.to_dict()
                computations.append(computations_item)

        cost: dict[str, Any] | Unset = UNSET
        if not isinstance(self.cost, Unset):
            cost = self.cost.to_dict()

        mapping: dict[str, Any] | None | Unset
        if isinstance(self.mapping, Unset):
            mapping = UNSET
        elif isinstance(self.mapping, RunSummaryMappingType0):
            mapping = self.mapping.to_dict()
        else:
            mapping = self.mapping

        metrics: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.metrics, Unset):
            metrics = []
            for metrics_item_data in self.metrics:
                metrics_item = metrics_item_data.to_dict()
                metrics.append(metrics_item)

        usage: dict[str, Any] | Unset = UNSET
        if not isinstance(self.usage, Unset):
            usage = self.usage.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update({})
        if execution is not UNSET:
            field_dict["execution"] = execution
        if computations is not UNSET:
            field_dict["computations"] = computations
        if cost is not UNSET:
            field_dict["cost"] = cost
        if mapping is not UNSET:
            field_dict["mapping"] = mapping
        if metrics is not UNSET:
            field_dict["metrics"] = metrics
        if usage is not UNSET:
            field_dict["usage"] = usage

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.metric_computation import MetricComputation  # noqa: PLC0415
        from ..models.run_execution_statistics import RunExecutionStatistics  # noqa: PLC0415
        from ..models.run_summary_cost import RunSummaryCost  # noqa: PLC0415
        from ..models.run_summary_mapping_type_0 import RunSummaryMappingType0  # noqa: PLC0415
        from ..models.run_summary_metrics_item import RunSummaryMetricsItem  # noqa: PLC0415
        from ..models.run_summary_usage import RunSummaryUsage  # noqa: PLC0415

        d = dict(src_dict)
        _execution = d.pop("execution", UNSET)
        execution: RunExecutionStatistics | Unset
        if isinstance(_execution, Unset):
            execution = UNSET
        else:
            execution = RunExecutionStatistics.from_dict(_execution)

        _computations = d.pop("computations", UNSET)
        computations: list[MetricComputation] | Unset = UNSET
        if _computations is not UNSET:
            computations = []
            for computations_item_data in _computations:
                computations_item = MetricComputation.from_dict(computations_item_data)

                computations.append(computations_item)

        _cost = d.pop("cost", UNSET)
        cost: RunSummaryCost | Unset
        if isinstance(_cost, Unset):
            cost = UNSET
        else:
            cost = RunSummaryCost.from_dict(_cost)

        def _parse_mapping(data: object) -> None | RunSummaryMappingType0 | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            try:
                if not isinstance(data, dict):
                    raise TypeError()
                mapping_type_0 = RunSummaryMappingType0.from_dict(data)

                return mapping_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            return cast(None | RunSummaryMappingType0 | Unset, data)

        mapping = _parse_mapping(d.pop("mapping", UNSET))

        _metrics = d.pop("metrics", UNSET)
        metrics: list[RunSummaryMetricsItem] | Unset = UNSET
        if _metrics is not UNSET:
            metrics = []
            for metrics_item_data in _metrics:
                metrics_item = RunSummaryMetricsItem.from_dict(metrics_item_data)

                metrics.append(metrics_item)

        _usage = d.pop("usage", UNSET)
        usage: RunSummaryUsage | Unset
        if isinstance(_usage, Unset):
            usage = UNSET
        else:
            usage = RunSummaryUsage.from_dict(_usage)

        run_summary = cls(
            execution=execution,
            computations=computations,
            cost=cost,
            mapping=mapping,
            metrics=metrics,
            usage=usage,
        )

        run_summary.additional_properties = d
        return run_summary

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
