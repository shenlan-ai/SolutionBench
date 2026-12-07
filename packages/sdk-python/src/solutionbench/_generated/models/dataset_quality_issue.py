from __future__ import annotations

from collections.abc import Mapping
from typing import Any, TypeVar, cast

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

T = TypeVar("T", bound="DatasetQualityIssue")


@_attrs_define
class DatasetQualityIssue:
    """
    Attributes:
        case_ids (list[str]):
        code (str):
        message (str):
        field (str | Unset):
        hash_ (str | Unset):
    """

    case_ids: list[str]
    code: str
    message: str
    field: str | Unset = UNSET
    hash_: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        case_ids = self.case_ids

        code = self.code

        message = self.message

        field = self.field

        hash_ = self.hash_

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "case_ids": case_ids,
                "code": code,
                "message": message,
            }
        )
        if field is not UNSET:
            field_dict["field"] = field
        if hash_ is not UNSET:
            field_dict["hash"] = hash_

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        d = dict(src_dict)
        case_ids = cast(list[str], d.pop("case_ids"))

        code = d.pop("code")

        message = d.pop("message")

        field = d.pop("field", UNSET)

        hash_ = d.pop("hash", UNSET)

        dataset_quality_issue = cls(
            case_ids=case_ids,
            code=code,
            message=message,
            field=field,
            hash_=hash_,
        )

        dataset_quality_issue.additional_properties = d
        return dataset_quality_issue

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
