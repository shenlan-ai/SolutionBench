from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.dataset_drift_finding import DatasetDriftFinding
    from ..models.dataset_quality_issue import DatasetQualityIssue


T = TypeVar("T", bound="GetDatasetVersionQualityResponse200")


@_attrs_define
class GetDatasetVersionQualityResponse200:
    """
    Attributes:
        issues (list[DatasetQualityIssue]):
        drift (list[DatasetDriftFinding] | Unset):
    """

    issues: list[DatasetQualityIssue]
    drift: list[DatasetDriftFinding] | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        issues = []
        for issues_item_data in self.issues:
            issues_item = issues_item_data.to_dict()
            issues.append(issues_item)

        drift: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.drift, Unset):
            drift = []
            for drift_item_data in self.drift:
                drift_item = drift_item_data.to_dict()
                drift.append(drift_item)

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "issues": issues,
            }
        )
        if drift is not UNSET:
            field_dict["drift"] = drift

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.dataset_drift_finding import DatasetDriftFinding  # noqa: PLC0415
        from ..models.dataset_quality_issue import DatasetQualityIssue  # noqa: PLC0415

        d = dict(src_dict)
        issues = []
        _issues = d.pop("issues")
        for issues_item_data in _issues:
            issues_item = DatasetQualityIssue.from_dict(issues_item_data)

            issues.append(issues_item)

        _drift = d.pop("drift", UNSET)
        drift: list[DatasetDriftFinding] | Unset = UNSET
        if _drift is not UNSET:
            drift = []
            for drift_item_data in _drift:
                drift_item = DatasetDriftFinding.from_dict(drift_item_data)

                drift.append(drift_item)

        get_dataset_version_quality_response_200 = cls(
            issues=issues,
            drift=drift,
        )

        get_dataset_version_quality_response_200.additional_properties = d
        return get_dataset_version_quality_response_200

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
