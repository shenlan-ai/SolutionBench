from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

T = TypeVar("T", bound="RunExecutionStatistics")


@_attrs_define
class RunExecutionStatistics:
    """系统从已完成个案聚合的执行统计，独立于评测指标；无结果时成功率和耗时为 null。

    Attributes:
        completed_cases (int):
        succeeded_cases (int):
        failed_cases (int):
        success_rate (float | None): 最终状态 succeeded 的个案数除以已完成个案数；重试恢复成功计为成功。
        latency_mean_ms (float | None): 已完成个案 latency_ms 的平均值，含失败且不含排队。
    """

    completed_cases: int
    succeeded_cases: int
    failed_cases: int
    success_rate: float | None
    latency_mean_ms: float | None
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        completed_cases = self.completed_cases

        succeeded_cases = self.succeeded_cases

        failed_cases = self.failed_cases

        success_rate: float | None
        success_rate = self.success_rate

        latency_mean_ms: float | None
        latency_mean_ms = self.latency_mean_ms

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "completed_cases": completed_cases,
                "succeeded_cases": succeeded_cases,
                "failed_cases": failed_cases,
                "success_rate": success_rate,
                "latency_mean_ms": latency_mean_ms,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        completed_cases = d.pop("completed_cases")

        succeeded_cases = d.pop("succeeded_cases")

        failed_cases = d.pop("failed_cases")

        def _parse_success_rate(data: object) -> float | None:
            if data is None:
                return data
            return cast(float | None, data)

        success_rate = _parse_success_rate(d.pop("success_rate"))

        def _parse_latency_mean_ms(data: object) -> float | None:
            if data is None:
                return data
            return cast(float | None, data)

        latency_mean_ms = _parse_latency_mean_ms(d.pop("latency_mean_ms"))

        run_execution_statistics = cls(
            completed_cases=completed_cases,
            succeeded_cases=succeeded_cases,
            failed_cases=failed_cases,
            success_rate=success_rate,
            latency_mean_ms=latency_mean_ms,
        )

        run_execution_statistics.additional_properties = d
        return run_execution_statistics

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
