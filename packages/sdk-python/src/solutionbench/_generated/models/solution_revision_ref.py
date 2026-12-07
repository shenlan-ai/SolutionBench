from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

T = TypeVar("T", bound="SolutionRevisionRef")


@_attrs_define
class SolutionRevisionRef:
    """
    Attributes:
        solution_id (str):
        version (str):
        candidate_snapshot_id (str | Unset):
    """

    solution_id: str
    version: str
    candidate_snapshot_id: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        solution_id = self.solution_id

        version = self.version

        candidate_snapshot_id = self.candidate_snapshot_id

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "solution_id": solution_id,
                "version": version,
            }
        )
        if candidate_snapshot_id is not UNSET:
            field_dict["candidate_snapshot_id"] = candidate_snapshot_id

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        solution_id = d.pop("solution_id")

        version = d.pop("version")

        candidate_snapshot_id = d.pop("candidate_snapshot_id", UNSET)

        solution_revision_ref = cls(
            solution_id=solution_id,
            version=version,
            candidate_snapshot_id=candidate_snapshot_id,
        )

        solution_revision_ref.additional_properties = d
        return solution_revision_ref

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
