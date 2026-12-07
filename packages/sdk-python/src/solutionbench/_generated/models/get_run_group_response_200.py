from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

if TYPE_CHECKING:
    from ..models.run_group import RunGroup


T = TypeVar("T", bound="GetRunGroupResponse200")


@_attrs_define
class GetRunGroupResponse200:
    """
    Attributes:
        group (RunGroup):
        run_ids (list[str]):
    """

    group: RunGroup
    run_ids: list[str]
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        group = self.group.to_dict()

        run_ids = self.run_ids

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "group": group,
                "run_ids": run_ids,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.run_group import RunGroup  # noqa: PLC0415

        d = dict(src_dict)
        group = RunGroup.from_dict(d.pop("group"))

        run_ids = cast(list[str], d.pop("run_ids"))

        get_run_group_response_200 = cls(
            group=group,
            run_ids=run_ids,
        )

        get_run_group_response_200.additional_properties = d
        return get_run_group_response_200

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
