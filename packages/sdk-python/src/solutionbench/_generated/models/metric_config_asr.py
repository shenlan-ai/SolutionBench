from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar, cast

from attrs import define as _attrs_define

from ..types import UNSET, Unset

T = TypeVar("T", bound="MetricConfigAsr")


@_attrs_define
class MetricConfigAsr:
    """
    Attributes:
        domain_terms (list[str] | Unset):
        hallucination_repeat_threshold (int | Unset):
        timestamp_tolerance_seconds (float | Unset):
    """

    domain_terms: list[str] | Unset = UNSET
    hallucination_repeat_threshold: int | Unset = UNSET
    timestamp_tolerance_seconds: float | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        domain_terms: list[str] | Unset = UNSET
        if not isinstance(self.domain_terms, Unset):
            domain_terms = self.domain_terms

        hallucination_repeat_threshold = self.hallucination_repeat_threshold

        timestamp_tolerance_seconds = self.timestamp_tolerance_seconds

        field_dict: dict[str, Any] = {}

        field_dict.update({})
        if domain_terms is not UNSET:
            field_dict["domain_terms"] = domain_terms
        if hallucination_repeat_threshold is not UNSET:
            field_dict["hallucination_repeat_threshold"] = hallucination_repeat_threshold
        if timestamp_tolerance_seconds is not UNSET:
            field_dict["timestamp_tolerance_seconds"] = timestamp_tolerance_seconds

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        domain_terms = cast(list[str], d.pop("domain_terms", UNSET))

        hallucination_repeat_threshold = d.pop("hallucination_repeat_threshold", UNSET)

        timestamp_tolerance_seconds = d.pop("timestamp_tolerance_seconds", UNSET)

        metric_config_asr = cls(
            domain_terms=domain_terms,
            hallucination_repeat_threshold=hallucination_repeat_threshold,
            timestamp_tolerance_seconds=timestamp_tolerance_seconds,
        )

        return metric_config_asr
