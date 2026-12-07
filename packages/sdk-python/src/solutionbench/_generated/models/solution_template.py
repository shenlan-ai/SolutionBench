from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

from ..models.solution_template_source import SolutionTemplateSource
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.solution_template_manifest import SolutionTemplateManifest
    from ..models.template_parameter import TemplateParameter


T = TypeVar("T", bound="SolutionTemplate")


@_attrs_define
class SolutionTemplate:
    """
    Attributes:
        content_hash (str):
        created_at (datetime.datetime):
        id (str):
        manifest (SolutionTemplateManifest):
        name (str):
        source (SolutionTemplateSource):
        version (str):
        description (str | Unset):
        parameters (list[TemplateParameter] | Unset):
    """

    content_hash: str
    created_at: datetime.datetime
    id: str
    manifest: SolutionTemplateManifest
    name: str
    source: SolutionTemplateSource
    version: str
    description: str | Unset = UNSET
    parameters: list[TemplateParameter] | Unset = UNSET
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        content_hash = self.content_hash

        created_at = self.created_at.isoformat()

        id = self.id

        manifest = self.manifest.to_dict()

        name = self.name

        source = self.source.value

        version = self.version

        description = self.description

        parameters: list[dict[str, Any]] | Unset = UNSET
        if not isinstance(self.parameters, Unset):
            parameters = []
            for parameters_item_data in self.parameters:
                parameters_item = parameters_item_data.to_dict()
                parameters.append(parameters_item)

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "content_hash": content_hash,
                "created_at": created_at,
                "id": id,
                "manifest": manifest,
                "name": name,
                "source": source,
                "version": version,
            }
        )
        if description is not UNSET:
            field_dict["description"] = description
        if parameters is not UNSET:
            field_dict["parameters"] = parameters

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.solution_template_manifest import SolutionTemplateManifest  # noqa: PLC0415
        from ..models.template_parameter import TemplateParameter  # noqa: PLC0415

        d = dict(src_dict)
        content_hash = d.pop("content_hash")

        created_at = datetime.datetime.fromisoformat(d.pop("created_at"))

        id = d.pop("id")

        manifest = SolutionTemplateManifest.from_dict(d.pop("manifest"))

        name = d.pop("name")

        source = SolutionTemplateSource(d.pop("source"))

        version = d.pop("version")

        description = d.pop("description", UNSET)

        _parameters = d.pop("parameters", UNSET)
        parameters: list[TemplateParameter] | Unset = UNSET
        if _parameters is not UNSET:
            parameters = []
            for parameters_item_data in _parameters:
                parameters_item = TemplateParameter.from_dict(parameters_item_data)

                parameters.append(parameters_item)

        solution_template = cls(
            content_hash=content_hash,
            created_at=created_at,
            id=id,
            manifest=manifest,
            name=name,
            source=source,
            version=version,
            description=description,
            parameters=parameters,
        )

        solution_template.additional_properties = d
        return solution_template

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
