from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.affected_plan_reasons_item import AffectedPlanReasonsItem

T = TypeVar("T", bound="AffectedPlan")


@_attrs_define
class AffectedPlan:
    """
    Attributes:
        id (str):
        name (str):
        version (str):
        configuration_hash (str):
        reasons (list[AffectedPlanReasonsItem]):
    """

    id: str
    name: str
    version: str
    configuration_hash: str
    reasons: list[AffectedPlanReasonsItem]
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        id = self.id

        name = self.name

        version = self.version

        configuration_hash = self.configuration_hash

        reasons = []
        for reasons_item_data in self.reasons:
            reasons_item = reasons_item_data.value
            reasons.append(reasons_item)

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "id": id,
                "name": name,
                "version": version,
                "configuration_hash": configuration_hash,
                "reasons": reasons,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        id = d.pop("id")

        name = d.pop("name")

        version = d.pop("version")

        configuration_hash = d.pop("configuration_hash")

        reasons = []
        _reasons = d.pop("reasons")
        for reasons_item_data in _reasons:
            reasons_item = AffectedPlanReasonsItem(reasons_item_data)

            reasons.append(reasons_item)

        affected_plan = cls(
            id=id,
            name=name,
            version=version,
            configuration_hash=configuration_hash,
            reasons=reasons,
        )

        affected_plan.additional_properties = d
        return affected_plan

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
