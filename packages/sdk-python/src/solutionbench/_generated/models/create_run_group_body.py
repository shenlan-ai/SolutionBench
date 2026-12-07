from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.create_run_group_body_tags import CreateRunGroupBodyTags


T = TypeVar("T", bound="CreateRunGroupBody")


@_attrs_define
class CreateRunGroupBody:
    """
    Attributes:
        name (str):
        task_id (str):
        tags (CreateRunGroupBodyTags | Unset):
    """

    name: str
    task_id: str
    tags: CreateRunGroupBodyTags | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        name = self.name

        task_id = self.task_id

        tags: dict[str, Any] | Unset = UNSET
        if not isinstance(self.tags, Unset):
            tags = self.tags.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "name": name,
                "task_id": task_id,
            }
        )
        if tags is not UNSET:
            field_dict["tags"] = tags

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.create_run_group_body_tags import CreateRunGroupBodyTags  # noqa: PLC0415

        d = dict(src_dict)
        name = d.pop("name")

        task_id = d.pop("task_id")

        _tags = d.pop("tags", UNSET)
        tags: CreateRunGroupBodyTags | Unset
        if isinstance(_tags, Unset):
            tags = UNSET
        else:
            tags = CreateRunGroupBodyTags.from_dict(_tags)

        create_run_group_body = cls(
            name=name,
            task_id=task_id,
            tags=tags,
        )

        create_run_group_body.additional_properties = d
        return create_run_group_body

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
