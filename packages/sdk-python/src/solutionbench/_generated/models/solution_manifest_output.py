from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.solution_manifest_output_response_mapping import (
        SolutionManifestOutputResponseMapping,
    )
    from ..models.solution_manifest_output_static import SolutionManifestOutputStatic


T = TypeVar("T", bound="SolutionManifestOutput")


@_attrs_define
class SolutionManifestOutput:
    """
    Attributes:
        format_ (str):
        label_path (str | Unset):
        response_mapping (SolutionManifestOutputResponseMapping | Unset):
        static (SolutionManifestOutputStatic | Unset):
        value_path (str | Unset):
    """

    format_: str
    label_path: str | Unset = UNSET
    response_mapping: SolutionManifestOutputResponseMapping | Unset = UNSET
    static: SolutionManifestOutputStatic | Unset = UNSET
    value_path: str | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        format_ = self.format_

        label_path = self.label_path

        response_mapping: dict[str, Any] | Unset = UNSET
        if not isinstance(self.response_mapping, Unset):
            response_mapping = self.response_mapping.to_dict()

        static: dict[str, Any] | Unset = UNSET
        if not isinstance(self.static, Unset):
            static = self.static.to_dict()

        value_path = self.value_path

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "format": format_,
            }
        )
        if label_path is not UNSET:
            field_dict["label_path"] = label_path
        if response_mapping is not UNSET:
            field_dict["response_mapping"] = response_mapping
        if static is not UNSET:
            field_dict["static"] = static
        if value_path is not UNSET:
            field_dict["value_path"] = value_path

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.solution_manifest_output_response_mapping import (
            SolutionManifestOutputResponseMapping,  # noqa: PLC0415
        )
        from ..models.solution_manifest_output_static import SolutionManifestOutputStatic  # noqa: PLC0415

        d = dict(src_dict)
        format_ = d.pop("format")

        label_path = d.pop("label_path", UNSET)

        _response_mapping = d.pop("response_mapping", UNSET)
        response_mapping: SolutionManifestOutputResponseMapping | Unset
        if isinstance(_response_mapping, Unset):
            response_mapping = UNSET
        else:
            response_mapping = SolutionManifestOutputResponseMapping.from_dict(_response_mapping)

        _static = d.pop("static", UNSET)
        static: SolutionManifestOutputStatic | Unset
        if isinstance(_static, Unset):
            static = UNSET
        else:
            static = SolutionManifestOutputStatic.from_dict(_static)

        value_path = d.pop("value_path", UNSET)

        solution_manifest_output = cls(
            format_=format_,
            label_path=label_path,
            response_mapping=response_mapping,
            static=static,
            value_path=value_path,
        )

        solution_manifest_output.additional_properties = d
        return solution_manifest_output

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
