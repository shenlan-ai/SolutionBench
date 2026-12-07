from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.affected_plan import AffectedPlan
    from ..models.resource_ref import ResourceRef


T = TypeVar("T", bound="ResourceDeletionPlan")


@_attrs_define
class ResourceDeletionPlan:
    """
    Attributes:
        resource (ResourceRef):
        name (str):
        target_hash (str):
        affected_plans (list[AffectedPlan]):
        affected_plan_count (int):
        historical_run_count (int):
        active_run_count (int):
        fingerprint (str):
        version (str | Unset):
    """

    resource: ResourceRef
    name: str
    target_hash: str
    affected_plans: list[AffectedPlan]
    affected_plan_count: int
    historical_run_count: int
    active_run_count: int
    fingerprint: str
    version: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        resource = self.resource.to_dict()

        name = self.name

        target_hash = self.target_hash

        affected_plans = []
        for affected_plans_item_data in self.affected_plans:
            affected_plans_item = affected_plans_item_data.to_dict()
            affected_plans.append(affected_plans_item)

        affected_plan_count = self.affected_plan_count

        historical_run_count = self.historical_run_count

        active_run_count = self.active_run_count

        fingerprint = self.fingerprint

        version = self.version

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "resource": resource,
                "name": name,
                "target_hash": target_hash,
                "affected_plans": affected_plans,
                "affected_plan_count": affected_plan_count,
                "historical_run_count": historical_run_count,
                "active_run_count": active_run_count,
                "fingerprint": fingerprint,
            }
        )
        if version is not UNSET:
            field_dict["version"] = version

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.affected_plan import AffectedPlan  # noqa: PLC0415
        from ..models.resource_ref import ResourceRef  # noqa: PLC0415

        d = dict(src_dict)
        resource = ResourceRef.from_dict(d.pop("resource"))

        name = d.pop("name")

        target_hash = d.pop("target_hash")

        affected_plans = []
        _affected_plans = d.pop("affected_plans")
        for affected_plans_item_data in _affected_plans:
            affected_plans_item = AffectedPlan.from_dict(affected_plans_item_data)

            affected_plans.append(affected_plans_item)

        affected_plan_count = d.pop("affected_plan_count")

        historical_run_count = d.pop("historical_run_count")

        active_run_count = d.pop("active_run_count")

        fingerprint = d.pop("fingerprint")

        version = d.pop("version", UNSET)

        resource_deletion_plan = cls(
            resource=resource,
            name=name,
            target_hash=target_hash,
            affected_plans=affected_plans,
            affected_plan_count=affected_plan_count,
            historical_run_count=historical_run_count,
            active_run_count=active_run_count,
            fingerprint=fingerprint,
            version=version,
        )

        resource_deletion_plan.additional_properties = d
        return resource_deletion_plan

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
