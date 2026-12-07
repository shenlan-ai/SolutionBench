from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.metric_delta import MetricDelta
    from ..models.run_comparison_candidate_regressions_item import (
        RunComparisonCandidateRegressionsItem,
    )


T = TypeVar("T", bound="RunComparisonCandidate")


@_attrs_define
class RunComparisonCandidate:
    """
    Attributes:
        metrics (list[MetricDelta]):
        quality (list[MetricDelta]):
        regressions (list[RunComparisonCandidateRegressionsItem]):
        run_id (str):
        cost (MetricDelta | Unset):
        latency (MetricDelta | Unset):
        real_time_factor (MetricDelta | Unset):
    """

    metrics: list[MetricDelta]
    quality: list[MetricDelta]
    regressions: list[RunComparisonCandidateRegressionsItem]
    run_id: str
    cost: MetricDelta | Unset = UNSET
    latency: MetricDelta | Unset = UNSET
    real_time_factor: MetricDelta | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        metrics = []
        for metrics_item_data in self.metrics:
            metrics_item = metrics_item_data.to_dict()
            metrics.append(metrics_item)

        quality = []
        for quality_item_data in self.quality:
            quality_item = quality_item_data.to_dict()
            quality.append(quality_item)

        regressions = []
        for regressions_item_data in self.regressions:
            regressions_item = regressions_item_data.to_dict()
            regressions.append(regressions_item)

        run_id = self.run_id

        cost: dict[str, Any] | Unset = UNSET
        if not isinstance(self.cost, Unset):
            cost = self.cost.to_dict()

        latency: dict[str, Any] | Unset = UNSET
        if not isinstance(self.latency, Unset):
            latency = self.latency.to_dict()

        real_time_factor: dict[str, Any] | Unset = UNSET
        if not isinstance(self.real_time_factor, Unset):
            real_time_factor = self.real_time_factor.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "metrics": metrics,
                "quality": quality,
                "regressions": regressions,
                "run_id": run_id,
            }
        )
        if cost is not UNSET:
            field_dict["cost"] = cost
        if latency is not UNSET:
            field_dict["latency"] = latency
        if real_time_factor is not UNSET:
            field_dict["real_time_factor"] = real_time_factor

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.metric_delta import MetricDelta  # noqa: PLC0415
        from ..models.run_comparison_candidate_regressions_item import (
            RunComparisonCandidateRegressionsItem,  # noqa: PLC0415
        )

        d = dict(src_dict)
        metrics = []
        _metrics = d.pop("metrics")
        for metrics_item_data in _metrics:
            metrics_item = MetricDelta.from_dict(metrics_item_data)

            metrics.append(metrics_item)

        quality = []
        _quality = d.pop("quality")
        for quality_item_data in _quality:
            quality_item = MetricDelta.from_dict(quality_item_data)

            quality.append(quality_item)

        regressions = []
        _regressions = d.pop("regressions")
        for regressions_item_data in _regressions:
            regressions_item = RunComparisonCandidateRegressionsItem.from_dict(
                regressions_item_data
            )

            regressions.append(regressions_item)

        run_id = d.pop("run_id")

        _cost = d.pop("cost", UNSET)
        cost: MetricDelta | Unset
        if isinstance(_cost, Unset):
            cost = UNSET
        else:
            cost = MetricDelta.from_dict(_cost)

        _latency = d.pop("latency", UNSET)
        latency: MetricDelta | Unset
        if isinstance(_latency, Unset):
            latency = UNSET
        else:
            latency = MetricDelta.from_dict(_latency)

        _real_time_factor = d.pop("real_time_factor", UNSET)
        real_time_factor: MetricDelta | Unset
        if isinstance(_real_time_factor, Unset):
            real_time_factor = UNSET
        else:
            real_time_factor = MetricDelta.from_dict(_real_time_factor)

        run_comparison_candidate = cls(
            metrics=metrics,
            quality=quality,
            regressions=regressions,
            run_id=run_id,
            cost=cost,
            latency=latency,
            real_time_factor=real_time_factor,
        )

        run_comparison_candidate.additional_properties = d
        return run_comparison_candidate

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
