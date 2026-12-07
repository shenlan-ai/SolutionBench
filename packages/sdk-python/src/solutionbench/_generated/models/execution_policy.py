from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

T = TypeVar("T", bound="ExecutionPolicy")


@_attrs_define
class ExecutionPolicy:
    """
    Attributes:
        case_limit (int | Unset):
        cold_start (bool | Unset):
        concurrency (int | Unset):
        graceful_failure (bool | Unset):
        rate_limit_per_second (float | Unset):
        request_timeout_ms (int | Unset):
        retry_limit (int | Unset):
        version (str | Unset):
        warmup_count (int | Unset):
    """

    case_limit: int | Unset = UNSET
    cold_start: bool | Unset = UNSET
    concurrency: int | Unset = UNSET
    graceful_failure: bool | Unset = UNSET
    rate_limit_per_second: float | Unset = UNSET
    request_timeout_ms: int | Unset = UNSET
    retry_limit: int | Unset = UNSET
    version: str | Unset = UNSET
    warmup_count: int | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        case_limit = self.case_limit

        cold_start = self.cold_start

        concurrency = self.concurrency

        graceful_failure = self.graceful_failure

        rate_limit_per_second = self.rate_limit_per_second

        request_timeout_ms = self.request_timeout_ms

        retry_limit = self.retry_limit

        version = self.version

        warmup_count = self.warmup_count

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update({})
        if case_limit is not UNSET:
            field_dict["case_limit"] = case_limit
        if cold_start is not UNSET:
            field_dict["cold_start"] = cold_start
        if concurrency is not UNSET:
            field_dict["concurrency"] = concurrency
        if graceful_failure is not UNSET:
            field_dict["graceful_failure"] = graceful_failure
        if rate_limit_per_second is not UNSET:
            field_dict["rate_limit_per_second"] = rate_limit_per_second
        if request_timeout_ms is not UNSET:
            field_dict["request_timeout_ms"] = request_timeout_ms
        if retry_limit is not UNSET:
            field_dict["retry_limit"] = retry_limit
        if version is not UNSET:
            field_dict["version"] = version
        if warmup_count is not UNSET:
            field_dict["warmup_count"] = warmup_count

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        case_limit = d.pop("case_limit", UNSET)

        cold_start = d.pop("cold_start", UNSET)

        concurrency = d.pop("concurrency", UNSET)

        graceful_failure = d.pop("graceful_failure", UNSET)

        rate_limit_per_second = d.pop("rate_limit_per_second", UNSET)

        request_timeout_ms = d.pop("request_timeout_ms", UNSET)

        retry_limit = d.pop("retry_limit", UNSET)

        version = d.pop("version", UNSET)

        warmup_count = d.pop("warmup_count", UNSET)

        execution_policy = cls(
            case_limit=case_limit,
            cold_start=cold_start,
            concurrency=concurrency,
            graceful_failure=graceful_failure,
            rate_limit_per_second=rate_limit_per_second,
            request_timeout_ms=request_timeout_ms,
            retry_limit=retry_limit,
            version=version,
            warmup_count=warmup_count,
        )

        execution_policy.additional_properties = d
        return execution_policy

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
