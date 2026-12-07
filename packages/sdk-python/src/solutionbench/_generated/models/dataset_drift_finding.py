from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.dataset_drift_finding_kind import DatasetDriftFindingKind
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.dataset_drift_finding_slice import DatasetDriftFindingSlice


T = TypeVar("T", bound="DatasetDriftFinding")


@_attrs_define
class DatasetDriftFinding:
    """
    Attributes:
        baseline_count (int):
        baseline_rate (float):
        candidate_count (int):
        candidate_rate (float):
        delta (float):
        field (str):
        kind (DatasetDriftFindingKind):
        slice_ (DatasetDriftFindingSlice | Unset):
        value (str | Unset):
    """

    baseline_count: int
    baseline_rate: float
    candidate_count: int
    candidate_rate: float
    delta: float
    field: str
    kind: DatasetDriftFindingKind
    slice_: DatasetDriftFindingSlice | Unset = UNSET
    value: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        baseline_count = self.baseline_count

        baseline_rate = self.baseline_rate

        candidate_count = self.candidate_count

        candidate_rate = self.candidate_rate

        delta = self.delta

        field = self.field

        kind = self.kind.value

        slice_: dict[str, Any] | Unset = UNSET
        if not isinstance(self.slice_, Unset):
            slice_ = self.slice_.to_dict()

        value = self.value

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "baseline_count": baseline_count,
                "baseline_rate": baseline_rate,
                "candidate_count": candidate_count,
                "candidate_rate": candidate_rate,
                "delta": delta,
                "field": field,
                "kind": kind,
            }
        )
        if slice_ is not UNSET:
            field_dict["slice"] = slice_
        if value is not UNSET:
            field_dict["value"] = value

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.dataset_drift_finding_slice import DatasetDriftFindingSlice  # noqa: PLC0415

        d = dict(src_dict)
        baseline_count = d.pop("baseline_count")

        baseline_rate = d.pop("baseline_rate")

        candidate_count = d.pop("candidate_count")

        candidate_rate = d.pop("candidate_rate")

        delta = d.pop("delta")

        field = d.pop("field")

        kind = DatasetDriftFindingKind(d.pop("kind"))

        _slice_ = d.pop("slice", UNSET)
        slice_: DatasetDriftFindingSlice | Unset
        if isinstance(_slice_, Unset):
            slice_ = UNSET
        else:
            slice_ = DatasetDriftFindingSlice.from_dict(_slice_)

        value = d.pop("value", UNSET)

        dataset_drift_finding = cls(
            baseline_count=baseline_count,
            baseline_rate=baseline_rate,
            candidate_count=candidate_count,
            candidate_rate=candidate_rate,
            delta=delta,
            field=field,
            kind=kind,
            slice_=slice_,
            value=value,
        )

        dataset_drift_finding.additional_properties = d
        return dataset_drift_finding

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
