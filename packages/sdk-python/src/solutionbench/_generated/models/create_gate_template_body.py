from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.gate_rule import GateRule


T = TypeVar("T", bound="CreateGateTemplateBody")


@_attrs_define
class CreateGateTemplateBody:
    """
    Attributes:
        name (str):
        rules (list[GateRule]):
        run_group_id (str | Unset):
    """

    name: str
    rules: list[GateRule]
    run_group_id: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        name = self.name

        rules = []
        for rules_item_data in self.rules:
            rules_item = rules_item_data.to_dict()
            rules.append(rules_item)

        run_group_id = self.run_group_id

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "name": name,
                "rules": rules,
            }
        )
        if run_group_id is not UNSET:
            field_dict["run_group_id"] = run_group_id

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.gate_rule import GateRule  # noqa: PLC0415

        d = dict(src_dict)
        name = d.pop("name")

        rules = []
        _rules = d.pop("rules")
        for rules_item_data in _rules:
            rules_item = GateRule.from_dict(rules_item_data)

            rules.append(rules_item)

        run_group_id = d.pop("run_group_id", UNSET)

        create_gate_template_body = cls(
            name=name,
            rules=rules,
            run_group_id=run_group_id,
        )

        create_gate_template_body.additional_properties = d
        return create_gate_template_body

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
