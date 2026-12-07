from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.run_group_tags import RunGroupTags


T = TypeVar("T", bound="RunGroup")


@_attrs_define
class RunGroup:
    """
    Attributes:
        created_at (datetime.datetime):
        id (str):
        name (str):
        task_id (str):
        updated_at (datetime.datetime):
        baseline_run_id (str | Unset):
        tags (RunGroupTags | Unset):
    """

    created_at: datetime.datetime
    id: str
    name: str
    task_id: str
    updated_at: datetime.datetime
    baseline_run_id: str | Unset = UNSET
    tags: RunGroupTags | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        created_at = self.created_at.isoformat()

        id = self.id

        name = self.name

        task_id = self.task_id

        updated_at = self.updated_at.isoformat()

        baseline_run_id = self.baseline_run_id

        tags: dict[str, Any] | Unset = UNSET
        if not isinstance(self.tags, Unset):
            tags = self.tags.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "created_at": created_at,
                "id": id,
                "name": name,
                "task_id": task_id,
                "updated_at": updated_at,
            }
        )
        if baseline_run_id is not UNSET:
            field_dict["baseline_run_id"] = baseline_run_id
        if tags is not UNSET:
            field_dict["tags"] = tags

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.run_group_tags import RunGroupTags  # noqa: PLC0415

        d = dict(src_dict)
        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        id = d.pop("id")

        name = d.pop("name")

        task_id = d.pop("task_id")

        updated_at = datetime.datetime.fromisoformat(d.pop("updated_at"))

        baseline_run_id = d.pop("baseline_run_id", UNSET)

        _tags = d.pop("tags", UNSET)
        tags: RunGroupTags | Unset
        if isinstance(_tags, Unset):
            tags = UNSET
        else:
            tags = RunGroupTags.from_dict(_tags)

        run_group = cls(
            created_at=created_at,
            id=id,
            name=name,
            task_id=task_id,
            updated_at=updated_at,
            baseline_run_id=baseline_run_id,
            tags=tags,
        )

        run_group.additional_properties = d
        return run_group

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
