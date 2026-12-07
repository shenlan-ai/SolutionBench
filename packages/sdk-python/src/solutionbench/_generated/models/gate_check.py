from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.gate_check_slice import GateCheckSlice


T = TypeVar("T", bound="GateCheck")


@_attrs_define
class GateCheck:
    """
    Attributes:
        metric (str):
        passed (bool):
        reason (str):
        required (bool):
        baseline (float | None | Unset):
        baseline_version (str | Unset):
        candidate (float | None | Unset):
        candidate_version (str | Unset):
        delta (float | None | Unset):
        slice_ (GateCheckSlice | Unset):
    """

    metric: str
    passed: bool
    reason: str
    required: bool
    baseline: float | None | Unset = UNSET
    baseline_version: str | Unset = UNSET
    candidate: float | None | Unset = UNSET
    candidate_version: str | Unset = UNSET
    delta: float | None | Unset = UNSET
    slice_: GateCheckSlice | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        metric = self.metric

        passed = self.passed

        reason = self.reason

        required = self.required

        baseline: float | None | Unset
        if isinstance(self.baseline, Unset):
            baseline = UNSET
        else:
            baseline = self.baseline

        baseline_version = self.baseline_version

        candidate: float | None | Unset
        if isinstance(self.candidate, Unset):
            candidate = UNSET
        else:
            candidate = self.candidate

        candidate_version = self.candidate_version

        delta: float | None | Unset
        if isinstance(self.delta, Unset):
            delta = UNSET
        else:
            delta = self.delta

        slice_: dict[str, Any] | Unset = UNSET
        if not isinstance(self.slice_, Unset):
            slice_ = self.slice_.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "metric": metric,
                "passed": passed,
                "reason": reason,
                "required": required,
            }
        )
        if baseline is not UNSET:
            field_dict["baseline"] = baseline
        if baseline_version is not UNSET:
            field_dict["baseline_version"] = baseline_version
        if candidate is not UNSET:
            field_dict["candidate"] = candidate
        if candidate_version is not UNSET:
            field_dict["candidate_version"] = candidate_version
        if delta is not UNSET:
            field_dict["delta"] = delta
        if slice_ is not UNSET:
            field_dict["slice"] = slice_

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.gate_check_slice import GateCheckSlice  # noqa: PLC0415

        d = dict(src_dict)
        metric = d.pop("metric")

        passed = d.pop("passed")

        reason = d.pop("reason")

        required = d.pop("required")

        def _parse_baseline(data: object) -> float | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(float | None | Unset, data)

        baseline = _parse_baseline(d.pop("baseline", UNSET))

        baseline_version = d.pop("baseline_version", UNSET)

        def _parse_candidate(data: object) -> float | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(float | None | Unset, data)

        candidate = _parse_candidate(d.pop("candidate", UNSET))

        candidate_version = d.pop("candidate_version", UNSET)

        def _parse_delta(data: object) -> float | None | Unset:
            if data is None:
                return data
            if isinstance(data, Unset):
                return data
            return cast(float | None | Unset, data)

        delta = _parse_delta(d.pop("delta", UNSET))

        _slice_ = d.pop("slice", UNSET)
        slice_: GateCheckSlice | Unset
        if isinstance(_slice_, Unset):
            slice_ = UNSET
        else:
            slice_ = GateCheckSlice.from_dict(_slice_)

        gate_check = cls(
            metric=metric,
            passed=passed,
            reason=reason,
            required=required,
            baseline=baseline,
            baseline_version=baseline_version,
            candidate=candidate,
            candidate_version=candidate_version,
            delta=delta,
            slice_=slice_,
        )

        gate_check.additional_properties = d
        return gate_check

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
